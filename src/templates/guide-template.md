---
# PRIVATE ENGINEERING GUIDE TEMPLATE — EXCLUDED FROM PRODUCTION ROUTES
# Do not move into src/content/guides/ until technical guide publication is authorized.
title: "[Guide Title — Practical Implementation Task]"
date: "YYYY-MM-DD"
author: "[Author Name]"
summary: "[What a developer will be able to verify or implement by following this guide.]"
related_labs_repo: "https://github.com/agorail-labs/[repo-name]"
status: "draft"
---

## What this guide checks

State the exact invariant, failure mode, or integration boundary covered by this guide.

## Prerequisites and fixtures

List exact runtime versions, package versions, and committed test fixtures used to verify every step.

## Step-by-step verification

1. Inspect the input artifact.
2. Run the reference verifier or parser.
3. Compare observed output against the committed expected outcome.

## Known limits

State clearly what this procedure does not guarantee and where synthetic fixtures differ from live bank or merchant production environments.
