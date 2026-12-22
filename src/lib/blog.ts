import fs from "fs";
import path from "path";
import matter from "gray-matter";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type PostFrontmatter = {
  title: string;
  date: string;
  author: string;
  categories: string[];
  tags: string[];
  excerpt: string;
  featured: string;
  slug: string;
};

export type PostSummary = PostFrontmatter;

export type Post = PostFrontmatter & {
  content: string;
};

/** Front matter is data. gray-matter can also run it as code ("---js"): switched off. */
const readPost = (raw: string) => matter(raw, { engines: { javascript: () => ({}), js: () => ({}) } });

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/**
 * Normalise a frontmatter date to a "YYYY-MM-DD" string.
 *
 * Existing posts quote the date (`date: "2026-06-25"`) so YAML parses a string.
 * Sveltia CMS's date picker writes it UNQUOTED (`date: 2026-07-08`), which YAML
 * parses as a Date object — accepting only strings dropped those posts to the
 * bottom of the sort with no visible date. Handle both. The value is date-only
 * (UTC midnight), so slicing the ISO string is shift-safe (no timezone offset).
 */
function normaliseDate(value: unknown): string {
  if (typeof value === "string") return value;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  return "";
}

/**
 * Normalise gray-matter's loosely-typed `data` blob into a strict
 * PostFrontmatter, filling in safe defaults for anything missing or
 * malformed rather than throwing at build time.
 */
function normaliseFrontmatter(
  data: Record<string, unknown>,
  fallbackSlug: string,
): PostFrontmatter {
  const title = typeof data.title === "string" ? data.title : fallbackSlug;
  const date = normaliseDate(data.date);
  const author = typeof data.author === "string" ? data.author : "Eric Kowalczyk";
  const categories = isStringArray(data.categories) ? data.categories : [];
  const tags = isStringArray(data.tags) ? data.tags : [];
  const excerpt = typeof data.excerpt === "string" ? data.excerpt : "";
  const featured = typeof data.featured === "string" ? data.featured : "";
  // Slug is ALWAYS the filename, never the frontmatter `slug` field. Routing is
  // built from filenames (getAllSlugs → generateStaticParams; getPostBySlug
  // reads `${slug}.md`), so index links must use the filename too. Sveltia can
  // write a frontmatter `slug` that differs from the (sanitised, lowercased)
  // filename — e.g. `slug: Test2` in test2.md — which produced index links to a
  // /blog-1/Test2 route that doesn't exist. Filename is the single source of
  // truth; the frontmatter slug field is ignored for routing.
  const slug = fallbackSlug;

  return { title, date, author, categories, tags, excerpt, featured, slug };
}

function readMarkdownFiles(): string[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs.readdirSync(BLOG_DIR).filter((file) => file.endsWith(".md"));
}

/**
 * Reads every content/blog/*.md file and returns typed post summaries
 * (frontmatter only, no body), sorted newest first by date.
 */
export function getAllPosts(): PostSummary[] {
  const files = readMarkdownFiles();

  const posts = files.map((file) => {
    const slug = file.replace(/\.md$/, "");
    const fullPath = path.join(BLOG_DIR, file);
    const raw = fs.readFileSync(fullPath, "utf8");
    const { data } = readPost(raw);
    return normaliseFrontmatter(data, slug);
  });

  return posts.sort((a, b) => {
    const dateA = a.date ? new Date(a.date).getTime() : 0;
    const dateB = b.date ? new Date(b.date).getTime() : 0;
    return dateB - dateA;
  });
}

/**
 * Reads a single post by slug, returning frontmatter + raw markdown body.
 * Returns null if the post file doesn't exist.
 */
export function getPostBySlug(slug: string): Post | null {
  const fullPath = path.join(BLOG_DIR, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;

  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = readPost(raw);
  const frontmatter = normaliseFrontmatter(data, slug);

  return { ...frontmatter, content };
}

/**
 * All post slugs, for generateStaticParams.
 */
export function getAllSlugs(): string[] {
  return readMarkdownFiles().map((file) => file.replace(/\.md$/, ""));
}

/**
 * Search description for a post: its excerpt, or the opening of the text when
 * the excerpt was left empty in the CMS.
 */
export function describePost(post: Post): string {
  if (post.excerpt.trim()) return post.excerpt.trim();
  const text = post.content
    .split(/\r?\n/)
    .filter((l) => l.trim() && !/^\s*(!\[|#|>|-{3,}|<)/.test(l))
    .join(" ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (text.length <= 158) return text;
  return `${text.slice(0, 155).replace(/\s+\S*$/, "")}...`;
}
