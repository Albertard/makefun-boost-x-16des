// Boost X daily 20261216-2000 entry program.
// Validates POSTS.json (1-4 distinct X status URLs from one account)
// and writes a deterministic receipt. Node 22, standard library only.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const parsed = JSON.parse(readFileSync(join(botDir, "POSTS.json"), "utf8")) as {
  posts?: unknown;
};
if (!Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must contain a posts array");
}
const posts = parsed.posts;
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1 to 4 posts, got ${posts.length}`);
}

const ids = new Set<string>();
const handles = new Set<string>();
for (const entry of posts) {
  if (typeof entry !== "string") throw new Error("each post must be a URL string");
  const match = entry.match(
    /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/,
  );
  if (!match) throw new Error(`not an X status URL: ${entry}`);
  if (ids.has(match[2])) throw new Error(`duplicate post id ${match[2]}`);
  ids.add(match[2]);
  handles.add(match[1].toLowerCase());
}
if (handles.size !== 1) throw new Error("all posts must be from one X account");

mkdirSync(outDir, { recursive: true });
writeFileSync(
  join(outDir, "POSTS.json"),
  JSON.stringify({ posts }, null, 2) + "\n",
);
const lines = [
  "boost-x-daily-20261216-2000",
  `account @${[...handles][0]}`,
  `posts ${posts.length} distinct ${ids.size}`,
  ...posts.map((p, i) => `${i + 1}. ${p as string}`),
  "",
];
const receipt = lines.join("\n");
writeFileSync(join(outDir, "receipt.txt"), receipt);
console.log(receipt);
