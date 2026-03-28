const fs = require("fs");
const path = require("path");

const POSTS_DIR = path.join(__dirname, "../../posts");

function readPost(filename) {
  const raw = fs.readFileSync(path.join(POSTS_DIR, filename), "utf-8");
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return null;

  const meta = {};
  match[1].split("\n").forEach((line) => {
    const [key, ...rest] = line.split(":");
    meta[key.trim()] = rest.join(":").trim().replace(/^\[|\]$/g, "");
  });

  return {
    slug: filename.replace(".md", ""),
    title: meta.title || "Untitled",
    date: meta.date || "",
    author: meta.author || "unknown",
    tags: (meta.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
    rawBody: match[2].trim(),
  };
}

function getAllPosts() {
  if (!fs.existsSync(POSTS_DIR)) return [];
  return fs
    .readdirSync(POSTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map(readPost)
    .filter(Boolean)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function getPost(slug) {
  const filepath = path.join(POSTS_DIR, `${slug}.md`);
  if (!fs.existsSync(filepath)) return null;
  return readPost(`${slug}.md`);
}

function savePost(slug, title, content) {
  const date = new Date().toISOString().split("T")[0];
  const frontmatter = `---\ntitle: ${title}\ndate: ${date}\nauthor: admin\ntags: []\n---\n\n`;
  fs.writeFileSync(path.join(POSTS_DIR, `${slug}.md`), frontmatter + content);
}

module.exports = { getAllPosts, getPost, savePost };
