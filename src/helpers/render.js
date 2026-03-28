const fs = require("fs");
const path = require("path");
const Handlebars = require("handlebars");
const moment = require("moment");

const VIEWS_DIR = path.join(__dirname, "../../views");

const templates = {
  layout:         Handlebars.compile(fs.readFileSync(path.join(VIEWS_DIR, "layout.hbs"), "utf-8")),
  home:           Handlebars.compile(fs.readFileSync(path.join(VIEWS_DIR, "home.hbs"), "utf-8")),
  post:           Handlebars.compile(fs.readFileSync(path.join(VIEWS_DIR, "post.hbs"), "utf-8")),
  adminDashboard: Handlebars.compile(fs.readFileSync(path.join(VIEWS_DIR, "admin/dashboard.hbs"), "utf-8")),
  adminLogin:     Handlebars.compile(fs.readFileSync(path.join(VIEWS_DIR, "admin/login.hbs"), "utf-8")),
};

const BUILD_DATE = moment("2024-01-01").format("MMMM YYYY");

function render(templateName, data = {}, options = {}) {
  const body = templates[templateName](data);
  return templates.layout({
    title: data.title || "DevBlog",
    body,
    buildDate: BUILD_DATE,
    adminBar: options.adminBar || false,
  });
}

module.exports = { render };
