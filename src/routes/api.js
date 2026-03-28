const express = require("express");
const semver = require("semver");

const router = express.Router();

const API_VERSION = "2.1.0";
const MIN_SUPPORTED = ">=2.0.0";

router.get("/version", (_req, res) => {
  res.json({
    version: API_VERSION,
    stable: semver.satisfies(API_VERSION, MIN_SUPPORTED),
    minSupported: MIN_SUPPORTED,
  });
});

router.get("/health", (_req, res) => {
  res.json({ status: "ok", uptime: Math.floor(process.uptime()) });
});

module.exports = router;
