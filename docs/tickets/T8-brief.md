# T8 brief (read this before planning any T8 ticket)

Written in T7.0 (2026-11-28) from an Opus planning pass. Phase 8 is audits plus the ultrawide layout. Phase 7 (the Shopify shop, `T7-brief.md`) runs first and is out of scope here, except where it changes a T8 ticket (see Interaction with T7). This brief holds the rules shared by every T8 ticket. Each ticket's own file (`T8.1.md` to `T8.12.md`, same folder) holds its goal, scope, facts, tasks, tests and questions. Read `status.md`, this brief, the ticket file, then only the docs the ticket names.

Companion files: `T8-ultrawide.md` (the ultrawide design and the full test table, read for T8.3 to T8.6 and T8.2), `docs/hand-checks.md` (what only a person on a real device can check).

This brief and every ticket file are deleted at T8.12 (a ticket deletes its own file when it is done, as `workflow.md` says). Anything lasting moves into `design.md`, `testing.md`, `conventions.md` and the T8 completion report first.

## Order

| Ticket | Title                                                           | Type                   | Size | Depends on           |
| ------ | --------------------------------------------------------------- | ---------------------- | ---- | -------------------- |
| T8.1   | Firefox in Playwright, cross-browser fixes, WebKit flake        | Test setup and fixes   | M    | none                 |
| T8.2   | Responsive audit (320 to 1920) and narrow-layout lock           | Audit, small CSS, spec | M    | T8.1                 |
| T8.3   | Ultrawide foundation                                            | Code                   | M    | T8.2                 |
| T8.4   | Ultrawide homepage                                              | Code and `motion.css`  | L    | T8.3                 |
| T8.5   | Ultrawide service pages, About and 404                          | Code                   | L    | T8.3                 |
| T8.6   | Service page section index rail (ultra only)                    | Code, new component    | M    | T8.5                 |
| T8.7   | SEO: canonical, Open Graph, Twitter, share image, LocalBusiness | Code                   | M    | T8.1 (parallel okay) |
| T8.8   | Accessibility audit (WCAG 2.2 AA) and fixes                     | Audit and fixes        | L    | T8.6                 |
| T8.9   | Performance and Core Web Vitals audit, map facade               | Audit and fixes        | M    | T8.4, T8.8           |
| T8.10  | Security headers and CSP                                        | Code                   | S-M  | T8.9                 |
| T8.11  | Content and consistency sweep                                   | Code and data          | S    | T8.7                 |
| T8.12  | Close Phase 8                                                   | Docs and verification  | S    | all                  |

Why this order:

- Phase 7 runs around it: T8.1 slots between the shop's Option A (T7.1 to T7.3) and Option B (T7.4 onward), in parallel with T7.4. T8.2 to T8.12 follow T7.11, so the lock and audits see the final header (with the cart button) and the shop pages.
- T8.1 first, so every later red-first test is proven on three engines and the WebKit flake stops blocking full runs.
- T8.2 before any ultrawide work. Its `layout.spec.ts` is the proof that nothing below 2000px moved. Ultrawide cannot be reviewed safely without it.
- Ultrawide (T8.3 to T8.6) next: it is Syd's priority. The foundation is its own ticket so the breakpoint contract is reviewed once.
- T8.7 (SEO) is independent and can be pulled forward any time after T8.1. It has business value and touches different files.
- Accessibility, performance and security come last because they audit the final layouts. Accessibility before performance (the skip link and the modal menu change the DOM that gets measured). Performance before security (the map decision sets `frame-src`).
- The consistency sweep follows SEO: the JSON-LD `name` reads `siteConfig.name`, so a casing change carries through by itself.

Changes to the old status.md list: T8.1 widened (also the WebKit flake). T8.2 widened (320 to 1920 and the lock). The candidate T8.3 (JSON-LD and Open Graph) became T8.7, merged with canonical, Twitter and the share image because they share one metadata helper. Added: four ultrawide tickets, accessibility, performance, security, consistency and a closing ticket.

## Shared rules for every Stage 1

On top of `workflow.md`. Every Stage 1 states:

- Viewports and engines covered (Chromium, WebKit, Firefox from T8.1).
- Existing tests that must change (needs approval, never silent), shared types or constants that change (flag), new tokens, and the CSS and JS size impact (T5 kept a phase to under 3 KB gzipped of CSS, ultrawide is estimated at 1.5 to 2.5 KB).
- Manual checks, with anything that needs a real device marked **not verified** (no iPhone exists, see memory note and `hand-checks.md`).
- Probe in a real browser before writing tests for anything involving scroll, sticky, hover or timelines (Chromium, WebKit, Firefox), as `workflow.md` says.
- Audit tickets record findings in a fixed table in the T8 completion report: page, size, engine, issue, severity (blocker, AA fail, cosmetic), fix in this ticket or follow-up.
- Open questions are product or business calls only. Everything else is decided with a recommendation.

