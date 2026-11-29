import { existsSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path, { resolve } from "node:path";

import * as p from "@clack/prompts";
import { execa } from "execa";

import {
  assertOfflinePackagesAvailable,
  bunOfflineMessage,
  detectYarnMajor,
  explainOfflineInstallFailure,
  getOfflinePackageManagerEnv,
  getOfflineStoreDirectories,
  getYarnBerryIsolationEnv,
  loadOfflineStore,
  OfflineInstallInterruptedError,
  OfflineKitError,
  repairOfflineLockfiles,
  startOfflineRegistry,
  withOfflineLockfileRepair,
  yarnClassicOfflineMessage,
} from "./offline.js";
import { isExactPackageSpec, parsePackageSpec } from "./package-spec.js";

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

/**
 * Configuration options for package manager detection
 */
export interface PackageManagerOptions {
  /** Root directory to check for lock files (defaults to process.cwd()) */
  cwd?: string;
  /** Default package manager to use if detection fails (defaults to 'npm') */
  defaultManager?: PackageManager;
}

/**
 * Contains information about the detected package manager
 */
export interface PackageManagerInfo {
  /** The name of the detected package manager */
  name: PackageManager;
  /** The command to use for installing packages */
  installCmd: string;
  /** The command to use for adding a package */
  addCmd: string;
  /** The command to use for removing a package */
  removeCmd: string;
  /** The command to use for running scripts */
  runCmd: string;
}

/**
 * Map of package managers to their lock files
 */
const LOCK_FILES: Record<PackageManager, string[]> = {
  npm: ["package-lock.json"],
  yarn: ["yarn.lock"],
  pnpm: ["pnpm-lock.yaml"],
  // Bun 1.2 and newer write bun.lock. Older projects can still have bun.lockb.
  bun: ["bun.lock", "bun.lockb"],
};

/**
 * Map of package managers to their command information
 */
const PACKAGE_MANAGER_COMMANDS: Record<PackageManager, Omit<PackageManagerInfo, "name">> = {
  npm: {
    installCmd: "npm install",
    addCmd: "npm install",
    removeCmd: "npm uninstall",
    runCmd: "npm run",
  },
  yarn: {
    installCmd: "yarn",
    addCmd: "yarn add",
    removeCmd: "yarn remove",
    runCmd: "yarn",
  },
  pnpm: {
    installCmd: "pnpm install",
    addCmd: "pnpm add",
    removeCmd: "pnpm remove",
    runCmd: "pnpm",
  },
  bun: {
    installCmd: "bun install",
    addCmd: "bun add",
    removeCmd: "bun remove",
    runCmd: "bun run",
  },
};

/**
 * Detects the currently running package manager from user agent
 * @returns The detected package manager, or null if not detected
 */
export function getCurrentPackageManager(): PackageManager | null {
  const userAgent = process.env.npm_config_user_agent;

  if (userAgent) {
    if (userAgent.includes("pnpm")) {
      return "pnpm";
    } else if (userAgent.includes("yarn")) {
      return "yarn";
    } else if (userAgent.includes("bun")) {
      return "bun";
    } else if (userAgent.includes("npm")) {
      return "npm";
    }
  }

  return null;
}

/**
 * Detects the package manager used in the project by checking lock files
 *
 * @param options - Configuration options for detection
 * @returns Information about the detected package manager
 *
 * @example
 * ```ts
 * // Get the user's package manager with default options
 * const pm = detectPackageManager();
 * console.log(`Using ${pm.name} with install command: ${pm.installCmd}`);
 *
 * // Specify custom options
 * const pm2 = detectPackageManager({
 *   cwd: '/path/to/project',
 *   defaultManager: 'yarn',
 * });
 * ```
 */
export function detectPackageManager(options: PackageManagerOptions = {}): PackageManagerInfo {
  const { cwd = process.cwd(), defaultManager = "npm" } = options;

  // A project lockfile is a stronger signal than the package manager that
  // happened to invoke the CLI (for example, `npx starwind` in a pnpm app).
  const packageManagers: PackageManager[] = ["pnpm", "yarn", "bun", "npm"];

  // Check for each lock file
  for (const pm of packageManagers) {
    if (LOCK_FILES[pm].some((lockFile) => existsSync(resolve(cwd, lockFile)))) {
      return {
        name: pm,
        ...PACKAGE_MANAGER_COMMANDS[pm],
      };
    }
  }

  // The offline kit runs as its own command, so no package manager user agent names the project
  // manager. A workspace member keeps its lockfile at the workspace root.
  if (getOfflineStoreDirectories()) {
    let directory = resolve(cwd);
    for (
      let parent = path.dirname(directory);
      parent !== directory;
      parent = path.dirname(parent)
    ) {
      directory = parent;
      for (const pm of packageManagers) {
        if (LOCK_FILES[pm].some((lockFile) => existsSync(resolve(directory, lockFile)))) {
          return { name: pm, ...PACKAGE_MANAGER_COMMANDS[pm] };
        }
      }
    }
  }

  // Fall back to the invoking package manager for projects without a lockfile.
  const current = getCurrentPackageManager();
  if (current) {
    return {
      name: current,
      ...PACKAGE_MANAGER_COMMANDS[current],
    };
  }

  // Return the default package manager if no lock file is found
  return {
    name: defaultManager,
    ...PACKAGE_MANAGER_COMMANDS[defaultManager],
  };
}

/**
 * Finds the package manager from the nearest lockfile in this folder or a parent folder. A
 * workspace member keeps its lockfile at the workspace root. Returns null when no lockfile exists.
 */
export function findProjectPackageManager(cwd: string = process.cwd()): PackageManager | null {
  const packageManagers: PackageManager[] = ["pnpm", "yarn", "bun", "npm"];
  let directory = resolve(cwd);

  for (;;) {
    for (const pm of packageManagers) {
      if (LOCK_FILES[pm].some((lockFile) => existsSync(resolve(directory, lockFile)))) return pm;
    }

    const parent = path.dirname(directory);
    if (parent === directory) return null;
    directory = parent;
  }
}

/**
 * Installs the specified packages using the detected package manager
 * @param packages - Array of package names to install
 * @param pm - The package manager to use
 * @param dev - Whether to install as dev dependencies
 * @param force - Whether to force install packages
 * @remarks Runs without terminal progress so an enclosing task can own the renderer.
 */
export async function installDependencies(
  packages: string[],
  pm?: PackageManager,
  dev = false,
  force = false,
): Promise<void> {
  const packageManager = pm ?? detectPackageManager().name;
  const commands = resolveInstallDependencyCommands(packages, packageManager, dev, force);
  const offlineStoreDirectories = getOfflineStoreDirectories();
  if (!offlineStoreDirectories) {
    for (const args of commands) {
      await execa(packageManager, args);
    }
    return;
  }

  // The offline kit serves its archives from a loopback registry for this install only.
  const store = loadOfflineStore(offlineStoreDirectories);
  assertOfflinePackagesAvailable(store, packages);
  const env: NodeJS.ProcessEnv = { ...process.env };
  const runYarn = async (args: string[]) => (await execa("yarn", args, { env })).stdout;
  const yarnMajor = packageManager === "yarn" ? await detectYarnMajor(runYarn) : undefined;
  if (yarnMajor !== undefined && yarnMajor < 2)
    throw new OfflineKitError(yarnClassicOfflineMessage());
  if (packageManager === "bun") throw new OfflineKitError(bunOfflineMessage());

  const registry = await startOfflineRegistry(store);
  let interruptedExitCode: number | undefined;
  const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), "starwind-offline-"));
  try {
    Object.assign(env, getOfflinePackageManagerEnv(registry.origin));
    if (yarnMajor !== undefined) {
      Object.assign(env, await getYarnBerryIsolationEnv(runYarn, temporaryDirectory));
    }
    await withOfflineLockfileRepair(registry.origin, async (cancelSignal) => {
      for (const args of commands) {
        try {
          await execa(packageManager, args, { env, cancelSignal });
        } catch (error) {
          throw explainOfflineInstallFailure(registry.missingPackages, error) ?? error;
        } finally {
          await repairOfflineLockfiles(registry.origin);
        }
      }
    });
  } catch (error) {
    if (!(error instanceof OfflineInstallInterruptedError)) throw error;
    interruptedExitCode = error.exitCode;
  } finally {
    // Ignore further interrupts while the registry stops and the temporary folder goes away.
    const holdInterrupts = () => {};
    process.on("SIGINT", holdInterrupts);
    process.on("SIGTERM", holdInterrupts);
    try {
      await registry.close();
      await rm(temporaryDirectory, { recursive: true, force: true });
    } finally {
      process.removeListener("SIGINT", holdInterrupts);
      process.removeListener("SIGTERM", holdInterrupts);
    }
  }
  if (interruptedExitCode !== undefined) process.exit(interruptedExitCode);
}

