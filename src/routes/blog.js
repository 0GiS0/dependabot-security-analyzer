const express = require("express");
const qs = require("qs");
const marked = require("marked");
const { getAllPosts, getPost } = require("../helpers/posts");
const { render } = require("../helpers/render");
const moment = require("moment");

const router = express.Router();

// ── GET / — Post listing with optional tag filter ──────────────
router.get("/", (req, res) => {
  const rawFilter = String(req.query.filter || "");
  const filters = qs.parse(rawFilter);

  let posts = getAllPosts().map((p) => ({
    ...p,
    formattedDate: moment(p.date).format("MMMM Do YYYY"),
    excerpt: p.rawBody.replace(/#+\s/g, "").split("\n").find((l) => l.trim()) || "",
  }));

  if (filters.tag) {
    posts = posts.filter((p) => p.tags.includes(filters.tag));
  }
  if (filters.author) {
    posts = posts.filter((p) => p.author === filters.author);
  }

  res.send(render("home", { title: "Home", posts, currentFilter: rawFilter }));
});

// ── GET /posts/:slug — Single post ───────────────────────────
router.get("/posts/:slug", (req, res) => {
  const post = getPost(req.params.slug);
  if (!post) {
    return res.status(404).send(render("home", { title: "Not found", posts: [], currentFilter: "" }));
  }

  res.send(
    render("post", {
      title: post.title,
      author: post.author,
      tags: post.tags,
      formattedDate: moment(post.date).format("MMMM Do YYYY"),
      body: marked(post.rawBody),
    })
  );
});

module.exports = router;
