// Starts the real command with GitHub's answers faked, so cli.test.ts runs offline.
import { fakeGitHub } from "./fake-github";
import { shop } from "./shop";

const status = Number(process.env.FAKE_GITHUB_STATUS) || undefined;
globalThis.fetch = fakeGitHub({ ...shop, status }).fetch;

await import("../../src/cli");
