#!/usr/bin/env node
// Checks every gallery list in content/galleries before the site is built, and
// stops the build with a plain message if one is broken. A stopped build leaves
// the live site as it was. Runs as part of `npm run build`; on its own:
//   node scripts/check-galleries.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PAGES = path.join(ROOT, "src", "app", "(v2)");
const LISTS = path.join(ROOT, "content", "galleries");
const PUBLIC = path.join(ROOT, "public");
const PHOTO = /\.(jpe?g|png|webp|gif|avif)$/i;

const problems = [];
const folders = new Map();

/** A folder's entries by exact name. Asking the disk for one name ignores case on a Mac but not on the live build. */
function entries(dir) {
  if (!folders.has(dir)) {
    const found = fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }) : [];
    folders.set(dir, new Map(found.map((entry) => [entry.name, entry])));
  }
  return folders.get(dir);
}

/** What is wrong with a photo's path, or null if it is fine. */
function pathProblem(src) {
  const parts = src.split("/").slice(1);
  if (!src.startsWith("/images/") || parts.some((part) => part === "." || part === "..")) {
    return "is outside /images/";
  }
  if (/[\\?#%]/.test(src) || parts.includes("")) return "is not a plain file path";
  if (!PHOTO.test(src)) return "is not a photo (jpg, png, webp, gif or avif)";

  let dir = PUBLIC;
  for (const part of parts.slice(0, -1)) {
    if (!entries(dir).get(part)?.isDirectory()) return "does not exist (capitals must match too)";
    dir = path.join(dir, part);
  }
  const name = parts[parts.length - 1];
  if (!entries(dir).get(name)?.isFile()) return "does not exist (capitals must match too)";
  if (fs.statSync(path.join(dir, name)).size === 0) return "is an empty file";
  return null;
}

/** Checks one list and returns how many photos it holds. */
function checkList(name) {
  const report = (message) => problems.push(`content/galleries/${name}: ${message}`);

  if (!entries(LISTS).get(name)?.isFile()) {
    report("the file is missing.");
    return 0;
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(path.join(LISTS, name), "utf8"));
  } catch (error) {
    report(`not valid JSON (${error.message}).`);
    return 0;
  }

  const photos = data?.photos;
  if (!Array.isArray(photos)) {
    report('not valid: it needs a "photos" list.');
    return 0;
  }
  if (photos.length === 0) report("the list is empty.");

  const seen = new Map();
  photos.forEach((photo, i) => {
    const at = `photo ${i + 1}`;
    if (typeof photo?.src !== "string" || typeof photo.alt !== "string" || !photo.alt.trim()) {
      report(`${at} is not valid: it needs a path ("src") and a description ("alt").`);
      return;
    }
    if (seen.has(photo.src)) {
      report(`${at} is listed twice: ${photo.src} is already photo ${seen.get(photo.src)}.`);
      return;
    }
    seen.set(photo.src, i + 1);
    const problem = pathProblem(photo.src);
    if (problem) report(`${at} ${problem}: ${photo.src}`);
  });
  return photos.length;
}

// The pages say which lists must exist, so a new gallery is covered without an edit here.
const needed = [...entries(PAGES).keys()].filter((route) => {
  const page = path.join(PAGES, route, "page.tsx");
  return fs.existsSync(page) && fs.readFileSync(page, "utf8").includes("components/v2/GalleryV2");
});
if (needed.length === 0) problems.push("No gallery pages were found in src/app/(v2), so nothing could be checked.");

const present = [...entries(LISTS).keys()].filter((name) => name.endsWith(".json"));
const names = [...new Set([...needed.map((route) => `${route}.json`), ...present])].sort();
const total = names.reduce((sum, name) => sum + checkList(name), 0);

if (problems.length > 0) {
  console.error(`\nBuild stopped: the gallery lists have ${problems.length} problem(s).\n`);
  for (const problem of problems) console.error(`  ${problem}`);
  console.error("\nThe live site has not changed. Fix the file above and build again.\n");
  process.exit(1);
}
console.log(`Gallery lists: ${names.length} checked, ${total} photos, no problems.`);
