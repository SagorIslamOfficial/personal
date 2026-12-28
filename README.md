# Muhammad Alamin Islam

Portfolio site: [sagorislam.dev](https://sagorislam.dev) · React, Vite, TypeScript · hosted on Cloudflare Pages.

## Scripts

```bash
bun install
bun run dev          # Vite (contact API via .dev.vars)
bun run build
bun run pages:dev    # build + Pages Functions (EMAIL binding)
bun run type-check
bun run lint
```

## Contact form

Posts to `/contact`. Production sends mail with the Cloudflare **`EMAIL`** binding (`wrangler.toml`, project name **`personal-website`**). Inbox and sender: **`me@sagorislam.dev`**.

**Cloudflare (once):** Email Sending on **sagorislam.dev**, verify destination **`me@sagorislam.dev`**, deploy latest `wrangler.toml`.

**Local:** Copy `.dev.vars.example` → `.dev.vars`, set `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN` (Email Sending Write), restart dev. Or use `bun run pages:dev`.

Social cards: `/api/social-profile`.