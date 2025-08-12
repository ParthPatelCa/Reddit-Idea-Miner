# Reddit Paid Pain Miner (MVP)

A pragmatic scaffold for a subreddit lead finder that surfaces "paid pain" posts and comments, scores and tags them, de-duplicates near-duplicates, and ships a clean dashboard with filtering, CSV export, and weekly email digests.

This MVP intentionally uses Reddit public JSON endpoints for polling to reduce OAuth friction during first validation, while keeping code paths and abstractions ready for a later OAuth-based upgrade that will raise rate limits and reliability.

## Quick start

1. Install dependencies at the repo root:
   ```bash
   npm i
   ```

2. Create the environment file from the example and fill the fields:
   ```bash
   cp .env.example .env
   # Fill SMTP settings for digests, APP_URL, and an admin password
   ```

3. Initialize the database and seed a default user, subreddits, and keywords:
   ```bash
   npm run prisma:push
   npm run seed
   ```

4. Start the dev processes for API and web UI:
   ```bash
   npm run dev
   ```

5. Open the dashboard at http://localhost:4001, log in using the seeded admin, and press "Run fetch now" to ingest posts immediately, then review, filter, export, and schedule digests.

## Structure

```
/server      Express API, polling job, scorer, Prisma client, CSV export, email
/web         Next.js 14 app with settings, leads table, filters, export button
/prisma      Prisma schema for SQLite
```

## Notes

- Poller uses subreddit JSON endpoints with a custom User-Agent and careful pacing.
- Keywords and regexes live in the database and can be edited in the UI.
- Scoring is transparent and simple, with weights tuned in one file.
- A weekly digest can be scheduled via the job runner or triggered on demand.
- The API exposes endpoints for immediate fetches, digest previews, and CSV export.
- Authentication is a simple session cookie with a single admin user for MVP.
