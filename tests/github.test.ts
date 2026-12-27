import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { fetchKeyFiles, fetchRepoInfo, fetchRepoTree, parseGitHubUrl } from "../src/github";
import type { FileNode } from "../src/types";
import { withFakeGitHub, type FakeRepo } from "./fixtures/fake-github";
import { shop } from "./fixtures/shop";

/** Reads the tree, then the files the scanner chooses to open. */
function openFiles(repo: FakeRepo, token?: string) {
  return withFakeGitHub(repo, async (github) => {
    const files = await fetchRepoTree("acme", "shop", "trunk", token);
    const { contents, unread, rateLimited } = await fetchKeyFiles("acme", "shop", files, token);
    return { files, contents, unread, rateLimited, opened: github.fetchedFiles(), requests: github.requests };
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
  test("says so when GitHub's limit runs out before it arrives", () =>
    withFakeGitHub({ files: {}, requestLimit: 0 }, () =>
      assert.rejects(fetchRepoTree("acme", "shop", "trunk"), /rate limit/i)
    ));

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

  test("are all accounted for when every one is read", async () => {
    const { unread, rateLimited } = await openFiles({ files: { "a.ts": "x", "empty.ts": "" } });
    assert.deepEqual(unread, []);
    assert.equal(rateLimited, false);
  });

  test("are reported, not fatal, when GitHub won't return one", async () => {
    const { contents, unread, rateLimited } = await openFiles({ files: { "gone.ts": 50, "ok.ts": "x" } });
    assert.deepEqual([...contents.keys()], ["ok.ts"]);
    assert.deepEqual(unread, ["gone.ts"]);
    assert.equal(rateLimited, false);
  });

  test("are reported when GitHub's limit runs out partway", async () => {
    // One request for the tree, then two of the four files.
    const { contents, unread, rateLimited } = await openFiles({
      files: { "a.ts": "x", "b.ts": "x", "c.ts": "x", "d.ts": "x" },
      requestLimit: 3,
    });
    assert.equal(contents.size, 2);
    assert.deepEqual(unread, ["c.ts", "d.ts"]);
    assert.equal(rateLimited, true);
  });

  test("are reported when the connection drops", async () => {
    const result = await withFakeGitHub({ files: {} }, async () => {
      globalThis.fetch = () => Promise.reject(new Error("socket hang up"));
      const file = { path: "a.ts", name: "a.ts", type: "file", size: 1, extension: ".ts", language: "TypeScript" };
      return fetchKeyFiles("acme", "shop", [file as FileNode]);
    });
    assert.deepEqual(result.unread, ["a.ts"]);
    assert.equal(result.rateLimited, false);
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
