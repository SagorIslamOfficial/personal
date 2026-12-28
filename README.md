# Muhammad Alamin Islam

Portfolio site: [sagorislam.dev](https://sagorislam.dev) · React, Vite, TypeScript · Cloudflare Pages.

## Scripts

```bash
bun install
bun run dev
bun run build
bun run pages:dev
bun run type-check
bun run lint
```

## Contact form

`POST /contact` → Cloudflare Email Sending REST API. Mail to/from **`me@sagorislam.dev`** (`wrangler.toml` `[vars]` + code).

**Pages (production):** `wrangler.toml` cannot declare `send_email` yet. In **personal-website → Settings → Environment variables**, set for Production (and Preview if needed):

- `CLOUDFLARE_ACCOUNT_ID` (variable)
- `CLOUDFLARE_API_TOKEN` (secret, **Email Sending Write**)

**Local:** `.dev.vars` from `.dev.vars.example` with the same keys; restart dev.

**Email dashboard:** Email Sending on **sagorislam.dev**, verified destination **`me@sagorislam.dev`**.

Social cards: `/api/social-profile`.