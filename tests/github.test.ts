import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { fetchKeyFiles, fetchRepoInfo, fetchRepoTree, parseGitHubUrl } from "../src/github";
import { withFakeGitHub, type FakeRepo } from "./fixtures/fake-github";
import { shop } from "./fixtures/shop";

/** Reads the tree, then the files the scanner chooses to open. */
function openFiles(repo: FakeRepo, token?: string) {
  return withFakeGitHub(repo, async (github) => {
    const files = await fetchRepoTree("acme", "shop", "trunk", token);
    const contents = await fetchKeyFiles("acme", "shop", files, token);
    return { files, contents, opened: github.fetchedFiles(), requests: github.requests };
  });
}

describe("repository address", () => {
  for (const address of [
    "https://github.com/acme/shop",
    "https://github.com/acme/shop.git",
    "https://github.com/acme/shop/tree/main/src",
    "https://github.com/acme/shop?tab=readme",
    "github.com/acme/shop#readme",
    "acme/shop",
  ]) {
    test(`${address} is understood`, () =>
      assert.deepEqual(parseGitHubUrl(address), { owner: "acme", name: "shop" }));
  }

  for (const address of ["", "shop", "https://gitlab.com/acme/shop", "https://github.com/acme"]) {
    test(`"${address}" is refused`, () => assert.equal(parseGitHubUrl(address), null));
  }
});

describe("repository details", () => {
  test("are read from GitHub", async () => {
    const info = await withFakeGitHub(shop, () => fetchRepoInfo("acme", "shop"));
    assert.equal(info.fullName, "acme/shop");
    assert.equal(info.defaultBranch, "trunk");
    assert.equal(info.stars, 7);
  });

  for (const [status, message] of [
    [404, /not found/i],
    [403, /rate limit/i],
    [500, /500/],
  ] as const) {
    test(`a ${status} answer is explained`, () =>
      withFakeGitHub({ files: {}, status }, () =>
        assert.rejects(fetchRepoInfo("acme", "shop"), message)
      ));
  }
});

describe("file list", () => {
  test("leaves out installed packages and build output, not look-alikes", async () => {
    const { files } = await openFiles({
      files: {
        "node_modules/next/index.js": 10,
        "apps/web/.next/server.js": 10,
        "dist/index.js": 10,
        "src/builder.ts": 10,
        "src/distance.ts": 10,
      },
    });
    assert.deepEqual(files.map((f) => f.path), ["src/builder.ts", "src/distance.ts"]);
  });

  test("marks folders as folders", async () => {
    const { files } = await openFiles({ dirs: ["src"], files: { "src/a.ts": 10 } });
    assert.deepEqual(files.map((f) => [f.path, f.type, f.language]), [
      ["src", "dir", null],
      ["src/a.ts", "file", "TypeScript"],
    ]);
  });
});

describe("files that get opened", () => {
  test("are decoded to text", async () => {
    const { contents } = await openFiles({ files: { "src/a.ts": "const price = '£5';\n" } });
    assert.equal(contents.get("src/a.ts"), "const price = '£5';\n");
  });

  test("stop at 30, with entry points before other code", async () => {
    const files: FakeRepo["files"] = { "src/deep/down/server.ts": "x" };
    for (let i = 0; i < 50; i++) files[`a${i}.ts`] = "x";
    const { opened } = await openFiles({ files });
    assert.equal(opened.length, 30);
    assert.equal(opened[0], "src/deep/down/server.ts");
  });

  test("start with the package list, README and workflows, ahead of any code", async () => {
    const files: FakeRepo["files"] = {
      "package.json": "{}",
      "docs/README.md": "x",
      ".github/workflows/ci.yml": "x",
    };
    for (let i = 0; i < 50; i++) files[`a${i}.ts`] = "x";
    const { opened } = await openFiles({ files });
    assert.deepEqual(opened.slice(0, 3), ["package.json", "docs/README.md", ".github/workflows/ci.yml"]);
  });

  test("never include one over 100 KB", async () => {
    const { opened } = await openFiles({ files: { "big.ts": "x".repeat(100_001), "ok.ts": "x" } });
    assert.deepEqual(opened, ["ok.ts"]);
  });

  test("include the root package.json, however many packages a monorepo has", async () => {
    const files: FakeRepo["files"] = { "package.json": '{"name":"root"}' };
    for (let i = 0; i < 40; i++) files[`apps/a${i}/package.json`] = "{}";
    const { contents, opened } = await openFiles({ files });
    assert.equal(opened.length, 30);
    assert.equal(contents.get("package.json"), '{"name":"root"}');
  });

  test("are skipped, not fatal, when GitHub won't return one", async () => {
    const { contents } = await openFiles({ files: { "gone.ts": 50, "ok.ts": "x" } });
    assert.deepEqual([...contents.keys()], ["ok.ts"]);
  });
});

describe("token", () => {
  test("goes on every request when there is one", async () => {
    const { requests } = await openFiles(shop, "test-token");
    assert.ok(requests.length > 1);
    assert.ok(requests.every((r) => r.authorization === "Bearer test-token"));
  });

  test("is not sent when there isn't", async () => {
    const { requests } = await openFiles(shop);
    assert.ok(requests.every((r) => r.authorization === null));
  });
});
