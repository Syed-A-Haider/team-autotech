# T7 brief (read this before planning any T7 ticket)

Written in T7.0 (2026-11-28) from an Opus planning pass. Phase 7 is the shop, on Shopify, and it runs before Phase 8 (audits and ultrawide, `T8-brief.md`). This brief holds the rules shared by every T7 ticket. Each ticket's own file (`T7.1.md` to `T7.11.md`, same folder) holds its goal, scope, facts, tasks, tests and questions. The owner steps live in `docs/shop-setup.md`.

This brief and every ticket file are deleted at T7.11 (a ticket deletes its own file when done, as `workflow.md` says). Anything lasting moves into `architecture.md`, `conventions.md`, `testing.md`, `design.md` and the T7 completion report first.

## Purpose and plan

Syd wants a shop as soon as possible. Shopify owns products, stock, payments, tax, shipping, orders and emails. We never build checkout. The old idea (custom Stripe, Neon Postgres, Prisma) is dropped.

**Fulfilment (Haider, 2026-11-28):** the products come from a partner company through a deal Syd made. Team AutoTech never holds or posts stock: the partner ships to the customer (dropshipping). We are still the seller in law, so we answer for delivery, faulty goods and refunds, and the partner's terms must allow that. Consequences for every ticket: there is no local pickup, stock numbers are a mirror of the partner's stock, the product page shows a delivery estimate, and the partner's order routing and stock feed live in Shopify (an app, a feed or a manual step), never in our site code.

- **7A (Option A), live now:** a Shopify-hosted store on `shop.teamautotech.co.uk`, lightly themed, linked from our nav. Almost all of it is owner work in Shopify. The repo changes are small: the nav link and the old WooCommerce URL redirects.
- **7B (Option B), built meanwhile:** our own `/shop` listing, product pages and cart drawer in Next.js, reading the Storefront API (GraphQL), with Shopify's hosted checkout through `cart.checkoutUrl`. Syd still manages products in Shopify admin. It goes public in one cutover ticket (T7.10).

Why A then B: A earns money within days and needs almost no code. B keeps visitors on one site with our design, but it means building the whole storefront UI (listing, product page, variant picker, quantity, cart, every empty, loading and sold-out state, SEO, accessibility and tests). The API returns raw data only. A also proves the Shopify setup (payments, VAT, shipping, policies), which B reuses unchanged.

## Order

| Ticket | Title                                                      | Type              | Size | Depends on             |
| ------ | ---------------------------------------------------------- | ----------------- | ---- | ---------------------- |
| T7.1   | Shopify store live on `shop.teamautotech.co.uk` (Option A) | Owner setup, docs | S    | none                   |
| T7.2   | Shop nav link to the hosted store                          | Code              | S    | T7.1                   |
| T7.3   | Old WooCommerce URLs redirect to the shop                  | Code and data     | S    | T7.1 (parallel T7.2)   |
| T8.1   | Firefox in Playwright, WebKit flake (from Phase 8)         | Test setup        | M    | none                   |
| T7.4   | Storefront foundation: client, types, mock, shop mode      | Code              | M    | T7.1 (parallel T8.1)   |
| T7.5   | Product listing page `/shop`                               | Code              | M    | T7.4                   |
| T7.6   | Product page `/shop/[handle]` and variant picker           | Code              | L    | T7.5                   |
| T7.7   | Cart actions, cart store and Add to cart                   | Code              | M    | T7.6                   |
| T7.8   | Cart drawer and header cart button                         | Code              | L    | T7.7                   |
| T7.9   | Shop SEO: Product JSON-LD, metadata, product sitemap       | Code              | M    | T7.6 (parallel T7.7-8) |
| T7.10  | Cutover: headless shop live, redirects to `/shop`          | Code and owner    | M    | T7.8, T7.9             |
| T7.11  | Close Phase 7                                              | Docs, verify      | S    | all                    |
| T7.12  | Move DNS hosting from Fasthosts to GoDaddy                 | Owner setup, docs | S    | T7.2 (before T7.10)    |

Then Phase 8 continues from T8.2 (T8.1 already done).

