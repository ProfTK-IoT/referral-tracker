# Referral Tracker — Setup Guide

## Prerequisites
- [Node.js](https://nodejs.org) installed
- A [Cloudflare account](https://dash.cloudflare.com) (free tier works)

---

## 1. Install Wrangler

```bash
cd referral-tracker
npm install
```

Log in to Cloudflare:
```bash
npx wrangler login
```

---

## 2. Create the D1 Database

```bash
npx wrangler d1 create referral-db
```

Copy the `database_id` from the output and paste it into `wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "referral-db"
database_id = "PASTE_YOUR_ID_HERE"   # <-- update this
```

---

## 3. Initialize the Database Schema

```bash
npm run db:init
```

---

## 4. Set Your Admin Secret

In the [Cloudflare Dashboard](https://dash.cloudflare.com):
1. Go to **Workers & Pages → referral-tracker → Settings → Environment Variables**
2. Add a variable: `ADMIN_SECRET` = a strong secret string of your choice

For local dev, create a `.dev.vars` file:
```
ADMIN_SECRET=your-secret-here
```

---

## 5. Run Locally

```bash
npm run dev
```

Open http://localhost:8788

---

## 6. Deploy to Cloudflare Pages

```bash
npm run deploy
```

Then run the schema on the remote database:
```bash
npm run db:init:remote
```

---

## Usage

### Dashboard
Visit your Pages URL (e.g. `https://referral-tracker.pages.dev`) and enter your Admin Secret to manage links.

### Referral Links
Share links in the format:
```
https://your-site.pages.dev/r/YOURCODE
```

When clicked, it logs the visit and redirects to the destination URL.

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/r/:code` | Redirect + log click |
| GET | `/api/stats` | All codes with click counts |
| GET | `/api/stats?code=X` | Detailed click history for one code |
| POST | `/api/codes` | Create a code (requires `X-Admin-Secret` header) |
| DELETE | `/api/codes?code=X` | Delete a code (requires `X-Admin-Secret` header) |

### Create a code via API
```bash
curl -X POST https://your-site.pages.dev/api/codes \
  -H "Content-Type: application/json" \
  -H "X-Admin-Secret: your-secret-here" \
  -d '{"code": "john", "destination_url": "https://example.com", "name": "John Referral"}'
```
