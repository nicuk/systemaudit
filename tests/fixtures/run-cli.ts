// Starts the real command with GitHub's answers faked, so cli.test.ts runs offline.
import { fakeGitHub } from "./fake-github";
import { shop } from "./shop";

const status = Number(process.env.FAKE_GITHUB_STATUS) || undefined;
const requestLimit = Number(process.env.FAKE_GITHUB_LIMIT) || undefined;
globalThis.fetch = fakeGitHub({ ...shop, status, requestLimit }).fetch;

await import("../../src/cli");
