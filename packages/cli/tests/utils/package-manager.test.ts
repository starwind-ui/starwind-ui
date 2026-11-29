import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { execa } from "execa";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  buildInstallDependencyArgs,
  buildInstallDependencyCommands,
  detectPackageManager,
  findProjectPackageManager,
  installDependencies,
  installDependenciesWithProgress,
  isPnpmWorkspaceRoot,
  resolveInstallDependencyCommands,
} from "../../src/utils/package-manager.js";
import { isExactPackageSpec, parsePackageSpec } from "../../src/utils/package-spec.js";

const mockSpinner = vi.hoisted(() => ({
  message: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
}));

vi.mock("@clack/prompts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@clack/prompts")>()),
  spinner: vi.fn(() => mockSpinner),
}));
vi.mock("execa", () => ({
  execa: vi.fn(),
}));

const mockExeca = vi.mocked(execa);

describe("registry package specs", () => {
  it.each([
    "react",
    "@starwind-ui/react",
    "react@18.3.1",
    "react@^18.0.0",
    "react@>=18",
    "react@>=18 <20",
    "react@~18.2.0",
    "react@18.x",
    "react@next",
    "@starwind-ui/react@^0.1.0-beta.1",
  ])("accepts registry package spec %s", (value) => {
    expect(parsePackageSpec(value, "test package")).toBe(value);
  });

  it.each([
    "",
    "--global",
    "-D",
    "React",
    "@Scope/name",
    "@scope/Name",
    " react",
    "react ",
    "react\t@^18.0.0",
    "react\n--global",
    "@scope",
    "@scope/",
    "@/name",
    "@scope/name/child",
    "../react",
    "https://registry.example/react.tgz",
    "git+https://example.com/react.git",
    "git@github.com:example/react.git",
    "file:../react",
    "workspace:^",
    "npm:react",
    "preact-compat@npm:preact",
  ])("rejects unsafe or unsupported package spec %s", (value) => {
    expect(() => parsePackageSpec(value, "test package")).toThrow(/test package/i);
  });
});

