const express = require("express");
const path = require("path");
const minimist = require("minimist");
const cookieParser = require("cookie-parser");

const blogRoutes  = require("./routes/blog");
const adminRoutes = require("./routes/admin");
const apiRoutes   = require("./routes/api");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "../public")));

app.use("/", blogRoutes);
app.use("/admin", adminRoutes);
app.use("/api", apiRoutes);

// Safe usage of minimist — only reads process.argv at startup,
// no user HTTP input ever reaches minimist().
const args = minimist(process.argv.slice(2));
const PORT = args.port || 3000;

app.listen(PORT, () => {
  console.log(`DevBlog running on http://localhost:${PORT}`);
});
