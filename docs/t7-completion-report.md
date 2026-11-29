# T7 completion report (the shop link)

Running summary. Rewrite it at the end of each T7 ticket, do not append. Phase 7 was replanned on 2026-11-28 as link-only: the shop is a separate Shopify store at `shop.teamautotech.co.uk`, run by Syd's team. This site only links and redirects to it.

## Summary

- **Why:** the store is live and separate, so the nav "Shop" status (T6.4) had to become a real way in. Nothing else on this site changes: no `/shop` route, no cart, no environment variable, no dependency
- **Done so far:** T7.1 linked the hosted store in the docs. T7.2 made Shop a plain same-tab link to `SHOP_URL` in the nav, the mobile menu and the Footer Quick Links, and deleted `ShopLabel`
- **Still to do:** T7.3 (old WooCommerce URLs redirect permanently to the store), T7.4 (optional, DNS to GoDaddy), T7.5 (close the phase)

## Timeline

| Ticket | PR  | Merged | Notes                                                                                                                     |
| ------ | --- | ------ | ------------------------------------------------------------------------------------------------------------------------- |
| T7.1   | #44 | Yes    | Docs only: the hosted store is linked, S5 answered                                                                        |
| T7.2   | TBC | TBC    | Shop link in the nav, mobile menu and Footer, `ShopLabel` deleted, 483 Vitest, `Shop link` e2e group (4 tests per engine) |

## Decisions

- **No shared component.** `ShopLabel` existed to share a pill and hidden screen-reader text. With those gone, each place writes a plain `<a href={SHOP_URL}>{SHOP_LABEL}</a>` with its neighbours' classes, so nothing is duplicated
- **Plain `<a>`, same tab, no `target`, no `rel`.** The store is another site (the `conventions.md` rule for non-route links), and `noopener` only matters with `_blank`
- **`SHOP_URL` lives in `constants.ts`.** `MobileMenu` is a Client file, so it cannot import from a Server-only module. T7.3 reads the same constant
- **Mobile link closes the menu.** A visitor pressing Back from the store can get the page restored from the browser's page cache, with the menu open and scrolling locked
- **Footer includes Shop (Haider, 2026-11-29),** last in Quick Links. The route links keep `next/link`, Shop is one plain `<a>` after the loop

## Gotchas

- The page-wide faded guard only scans `main` and `footer`, never the header, so the nav Shop link's opacity is read by its own test. It must stay a token colour, never `opacity-*`
- A click test on a link to another site must stub the request (`page.route` on the origin) and assert the URL only. Never let a test reach the live store
- WebKit's Tab does not stop on links, so the Tab-order test is skipped there (as it was for the label)