/**
 * Installs packages while reporting progress for callers that do not own a progress renderer
 */
export async function installDependenciesWithProgress(
  packages: string[],
  pm?: PackageManager,
  dev = false,
  force = false,
): Promise<void> {
  const packageManager = pm ?? detectPackageManager().name;
  const spinner = p.spinner();
  spinner.start(`Installing dependencies with ${packageManager}...`);
  try {
    await installDependencies(packages, packageManager, dev, force);
    spinner.stop(`Dependencies installed with ${packageManager}.`);
  } catch (error) {
    spinner.stop(`Failed to install dependencies with ${packageManager}.`, 1);
    throw error;
  }
}

/**
 * pnpm refuses `pnpm add` at a workspace root unless `-w` is set. pnpm 9 refuses with any
 * `packages` glob, and pnpm 10 and newer refuse with two or more globs. With pnpm 10 and newer,
 * `-w` has no effect at the root of a settings-only `pnpm-workspace.yaml`. pnpm 9 rejects a
 * settings-only file with or without `-w`. pnpm rejects `-w` when no workspace file exists.
 * A workspace package keeps its own `package.json`, so a command run inside it never gets `-w`.
 */
export function isPnpmWorkspaceRoot(pm: PackageManager, cwd: string = process.cwd()): boolean {
  return pm === "pnpm" && existsSync(resolve(cwd, "pnpm-workspace.yaml"));
}