Why this order:

- A first, three tickets, two of them in parallel. Nothing in A waits on B.
- **T8.1 slots between A and B** (recommended). Every B ticket writes many new e2e tests, so having Firefox in Playwright and the WebKit flake fixed first means each red-first test is proven on three engines once, not retrofitted. T8.1 touches only test setup, so it runs in parallel with T7.4, which has no UI.
- **T8.2 stays after Phase 7** (recommended). Its `layout.spec.ts` locks today's narrow layouts. B changes the header (cart button) and adds shop pages, so a lock taken before B would need approved edits in T7.8. Taken after, it locks the final header and can cover `/shop` too.
- T7.9 needs only the product page and can run beside the cart tickets.
- The cutover is its own ticket so it can be reviewed and rolled back as one switch.
- T7.12 (DNS off Fasthosts) waits until the nav links to the store (T7.2) so the `shop` record is not moved while the shop is still being launched. Run it before T7.10. It has no code and can sit beside any ticket from T7.4.

## Shared rules for every T7 Stage 1

On top of `workflow.md` and the T8 shared rules where they apply. Every Stage 1 states:

- Viewports and engines covered (Chromium and WebKit, plus Firefox once T8.1 is merged).
- Existing tests that must change (needs approval), shared types or constants that change, new env vars, new dependencies (none expected), new tokens, and the JS and CSS size impact.
- What stays static: each new route must show `○` or ISR (revalidate) in the build output, never `ƒ` (dynamic), except Server Action endpoints.
- Manual checks, with anything needing a real device or a live payment marked **not verified**.
- Open questions are product or business calls only. Everything else is decided with a recommendation.

## Architecture decisions (summary)

- **Static stays static.** Shop pages are prerendered and revalidated (ISR, `revalidate = 300`, plus fetch tags). Nothing in a page or layout reads `cookies()` or `headers()`, which would make every page dynamic. Cart state is loaded after hydration by a Server Action.
- **All Storefront calls are server-side**, in `src/lib/shopify/` (`import 'server-only'`): pages at build and revalidation, cart changes in Server Actions. The browser never talks to Shopify until checkout, so the CSP keeps `connect-src 'self'` and images come through `/_next/image`.
- **Plain `fetch`, no dependency.** A small typed client and hand-written types for the handful of queries. `@shopify/hydrogen-react` and GraphQL codegen are not needed for about six queries (decided, T7.4 can revisit with a reason).
- **Env vars are new and server-only:** `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_STOREFRONT_TOKEN`, `SHOP_MODE` (`hosted` or `headless`). Never `NEXT_PUBLIC_`. Set in Vercel per environment, pulled locally with `vercel env pull` into `.env.local` (git-ignored). `.env.example` lists names only. `CLAUDE.md` "no env vars" is reworded in T7.4.
- **Shop mode switch.** `SHOP_MODE` is read at build: `hosted` (production until T7.10) keeps the nav on the subdomain and redirects `/shop`, `headless` (previews from T7.5) serves our pages. Unset means `hosted`. Cutover is one env change and a redeploy, and rolling back is the same.
- **Cart:** Shopify Cart API (`cartCreate`, `cartLinesAdd`, `cartLinesUpdate`, `cartLinesRemove`, `cart`). Cart id in an `httpOnly`, `Secure`, `SameSite=Lax` cookie set only in Server Actions. A small module store (`useSyncExternalStore`) shares cart state between the Add to cart button and the header cart, so no provider wraps the layout. Optimistic updates with `useOptimistic`.
- **Checkout** is a plain `<a href={checkoutUrl}>` in the same tab. Shopify owns everything after it.
- **Privacy:** the cart cookie is strictly necessary (a basket the visitor asked for), so no consent banner on our site. No analytics on our site. Shopify's own cookie banner covers the hosted store and checkout (owner setting).
- **Dropshipped stock:** Shopify's inventory mirrors the partner's stock (feed or app, set up in Shopify, S11 and S12). Our pages show it as given. Because it can lag, a customer can order something the partner has just sold out, so Syd needs a refund-and-apologise routine, and the product page words the delivery estimate as an estimate (S13). Our delivery line is one constant in the shop copy, not per-product data, until S13 says lead times differ.
- **We never build:** checkout, payments, accounts or login, order history, stock logic, supplier order routing or stock sync, tax or shipping maths, emails, reviews, wishlists, discounts UI, search.

