import path from "node:path";

import * as p from "@clack/prompts";
import semver from "semver";

import { readJsonFile } from "./fs.js";
import { findProjectPackageManager, type PackageManager } from "./package-manager.js";

/**
 * A package that the project takes from a catalog (`catalog:` or `catalog:<name>`). The CLI never
 * installs such a package, because the package manager would write the version over the entry.
 *
 * - `outdated`: the installed version is below the required version.
 * - `unsupported`: the installed version is above the required range, or a prerelease outside it.
 * - `unverified`: no installed copy was found, for example with Yarn Plug'n'Play.
 */
export type CatalogDependencyNotice = {
  /** The named catalog, or null for the default catalog. */
  catalog: string | null;
  installedVersion?: string;
  name: string;
  /** The required version or range. It is missing when the requirement names no version. */
  range?: string;
  /** True when the range is an exact floor, such as the adapter version init asks for. */
  floor?: boolean;
  state: "outdated" | "unsupported" | "unverified";
};

export type DependencyInstallPlan = {
  catalogNotices: CatalogDependencyNotice[];
  /** Every requested package that the project takes from a catalog. */
  catalogPackages: string[];
  dependenciesToInstall: string[];
};

export type CatalogCheckOptions = {
  /**
   * Accepts a newer installed version for an exact requirement. Init uses this for the Starwind
   * adapter version and the Astro minimum, which are floors.
   */
  acceptNewerExactVersions?: boolean;
};

export type ProjectPackage = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
};

type CatalogSkip = { components: string[]; notice: CatalogDependencyNotice };

const STARWIND_PACKAGE_PREFIX = "@starwind-ui/";

// Notices that wait for a later print, for example the ones init collects inside add.
let pendingCatalogNotices: CatalogDependencyNotice[] = [];
// While a command collects, notices wait until reportCatalogSkippedComponents prints them.
let collectingCatalogNotices = false;
// The package manager that the user chose with -m for this command.
let explicitPackageManager: PackageManager | undefined;
// The notice printed for each package in this process.
const printedCatalogNotices = new Map<string, CatalogDependencyNotice>();
// Components that a too old catalog version kept from being written, by package.
const catalogSkips = new Map<string, CatalogSkip>();

/**
 * Checks if npm dependencies are already installed with valid versions. Prints a notice for each
 * catalog entry that is too old or that has no installed copy.
 */
export async function filterUninstalledDependencies(
  dependencies: string[],
  packageManager?: PackageManager,
): Promise<string[]> {
  const plan = await planDependencyInstalls(dependencies);
  warnCatalogDependencies(plan.catalogNotices, packageManager);
  return plan.dependenciesToInstall;
}

/**
 * Sorts dependencies into the ones to install and the catalog entries that the user must check.
 * Catalog entries never go in the install list.
 */
export async function planDependencyInstalls(
  dependencies: string[],
  options: CatalogCheckOptions = {},
): Promise<DependencyInstallPlan> {
  const catalogNotices: CatalogDependencyNotice[] = [];
  const catalogPackages = new Set<string>();

  try {
    const pkg = (await readJsonFile("package.json")) as ProjectPackage;
    // Only a catalog entry is looked for in optionalDependencies. Other entries keep the sections
    // that the resolver has always read.
    const installedDeps: Record<string, string> = { ...pkg.dependencies, ...pkg.devDependencies };

    const dependenciesToInstall: string[] = [];

    for (const dep of dependencies) {
      const { name: packageName, version: requiredVersion } = parseDependency(dep);
      const catalogSpec = findCatalogSpec(pkg, packageName);

      if (catalogSpec) {
        catalogPackages.add(packageName);
        const notice = await checkCatalogDependency(
          packageName,
          requiredVersion,
          catalogSpec,
          options,
        );
        if (notice) catalogNotices.push(notice);
        continue;
      }

      const installedVersion = installedDeps[packageName];

      if (!installedVersion) {
        dependenciesToInstall.push(dep);
      } else if (isLocalDependencySpec(installedVersion)) {
        continue;
      } else if (semver.valid(requiredVersion) && !semver.valid(installedVersion)) {
        // A range such as ^1.4.0 can satisfy 1.4.0 today and still resolve a newer version later.
        dependenciesToInstall.push(dep);
      } else if (requiredVersion && requiredVersion !== "*") {
        const cleanInstalledVersion =
          semver.clean(installedVersion) || installedVersion.replace(/^[\^~>=<= ]+/, "");

        try {
          if (!semver.satisfies(cleanInstalledVersion, requiredVersion)) {
            dependenciesToInstall.push(dep);
          }
        } catch {
          dependenciesToInstall.push(dep);
        }
      }
    }

    return { catalogNotices, catalogPackages: [...catalogPackages], dependenciesToInstall };
  } catch {
    // Catalog entries stay out of the install list even when another entry fails to parse.
    return {
      catalogNotices,
      catalogPackages: [...catalogPackages],
      dependenciesToInstall: dependencies.filter(
        (dep) => !catalogPackages.has(parseDependency(dep).name),
      ),
    };
  }
}