/**
 * Builds the install commands for the project in `cwd`. Use this for both the commands the CLI runs
 * and the commands it prints, so that both include the workspace root flag when pnpm needs it.
 */
export function resolveInstallDependencyCommands(
  packages: string[],
  pm: PackageManager,
  dev = false,
  force = false,
  cwd: string = process.cwd(),
): string[][] {
  return buildInstallDependencyCommands(packages, pm, dev, force, isPnpmWorkspaceRoot(pm, cwd));
}

/**
 * npm saves `name@1.2.3` as `^1.2.3` unless `--save-exact` is set, and that flag also freezes every
 * range in the same command. npm therefore installs a mixed list in two commands. Ranges go first
 * so an adapter finds its framework peer. pnpm, Yarn, and Bun already save each spec as written.
 */
export function buildInstallDependencyCommands(
  packages: string[],
  pm: PackageManager,
  dev = false,
  force = false,
  workspaceRoot = false,
): string[][] {
  const exactPackages = packages.filter((packageSpec) =>
    isExactPackageSpec(parsePackageSpec(packageSpec, "package dependency")),
  );
  const otherPackages = packages.filter((packageSpec) => !exactPackages.includes(packageSpec));

  if (pm !== "npm" || exactPackages.length === 0 || otherPackages.length === 0) {
    return [buildInstallDependencyArgs(packages, pm, dev, force, workspaceRoot)];
  }

  return [
    buildInstallDependencyArgs(otherPackages, pm, dev, force, workspaceRoot),
    buildInstallDependencyArgs(exactPackages, pm, dev, force, workspaceRoot),
  ];
}

/**
 * Builds one command. Set `workspaceRoot` to add pnpm's `-w` flag; other managers ignore it.
 * Use buildInstallDependencyCommands for a list that can mix exact versions
 * with ranges, because npm cannot save both correctly in one command.
 */
export function buildInstallDependencyArgs(
  packages: string[],
  pm: PackageManager,
  dev = false,
  force = false,
  workspaceRoot = false,
): string[] {
  const validatedPackages = packages.map((packageSpec) =>
    parsePackageSpec(packageSpec, "package dependency"),
  );
  const managerOptions = [
    workspaceRoot && pm === "pnpm" ? "-w" : undefined,
    dev ? (pm === "npm" || pm === "pnpm" ? "-D" : "--dev") : undefined,
    force ? "--force" : undefined,
    pm === "npm" && validatedPackages.length > 0 && validatedPackages.every(isExactPackageSpec)
      ? "--save-exact"
      : undefined,
  ].filter((option): option is string => option !== undefined);

  return [pm === "npm" ? "install" : "add", ...managerOptions, "--", ...validatedPackages];
}
