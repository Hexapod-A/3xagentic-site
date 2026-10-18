// Blog posts are Markdown files in /content/blog, read at request time (dynamic rendering).
// Add a post: create content/blog/<slug>.md with this frontmatter, commit and push. No code changes.
//
// ---
// title: "Post title"
// date: "2026-10-20"              (YYYY-MM-DD, or YYYY-MM-DDTHH:MM for several posts on one day)
// excerpt: "One or two sentences for the cards."
// cover: "/img/my-cover.webp"     (a file in /public)
// category: "Article"
// tags: ["Future", "Partner"]
// author: "3x Agentic"
// ---
import fs from "node:fs/promises";
import path from "node:path";

export type Post = {
  slug: string;
  title: string;
  date: string;
  dateLabel: string;
  excerpt: string;
  cover: string;
  category: string;
  tags: string[];
  author: string;
  /** Pixel width of the cover file (read from /public), used so cards size like the kit's 1024 px thumbnails. */
  coverWidth: number;
  body: string; // markdown
};

const DIR = path.join(process.cwd(), "content", "blog");

function parseFrontmatter(raw: string): { data: Record<string, string | string[]>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: raw };
  const data: Record<string, string | string[]> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, valueRaw] = kv;
    const value = valueRaw.trim();
    if (value.startsWith("[") && value.endsWith("]")) {
      data[key] = value.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    } else {
      data[key] = value.replace(/^["']|["']$/g, "");
    }
  }
  return { data, body: m[2] };
}

// "March 15, 2026", the same date format as the kit.
const label = (iso: string) => {
  const d = new Date(iso.length <= 10 ? iso + "T12:00:00Z" : iso + (iso.endsWith("Z") ? "" : "Z"));
  return isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
};

// Reads the pixel width of a PNG, JPEG or WebP file in /public (0 if unknown).
async function imageWidth(publicPath: string): Promise<number> {
  if (!publicPath.startsWith("/")) return 0;
  try {
    const fh = await fs.open(path.join(process.cwd(), "public", publicPath), "r");
    try {
      const buf = Buffer.alloc(64 * 1024);
      const { bytesRead } = await fh.read(buf, 0, buf.length, 0);
      const b = buf.subarray(0, bytesRead);
      if (b.readUInt32BE(0) === 0x89504e47) return b.readUInt32BE(16); // PNG
      if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") {
        const kind = b.toString("ascii", 12, 16);
        if (kind === "VP8X") return 1 + b.readUIntLE(24, 3);
        if (kind === "VP8L") return 1 + (((b[22] & 0x3f) << 8) | b[21]);
        if (kind === "VP8 ") return b.readUInt16LE(26) & 0x3fff;
      }
      if (b[0] === 0xff && b[1] === 0xd8) {
        let i = 2;
        while (i < b.length - 9) {
          if (b[i] !== 0xff) { i++; continue; }
          const m = b[i + 1];
          if ((m >= 0xc0 && m <= 0xc3) || (m >= 0xc5 && m <= 0xc7) || (m >= 0xc9 && m <= 0xcb) || (m >= 0xcd && m <= 0xcf)) return b.readUInt16BE(i + 7);
          i += 2 + b.readUInt16BE(i + 2);
        }
      }
    } finally {
      await fh.close();
    }
  } catch {}
  return 0;
}

const SLUG_OK = /^[a-z0-9][a-z0-9-]*$/;

async function readPost(file: string): Promise<Post | null> {
  if (!file.endsWith(".md")) return null;
  const slug = file.replace(/\.md$/, "");
  if (!SLUG_OK.test(slug)) return null;
  const raw = await fs.readFile(path.join(DIR, file), "utf8");
  const { data, body } = parseFrontmatter(raw);
  const s = (k: string, d = "") => (typeof data[k] === "string" ? (data[k] as string) : d);
  const tags = Array.isArray(data.tags) ? (data.tags as string[]) : s("tags") ? s("tags").split(",").map((t) => t.trim()) : [];
  const cover = s("cover");
  return {
    slug,
    title: s("title", slug),
    date: s("date"),
    dateLabel: label(s("date")),
    excerpt: s("excerpt"),
    cover,
    coverWidth: await imageWidth(cover),
    category: s("category", tags[0] ?? "Article"),
    tags,
    author: s("author", "3x Agentic"),
    body,
  };
}

/** All posts, newest first. */
export async function getAllPosts(): Promise<Post[]> {
  let files: string[] = [];
  try {
    files = await fs.readdir(DIR);
  } catch {
    return [];
  }
  const posts = (await Promise.all(files.map(readPost))).filter((p): p is Post => p !== null);
  return posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
}

export async function getPost(slug: string): Promise<Post | null> {
  if (!SLUG_OK.test(slug)) return null;
  try {
    return await readPost(slug + ".md");
  } catch {
    return null;
  }
}

/** First `n` words of a text, with "…" when cut (the kit's card excerpts). */
export function excerptWords(text: string, n: number): string {
  const words = text.split(/\s+/).filter(Boolean);
  if (!n || words.length <= n) return text;
  return words.slice(0, n).join(" ") + "…";
}
