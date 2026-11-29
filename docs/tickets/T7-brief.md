# T7 brief (read this before planning any T7 ticket)

Written in T7.0 (2026-11-28) and rewritten the same day after the plan changed. Phase 7 is the shop, and it is now **link-only**. This brief holds the rules shared by every T7 ticket. Each ticket's own file (`T7.2.md` to `T7.5.md`, same folder) holds its goal, scope, facts, tasks, tests and questions. The owner steps live in `docs/shop-setup.md`.

This brief and every ticket file are deleted at T7.5 (a ticket deletes its own file when done, as `workflow.md` says). Anything lasting moves into `architecture.md`, `testing.md`, `design.md` and the T7 completion report first.

## Purpose and plan

Syd sells through a Shopify store at `shop.teamautotech.co.uk`. Syd's team builds and runs it inside Shopify, and it is a **separate entity** from this site (Haider, 2026-11-28). Shopify owns products, stock, payments, tax, shipping, orders, emails and checkout, and the products come from a partner company that ships to the customer (dropshipping), so none of that is tracked in this repo.

This site only **points at the store**:

- the nav and Footer link to it (T7.2)
- the old WordPress shop, basket, checkout, account and product URLs redirect to it, permanently (T7.3)

**Dropped on 2026-11-28 (the old Option B):** our own `/shop` listing, product pages, basket drawer, Storefront API client, cart Server Actions, `SHOP_MODE`, Shopify env vars, shop SEO and the T7.10 cutover. The old T7.4 to T7.11 briefs were deleted. Nothing in them is needed, so there is no `/shop` route, no cart and no shop environment variable on this site. The "no env vars" line in `CLAUDE.md` stays true.

Search Console: Haider added the store's own sitemap (`https://shop.teamautotech.co.uk/sitemap.xml`) to the Search Console property for this domain (2026-11-28). Our `sitemap.ts` never lists shop URLs, and the store's URLs are permanent now, so that is fine.

## Order