/**
 * Removes the catalog entries from a list that the caller installs as it is, and checks them.
 * Other entries keep their place and are not compared with the project.
 */
export async function excludeCatalogDependencies(
  dependencies: string[],
  options: CatalogCheckOptions = {},
): Promise<{ catalogNotices: CatalogDependencyNotice[]; dependencies: string[] }> {
  let pkg: ProjectPackage;

  try {
    pkg = ((await readJsonFile("package.json")) as ProjectPackage | undefined) ?? {};
  } catch {
    return { catalogNotices: [], dependencies };
  }

  const catalogNotices: CatalogDependencyNotice[] = [];
  const remaining: string[] = [];

  for (const dep of dependencies) {
    const { name, version } = parseDependency(dep);
    const catalogSpec = findCatalogSpec(pkg, name);

    if (!catalogSpec) {
      remaining.push(dep);
      continue;
    }

    const notice = await checkCatalogDependency(name, version, catalogSpec, options);
    if (notice) catalogNotices.push(notice);
  }

  return { catalogNotices, dependencies: remaining };
}

/**
 * Returns the notice for the first Starwind package requirement that the catalog version fails.
 * A notice counts only for the exact requirement it checked, so a component that asks for less
 * still installs. Other packages keep their notice, and the component still installs.
 */
export function findBlockingCatalogNotice(
  requirements: readonly { name: string; range: string }[],
  notices: readonly CatalogDependencyNotice[],
): CatalogDependencyNotice | undefined {
  return notices.find(
    (notice) =>
      notice.state !== "unverified" &&
      notice.name.startsWith(STARWIND_PACKAGE_PREFIX) &&
      requirements.some(
        (requirement) => requirement.name === notice.name && requirement.range === notice.range,
      ),
  );
}

/** True when the project lists the package as `catalog:` in any dependency section. */
export function isCatalogDependency(pkg: ProjectPackage | undefined, name: string): boolean {
  return Boolean(pkg && findCatalogSpec(pkg, name));
}

/**
 * Splits items into the ones to write and the ones whose package requirements need a newer version
 * than their catalog holds. Prints the catalog notices and records each skipped item.
 */
export async function partitionCatalogBlockedItems<T>(
  items: readonly T[],
  options: {
    getName: (item: T) => string;
    getRequirements: (item: T) => readonly { name: string; range: string }[];
  },
): Promise<{
  blocked: { item: T; notice: CatalogDependencyNotice; reason: string }[];
  /** The packages that the project takes from a catalog. The CLI never installs them. */
  catalogPackages: Set<string>;
  retained: T[];
}> {
  const specs = [
    ...new Set(
      items.flatMap((item) =>
        options.getRequirements(item).map(({ name, range }) => `${name}@${range}`),
      ),
    ),
  ];
  const { catalogNotices, catalogPackages } = await planDependencyInstalls(specs);
  warnCatalogDependencies(catalogNotices);

  const blocked: { item: T; notice: CatalogDependencyNotice; reason: string }[] = [];
  const retained: T[] = [];

  for (const item of items) {
    const notice = findBlockingCatalogNotice(options.getRequirements(item), catalogNotices);

    if (!notice) {
      retained.push(item);
      continue;
    }

    recordCatalogSkippedComponent(notice, options.getName(item));
    blocked.push({ item, notice, reason: formatCatalogSkipReason(notice) });
  }

  return { blocked, catalogPackages: new Set(catalogPackages), retained };
}