## Test conventions for T7

- Vitest: typed fixture responses in `src/lib/shopify/fixtures/`, `fetch` mocked with `vi.spyOn(globalThis, 'fetch')`. Never real data, never the network.
- Playwright: a mock Storefront server (`tests/mocks/storefront-server.mjs`, plain Node `http`, no dependency) serving the same fixtures, started by the Playwright `webServer` list, with `SHOPIFY_STORE_DOMAIN` pointing at it and `SHOP_MODE=headless`. Shop specs run against a production build.
- Never hit the production store or a live checkout. The checkout test asserts the link's host and path only. Live test orders are owner manual checks (`shop-setup.md`), with Shopify's test mode.
- No secrets in git, fixtures or screenshots. A Vitest guard fails if a token-shaped string appears under `src/` or `tests/`.
- Tags: `@shop` (every shop spec), `@cart`, plus `@seo` and `@redirects` as today. Add to `testing.md` on first use.
- Red first, as everywhere. Prove each new guard bites once.

## Definition of done for every T7 ticket

Lint, typecheck, test:unit, build (shop routes static or ISR), e2e when a page or route changes. Docs updated in one pass. The T7 completion report (`docs/t7-completion-report.md`, created by whichever of T7.2 and T7.3 lands first) folded in as a short summary. `status.md` updated. The ticket's own file deleted. PR opened, never merged.

## Decisions already taken (T7.0, Haider can still change them)