## Ultrawide contract (summary, full detail in `T8-ultrawide.md`)

- One new breakpoint, `ultra`, at 125rem (2000px), width only, no aspect-ratio query. A laptop-width window on an ultrawide must stay narrow. 1920x1080 at 100% must stay exactly as today.
- Page content caps at 160rem (2560px) with a 4rem gutter, centred. Above 2560 the content stays capped and centred, and full-bleed backgrounds (hero, bands, footer) run edge to edge.
- Every ultrawide change is an `ultra:` utility added beside the existing classes, so CSS below 2000px is unchanged in effect. Tokens only, no raw hex, no `vw`. In `motion.css` write `@media (min-width: 125rem)` with a comment pointing at the token, as the existing `64rem` is.
- Nothing below 2000px may change. T8.2's `layout.spec.ts` proves it and must stay green and unedited in T8.3 to T8.6.

## Test conventions for T8

- Geometry, never class names. New page object `tests/pages/LayoutAudit.ts` (created in T8.2, extended in T8.3).
- New viewport presets live in `tests/config/testData.ts` (see `T8-ultrawide.md`). Do not add ultrawide sizes to `viewports` itself: other specs read it directly. Page-wide guards get ultra through a new `pageGuardViewports`.
- Tags: `@ultrawide`, `@responsive`, `@seo`, `@a11y`, `@performance`, `@security` (add to `testing.md` when each is first used).
- A `scrollTimeline` worker fixture (T8.1) skips scroll-timeline tests where the engine lacks it. Skips use feature detection, not `browserName`, wherever the reason is a missing feature.
- SEO, performance and security specs run against `pnpm build && pnpm start`.
- Use the documented worker count from T8.1 for full runs (WebKit hangs or flakes at the default count on this machine, `--workers=2` was clean).
- No committed screenshot baselines (OS-bound, no CI, fonts and timelines make big viewports flaky). Each visual ticket writes a throwaway contact-sheet script in the scratchpad and attaches the PNGs to the PR.
- Red first. Prove a new guard bites once with a deliberate fault. A test that passes before the code exists is not proof.

## Definition of done for every T8 ticket

Lint, typecheck, test:unit, build, and e2e on all three engines when a page or route changes. T8.2's lock green. Contact sheet attached for visual tickets. Docs updated in one pass. The T8 completion report (`docs/t8-completion-report.md`, created in T8.1, rewritten as a short summary each ticket like T5 and T6) folded in. `status.md` updated. The ticket's own file deleted. PR opened, never merged.

## Decisions already taken (T7.0, Haider can still change them)

- Breakpoint is width only, at 2000px. 1920 stays as today.
- WhatsApp widget follows the content edge at ultra.
- No `aggregateRating` in structured data. No invented `geo` or `priceRange`.
- CSP without nonces (the site is static). Applied in production builds only.
- Geometry assertions, not screenshot baselines.
- Section index rail is ultra only. An odd last FAQ question in a two-column grid is accepted.
- Service hero originals (about 20.8 MB) are kept by the old decision. Revisit in T8.9 only on measurement.
- Firefox shows the finished page with no scroll effects below version 159 (old decision). Firefox is a Playwright project from T8.1.

## Findings from the T7.0 code reading (not in status.md before)

1. The homepage hero photo is 626x351 (51 KB, checked). It is soft at 1280 and would be stretched 4 to 5.5 times on an ultrawide. The Mechanical hero uses the same file. A new wide source is the only fix.
2. `security.jpg` is a tall portrait (3899x5848) and `ServiceHero` is a fixed 400px tall with `object-center`, so a wide window shows a thin slice of it.
3. The Navbar row is `max-w-6xl px-4`, `SectionWrapper` is `px-4 sm:px-6 lg:px-8`, so from `lg` the logo sits 16px left of the content edge. Fixing it with `lg:px-8` would remove the 32px gap before the call button at 1024 (T6.4). Measure first.
4. `priority` on `next/image` is deprecated in Next 16 (use `preload`, `loading="eager"` or `fetchPriority="high"`). Used on `HeroSection`, `ServiceHero` and the Navbar logo.
5. Playwright's `isMobile` is not supported on Firefox, so the touch test in `interaction.spec.ts` must skip there (to confirm on the first run). The bundled Firefox version, and whether it has scroll timelines (159 and up), is unknown until T8.1.
6. A wider reviews track breaks the carousel depth keyframes. A neighbour's rest position is `p = 0.5 - (S+G)/(W+S)` (S slide width, G gap, W track width). It reproduces the documented 2.1%, 5.1% and 11.2% at 1024, 1280 and 768. With S 896 and G 24, a track wider than about 1525px pushes the neighbour off the flat 0 to 12% stretch (18% to 23% at 2000 to 2560). Ultrawide reviews need their own keyframes.
7. No skip link exists, and once the Services button has focus its 24 dropdown links join the tab order.
8. Contrast: `text-background` on accent is about 5.6:1 (passes), accent on background about 5.6:1, muted on surface about 6.1:1. The `ServiceCard` "Popular" pill and the `ReviewCard` initials use `bg-accent text-foreground` (about 3.06:1, fails AA for small text). Footer social links open a new tab with no "(opens in a new tab)" text.
9. No canonical link, Open Graph or Twitter tags exist, and the home page has no metadata of its own. Next merges metadata shallowly, so a page that sets `openGraph` replaces the layout's whole object.
10. A CSP with nonces needs dynamic rendering. The site is static, so the policy must be the "without nonces" form (`'unsafe-inline'`), sent from `next.config.ts` `headers()`.
11. `SectionWrapper.test.tsx` asserts `max-w-6xl`. Keep that class and add `ultra:` classes beside it.

