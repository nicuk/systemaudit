/**
 * Stands in for GitHub's API so the tests need no network and no token.
 * It answers the same three requests a scan makes: repository, tree, file.
 */
export interface FakeRepo {
  /** Path to file text. A number is a file of that many bytes whose text can't be fetched. */
  files: Record<string, string | number>;
  /** Folders, which GitHub lists as entries of their own. */
  dirs?: string[];
  /** Answer the repository request with this HTTP status instead. */
  status?: number;
  /** How many requests GitHub allows before it answers "limit reached". */
  requestLimit?: number;
}

export interface FakeRequest {
  path: string;
  authorization: string | null;
}

export function fakeGitHub(repo: FakeRepo) {
  const requests: FakeRequest[] = [];

  const fetch = async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : input);
    if (url.origin !== "https://api.github.com") {
      throw new Error(`Unexpected request to ${url.origin}`);
    }
    requests.push({
      path: url.pathname,
      authorization: new Headers(init?.headers).get("authorization"),
    });

    if (requests.length > (repo.requestLimit ?? Infinity)) {
      return Response.json(
        { message: "API rate limit exceeded" },
        { status: 403, headers: { "x-ratelimit-remaining": "0" } }
      );
    }

    const base = "/repos/acme/shop";
    if (url.pathname === base) {
      if (repo.status) return Response.json({}, { status: repo.status });
      return Response.json({
        full_name: "acme/shop",
        description: "A small shop",
        language: "TypeScript",
        stargazers_count: 7,
        forks_count: 2,
        default_branch: "trunk",
        html_url: "https://github.com/acme/shop",
      });
    }

    if (url.pathname === `${base}/git/trees/trunk` && url.searchParams.get("recursive") === "1") {
      // GitHub returns the tree sorted by path.
      const tree = [
        ...(repo.dirs ?? []).map((path) => ({ path, type: "tree" })),
        ...Object.entries(repo.files).map(([path, body]) => ({
          path,
          type: "blob",
          size: typeof body === "number" ? body : Buffer.byteLength(body),
        })),
      ].sort((a, b) => (a.path < b.path ? -1 : 1));
      return Response.json({ tree, truncated: false });
    }

    const prefix = `${base}/contents/`;
    const body = url.pathname.startsWith(prefix)
      ? repo.files[url.pathname.slice(prefix.length)]
      : undefined;
    if (typeof body !== "string") return Response.json({}, { status: 404 });
    return Response.json({ encoding: "base64", content: Buffer.from(body).toString("base64") });
  };

  const fetchedFiles = () =>
    requests
      .filter((r) => r.path.includes("/contents/"))
      .map((r) => r.path.split("/contents/")[1]);

  return { fetch: fetch as typeof globalThis.fetch, requests, fetchedFiles };
}

/** Swaps in the fake for one test and puts the real fetch back afterwards. */
export async function withFakeGitHub<T>(
  repo: FakeRepo,
  run: (github: ReturnType<typeof fakeGitHub>) => Promise<T>
): Promise<T> {
  const github = fakeGitHub(repo);
  const realFetch = globalThis.fetch;
  globalThis.fetch = github.fetch;
  try {
    return await run(github);
  } finally {
    globalThis.fetch = realFetch;
  }
}
