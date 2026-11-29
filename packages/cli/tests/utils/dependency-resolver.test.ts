import * as clackPrompts from "@clack/prompts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  type CatalogDependencyNotice,
  collectCatalogNotices,
  deferCatalogNotices,
  excludeCatalogDependencies,
  filterUninstalledDependencies,
  formatCatalogDependencyWarning,
  getInstalledVersion,
  partitionCatalogBlockedItems,
  planDependencyInstalls,
  recordCatalogSkippedComponent,
  reportCatalogSkippedComponents,
  resetCatalogDependencyWarnings,
  setCatalogNoticePackageManager,
  warnCatalogDependencies,
} from "../../src/utils/dependency-resolver.js";
import * as fs from "../../src/utils/fs.js";
import * as packageManager from "../../src/utils/package-manager.js";

vi.mock("@clack/prompts", () => ({ log: { warn: vi.fn() } }));
vi.mock("../../src/utils/fs.js");
vi.mock("../../src/utils/package-manager.js", () => ({ findProjectPackageManager: vi.fn() }));

const mockReadJsonFile = vi.mocked(fs.readJsonFile);
const mockWarn = vi.mocked(clackPrompts.log.warn);
const mockFindProjectPackageManager = vi.mocked(packageManager.findProjectPackageManager);

/**
 * Serves package.json and installed manifests. A key such as `../node_modules/x` places a copy in
 * a parent folder, as a hoisted workspace does.
 */