/**
 * Sets the package manager that the user chose with -m. Notices name it. Without a choice, they
 * name the manager of the nearest lockfile.
 */
export function setCatalogNoticePackageManager(packageManager: PackageManager | undefined): void {
  explicitPackageManager = packageManager;
}

/**
 * Holds every notice of a command until reportCatalogSkippedComponents runs, so each package gets
 * one notice for its highest requirement.
 */
export function collectCatalogNotices(): void {
  collectingCatalogNotices = true;
}

/** Keeps notices to print with the next call to warnCatalogDependencies. */
export function deferCatalogNotices(notices: readonly CatalogDependencyNotice[]): void {
  pendingCatalogNotices.push(...notices);
}

/**
 * Prints the deferred notices and the given notices. Each package gets one notice, for its highest
 * required version. A package gets a second notice only when a later requirement asks for more.
 */
export function warnCatalogDependencies(
  notices: readonly CatalogDependencyNotice[],
  packageManager?: PackageManager,
): void {
  if (collectingCatalogNotices) {
    deferCatalogNotices(notices);
    return;
  }

  printCatalogNotices(notices, packageManager);
}

function printCatalogNotices(
  notices: readonly CatalogDependencyNotice[],
  packageManager?: PackageManager,
  skipPackages: ReadonlySet<string> = new Set(),
): void {
  const merged = mergeCatalogNotices([...pendingCatalogNotices, ...notices]).filter(
    (notice) => !skipPackages.has(notice.name),
  );
  pendingCatalogNotices = [];
  if (merged.length === 0) return;

  const manager = resolveCatalogPackageManager(packageManager);

  for (const notice of merged) {
    const printed = printedCatalogNotices.get(notice.name);
    if (printed && compareCatalogNotices(notice, printed) <= 0) continue;

    printedCatalogNotices.set(notice.name, notice);
    p.log.warn(formatCatalogDependencyWarning(notice, manager));
  }
}

/** Records a component that was not written because a catalog version is too old. */
export function recordCatalogSkippedComponent(
  notice: CatalogDependencyNotice,
  componentName: string,
): void {
  const skip = catalogSkips.get(notice.name);

  if (!skip) {
    catalogSkips.set(notice.name, { components: [componentName], notice });
    return;
  }

  if (!skip.components.includes(componentName)) skip.components.push(componentName);
  if (compareCatalogNotices(notice, skip.notice) > 0) skip.notice = notice;
}

/**
 * Prints the waiting notices, then the skipped components after a command summary, once for each
 * package. A package with skipped components gets only the list, which repeats its notice.
 */
export function reportCatalogSkippedComponents(packageManager?: PackageManager): void {
  const collected = collectingCatalogNotices;
  collectingCatalogNotices = false;
  printCatalogNotices([], packageManager, collected ? new Set(catalogSkips.keys()) : new Set());
  if (catalogSkips.size === 0) return;

  const manager = resolveCatalogPackageManager(packageManager);

  for (const { components, notice } of catalogSkips.values()) {
    p.log.warn(formatCatalogSkipWarning(notice, components, manager));
  }
  catalogSkips.clear();
}

/** The reason that a command summary shows for a component that was not written. */
export function formatCatalogSkipReason(notice: CatalogDependencyNotice): string {
  return notice.state === "unsupported"
    ? `${notice.name} ${notice.installedVersion} from your catalog does not match ${notice.range}`
    : `${notice.name} ${notice.installedVersion} from your catalog is older than ${formatRange(notice.range)}`;
}

export function formatCatalogDependencyWarning(
  notice: CatalogDependencyNotice,
  packageManager: PackageManager | null,
): string {
  const { install, source } = describeCatalog(notice, packageManager);

  if (notice.state !== "unverified") {
    return `${notice.name} ${notice.installedVersion} from ${source} ${describeProblem(notice, packageManager)}, then run ${install}.`;
  }

  return notice.range
    ? `Starwind could not find the installed version of ${notice.name}. Make sure ${source} has ${describeTarget(notice)}, then run ${install}.`
    : `Starwind could not find the installed version of ${notice.name}. Make sure ${source} lists it, then run ${install}.`;
}

