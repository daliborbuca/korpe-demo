# Korpe

Internal tool for support and marketing: draft personal follow-up emails for abandoned carts, and classify shop reviews with a suggested reply. A human always reviews the text. **Nothing is emailed to the customer.**

Built as a job-interview demo for [2DIGIT](https://www.2digit.si) (conversation 12 January 2027). Stack: Next.js (App Router), TypeScript, Tailwind, Supabase, Anthropic Claude. App code lives in `web/`.

## The problem

When a shopper leaves items in the cart, or leaves a review, someone on the team still has to write a reply — in the customer's language, without inventing discounts. Doing that by hand across SI, HR, HU, CZ, SK, RO (and more) is slow. Sending a model-written email with no review is worse.

## What it does

1. Lists abandoned carts with filters by country and status.
2. For a selected cart, Claude writes a short personal email in the customer language (sl, hr, hu, cs, sk, ro, …).
3. A person edits if needed and **approves**. Approval marks the cart contacted. There is no send step in this demo.
4. Reviews: Claude classifies each one (praise, complaint, question) and proposes a reply in the review language. A person approves.
5. Dashboard: carts processed, emails approved, value of contacted carts, and model-call cost.

Customer rows are fictional (seed script). Real cost from our Anthropic dashboard on **Haiku 5.5**: about **$0.0005 per cart email** and **$0.0002 per review reply**.

![Abandoned cart list](docs/screenshots/cart-list.png)

![Email draft in Croatian, with Approve / Reject](docs/screenshots/email-draft.png)

## Run locally

You need Node.js LTS, a Supabase project (EU), and an Anthropic API key.

```bash
git clone https://github.com/daliborbuca/korpe-demo.git
cd korpe-demo/web
cp .env.example .env.local
```

Fill `web/.env.local` (never commit it):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
ANTHROPIC_MODEL=claude-haiku-5-5
```

In the Supabase dashboard, set **Site URL** to `http://localhost:3000` and add **Redirect URL** `http://localhost:3000/auth/callback`. Apply the SQL in `supabase/migrations/`, then:

```bash
npm install
npm test
npm run db:seed
npm run db:create-user
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), sign in with the magic link sent to the user created by `db:create-user`.

`SUPABASE_SERVICE_ROLE_KEY` is **only** for `db:seed` and `db:create-user` on your machine. The Next.js app uses the anon key plus the signed-in user. RLS blocks anonymous access.

## Security

- Secrets stay in env files / Vercel, not in Git. `.env.local` is gitignored.
- `ANTHROPIC_API_KEY` is read only on the server.
- **`SUPABASE_SERVICE_ROLE_KEY` is not used by the app and must not be deployed.** It is local seed / create-user only. Never add it on Vercel.
- RLS is on for every table; only authenticated users can read or write.
- Model JSON is validated with zod before insert. Invalid output is not saved.
- A human must approve a draft. Approve does not send mail. This demo never emails a customer.

## Vercel

Root directory: `web`.

Production environment variables (these four only):

| Name | Notes |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Publishable / anon key |
| `ANTHROPIC_API_KEY` | Server only |
| `ANTHROPIC_MODEL` | `claude-haiku-5-5` |

Do **not** set `SUPABASE_SERVICE_ROLE_KEY` on Vercel.

After the first production URL exists, add that origin as Supabase **Site URL** and `https://<host>/auth/callback` as a **Redirect URL**. Magic-link login on production will not work until those are saved.

## Next step for 2DIGIT

Replace the seed carts with a WooCommerce REST import from a real shop (keys only on the server), then hand approved drafts to the team's existing mail tool instead of stopping at “approved”. Same human gate, live orders, 19 storefront languages.

## License

Private interview demo. All customer names and addresses are invented.