describe("package manager dependency arguments", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockExeca.mockResolvedValue({} as Awaited<ReturnType<typeof execa>>);
  });

  it.each([
    ["npm", ["install", "-D", "--force", "--", "react@^18.0.0", "zod@next"]],
    ["pnpm", ["add", "-D", "--force", "--", "react@^18.0.0", "zod@next"]],
    ["yarn", ["add", "--dev", "--force", "--", "react@^18.0.0", "zod@next"]],
    ["bun", ["add", "--dev", "--force", "--", "react@^18.0.0", "zod@next"]],
  ] as const)("builds separated %s arguments", (packageManager, expected) => {
    expect(
      buildInstallDependencyArgs(["react@^18.0.0", "zod@next"], packageManager, true, true),
    ).toEqual(expected);
  });

  it("places the terminator before packages without optional manager flags", () => {
    expect(buildInstallDependencyArgs(["react"], "npm")).toEqual(["install", "--", "react"]);
  });

  it("saves an exact npm requirement exactly", () => {
    expect(buildInstallDependencyArgs(["@starwind-ui/vue@0.3.0"], "npm")).toEqual([
      "install",
      "--save-exact",
      "--",
      "@starwind-ui/vue@0.3.0",
    ]);
  });

  it.each(["pnpm", "yarn", "bun"] as const)(
    "leaves %s without an exact flag because it keeps the written version",
    (packageManager) => {
      expect(buildInstallDependencyArgs(["@starwind-ui/vue@0.3.0"], packageManager)).toEqual([
        "add",
        "--",
        "@starwind-ui/vue@0.3.0",
      ]);
    },
  );

  it("keeps ranges out of the npm exact command when a list mixes both", () => {
    expect(
      buildInstallDependencyCommands(
        ["@starwind-ui/vue@0.3.0", "vue@>=3.5", "@starwind-ui/runtime@1.4.0", "zod"],
        "npm",
        true,
        true,
      ),
    ).toEqual([
      ["install", "-D", "--force", "--", "vue@>=3.5", "zod"],
      [
        "install",
        "-D",
        "--force",
        "--save-exact",
        "--",
        "@starwind-ui/vue@0.3.0",
        "@starwind-ui/runtime@1.4.0",
      ],
    ]);
  });

  it.each([
    ["npm", "install", ["react@^18.0.0"]],
    ["npm", "install", []],
    ["pnpm", "add", ["@starwind-ui/vue@0.3.0", "vue@>=3.5"]],
    ["yarn", "add", ["@starwind-ui/vue@0.3.0", "vue@>=3.5"]],
    ["bun", "add", ["@starwind-ui/vue@0.3.0", "vue@>=3.5"]],
  ] as const)("uses one %s command for %# specs that need no split", (pm, verb, packages) => {
    expect(buildInstallDependencyCommands([...packages], pm)).toEqual([[verb, "--", ...packages]]);
  });

  it("runs npm range and exact commands in order", async () => {
    await installDependencies(["@starwind-ui/vue@0.3.0", "vue@>=3.5"], "npm");

    expect(mockExeca.mock.calls).toEqual([
      ["npm", ["install", "--", "vue@>=3.5"]],
      ["npm", ["install", "--save-exact", "--", "@starwind-ui/vue@0.3.0"]],
    ]);
  });

  it.each([
    ["@starwind-ui/vue@0.3.0", true],
    ["react@1.0.0-beta.1", true],
    ["@starwind-ui/vue", false],
    ["react", false],
    ["react@^18.0.0", false],
    ["react@18.x", false],
    ["react@>=18 <20", false],
    ["react@next", false],
  ])("classifies %s as exact: %s", (packageSpec, expected) => {
    expect(isExactPackageSpec(parsePackageSpec(packageSpec))).toBe(expected);
  });

  it("passes the separated arguments to execa", async () => {
    // The root Vitest run starts in the monorepo root, which holds a pnpm-workspace.yaml file.
    const cwd = mkdtempSync(join(tmpdir(), "starwind-install-dependencies-args-"));
    const cwdSpy = vi.spyOn(process, "cwd").mockReturnValue(cwd);

    try {
      await installDependencies(["react@^18.0.0"], "pnpm", true, true);

      expect(mockExeca).toHaveBeenCalledWith("pnpm", [
        "add",
        "-D",
        "--force",
        "--",
        "react@^18.0.0",
      ]);
    } finally {
      cwdSpy.mockRestore();
      rmSync(cwd, { recursive: true, force: true });
    }
  });

  it("shows installation progress for the selected package manager", async () => {
    await installDependenciesWithProgress(["react@^18.0.0"], "pnpm");

    expect(mockSpinner.start).toHaveBeenCalledWith("Installing dependencies with pnpm...");
    expect(mockSpinner.stop).toHaveBeenCalledWith("Dependencies installed with pnpm.");
  });

  it("reports failed installation progress and preserves the subprocess error", async () => {
    const installError = new Error("pnpm failed with detailed output");
    mockExeca.mockRejectedValueOnce(installError);

    await expect(installDependenciesWithProgress(["react@^18.0.0"], "pnpm")).rejects.toBe(
      installError,
    );

    expect(mockSpinner.stop).toHaveBeenCalledWith("Failed to install dependencies with pnpm.", 1);
  });

  it("uses the project lockfile when no package manager is provided", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "starwind-install-dependencies-pnpm-"));
    writeFileSync(join(cwd, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");
    const cwdSpy = vi.spyOn(process, "cwd").mockReturnValue(cwd);
    vi.stubEnv("npm_config_user_agent", "npm/11.0.0 node/v24.0.0");

    try {
      await installDependencies(["react@^18.0.0"], undefined);

      expect(mockExeca).toHaveBeenCalledWith("pnpm", ["add", "--", "react@^18.0.0"]);
    } finally {
      cwdSpy.mockRestore();
      vi.unstubAllEnvs();
      rmSync(cwd, { recursive: true, force: true });
    }
  });

  it("uses an explicit package manager instead of the project lockfile", async () => {
    const cwd = mkdtempSync(join(tmpdir(), "starwind-install-dependencies-override-"));
    writeFileSync(join(cwd, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");
    const cwdSpy = vi.spyOn(process, "cwd").mockReturnValue(cwd);

    try {
      await installDependencies(["react@^18.0.0"], "npm");

      expect(mockExeca).toHaveBeenCalledWith("npm", ["install", "--", "react@^18.0.0"]);
    } finally {
      cwdSpy.mockRestore();
      rmSync(cwd, { recursive: true, force: true });
    }
  });

  it.each(["--global", "-D", "file:../react", "react@npm:preact"])(
    "rejects unsafe direct package argument %s before execution",
    async (value) => {
      await expect(installDependencies([value], "npm")).rejects.toThrow(/package/i);
      expect(mockExeca).not.toHaveBeenCalled();
    },
  );
});