export function formatCatalogSkipWarning(
  notice: CatalogDependencyNotice,
  components: readonly string[],
  packageManager: PackageManager | null,
): string {
  const { install, source } = describeCatalog(notice, packageManager);

  return `Starwind skipped ${components.join(", ")} because ${notice.name} ${notice.installedVersion} from ${source} ${describeProblem(notice, packageManager)}, run ${install}, then run this command again.`;
}

/** Lets tests start each case with no notices printed or waiting. */
export function resetCatalogDependencyWarnings(): void {
  pendingCatalogNotices = [];
  collectingCatalogNotices = false;
  explicitPackageManager = undefined;
  printedCatalogNotices.clear();
  catalogSkips.clear();
}

/**
 * Reads the installed version of a package from the project's `node_modules`. With
 * `searchParents`, it walks up the way Node resolves packages, to the folders where npm, Bun, Yarn,
 * and pnpm workspaces hoist dependencies. Returns null when no copy is found.
 */
export async function getInstalledVersion(
  name: string,
  options: { cwd?: string; searchParents?: boolean } = {},
): Promise<string | null> {
  const cwd = options.cwd ?? process.cwd();
  let directory = path.resolve(cwd);

  for (;;) {
    const manifestPath = path.relative(
      cwd,
      path.join(directory, "node_modules", name, "package.json"),
    );

    try {
      const { version } = (await readJsonFile(manifestPath)) as { version?: unknown };
      const installedVersion = typeof version === "string" ? semver.valid(version) : null;
      if (installedVersion) return installedVersion;
    } catch {
      // Not installed at this level.
    }

    const parent = path.dirname(directory);
    if (!options.searchParents || parent === directory) return null;
    directory = parent;
  }
}

/** True when a package spec takes its version from a catalog. */
export function isCatalogDependencySpec(version: string | undefined): boolean {
  return typeof version === "string" && /^catalog:/i.test(version);
}

async function checkCatalogDependency(
  name: string,
  requiredVersion: string,
  catalogSpec: string,
  options: CatalogCheckOptions,
): Promise<CatalogDependencyNotice | null> {
  const catalog = getCatalogName(catalogSpec);
  // A catalog package can sit in a workspace root, so the lookup walks up.
  const installedVersion = await getInstalledVersion(name, { searchParents: true });
  const requiredRange = semver.validRange(requiredVersion);
  const hasVersionRequirement = Boolean(requiredRange && requiredRange !== "*");

  const exactVersion = semver.valid(requiredVersion);
  const floor = Boolean(exactVersion && options.acceptNewerExactVersions);

  if (!installedVersion) {
    return {
      catalog,
      name,
      state: "unverified",
      ...(hasVersionRequirement ? { range: requiredVersion } : {}),
      ...(floor ? { floor } : {}),
    };
  }

  // Any installed version meets a wildcard. A tag cannot be compared with a version.
  if (!requiredRange || !hasVersionRequirement) return null;

  const minimumVersion = exactVersion ?? semver.minVersion(requiredRange)?.version;
  const meetsRequirement = floor
    ? semver.gte(installedVersion, exactVersion!)
    : semver.satisfies(installedVersion, requiredRange);
  if (meetsRequirement) return null;

  return {
    catalog,
    installedVersion,
    name,
    range: requiredVersion,
    state:
      minimumVersion && semver.lt(installedVersion, minimumVersion) ? "outdated" : "unsupported",
    ...(floor ? { floor } : {}),
  };
}

function mergeCatalogNotices(
  notices: readonly CatalogDependencyNotice[],
): CatalogDependencyNotice[] {
  const byName = new Map<string, CatalogDependencyNotice>();

  for (const notice of notices) {
    const current = byName.get(notice.name);
    if (!current || compareCatalogNotices(notice, current) > 0) byName.set(notice.name, notice);
  }

  return [...byName.values()];
}