| Ticket | Title                                                  | Type              | Size | Depends on               |
| ------ | ------------------------------------------------------ | ----------------- | ---- | ------------------------ |
| T7.1   | Link the hosted store (done, PR #44)                   | Docs              | XS   | none                     |
| T7.2   | Shop link in the nav, mobile menu and Footer           | Code              | S    | T7.1                     |
| T7.3   | Old WooCommerce URLs redirect permanently to the store | Code and data     | S    | T7.1 (parallel T7.2)     |
| T7.4   | Move DNS hosting from Fasthosts to GoDaddy (optional)  | Owner setup, docs | S    | T7.2 (any time after)    |
| T7.5   | Close Phase 7                                          | Docs, verify      | XS   | T7.2, T7.3 (T7.4 if run) |

Then Phase 8 (`T8-brief.md`). T8.1 no longer waits on anything from Phase 7, so it can start now, in parallel with T7.2 and T7.3 (they touch different files: T7.2 and T7.3 change `src/` and the unit and redirect specs, T8.1 changes the Playwright setup).

Why this order:

- T7.2 and T7.3 are independent and small. Both point at the same URL, so either can land first.
- T7.4 is owner work and was only ever tied to the shop launch. With no cutover it can run any time after T7.2, or never.
- T7.5 is a short close-out, so Phase 7 is not left half-documented.

## Shared rules for every T7 Stage 1

On top of `workflow.md`. Every Stage 1 states:

- Viewports and engines covered (Chromium and WebKit, plus Firefox once T8.1 is merged).
- Existing tests that must change (needs approval), shared types or constants that change, new env vars (none expected), new dependencies (none expected), new tokens, and the JS and CSS size impact.
- Manual checks, with anything needing a real device marked **not verified**. Never click through to the live store or place an order from a test.
- Open questions are product or business calls only. Everything else is decided with a recommendation.

## Architecture decisions (summary)

- **A plain link, not an integration.** The store URL is one constant, `SHOP_URL` in `constants.ts` (`https://shop.teamautotech.co.uk`). The nav, the mobile menu, the Footer and the redirects all read it. A Client file such as `MobileMenu` cannot import it from a Server-only module, which is why it lives in `constants.ts` (the T6.4 reason).
- **No shop code on this site.** No `/shop` route, no cart, no Storefront API, no shop environment variable, no `SHOP_MODE`, no new dependency. The site stays fully static.
- **Same tab.** The link is a plain `<a>` (non-route link, `conventions.md`) and opens in the same tab. The store's theme links back with "Back to Team AutoTech" (set in Shopify).
- **Permanent redirects.** The store is permanent, so old shop URLs get 308, as the T6.2 redirects do. The earlier plan used 307 only because a cutover was planned.
- **Privacy.** This site sets no cookie for the shop and loads nothing from Shopify. The link is the only connection. Shopify's own cookie banner covers the store (owner setting, not tracked here).
- **We never build:** checkout, payments, accounts, order history, stock logic, supplier routing, tax or shipping maths, emails.

## Test conventions for T7

- Vitest and Playwright only, no network. Playwright must never fetch the live store: a click test intercepts the route, and a redirect test sets `maxRedirects: 0` and reads the `location` header.
- Tags stay as today (`@interaction`, `@redirects`). Nothing new to add to `testing.md`.
- Red first, as everywhere. Prove each new guard bites once.

## Definition of done for every T7 ticket

Lint, typecheck, test:unit, build, e2e when a page or route changes. Docs updated in one pass. The T7 completion report (`docs/t7-completion-report.md`, created by whichever of T7.2 and T7.3 lands first) folded in as a short summary. `status.md` updated. The ticket's own file deleted. PR opened, never merged.

## Decisions already taken (Haider can still change them)

- The shop is a separate Shopify store on `shop.teamautotech.co.uk` (a CNAME, so the main site and business email are untouched). This site links and redirects to it and nothing more (2026-11-28).
- Syd owns and pays for the store, Haider uses Syd's account (S5). Everything inside Shopify is Syd's and Shopify's.
- Old WooCommerce URLs redirect permanently (308) to the store.
- The nav link opens in the same tab.
- No customer accounts, cart or checkout on this site.

## Questions

Most of the old S1 to S18 list was about the Shopify store itself and is now Syd's to settle inside Shopify, so it is not tracked here. For the record:

| #                        | Question                                                        | State                                                                                                                                                              |
| ------------------------ | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| S1 to S4, S6, S11 to S15 | Products, VAT, delivery, returns, payments, the partner's terms | Shopify side, Syd's. Answers so far (2026-11-28): dropshipped products, VAT registered (accountant to confirm), UK only at one flat rate, statutory 14-day returns |
| S5                       | Who owns the Shopify account                                    | **Answered:** Syd owns and pays, Haider uses Syd's account directly                                                                                                |
| S7                       | Subdomain name                                                  | **Answered:** `shop.teamautotech.co.uk`                                                                                                                            |
| S8 to S10                | Cutover, rich text, stock refresh                               | Moot (no cutover, no product pages on this site)                                                                                                                   |
| S16, S17                 | Email host and registrar                                        | **Answered:** Fasthosts (`livemail.co.uk`) and GoDaddy                                                                                                             |
| S18                      | Vercel Hobby plan                                               | No longer tied to a shop cutover. Whether a business site belongs on Hobby is a separate decision (see `hosting-and-dns.md`)                                       |

Open for Haider (defaults in the ticket files): which old shop URLs to redirect and where `/cart` and `/account` land on the store (T7.3), and whether to run T7.4 at all.

## Interaction with T8

Phase 7 no longer adds shop pages, a cart button or env vars, so the "T7 impact" notes in the T8 tickets were removed. What is left:

- T8.2 to T8.6: the nav gains a "Shop" link (T7.2), a plain nav item that lays out like About. T8.2's lock should be taken after T7.2 lands so it locks the final header.
- T8.7 and T8.10: nothing shop-related. The store's pages are not on this site, so no Product JSON-LD or CSP change.
- T8.12 and `hand-checks.md`: one row, a click-through to the store on Android (T7.2).
