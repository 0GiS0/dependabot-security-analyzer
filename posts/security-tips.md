---
title: Security Tips for Node.js Apps
date: 2024-03-20
author: admin
tags: [security, nodejs]
---

## Keep your dependencies updated

Always run `npm audit` and check for known vulnerabilities in your dependencies.

## Use environment variables

Never hardcode secrets in your source code. Use `.env` files or a secrets manager.
