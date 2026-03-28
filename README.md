# DevBlog + VulnScope PR Guard 🛡️

A Node.js blog application used as a testbed for **VulnScope PR Guard**, a GitHub Agentic Workflow that automatically analyzes Dependabot security PRs to determine whether the vulnerable dependency is actually being used in the codebase in an exploitable way.

## What does VulnScope PR Guard do?

When Dependabot opens a security PR, it's not always clear whether the reported vulnerability actually affects your code. The agent:

1. 🔎 Reads the Dependabot PR and fetches the full advisory from GitHub Security Advisories
2. 🧠 Analyzes the codebase looking for the specific vulnerable pattern described in the advisory
3. 🏷️ Adds priority labels to the PR:
   - `vulnerability:in-use` + `priority:high` — the vulnerable pattern is actively used
   - `vulnerability:not-in-use` + `priority:low` — the dependency is present but not used in a vulnerable way
4. 💬 Leaves a detailed comment with file references and reasoning

## Triggering the analysis

Comment `/dependabot-analyze` on any Dependabot PR to start the analysis.

## Requirements

- [GitHub CLI](https://cli.github.com/)
- [gh-aw extension](https://github.com/github/gh-aw): `gh extension install github/gh-aw`

## Setup

```bash
git clone https://github.com/0GiS0/dependabot-security-analyzer.git
cd dependabot-security-analyzer
npm install
gh aw compile
npm start
```

## About the app

DevBlog is a simple static blog server. Posts are written as Markdown files in `/posts` and served on the fly. It includes an admin area with JWT authentication, an RSS feed importer, and a server-side rendered dashboard.

## Project structure

```
.github/workflows/
  dependabot-security-analyzer.md       # Agentic workflow definition
  dependabot-security-analyzer.lock.yml # Compiled workflow (generated — do not edit)
posts/                                  # Markdown blog posts
src/
  app.js                                # Entry point
  routes/
    blog.js                             # Public blog routes
    admin.js                            # Admin routes
    api.js                              # API routes
  helpers/
    posts.js                            # Post reading/writing helpers
    render.js                           # Handlebars template renderer
views/                                  # Handlebars templates
public/
  css/style.css                         # Stylesheet
```

## Token and permissions note

This workflow uses tokens in this order: `GH_AW_GITHUB_MCP_SERVER_TOKEN` → `GH_AW_GITHUB_TOKEN` → `GITHUB_TOKEN`.

If you define `GH_AW_GITHUB_MCP_SERVER_TOKEN`, it replaces the default `GITHUB_TOKEN` for all agent calls — it does not stack permissions. Make sure it has at minimum read access to the repository and write access to pull requests, issues, labels, and comments.
