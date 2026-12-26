import type { FakeRepo } from "./fake-github";

/** A small project with a known answer for every line the scanner prints. */
export const shop: FakeRepo = {
  dirs: ["src", "node_modules"],
  files: {
    "README.md": "# Shop\n\nSells things.\n",
    "LICENSE": "MIT",
    "package.json": JSON.stringify({
      dependencies: { next: "16.0.0", stripe: "^20.0.0" },
      devDependencies: { vitest: "^4.0.0" },
    }),
    // Three lines of code: the comment and the blank line don't count.
    "src/index.ts": "// Entry\nimport { pay } from './pay';\n\npay();\nexport {};\n",
    "src/pay.test.ts": "test('pays', () => {});\n",
    ".github/workflows/ci.yml": "name: CI\n",
    // Too big to open, so its line count is estimated at 40 bytes a line.
    "src/generated.ts": 120_000,
    // Installed packages are never part of the project.
    "node_modules/next/index.js": "module.exports = {};\n",
  },
};