// Orders notices for one package by the minimum version they ask for. A too old notice wins a tie.
function compareCatalogNotices(a: CatalogDependencyNotice, b: CatalogDependencyNotice): number {
  const minimumA = getMinimumVersion(a.range);
  const minimumB = getMinimumVersion(b.range);

  if (minimumA && minimumB) {
    const order = semver.compare(minimumA, minimumB);
    if (order !== 0) return order;
  } else if (minimumA || minimumB) {
    return minimumA ? 1 : -1;
  }

  return (a.state === "unverified" ? 0 : 1) - (b.state === "unverified" ? 0 : 1);
}

function getMinimumVersion(range: string | undefined): string | null {
  if (!range || !semver.validRange(range)) return null;
  return semver.minVersion(range)?.version ?? null;
}

// Shows a floor such as >=5.0.0 as 5.0.0, because the text adds "or newer".
function formatRange(range: string | undefined): string {
  const floor = range?.startsWith(">=") ? semver.valid(range.slice(2).trim()) : null;
  return floor ?? range ?? "";
}

// "Or newer" fits only a floor. A range with an upper bound, such as ^1.6.0, would let "or newer"
// point to a major that the range rejects.
function describeTarget(notice: CatalogDependencyNotice): string {
  return isFloorRequirement(notice)
    ? `${formatRange(notice.range)} or newer`
    : `a version that matches ${notice.range}`;
}

function isFloorRequirement(notice: CatalogDependencyNotice): boolean {
  if (notice.floor) return true;
  if (notice.state === "unsupported" || !notice.range || semver.valid(notice.range)) return false;
  // A range without an upper bound, such as >=3.5.21, accepts any later version.
  return semver.validRange(notice.range) !== null && semver.satisfies("999999.0.0", notice.range);
}

function describeProblem(
  notice: CatalogDependencyNotice,
  packageManager: PackageManager | null,
): string {
  const { target } = describeCatalog(notice, packageManager);
  return notice.state === "unsupported"
    ? `does not match ${notice.range}. Set it to ${describeTarget(notice)} in ${target}`
    : `is too old. Set it to ${describeTarget(notice)} in ${target}`;
}

function describeCatalog(
  notice: CatalogDependencyNotice,
  packageManager: PackageManager | null,
): { install: string; source: string; target: string } {
  const manager = packageManager ? `${packageManager} ` : "";

  return {
    install: packageManager ? `${packageManager} install` : "your install command",
    source: notice.catalog ? `the ${manager}catalog "${notice.catalog}"` : `your ${manager}catalog`,
    target: notice.catalog ? "that catalog" : "your catalog",
  };
}

// An explicit -m choice wins. Otherwise the nearest lockfile decides, not the manager that started
// the CLI. npm has no catalogs, so a project that npm manages gets the generic text.
function resolveCatalogPackageManager(packageManager?: PackageManager): PackageManager | null {
  const manager = packageManager ?? explicitPackageManager ?? findProjectPackageManager();
  return manager && manager !== "npm" ? manager : null;
}

// A version in devDependencies must not hide a catalog entry in dependencies.
function findCatalogSpec(pkg: ProjectPackage, name: string): string | undefined {
  return [pkg.dependencies, pkg.devDependencies, pkg.optionalDependencies]
    .map((section) => section?.[name])
    .find((spec): spec is string => isCatalogDependencySpec(spec));
}

/** Splits a package spec such as `@scope/name@^1.0.0` into its name and version range. */
export function toPackageRequirement(spec: string): { name: string; range: string } {
  const { name, version } = parseDependency(spec);
  return { name, range: version };
}

function parseDependency(dep: string): { name: string; version: string } {
  const versionIndex = dep.startsWith("@") ? dep.lastIndexOf("@") : dep.indexOf("@");

  return versionIndex > 0
    ? { name: dep.substring(0, versionIndex), version: dep.substring(versionIndex + 1) }
    : { name: dep, version: "*" };
}

function getCatalogName(catalogSpec: string): string | null {
  const name = catalogSpec.slice("catalog:".length).trim();
  return name && name !== "default" ? name : null;
}

function isLocalDependencySpec(version: string): boolean {
  return /^(file|link|portal|workspace):/i.test(version);
}
