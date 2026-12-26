import assert from "node:assert/strict";
import { describe, test } from "node:test";
import {
  buildScanResult,
  getExtension,
  getLanguage,
  isCodeFile,
  isConfigFile,
  isEntryPoint,
  isTestFile,
} from "../src/scanner/index";
import type { FileNode, RepoInfo } from "../src/types";

const repo: RepoInfo = {
  owner: "acme",
  name: "shop",
  fullName: "acme/shop",
  description: null,
  language: null,
  stars: 0,
  forks: 0,
  defaultBranch: "main",
  url: "https://github.com/acme/shop",
};

function file(path: string, size = 400): FileNode {
  return {
    path,
    name: path.split("/").pop()!,
    type: "file",
    size,
    extension: getExtension(path),
    language: getLanguage(path),
  };
}

function scan(
  paths: (string | FileNode)[],
  contents: Record<string, string> = {},
  packageData: Record<string, unknown> | null = null
) {
  const files = paths.map((p) => (typeof p === "string" ? file(p) : p));
  return buildScanResult(repo, files, new Map(Object.entries(contents)), packageData);
}

describe("languages", () => {
  test("come from the file extension, in any case", () => {
    assert.equal(getLanguage("src/app.tsx"), "TypeScript");
    assert.equal(getLanguage("MAIN.PY"), "Python");
    assert.equal(getLanguage("types.d.ts"), "TypeScript");
  });

  test("are unknown for dotfiles, bare names and new extensions", () => {
    assert.equal(getLanguage(".gitignore"), null);
    assert.equal(getLanguage("Makefile"), null);
    assert.equal(getLanguage("photo.png"), null);
  });

  test("data and documentation files are not code", () => {
    assert.equal(isCodeFile("server.go"), true);
    assert.equal(isCodeFile("package.json"), false);
    assert.equal(isCodeFile("README.md"), false);
  });
});

describe("test files", () => {
  for (const path of [
    "src/pay.test.ts",
    "src/pay.spec.js",
    "src/__tests__/pay.ts",
    "test/app.router.js",
    "tests/unit/pay.py",
    "spec/models/user_spec.rb",
    "app/test_pay.py",
    "app/pay_test.py",
    "pkg/pay_test.go",
    "conftest.py",
    "test.js",
    "src/test-utils.ts",
    "Tests/PayTests.cs",
    "src/PayTest.java",
    "e2e/pay.e2e-spec.ts",
    "src/HTTPTest.kt",
    "tests/PaySpec.hs",
    "pkg/testdata/order.go",
    "MyApp.Tests/Pay.cs",
  ]) {
    test(`${path} is one`, () => assert.equal(isTestFile(path), true));
  }

  for (const path of [
    "src/latest.ts",
    "src/contest/entry.ts",
    "src/inspector.ts",
    "docs/specification.md",
    "lib/attestation.py",
    "src/testimonials.tsx",
    "src/special-offers.ts",
    "src/Latest.java",
    "docs/api-spec.yaml",
    "tsconfig.spec.json",
  ]) {
    test(`${path} is not one`, () => assert.equal(isTestFile(path), false));
  }
});

describe("entry points and config files", () => {
  test("an entry point is matched on its whole name", () => {
    assert.equal(isEntryPoint("src/main.py"), true);
    assert.equal(isEntryPoint("src/domain.py"), false);
  });

  test("config files are found at any depth", () => {
    assert.equal(isConfigFile("package.json"), true);
    assert.equal(isConfigFile("apps/web/next.config.mjs"), true);
    assert.equal(isConfigFile("src/pay.ts"), false);
  });
});