function mockProject(
  projectPackage: Record<string, unknown>,
  installedVersions: Record<string, string> = {},
) {
  mockReadJsonFile.mockImplementation(async (filePath: string) => {
    if (filePath === "package.json") return projectPackage;

    const location = /^(.*node_modules\/.+)\/package\.json$/.exec(filePath)?.[1];
    const version =
      location &&
      (installedVersions[location] ?? installedVersions[location.replace(/^node_modules\//, "")]);
    if (!version) throw new Error(`missing ${filePath}`);

    return { version };
  });
}

function warnings(): string[] {
  return mockWarn.mock.calls.map(([message]) => String(message));
}

describe("dependency resolver", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetCatalogDependencyWarnings();
    mockFindProjectPackageManager.mockReturnValue("pnpm");
  });

  describe("filterUninstalledDependencies", () => {
    it("returns dependencies missing from package.json", async () => {
      mockReadJsonFile.mockResolvedValue({
        dependencies: {
          react: "^18.2.0",
        },
      });

      const result = await filterUninstalledDependencies(["react@^18.0.0", "zod@^3.0.0"]);

      expect(result).toEqual(["zod@^3.0.0"]);
    });

    it("handles scoped packages by splitting on the last @", async () => {
      mockReadJsonFile.mockResolvedValue({
        dependencies: {
          "@starwind-ui/react": "^1.2.0",
        },
      });

      const result = await filterUninstalledDependencies([
        "@starwind-ui/react@^1.0.0",
        "@tabler/icons-react@^3.0.0",
      ]);

      expect(result).toEqual(["@tabler/icons-react@^3.0.0"]);
    });

    it.each(["^3", "^3.4.0", "3.6.0", "~3.6.1"])(
      "raises a declared tailwind-merge %s to the required ^3.7.0",
      async (declared) => {
        mockReadJsonFile.mockResolvedValue({ dependencies: { "tailwind-merge": declared } });

        const result = await filterUninstalledDependencies(["tailwind-merge@^3.7.0"]);

        expect(result).toEqual(["tailwind-merge@^3.7.0"]);
      },
    );

    it("keeps a declared tailwind-merge that already satisfies ^3.7.0", async () => {
      mockReadJsonFile.mockResolvedValue({ dependencies: { "tailwind-merge": "^3.8.0" } });

      const result = await filterUninstalledDependencies(["tailwind-merge@^3.7.0"]);

      expect(result).toEqual([]);
    });

    it("requires install when the installed version does not satisfy the range", async () => {
      mockReadJsonFile.mockResolvedValue({
        dependencies: {
          "@starwind-ui/react": "^1.0.0",
        },
      });

      const result = await filterUninstalledDependencies(["@starwind-ui/react@^2.0.0"]);

      expect(result).toEqual(["@starwind-ui/react@^2.0.0"]);
    });

    it("replaces a range when the requirement is an exact version", async () => {
      mockReadJsonFile.mockResolvedValue({
        dependencies: {
          "@starwind-ui/runtime": "^1.4.0",
          "@starwind-ui/vue": "0.3.0",
        },
        devDependencies: {
          "@starwind-ui/svelte": "~0.2.0",
        },
      });

      const result = await filterUninstalledDependencies([
        "@starwind-ui/runtime@1.4.0",
        "@starwind-ui/vue@0.3.0",
        "@starwind-ui/svelte@0.2.0",
      ]);

      expect(result).toEqual(["@starwind-ui/runtime@1.4.0", "@starwind-ui/svelte@0.2.0"]);
    });

    it("keeps an exact entry that satisfies a range requirement", async () => {
      mockReadJsonFile.mockResolvedValue({
        dependencies: { "@starwind-ui/runtime": "1.4.0" },
      });

      const result = await filterUninstalledDependencies(["@starwind-ui/runtime@^1.4.0"]);

      expect(result).toEqual([]);
    });

    it("treats local and workspace dependency specs as installed", async () => {
      mockReadJsonFile.mockResolvedValue({
        dependencies: {
          "@starwind-ui/astro": "link:../../packages/astro",
          "@starwind-ui/runtime": "workspace:*",
          "local-package": "file:../local-package",
        },
      });

      const result = await filterUninstalledDependencies([
        "@starwind-ui/astro@^0.1.0-beta.1",
        "@starwind-ui/runtime@^0.1.0-beta.1",
        "local-package@^1.0.0",
        "zod@^3.0.0",
      ]);

      expect(result).toEqual(["zod@^3.0.0"]);
    });

    it("resolves Vue adapter and peer requirements from normal and local package specs", async () => {
      mockReadJsonFile.mockResolvedValue({
        dependencies: {
          "@starwind-ui/vue": "workspace:*",
          vue: "^3.5.21",
          "tailwind-variants": "^1.0.0",
        },
      });

      const result = await filterUninstalledDependencies([
        "@starwind-ui/vue@*",
        "vue@>=3.5",
        "tailwind-variants@^1.0.0",
        "lucide-vue-next@^0.468.0",
      ]);

      expect(result).toEqual(["lucide-vue-next@^0.468.0"]);
    });

    it("moves an exact beta adapter to the stable fixed-group range", async () => {
      mockReadJsonFile.mockResolvedValue({
        dependencies: {
          "@starwind-ui/svelte": "0.3.0",
          "@starwind-ui/vue": "0.4.0",
        },
      });

      const result = await filterUninstalledDependencies([
        "@starwind-ui/vue@^1.6.0",
        "@starwind-ui/svelte@^1.6.0",
      ]);

      expect(result).toEqual(["@starwind-ui/vue@^1.6.0", "@starwind-ui/svelte@^1.6.0"]);
    });

    it("treats missing package.json as requiring all requested dependencies", async () => {
      mockReadJsonFile.mockRejectedValue(new Error("missing"));

      const result = await filterUninstalledDependencies(["@starwind-ui/astro@^1.0.0"]);

      expect(result).toEqual(["@starwind-ui/astro@^1.0.0"]);
    });
  });

  describe("catalog entries", () => {
    it("keeps a catalog entry whose installed version meets the range", async () => {
      mockProject(
        { dependencies: { "@starwind-ui/react": "catalog:" } },
        { "@starwind-ui/react": "1.6.2" },
      );

      const result = await filterUninstalledDependencies(["@starwind-ui/react@^1.6.0"]);

      expect(result).toEqual([]);
      expect(mockWarn).not.toHaveBeenCalled();
    });

    it("finds a copy hoisted to a parent node_modules folder", async () => {
      mockProject(
        { dependencies: { "@starwind-ui/react": "catalog:" } },
        { "../node_modules/@starwind-ui/react": "1.6.2" },
      );

      const result = await filterUninstalledDependencies(["@starwind-ui/react@^1.6.0"]);

      expect(result).toEqual([]);
      expect(mockWarn).not.toHaveBeenCalled();
      await expect(
        getInstalledVersion("@starwind-ui/react", { searchParents: true }),
      ).resolves.toBe("1.6.2");
      // A lookup for a package that is not from a catalog stays in the project folder.
      await expect(getInstalledVersion("@starwind-ui/react")).resolves.toBeNull();
    });

    it("prefers the nearest copy over a hoisted one", async () => {
      mockProject(
        {},
        { "@starwind-ui/react": "1.5.0", "../node_modules/@starwind-ui/react": "1.6.2" },
      );

      await expect(
        getInstalledVersion("@starwind-ui/react", { searchParents: true }),
      ).resolves.toBe("1.5.0");
    });

    it("reports a too old catalog version instead of installing it", async () => {
      mockProject(
        {
          dependencies: { "@starwind-ui/react": "catalog:", zod: "^3.0.0" },
          devDependencies: { "@starwind-ui/runtime": "catalog:" },
        },
        { "@starwind-ui/react": "1.5.0", "@starwind-ui/runtime": "1.5.0" },
      );

      const result = await filterUninstalledDependencies([
        "@starwind-ui/react@^1.6.0",
        "@starwind-ui/runtime@^1.6.0",
        "tailwind-merge@^3.7.0",
      ]);

      expect(result).toEqual(["tailwind-merge@^3.7.0"]);
      expect(warnings()).toEqual([
        "@starwind-ui/react 1.5.0 from your pnpm catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, then run pnpm install.",
        "@starwind-ui/runtime 1.5.0 from your pnpm catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, then run pnpm install.",
      ]);
    });

    it("gives a different notice when no installed copy can be found", async () => {
      mockProject({ dependencies: { "@starwind-ui/vue": "catalog:", clsx: "catalog:" } });

      const result = await filterUninstalledDependencies(["@starwind-ui/vue@^1.6.0", "clsx"]);

      expect(result).toEqual([]);
      expect(warnings()).toEqual([
        "Starwind could not find the installed version of @starwind-ui/vue. Make sure your pnpm catalog has a version that matches ^1.6.0, then run pnpm install.",
        "Starwind could not find the installed version of clsx. Make sure your pnpm catalog lists it, then run pnpm install.",
      ]);
    });

    it("names a named catalog", async () => {
      mockProject(
        { dependencies: { "@starwind-ui/react": "catalog:react", react: "catalog:default" } },
        { "@starwind-ui/react": "1.4.0", react: "18.3.1" },
      );

      const plan = await planDependencyInstalls(["@starwind-ui/react@^1.6.0", "react@^19.0.0"]);

      expect(plan).toEqual({
        catalogNotices: [
          {
            catalog: "react",
            installedVersion: "1.4.0",
            name: "@starwind-ui/react",
            range: "^1.6.0",
            state: "outdated",
          },
          {
            catalog: null,
            installedVersion: "18.3.1",
            name: "react",
            range: "^19.0.0",
            state: "outdated",
          },
        ],
        catalogPackages: ["@starwind-ui/react", "react"],
        dependenciesToInstall: [],
      });
      expect(formatCatalogDependencyWarning(plan.catalogNotices[0]!, "pnpm")).toBe(
        '@starwind-ui/react 1.4.0 from the pnpm catalog "react" is too old. Set it to a version that matches ^1.6.0 in that catalog, then run pnpm install.',
      );
      expect(mockWarn).not.toHaveBeenCalled();
    });

    it.each([
      [
        "an explicit Yarn choice",
        "yarn",
        null,
        "@starwind-ui/react 1.5.0 from your yarn catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, then run yarn install.",
      ],
      [
        "a detected Bun project",
        undefined,
        "bun",
        "@starwind-ui/react 1.5.0 from your bun catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, then run bun install.",
      ],
      [
        "npm, which has no catalogs",
        "npm",
        null,
        "@starwind-ui/react 1.5.0 from your catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, then run your install command.",
      ],
      [
        "an unknown package manager",
        undefined,
        null,
        "@starwind-ui/react 1.5.0 from your catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, then run your install command.",
      ],
    ] as const)("names the package manager for %s", async (_case, explicit, detected, text) => {
      mockFindProjectPackageManager.mockReturnValue(detected);
      mockProject(
        { dependencies: { "@starwind-ui/react": "catalog:" } },
        { "@starwind-ui/react": "1.5.0" },
      );

      await filterUninstalledDependencies(["@starwind-ui/react@^1.6.0"], explicit);

      expect(warnings()).toEqual([text]);
    });

    it("finds a catalog entry that another section lists with a plain version", async () => {
      mockProject(
        {
          dependencies: { "@starwind-ui/react": "catalog:" },
          devDependencies: { "@starwind-ui/react": "^1.6.0" },
        },
        { "@starwind-ui/react": "1.5.0" },
      );

      const result = await filterUninstalledDependencies(["@starwind-ui/react@^1.6.0"]);

      expect(result).toEqual([]);
      expect(warnings()).toHaveLength(1);
    });

    it("finds a catalog entry in optionalDependencies", async () => {
      mockProject(
        { optionalDependencies: { "@starwind-ui/react": "catalog:" } },
        { "@starwind-ui/react": "1.5.0" },
      );

      const result = await filterUninstalledDependencies(["@starwind-ui/react@^1.6.0"]);

      expect(result).toEqual([]);
      expect(warnings()).toHaveLength(1);
    });

    it("lets an explicit -m choice win over the lockfile", async () => {
      setCatalogNoticePackageManager("yarn");
      mockProject(
        { dependencies: { "@starwind-ui/react": "catalog:" } },
        { "@starwind-ui/react": "1.5.0" },
      );

      await filterUninstalledDependencies(["@starwind-ui/react@^1.6.0"]);

      expect(warnings()).toEqual([
        "@starwind-ui/react 1.5.0 from your yarn catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, then run yarn install.",
      ]);
    });

    it("treats a prerelease outside the range as too old", async () => {
      mockProject(
        { dependencies: { "@starwind-ui/react": "catalog:" } },
        { "@starwind-ui/react": "1.7.0-beta.1" },
      );

      const plan = await planDependencyInstalls(["@starwind-ui/react@^1.6.0"]);

      expect(plan.catalogNotices).toEqual([
        expect.objectContaining({ installedVersion: "1.7.0-beta.1", state: "unsupported" }),
      ]);
    });

    it("accepts a newer version for init's exact floor only", async () => {
      mockProject(
        { dependencies: { "@starwind-ui/astro": "catalog:" } },
        { "@starwind-ui/astro": "1.7.0" },
      );

      await expect(
        planDependencyInstalls(["@starwind-ui/astro@1.6.0"], { acceptNewerExactVersions: true }),
      ).resolves.toMatchObject({ catalogNotices: [], dependenciesToInstall: [] });
      await expect(planDependencyInstalls(["@starwind-ui/astro@1.6.0"])).resolves.toMatchObject({
        catalogNotices: [{ state: "unsupported" }],
      });
    });

    it("reports a version above the supported range", async () => {
      mockProject(
        { dependencies: { "@astrojs/react": "catalog:" } },
        { "@astrojs/react": "6.0.2" },
      );

      const result = await filterUninstalledDependencies(["@astrojs/react@^5.0.7"]);

      expect(result).toEqual([]);
      expect(warnings()).toEqual([
        "@astrojs/react 6.0.2 from your pnpm catalog does not match ^5.0.7. Set it to a version that matches ^5.0.7 in your catalog, then run pnpm install.",
      ]);
    });

    it("prints one notice per package with the highest required version", async () => {
      mockProject(
        { dependencies: { "@starwind-ui/astro": "catalog:" } },
        { "@starwind-ui/astro": "1.5.0" },
      );

      // Init asks for the exact adapter version and defers its notice inside add.
      deferCatalogNotices(
        (await planDependencyInstalls(["@starwind-ui/astro@1.6.0"])).catalogNotices,
      );
      // The component install asks for a higher range.
      await filterUninstalledDependencies(["@starwind-ui/astro@^1.7.0"]);
      await filterUninstalledDependencies(["@starwind-ui/astro@^1.6.0"]);

      expect(warnings()).toEqual([
        "@starwind-ui/astro 1.5.0 from your pnpm catalog is too old. Set it to a version that matches ^1.7.0 in your catalog, then run pnpm install.",
      ]);
    });

    it("prints a second notice only when a later requirement asks for more", async () => {
      mockProject(
        { dependencies: { "@starwind-ui/astro": "catalog:" } },
        { "@starwind-ui/astro": "1.5.0" },
      );

      await filterUninstalledDependencies(["@starwind-ui/astro@1.6.0"]);
      await filterUninstalledDependencies(["@starwind-ui/astro@^1.6.0"]);
      await filterUninstalledDependencies(["@starwind-ui/astro@^1.7.0"]);

      expect(warnings()).toEqual([
        "@starwind-ui/astro 1.5.0 from your pnpm catalog is too old. Set it to a version that matches 1.6.0 in your catalog, then run pnpm install.",
        "@starwind-ui/astro 1.5.0 from your pnpm catalog is too old. Set it to a version that matches ^1.7.0 in your catalog, then run pnpm install.",
      ]);
    });

    it("still replaces tags, wildcards, and other majors", async () => {
      mockProject({
        dependencies: {
          "@starwind-ui/astro": "latest",
          "@starwind-ui/react": "^0.9.0",
          "@starwind-ui/runtime": "*",
          "@starwind-ui/vue": "^2.0.0",
        },
      });

      const result = await filterUninstalledDependencies([
        "@starwind-ui/astro@^1.6.0",
        "@starwind-ui/react@^1.6.0",
        "@starwind-ui/runtime@^1.6.0",
        "@starwind-ui/vue@^1.6.0",
      ]);

      expect(result).toEqual([
        "@starwind-ui/astro@^1.6.0",
        "@starwind-ui/react@^1.6.0",
        "@starwind-ui/runtime@^1.6.0",
        "@starwind-ui/vue@^1.6.0",
      ]);
      expect(mockWarn).not.toHaveBeenCalled();
    });
  });

  describe("excludeCatalogDependencies", () => {
    it("removes catalog entries and keeps the other entries unchecked", async () => {
      mockProject(
        { dependencies: { tailwindcss: "catalog:", "tailwind-merge": "^3.7.0" } },
        { tailwindcss: "4.1.0" },
      );

      await expect(
        excludeCatalogDependencies(["tailwindcss@^4", "tailwind-merge@^3.7.0", "zod@^3"]),
      ).resolves.toEqual({
        catalogNotices: [],
        dependencies: ["tailwind-merge@^3.7.0", "zod@^3"],
      });
    });
  });

  describe("components that need a newer catalog version", () => {
    const outdated: CatalogDependencyNotice = {
      catalog: null,
      installedVersion: "1.5.0",
      name: "@starwind-ui/react",
      range: "^1.6.0",
      state: "outdated",
    };

    it("skips only the components that need the too old package", async () => {
      mockProject(
        { dependencies: { "@starwind-ui/react": "catalog:", clsx: "catalog:" } },
        { "@starwind-ui/react": "1.5.0" },
      );
      const items = [
        { name: "button", requirements: [{ name: "@starwind-ui/react", range: "^1.6.0" }] },
        { name: "dialog", requirements: [{ name: "@starwind-ui/react", range: "^1.6.0" }] },
        { name: "plain", requirements: [{ name: "clsx", range: "^2.0.0" }] },
      ];

      const partition = await partitionCatalogBlockedItems(items, {
        getName: (item) => item.name,
        getRequirements: (item) => item.requirements,
      });

      expect(partition.retained.map((item) => item.name)).toEqual(["plain"]);
      expect(partition.blocked).toEqual([
        {
          item: items[0],
          notice: outdated,
          reason: "@starwind-ui/react 1.5.0 from your catalog is older than ^1.6.0",
        },
        {
          item: items[1],
          notice: outdated,
          reason: "@starwind-ui/react 1.5.0 from your catalog is older than ^1.6.0",
        },
      ]);
      expect(partition.catalogPackages).toEqual(new Set(["@starwind-ui/react", "clsx"]));

      mockWarn.mockClear();
      reportCatalogSkippedComponents("pnpm");

      expect(warnings()).toEqual([
        "Starwind skipped button, dialog because @starwind-ui/react 1.5.0 from your pnpm catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, run pnpm install, then run this command again.",
      ]);
    });

    it("keeps components whose too old catalog package is not a Starwind package", async () => {
      mockProject(
        { dependencies: { "tailwind-merge": "catalog:" } },
        { "tailwind-merge": "3.6.0" },
      );
      const items = [
        { name: "button", requirements: [{ name: "tailwind-merge", range: "^3.7.0" }] },
      ];

      const partition = await partitionCatalogBlockedItems(items, {
        getName: (item) => item.name,
        getRequirements: (item) => item.requirements,
      });

      expect(partition).toEqual({
        blocked: [],
        catalogPackages: new Set(["tailwind-merge"]),
        retained: items,
      });
      await expect(filterUninstalledDependencies(["tailwind-merge@^3.7.0"])).resolves.toEqual([]);
      expect(warnings()).toEqual([
        "tailwind-merge 3.6.0 from your pnpm catalog is too old. Set it to a version that matches ^3.7.0 in your catalog, then run pnpm install.",
      ]);
    });

    it("blocks only the components whose own requirement the catalog version fails", async () => {
      mockProject(
        { dependencies: { "@starwind-ui/runtime": "catalog:" } },
        { "@starwind-ui/runtime": "1.5.0" },
      );
      const items = [
        { name: "accordion", requirements: [{ name: "@starwind-ui/runtime", range: "^1.5.0" }] },
        { name: "dialog", requirements: [{ name: "@starwind-ui/runtime", range: "^1.6.0" }] },
      ];

      const partition = await partitionCatalogBlockedItems(items, {
        getName: (item) => item.name,
        getRequirements: (item) => item.requirements,
      });

      expect(partition.retained.map((item) => item.name)).toEqual(["accordion"]);
      expect(partition.blocked.map(({ item }) => item.name)).toEqual(["dialog"]);
    });

    it("prints one notice per package for a command that collects", () => {
      collectCatalogNotices();
      warnCatalogDependencies([{ ...outdated, range: "^1.5.0", state: "unverified" }]);
      warnCatalogDependencies([outdated]);

      expect(mockWarn).not.toHaveBeenCalled();
      reportCatalogSkippedComponents();

      expect(warnings()).toEqual([
        "@starwind-ui/react 1.5.0 from your pnpm catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, then run pnpm install.",
      ]);
    });

    it("prints only the skipped list for a package that skipped components", () => {
      collectCatalogNotices();
      warnCatalogDependencies([outdated]);
      recordCatalogSkippedComponent(outdated, "button");
      reportCatalogSkippedComponents();

      expect(warnings()).toEqual([
        "Starwind skipped button because @starwind-ui/react 1.5.0 from your pnpm catalog is too old. Set it to a version that matches ^1.6.0 in your catalog, run pnpm install, then run this command again.",
      ]);
    });

    it("keeps the sections a project without catalogs has always used", async () => {
      mockProject(
        {
          dependencies: { "@starwind-ui/runtime": "^1.5.0" },
          optionalDependencies: { clsx: "^2.1.0" },
        },
        { "../node_modules/@starwind-ui/runtime": "1.6.0" },
      );

      const result = await filterUninstalledDependencies([
        "clsx@^2.0.0",
        "@starwind-ui/runtime@^1.6.0",
      ]);

      expect(result).toEqual(["clsx@^2.0.0", "@starwind-ui/runtime@^1.6.0"]);
      expect(mockWarn).not.toHaveBeenCalled();
    });

    it("keeps components whose catalog version is only unverified", async () => {
      mockProject({ dependencies: { "@starwind-ui/react": "catalog:" } });

      const partition = await partitionCatalogBlockedItems(
        [{ name: "button", requirements: [{ name: "@starwind-ui/react", range: "^1.6.0" }] }],
        {
          getName: (item) => item.name,
          getRequirements: (item) => item.requirements,
        },
      );

      expect(partition.blocked).toEqual([]);
      expect(partition.retained).toHaveLength(1);
      expect(warnings()).toEqual([
        "Starwind could not find the installed version of @starwind-ui/react. Make sure your pnpm catalog has a version that matches ^1.6.0, then run pnpm install.",
      ]);
    });

    it("prints deferred notices once when the skip report runs", () => {
      deferCatalogNotices([outdated]);
      reportCatalogSkippedComponents("pnpm");
      warnCatalogDependencies([outdated], "pnpm");

      expect(warnings()).toHaveLength(1);
    });
  });
});