describe("pnpm workspace root installs", () => {
  let root: string;

  beforeEach(() => {
    vi.clearAllMocks();
    root = mkdtempSync(join(tmpdir(), "starwind-pnpm-workspace-"));
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  function writeWorkspace(contents: string) {
    writeFileSync(join(root, "pnpm-workspace.yaml"), contents);
  }

  it("adds -w at the root of a workspace with package globs", () => {
    writeWorkspace('packages:\n  - "apps/*"\n  - "packages/*"\n');

    expect(isPnpmWorkspaceRoot("pnpm", root)).toBe(true);
    expect(resolveInstallDependencyCommands(["clsx"], "pnpm", false, false, root)).toEqual([
      ["add", "-w", "--", "clsx"],
    ]);
    expect(resolveInstallDependencyCommands(["clsx"], "pnpm", true, true, root)).toEqual([
      ["add", "-w", "-D", "--force", "--", "clsx"],
    ]);
  });

  it("adds -w at the root of a settings-only workspace file, where pnpm accepts it", () => {
    writeWorkspace("onlyBuiltDependencies:\n  - esbuild\n");

    expect(resolveInstallDependencyCommands(["clsx"], "pnpm", false, false, root)).toEqual([
      ["add", "-w", "--", "clsx"],
    ]);
  });

  it("leaves -w out inside a workspace package", () => {
    writeWorkspace('packages:\n  - "apps/*"\n');
    const app = join(root, "apps", "web");
    mkdirSync(app, { recursive: true });

    expect(isPnpmWorkspaceRoot("pnpm", app)).toBe(false);
    expect(resolveInstallDependencyCommands(["clsx"], "pnpm", false, false, app)).toEqual([
      ["add", "--", "clsx"],
    ]);
  });

  it("leaves -w out when the project has no workspace file", () => {
    expect(isPnpmWorkspaceRoot("pnpm", root)).toBe(false);
    expect(resolveInstallDependencyCommands(["clsx"], "pnpm", false, false, root)).toEqual([
      ["add", "--", "clsx"],
    ]);
  });

  it.each([
    ["npm", [["install", "--", "clsx"]]],
    ["yarn", [["add", "--", "clsx"]]],
    ["bun", [["add", "--", "clsx"]]],
  ] as const)("keeps %s commands unchanged next to a pnpm workspace file", (pm, expected) => {
    writeWorkspace('packages:\n  - "apps/*"\n');

    expect(isPnpmWorkspaceRoot(pm, root)).toBe(false);
    expect(resolveInstallDependencyCommands(["clsx"], pm, false, false, root)).toEqual(expected);
    expect(buildInstallDependencyArgs(["clsx"], pm, false, false, true)).toEqual(expected[0]);
  });

  it("adds -w once to a pnpm list that mixes exact versions and ranges", () => {
    expect(
      buildInstallDependencyCommands(["react@^18.0.0", "clsx@2.1.1"], "pnpm", false, false, true),
    ).toEqual([["add", "-w", "--", "react@^18.0.0", "clsx@2.1.1"]]);
  });

  it("runs pnpm with -w from the workspace root", async () => {
    writeWorkspace('packages:\n  - "apps/*"\n  - "packages/*"\n');
    const cwdSpy = vi.spyOn(process, "cwd").mockReturnValue(root);

    try {
      await installDependencies(["clsx"], "pnpm");

      expect(mockExeca).toHaveBeenCalledWith("pnpm", ["add", "-w", "--", "clsx"]);
    } finally {
      cwdSpy.mockRestore();
    }
  });
});

describe("package manager detection", () => {
  it("prefers the project lockfile over the invoking package manager", () => {
    const cwd = mkdtempSync(join(tmpdir(), "starwind-package-manager-pnpm-"));
    writeFileSync(join(cwd, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n");
    vi.stubEnv("npm_config_user_agent", "npm/11.0.0 node/v24.0.0");

    expect(detectPackageManager({ cwd }).name).toBe("pnpm");

    vi.unstubAllEnvs();
    rmSync(cwd, { recursive: true, force: true });
  });

  it.each(["bun.lock", "bun.lockb"])("detects a Bun project from %s", (lockFile) => {
    const cwd = mkdtempSync(join(tmpdir(), "starwind-package-manager-bun-"));
    writeFileSync(join(cwd, lockFile), "");
    vi.stubEnv("npm_config_user_agent", "npm/11.0.0 node/v24.0.0");

    expect(detectPackageManager({ cwd }).name).toBe("bun");

    vi.unstubAllEnvs();
    rmSync(cwd, { recursive: true, force: true });
  });

  it("detects Bun from a user agent that also names npm", () => {
    const cwd = mkdtempSync(join(tmpdir(), "starwind-package-manager-bun-agent-"));
    vi.stubEnv("npm_config_user_agent", "bun/1.4.4 npm/? node/v24.0.0 darwin arm64");

    expect(detectPackageManager({ cwd }).name).toBe("bun");

    vi.unstubAllEnvs();
    rmSync(cwd, { recursive: true, force: true });
  });

  it("uses the invoking package manager when the project has no lockfile", () => {
    const cwd = mkdtempSync(join(tmpdir(), "starwind-package-manager-unlocked-"));
    vi.stubEnv("npm_config_user_agent", "yarn/4.9.0 npm/? node/v24.0.0");

    expect(detectPackageManager({ cwd }).name).toBe("yarn");

    vi.unstubAllEnvs();
    rmSync(cwd, { recursive: true, force: true });
  });
});

describe("findProjectPackageManager", () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "starwind-find-pm-"));
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("finds the lockfile at a workspace root above the app", () => {
    const app = join(root, "apps", "web");
    mkdirSync(app, { recursive: true });
    writeFileSync(join(root, "pnpm-lock.yaml"), "", "utf-8");

    expect(findProjectPackageManager(app)).toBe("pnpm");
  });

  it("prefers the nearest lockfile", () => {
    const app = join(root, "app");
    mkdirSync(app, { recursive: true });
    writeFileSync(join(root, "pnpm-lock.yaml"), "", "utf-8");
    writeFileSync(join(app, "bun.lock"), "", "utf-8");

    expect(findProjectPackageManager(app)).toBe("bun");
  });
});