- Shopify, A then B, Shopify-hosted checkout only. Stripe, Neon and Prisma are dropped.
- Dropshipped products from a partner company (answered 2026-11-28): no stock held, no local pickup, UK only with one flat rate, the partner ships to the customer.
- VAT registered (Syd's answer, to confirm with the accountant): prices include VAT and the VAT number is shown.
- Returns are the statutory 14 days, the customer pays return postage unless the goods are faulty (confirmed 2026-11-28). The returns address is the partner's, if their terms allow it (S14).
- The hosted store lives on `shop.teamautotech.co.uk` (a CNAME, so the main site and business email are untouched).
- The nav link opens in the same tab. A "Back to Team AutoTech" link goes in the Shopify theme header.
- Old WooCommerce URLs get temporary (307) redirects in A and permanent (308) ones at cutover.
- Sold-out products stay listed and indexable, marked "Sold out", with Add to cart disabled.
- No customer accounts in our UI.

## Open questions for Haider and Syd

Numbered S so they do not clash with F1 to F10 in `T8-brief.md`. Stage 1 of the owning ticket uses the default unless told otherwise.

| #   | Question                                                                                                                                                                        | Default                                                                                                                                                       | Owner      |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| S1  | What does Syd sell: which products, roughly how many, with variants? Any that need fitting?                                                                                     | **Answered:** products from a partner company, never held or posted by us (dropship). Range and count: ask Syd. Fitting stays enquiry-only (call or WhatsApp) | T7.1       |
| S2  | Is the business VAT registered?                                                                                                                                                 | **Answered: yes, to be confirmed by the accountant.** Prices include VAT, the VAT number is shown                                                             | T7.1       |
| S3  | Delivery: UK only? Flat rate? Collect from the workshop?                                                                                                                        | **Answered (default):** UK only, one flat rate. No pickup, because we hold no stock. The rate must cover the partner's delivery cost (S12)                    | T7.1       |
| S4  | Returns: who pays return postage on a change of mind?                                                                                                                           | **Confirmed:** statutory 14-day cancellation, customer pays return postage unless faulty. Returns go to the partner's address if their terms allow it (S14)   | T7.1       |
| S5  | Who owns the Shopify account, and on which plan?                                                                                                                                | **To be confirmed.** Working default: Syd owns it and pays (Basic plan), Haider is a staff or collaborator account                                            | T7.1       |
| S6  | Payment methods beyond Shopify Payments (cards, Apple Pay, Google Pay)?                                                                                                         | Shopify Payments only. PayPal later if customers ask                                                                                                          | T7.1       |
| S7  | Subdomain name                                                                                                                                                                  | `shop.teamautotech.co.uk`                                                                                                                                     | T7.1       |
| S8  | After cutover, what does the subdomain do?                                                                                                                                      | Stays Shopify's primary domain (checkout shows our name), theme pages point to /shop                                                                          | T7.10      |
| S9  | Product description formatting: plain paragraphs, or rich text (lists, bold) from Shopify?                                                                                      | Plain paragraphs first, rich text a follow-up                                                                                                                 | T7.6       |
| S10 | Does Syd need stock changes on our site within minutes?                                                                                                                         | Five minutes is fine (`revalidate = 300`). A webhook is a follow-up. The partner's feed is the real limit (S12)                                               | T7.4       |
| S11 | Who is the partner company, and how does an order reach them (a Shopify app, email, their own portal, a manual step by Syd)?                                                    | Ask Syd. Prefer an automatic route (an app or feed). A manual route is acceptable at low volume if Syd checks orders daily                                    | T7.1       |
| S12 | How do product data, prices and stock reach Shopify (feed, CSV, app, typed in by hand), and how often? What does the partner charge us per item and for delivery?               | Ask Syd. Our retail price and the flat rate must leave a margin after the partner's cost                                                                      | T7.1       |
| S13 | What delivery time does the partner quote, and does it differ by product?                                                                                                       | One estimate for all products, worded "usually X to Y working days". Per-product lead times become a follow-up                                                | T7.1, T7.6 |
| S14 | Can the partner take returns and faulty goods direct, and at what address? Who handles customer complaints?                                                                     | Customers contact Team AutoTech, which sorts it with the partner. The returns address is the partner's if they agree, otherwise the workshop                  | T7.1       |
| S15 | May the partner's product photos and descriptions be used on our site and the store?                                                                                            | Ask Syd to get it in writing. Without it, write our own descriptions and take our own photos                                                                  | T7.1       |
| S16 | Where is business email hosted?                                                                                                                                                 | **Answered (2026-11-07 notes): Fasthosts (`livemail.co.uk`).** Fasthosts stays an email supplier, so T7.12 moves DNS only                                     | T7.12      |
| S17 | Who is the registrar for teamautotech.co.uk?                                                                                                                                    | **Answered: GoDaddy**, registration and renewal only. The nameservers are Fasthosts' livedns on purpose                                                       | T7.12      |
| S18 | The site is on Vercel's free Hobby plan, which is non-commercial only. Option B puts a shop on it. Move to Vercel Pro ($20 a month, not verified) or another host before T7.10? | Yes: Pro (or a host that allows commercial use) before the cutover. Only the two Vercel records at the DNS host change. Haider and Syd decide                 | T7.10      |

## Interaction with T8

T7 changes these T8 tickets (each has a one-line "T7 impact" note):

- T8.1 runs between 7A and 7B. Shop specs written after it run on three engines.
- T8.2 runs after T7.11 and includes `/shop` and one product page in the lock.
- T8.3 to T8.6: the header gains a cart button (ultra header layout), the listing grid and product page need ultra treatment (more columns, capped two-column product layout).
- T8.7: Product JSON-LD and `serializeJsonLd` already exist from T7.9 (`lib/structured-data.ts`). T8.7 adds LocalBusiness beside them and folds the product metadata into `pageMetadata`.
- T8.8: the audit covers the cart drawer (`dialog`), the variant picker (radio group), the live region for cart updates and the header cart button.
- T8.9: shop pages join the measured set (product images from Shopify, the cart island's JS).
- T8.10: the CSP stays mostly as planned (Storefront calls are server-side). Add nothing for Shopify unless a probe shows a need. `buildCsp` reads `SHOP_MODE` only if it must.
- T8.12 and `hand-checks.md`: a live test order on a real phone, Apple Pay or Google Pay at checkout.
