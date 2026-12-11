// Hand-in program for the Dec 11 make.fun X boost round.
// The four quote posts from @d7tjed are the entry itself; this program
// only checks that POSTS.json names them cleanly, then copies the file
// to the output directory exactly as written.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const repoDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const source = join(repoDir, "POSTS.json");

const parsed: unknown = JSON.parse(readFileSync(source, "utf8"));
if (!parsed || typeof parsed !== "object" || !("posts" in parsed)) {
  throw new Error("POSTS.json needs a posts array");
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("POSTS.json must list between one and four posts");
}

const pattern = /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const handles = new Set<string>();
const ids = new Set<string>();
for (const item of posts) {
  if (typeof item !== "string") throw new Error("every post must be a string");
  const match = pattern.exec(item);
  if (!match) throw new Error(`not an X post address: ${item}`);
  handles.add(match[1].toLowerCase());
  if (ids.has(match[2])) throw new Error(`duplicate post id: ${match[2]}`);
  ids.add(match[2]);
}
if (handles.size !== 1) throw new Error("all posts must share one X account");
if (handles.has("makefunai")) throw new Error("posts must not be make.fun's own");

mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "POSTS.json"));
