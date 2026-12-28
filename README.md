# Muhammad Alamin Islam

Personal portfolio for [sagorislam.dev](https://sagorislam.dev).

## Scripts

```bash
bun install
bun run dev
bun run build
bun run pages:dev   # build + Pages Functions with EMAIL binding
```

The contact form posts to `/contact`. Social profile cards load from `/api/social-profile`.

---

## Contact form: setup & test (`me@sagorislam.dev`)

All contact mail uses **`me@sagorislam.dev`** (inbox, From address, and “Copy my email” on the site). Config lives in `wrangler.toml` and `.dev.vars`.

### A. One-time Cloudflare setup

1. Log in to [Cloudflare Dashboard](https://dash.cloudflare.com) → select zone **sagorislam.dev**.
2. **Email** → **Email Sending** → **Get started** / **Add domain** → choose **sagorislam.dev** and complete DNS (SPF/DKIM) if prompted.
3. **Email** → **Email Routing** (or **Email Sending** → **Destination addresses**) → **Verify** **`me@sagorislam.dev`** (confirmation link in the inbox that receives that address).
4. Confirm sending is allowed from **`me@sagorislam.dev`** (must match `allowed_sender_addresses` in `wrangler.toml`).
5. **Workers & Pages** → your **Pages** project → **Settings** → **Environment variables**: remove old **Mailgun** vars if any. You do **not** need API tokens in production (the `EMAIL` binding handles send).
6. **Deploy** the latest commit so `wrangler.toml` (`[[send_email]]` + `[vars]`) is applied.

### B. Test on production (live site)

1. Open [https://sagorislam.dev](https://sagorislam.dev).
2. Hover **Copy my email** → **Send a message** form.
3. Fill name, your email, subject, message → **Send message**.
4. You should see **Message sent. I’ll get back to you soon.**
5. Check the inbox for **`me@sagorislam.dev`** (and spam). Reply-To should be the address you typed in the form.

**Terminal check** (optional):

```bash
curl -s -X POST 'https://sagorislam.dev/contact' \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"you@example.com","subject":"Mail test","message":"Hello from curl"}'
```

Expect: `{"success":true,"message":"Email sent successfully"}`

### C. Test locally (`bun run dev`)

Vite does not have the Worker `EMAIL` binding, so local dev uses the **Cloudflare REST API**.

1. **My Profile** → **API Tokens** → **Create token** → custom token with **Email Sending Write** (account scope).
2. Copy **Account ID** from the dashboard URL or Overview.
3. Edit **`.dev.vars`**:

   ```env
   CONTACT_EMAIL=me@sagorislam.dev
   CONTACT_FROM=me@sagorislam.dev
   CONTACT_FROM_NAME=sagorislam.dev
   CLOUDFLARE_ACCOUNT_ID=your_account_id
   CLOUDFLARE_API_TOKEN=your_token
   ```

4. Restart: `bun run dev`.
5. Use the same form on `http://localhost:3000` (or `http://[::1]:3000`).

**Or** test with the real binding:

```bash
bun run pages:dev
```

Then open the URL Wrangler prints (often `http://localhost:8788`) and submit the form.

### D. If something fails

| Symptom | What to check |
|--------|----------------|
| `Server configuration error` locally | Fill `CLOUDFLARE_*` in `.dev.vars` and restart dev |
| `Failed to send email` + `details` | Destination not verified; wrong Account ID/token; sender not in `allowed_sender_addresses` |
| 200 but no mail | Spam folder; Routing target for `me@`; Email Sending **Activity** log in dashboard |
| Plain `error code: 502` | Old deploy or function crash — redeploy after latest `wrangler.toml` |