Items 1 to 3 were checked by Haider's agent on the code and files (the image sizes by reading the files). Pixel figures for widths of 2000 and up are calculated from the code, not measured. Probe them in Stage 1.

## Interaction with T7

The shop lands before T8.2, so these T8 tickets cover it too (each has a one-line "T7 impact" note):

- T8.2: the lock includes `/shop`, one product page and the header cart button.
- T8.3 to T8.6: ultra treatment for the header cart button, the product grid and the product page.
- T8.7: `serializeJsonLd` and Product JSON-LD already exist (T7.9). Add LocalBusiness beside them and fold the shop metadata into `pageMetadata`.
- T8.8: the basket drawer, variant picker, Add to cart live region and cart button join the audit.
- T8.9: shop pages and the cart island join the measured set.
- T8.10: Storefront calls are server-side, so the planned CSP should hold. Prove it on the shop pages and the drawer.
- T8.12: adds the T7 rows in `hand-checks.md`.
- The "no env vars" rule changed in T7.4 (server-only shop env vars). `buildCsp(env)` and the test presets must not assume an empty environment.

## Open questions for Haider (answers are recorded here as they come)

Each has a recommended default that Stage 1 of the owning ticket uses unless told otherwise. Numbered F. The shop's questions are S1 to S15 in `T7-brief.md`.

| #   | Question                                                                                                                                                                   | Default                                                                                           | Owner |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----- |
| F1  | Syd's monitor: resolution, Windows scaling, browser, maximised or not?                                                                                                     | 3440x1440 at 100%, Chrome or Edge, maximised. The 2000px breakpoint also covers 2560x1080 at 125% | T8.3  |
| F2  | Homepage hero image: can you supply a wide version (3840x1646 or more, 21:9 or wider, subject in the right third, 500 KB or less)?                                         | Ship the ultra layout with the current photo, keep the sharpness test as `fixme`                  | T8.4  |
| F3  | Section index rail on service pages at ultra: wanted?                                                                                                                      | Yes                                                                                               | T8.6  |
| F4  | Fix primary button, Popular pill and review initials contrast now (dark text on orange)?                                                                                   | Yes, one token class, the accent can still change                                                 | T8.8  |
| F5  | Turn the Google map into click-to-load? Accept AVIF images (more Vercel image transformations)?                                                                            | Map yes. AVIF decided after the T8.9 measurement                                                  | T8.9  |
| F6  | LocalBusiness: type `AutoRepair`, and the structured hours as on the site (Mon to Fri 10:00 to 17:30, closed weekends)?                                                    | `AutoRepair`, the site's hours, no coordinates, no price range, no star rating                    | T8.7  |
| F7  | Brand casing: "Team AutoTech" or "Team Autotech"? It should match the Google Business Profile name exactly.                                                                | "Team AutoTech" (title, tests and reviews already use it). Confirm with Syd if unsure             | T8.11 |
| F8  | May T8.8 add `@axe-core/playwright` as a dev-only dependency?                                                                                                              | Yes, never shipped to visitors                                                                    | T8.8  |
| F9  | Merge timing: T8.3 alone makes `main` look half-done at 2000px and up until T8.4 and T8.5 land. Merge them close together, or ship T8.3 with the cap held at its old size? | Hold T8.3's merge until T8.4 is approved, then merge both                                         | T8.3  |
| F10 | Can Syd look at the preview on his monitor after T8.6 (a 10 minute checklist), with his feedback becoming tickets before T8.12?                                            | Yes                                                                                               | T8.6  |

Still waiting on Syd from before T8 and unchanged: the WhatsApp prefill wording, the "Unit 4 - 12 Wenning Street" address and the Error Code Delete title. T8.11 leaves them open unless he has answered.
