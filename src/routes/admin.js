const express = require("express");
const jwt = require("jsonwebtoken");
const axios = require("axios");
const xml2js = require("xml2js");
const lodash = require("lodash");
const marked = require("marked");
const serialize = require("serialize-javascript");
const { getAllPosts, savePost } = require("../helpers/posts");
const { render } = require("../helpers/render");

const router = express.Router();
const SECRET_KEY = "super-secret-key";

// ── GET /admin/login ──────────────────────────────────────────
router.get("/login", (req, res) => {
  res.send(render("adminLogin", { title: "Login" }));
});

// ── POST /admin/login ─────────────────────────────────────────
router.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "password") {
    const token = jwt.sign({ username, role: "editor" }, SECRET_KEY, { expiresIn: "1h" });
    res.cookie("token", token, { httpOnly: true });
    return res.redirect("/admin/dashboard");
  }
  res.send(render("adminLogin", { title: "Login", error: "Invalid credentials" }));
});

// ── GET /admin/me — Token verification ───────────────────────
router.get("/me", (req, res) => {
  const token = req.headers.authorization?.split(" ")[1] || req.cookies?.token;
  if (!token) return res.status(401).json({ error: "No token provided" });
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    res.json({ user: decoded });
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
});

// ── GET /admin/dashboard ──────────────────────────────────────
router.get("/dashboard", (req, res) => {
  const posts = getAllPosts();
  const byAuthor = lodash.groupBy(posts, "author");
  const allTags = lodash.uniq(posts.flatMap((p) => p.tags));

  const userPrefs = req.query;
  const initialState = serialize({ byAuthor, prefs: userPrefs });

  res.send(
    render(
      "adminDashboard",
      {
        title: "Dashboard",
        totalPosts: posts.length,
        totalAuthors: Object.keys(byAuthor).length,
        totalTags: allTags.length,
        initialState,
      },
      { adminBar: true }
    )
  );
});

// ── POST /admin/posts — Publish a new post ────────────────────
router.post("/posts", (req, res) => {
  const { slug, title, content } = req.body;
  if (!slug || !title || !content) {
    return res.status(400).json({ error: "slug, title and content are required" });
  }

  savePost(slug, title, content);

  const html = marked(content);
  res.json({ slug, html, url: `/posts/${slug}` });
});

// ── GET /admin/greet/:name — Custom welcome banner ────────────
router.get("/greet/:name", (req, res) => {
  const compiled = lodash.template("Welcome back, <%= name %>! You have <%= postCount %> posts.");
  res.send(compiled({ name: req.params.name, postCount: getAllPosts().length }));
});

// ── POST /admin/feeds/import — RSS importer ───────────────────
router.post("/feeds/import", async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: "url is required" });

  try {
    const response = await axios.get(url);
    const parsed = await xml2js.parseStringPromise(response.data);
    const items = (parsed?.rss?.channel?.[0]?.item || []).slice(0, 10).map((item) => ({
      title: lodash.get(item, "title[0]", "Untitled"),
      link: lodash.get(item, "link[0]", ""),
      pubDate: lodash.get(item, "pubDate[0]", ""),
    }));
    res.json({ imported: items.length, items });
  } catch {
    res.status(500).json({ error: "Failed to import feed" });
  }
});

module.exports = router;
