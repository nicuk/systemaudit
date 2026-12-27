import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const workDir = mkdtempSync(join(tmpdir(), "systemaudit-"));
after(() => rmSync(workDir, { recursive: true, force: true }));

/** Runs the real command in an empty folder, with GitHub's answers faked. */
function run(args: string[], env: Record<string, string> = {}) {
  return spawnSync(
    process.execPath,
    ["--import", import.meta.resolve("tsx"), join(root, "tests/fixtures/run-cli.ts"), ...args],
    { cwd: workDir, encoding: "utf8", env: { ...process.env, ...env } }
  );
}

describe("the scan command", () => {
  test("prints the report", () => {
    const { status, stdout, stderr } = run(["https://github.com/acme/shop"]);
    assert.equal(status, 0, stderr);
    assert.match(stdout, /Files:\s+7\n/);
    // Counted: 3 in index.ts and 1 each in the test, README, package.json and ci.yml.
    // Estimated: 3000 for generated.ts, 0 for the 3-byte LICENSE.
    assert.match(stdout, /Lines of Code: 3,007\n/);
    assert.match(stdout, /Dependencies:\s+3\n/);
    assert.match(stdout, /✓ README\s+✓ License\s+✓ CI\/CD/);
    assert.match(stdout, /✓ Tests\s+✗ Linter\s+✓ TypeScript/);
    assert.match(stdout, /✗ Docker\s+✗ Env Example/);
    assert.match(stdout, /src\/generated\.ts\s+3000 LOC\s+\[high\]/);
    assert.deepEqual(readdirSync(workDir), []);
    assert.match(stdout, /Scan complete\./);
    assert.equal(stderr, "");
  });

  test("warns when GitHub's limit cuts the scan short", () => {
    // Two requests for the repository and its tree, and none left for the files.
    const { status, stdout, stderr } = run(["acme/shop", "--json"], {
      FAKE_GITHUB_LIMIT: "2",
      GITHUB_TOKEN: "",
    });
    assert.equal(status, 0, stderr);
    assert.match(stdout, /Dependencies:\s+unknown \(package\.json wasn't read\)\n/);
    assert.match(stdout, /Scan cut short\./);
    assert.match(stderr, /INCOMPLETE SCAN: 5 of 5 files couldn't be read/);
    assert.match(stderr, /hourly limit ran out/);
    assert.match(stderr, /GITHUB_TOKEN/);
    const saved = JSON.parse(readFileSync(join(workDir, "scan-acme-shop.json"), "utf8"));
    assert.equal(saved.unreadFiles.length, 5);
    assert.ok(saved.unreadFiles.includes("package.json"));
  });

  test("saves the same result as JSON with --json", () => {
    const { status, stderr } = run(["acme/shop", "--json"]);
    assert.equal(status, 0, stderr);
    const saved = JSON.parse(readFileSync(join(workDir, "scan-acme-shop.json"), "utf8"));
    assert.equal(saved.repo.fullName, "acme/shop");
    assert.equal(saved.metrics.totalFiles, 7);
    assert.equal(saved.dependencies.total, 3);
    assert.deepEqual(saved.unreadFiles, []);
  });

  test("explains itself and fails without an address", () => {
    const { status, stderr } = run([]);
    assert.equal(status, 1);
    assert.match(stderr, /Usage:/);
  });

  test("fails on an address that isn't GitHub's", () => {
    const { status, stderr } = run(["https://gitlab.com/acme/shop"]);
    assert.equal(status, 1);
    assert.match(stderr, /Invalid GitHub URL/);
  });

  test("fails with GitHub's reason when the repository is missing", () => {
    const { status, stderr } = run(["acme/shop"], { FAKE_GITHUB_STATUS: "404" });
    assert.equal(status, 1);
    assert.match(stderr, /Error: Repository not found/);
  });
});