describe("metrics", () => {
  test("count lines of code without blanks and comments", () => {
    const result = scan(["a.ts"], { "a.ts": "// note\nconst a = 1;\n\n  # odd\nexport { a };\n" });
    assert.equal(result.metrics.totalLoc, 2);
  });

  test("estimate a file that wasn't opened at 40 bytes a line", () => {
    assert.equal(scan([file("a.ts", 4000)]).metrics.totalLoc, 100);
  });

  test("group files and lines by language", () => {
    const result = scan([file("a.ts", 400), file("b.tsx", 800), file("c.py", 40), file("logo.png", 40)]);
    assert.deepEqual(result.metrics.languageBreakdown, {
      TypeScript: { files: 2, loc: 30 },
      Python: { files: 1, loc: 1 },
    });
    assert.equal(result.metrics.totalFiles, 4);
    assert.equal(result.metrics.avgFileSize, 320);
  });

  test("leave folders out of the file count", () => {
    const dir: FileNode = { path: "src", name: "src", type: "dir", size: 0, extension: null, language: null };
    assert.equal(scan([dir, "src/a.ts"]).metrics.totalFiles, 1);
  });

  test("rank the ten largest code files, with a size label", () => {
    const code = Array.from({ length: 12 }, (_, i) => file(`f${i}.ts`, (i + 1) * 2000));
    const { largestFiles } = scan([...code, file("huge.json", 90_000)]).metrics;
    assert.equal(largestFiles.length, 10);
    assert.deepEqual(
      [largestFiles[0], largestFiles[5], largestFiles[9]].map((f) => [f.path, f.loc, f.complexity]),
      [["f11.ts", 600, "high"], ["f6.ts", 350, "medium"], ["f2.ts", 150, "low"]]
    );
  });

  test("handle an empty project", () => {
    const { metrics, structure } = scan([]);
    assert.equal(metrics.totalFiles, 0);
    assert.equal(metrics.avgFileSize, 0);
    assert.equal(structure.depth, 0);
  });
});

describe("dependencies", () => {
  test("keep production and dev packages apart", () => {
    const { dependencies } = scan([], {}, {
      dependencies: { next: "16.0.0" },
      devDependencies: { vitest: "^4.0.0", tsx: "^4.0.0" },
    });
    assert.deepEqual(dependencies.production, [
      { name: "next", version: "16.0.0", type: "production", ecosystem: "npm" },
    ]);
    assert.deepEqual(dependencies.dev.map((d) => d.name), ["vitest", "tsx"]);
    assert.equal(dependencies.total, 3);
  });

  test("are empty without a package.json, or with one that lists none", () => {
    assert.equal(scan([]).dependencies.total, 0);
    assert.equal(scan([], {}, { name: "shop" }).dependencies.total, 0);
  });
});

describe("structure", () => {
  test("lists top-level folders, entry points, config and test folders", () => {
    const { structure } = scan([
      "package.json",
      "src/index.ts",
      "src/lib/pay.ts",
      "tests/pay.test.ts",
      "docs/latest/guide.md",
    ]);
    assert.deepEqual(structure, {
      depth: 3,
      topLevelDirs: ["docs", "src", "tests"],
      entryPoints: ["src/index.ts"],
      configFiles: ["package.json"],
      testDirs: ["tests"],
    });
  });
});

describe("health check", () => {
  test("every mark is off for a project with none of them", () => {
    const { healthIndicators } = scan(["src/latest.py"]);
    assert.deepEqual(Object.values(healthIndicators), Array(8).fill(false));
  });

  const cases: [string, keyof ReturnType<typeof scan>["healthIndicators"]][] = [
    ["README.md", "hasReadme"],
    ["LICENSE", "hasLicense"],
    ["LICENCE.txt", "hasLicense"],
    [".github/workflows/ci.yml", "hasCi"],
    [".gitlab-ci.yml", "hasCi"],
    [".circleci/config.yml", "hasCi"],
    ["Jenkinsfile", "hasCi"],
    ["tests/pay.py", "hasTests"],
    ["src/PayTest.java", "hasTests"],
    ["eslint.config.mjs", "hasLinter"],
    [".prettierrc", "hasLinter"],
    ["ruff.toml", "hasLinter"],
    ["tsconfig.json", "hasTypeScript"],
    ["src/pay.tsx", "hasTypeScript"],
    ["Dockerfile", "hasDocker"],
    ["docker-compose.yml", "hasDocker"],
    [".env.example", "hasEnvExample"],
  ];
  for (const [path, mark] of cases) {
    test(`${path} turns on ${mark} and nothing else`, () => {
      const on = Object.entries(scan([path]).healthIndicators)
        .filter(([, value]) => value)
        .map(([key]) => key);
      assert.deepEqual(on, [mark]);
    });
  }
});
