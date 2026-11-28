# T8 ultrawide: design and test plan

Source for T8.2 (the lock), T8.3 to T8.6 and the page-wide guards. Pixel figures for widths of 2000 and up are calculated from the code, not measured: probe them in Stage 1 of each ticket. When T8.3 to T8.6 land, fold the design into `design.md` and the tests into `testing.md`, then this file goes with the phase.

Why: Syd (the owner) uses an ultrawide monitor, and today every page is a 1152px column (`max-w-6xl` in `SectionWrapper` and `Navbar`) with huge empty margins.

## 1. Breakpoint contract

```css
/* globals.css, plain @theme (not inline) */
@theme {
  --breakpoint-ultra: 125rem; /* 2000px: ultrawide layout */
  --container-ultra: 160rem; /* 2560px page cap at ultra, gutters included */
}
:root {
  --ultra-gutter: 4rem; /* side padding at ultra (px-16) */
  --rail-width: 18rem; /* service section index (T8.6) */
  --rail-gap: 4rem;
}
```

- Width only, no aspect-ratio query. A maximised browser on 16:9 has an inner aspect near any threshold that would catch 21:9, and a snapped window can be anything. Every ultra feature needs width, not shape. A `--breakpoint-*` token sorts after `2xl` by itself and gives `max-ultra:` for the existing `max-lg:`/`lg:` pairing rule.
- 2000px, not 2400 or 2560, because of Windows display scaling (CSS width is monitor width divided by scale):

| Screen and scaling                      | CSS width | Gets ultra?      |
| --------------------------------------- | --------- | ---------------- |
| 2560x1080 at 125%                       | 2048      | Yes              |
| 3440x1440 at 125%                       | 2752      | Yes              |
| 3440x1440 at 150%                       | 2293      | Yes              |
| 5120x1440 at 125%                       | 4096      | Yes              |
| 1920x1080 at 100% (most common desktop) | 1920      | No (80px margin) |
| 2560x1080 at 150%                       | 1707      | No (accepted)    |

- Side effect, accepted: 16:9 QHD at 100% (2560) and 4K at 150% also get ultra. The layout is designed for width, so that is fine.
- Above 2560 (3440, 5120): content stays capped at 2560 and centred. Hero, bands, the Why Choose Us surface and the footer background stay full-bleed. No separate 32:9 tier.
- Rules: every change is an `ultra:` utility beside the existing classes. Tokens only, no raw hex, no `vw` (use `%` on fixed elements, `dvh` for height caps). In `motion.css` write `@media (min-width: 125rem)` with a comment pointing at the token.

## 2. Section by section at ultra (2000px and up)

G is `--ultra-gutter`, C is `--container-ultra`.

| Section                                      | Change at ultra                                                                                                                                                                                                                                                                                             | Stays the same                                                       |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `SectionWrapper`                             | `ultra:max-w-(--container-ultra) ultra:px-(--ultra-gutter)`. Left padding becomes `calc(G + var(--rail-offset, 0px))` so the service rail can reserve space (T8.6)                                                                                                                                          | `max-w-6xl` and the sm and lg padding below ultra                    |
| Navbar                                       | Inner row gets the same ultra cap and gutter, so the logo and call button line up with the content edges                                                                                                                                                                                                    | Items, `min-w-70`, `h-16`, `z-30`                                    |
| ServicesDropdown                             | `ultra:inset-x-(--ultra-gutter) ultra:mx-auto ultra:max-w-384` (1536px, centred). Five columns about 280px wide, so "Ghost Immobiliser II" fits on one line. Must contain the Services button's x position at 2000 and up                                                                                   | Subgrid rows, hover and focus-within                                 |
| MobileMenu, ScrollProgress                   | None                                                                                                                                                                                                                                                                                                        | Everything                                                           |
| WhatsAppWidget                               | Right offset `max(1.5rem, calc((100% - C) / 2 + G))`, so its right edge follows the content edge (at 3440 it sits at the content corner, not 440px further out). `%` on a fixed element is the viewport, so no `vw`                                                                                         | `bottom-6`, size, pulse, colours                                     |
| HeroSection (home)                           | Height `min(48rem, 80dvh)`. Text wrapper gets the ultra container, left-aligned, h1 `text-6xl`. Gradient turns left to right (dark behind the text, photo clear on the right). Stripe `origin-left`. Image `object-[70%_50%]` keeps the subject (right third). Needs a new image of at least 3840x1646 (F2) | Hero motion steps, h1 rises without fading, no CTA button at desktop |
| ServicesGrid                                 | One row of 6 cards (about 292px at 2000, 385px at 2560)                                                                                                                                                                                                                                                     | 2, 3, 3 columns below, stagger wrappers, centred h2                  |
| WhyChooseUs                                  | Cards turn horizontal (icon beside text, `ultra:flex-row`). Still 4 columns                                                                                                                                                                                                                                 | The band, `reveal-stagger`, `lift`, the stripe                       |
| Reviews                                      | `ReviewsSection` bleed gains `ultra:-mx-(--ultra-gutter)`, so the track runs the full container. `--slide` stays 56rem (keeps the 896px minimum). Exactly 3 cards visible, the second neighbour hidden. New wide keyframes in `motion.css` (see section 4)                                                  | JavaScript, order window, autoplay, arrows, dots, tilt tokens        |
| FindUs                                       | `grid-cols-[minmax(0,1fr)_minmax(0,2fr)]`. Map frame 448px tall (`h-112`, not 512, so the tall-reveal fade stays short)                                                                                                                                                                                     | max-lg and lg reveal pairing, `overflow-x-clip`                      |
| AboutSnippet                                 | None (a centred measure suits a short closing note)                                                                                                                                                                                                                                                         | Everything                                                           |
| Footer                                       | `grid-cols-[2fr_1fr_1fr_1fr]`, brand description `max-w-md`                                                                                                                                                                                                                                                 | `reveal-stagger-entry`                                               |
| ServiceHero                                  | Height `min(36rem, 60dvh)` (576px). h1 `text-6xl`. Focus point per category through a new `CategoryTheme.heroPositionClassName` (literal `ultra:object-[x_y]`, tuned on screenshots). **Shared type change: flag it in Stage 1**                                                                            | Text pinned to the bottom, motion steps, the motif                   |
| SectionShell split                           | Heading one quarter, body three quarters (`minmax(0,1fr) minmax(0,3fr)`), `gap-24`                                                                                                                                                                                                                          | Order flip for split-reverse, glow, `overflow-clip`, numbering       |
| Prose                                        | Three or more paragraphs: two CSS columns, the lead spans both, block capped at 72rem (columns about 544px, roughly 70ch). One or two paragraphs: one column at `max-w-prose`                                                                                                                               | One reveal on the block                                              |
| Steps                                        | One row of N columns (N from the step count, 3 to 5, a literal record like `SpecBand`)                                                                                                                                                                                                                      | `reveal-stagger`, `pop-in` badges                                    |
| FAQ                                          | Two-column grid of separate bordered rows. An odd last question is accepted                                                                                                                                                                                                                                 | Whole row clickable, `details-expand`, edge bar                      |
| Feature list                                 | Two columns, row dividers move to each item's top border                                                                                                                                                                                                                                                    | `reveal-stagger`                                                     |
| Feature grid                                 | New `ultra` key in `GridPlan`: 1 to 6 features in one row, never an orphan                                                                                                                                                                                                                                  | sm and lg plans                                                      |
| Feature alternating                          | List capped at 90rem so the zig-zag stays within 1440px                                                                                                                                                                                                                                                     | Cards `max-w-2xl`, the max-sm and sm reveal pairing                  |
| SpecBand                                     | One row, up to 6 columns. No live page: check with `TEMP-VISUAL` data                                                                                                                                                                                                                                       |                                                                      |
| Video                                        | Figure and root `max-w-6xl` (1152px). `POSTER_SIZES` gains `(min-width: 2000px) 1152px`                                                                                                                                                                                                                     | Click-to-load facade, focus moves into the player                    |
| EnquiryBand, ServiceCtaBand, ComingSoonPanel | None (centred calls to action, full container)                                                                                                                                                                                                                                                              | Everything                                                           |
| RelatedServices                              | Capped at 112rem (3 cards about 580px)                                                                                                                                                                                                                                                                      | 1, 2, 3 columns below                                                |
| About                                        | Category cards 5 in one row (every span 1 added to `CATEGORY_CARD_SPANS`). Facts panel inner two columns                                                                                                                                                                                                    | PageHero, 3/5 + 2/5 split, reveals                                   |
| 404                                          | None (centred `max-w-2xl`)                                                                                                                                                                                                                                                                                  | Everything                                                           |
| Section index rail (T8.6)                    | See section 5. Not rendered below ultra                                                                                                                                                                                                                                                                     |                                                                      |

## 3. Wireframes

Homepage at 2560x960 (content 2432px, gutter 64px):

```
|<-64->|<------------------------- content 2432 ------------------------->|<-64->|
| [logo]                           Services v   About   Shop   [Get a Quote: 01282 ...] |
|=================================================================================|
| HERO full-bleed photo, 768px tall, gradient dark on the left -> clear      (photo |
|   Vehicle Remapping, Auto Electrical &                                 subject in |
|   Tuning Specialists in Nelson            (text-6xl, left)            right third)|
|   ==                                                                              |
|---------------------------------------------------------------------------------|
|                         Our Most Popular Services                               |
|  [card ][card ][card ][card ][card ][card ]            <- one row of 6          |
|---------------------------------------------------------------------------------|
|##### surface band (full-bleed) ##################################################|
|  [ic| 15 Years   ][ic| Authorised ][ic| We'll Fix  ][ic| 5.0 Google ]            |
|---------------------------------------------------------------------------------|
|                        What Our Customers Say                                   |
| [ side 0.9, dimmed ][        CENTRE 896        ][ side 0.9, dimmed ]  <- 3 shown|
|---------------------------------------------------------------------------------|
|  Find Us              | [================== map 2/3, 448 tall ===============]  |
|---------------------------------------------------------------------------------|
|##### footer [brand 2fr      ][links][contact][hours] ##########################|
|                                                                     (WA) <- content edge |
```

At 3440x1320 the page is identical in a centred 2560 container with 440px margins. The hero photo, the Why Choose Us band, divider lines and footer background run edge to edge. At 5120 the margins are 1280px.

Service page (BMW Programming) at 2560x960:

```
| header (same ultra container)                                                    |
|================ progress bar, full width, 2px ===================================|
| SERVICE HERO full-bleed 576px, focus point per category                          |
|----------------------------------------------------------------------------------|
| ON THIS PAGE     |  01              | Lead paragraph spans both columns ......   |
|  01 Programming  |  ==              | para 2 ........  | para 3 ........        |
|  02 What We Can  |  Programming for |  (two columns, max 72rem)                  |
|  03 How It Works |  Your BMW        |                                            |
|  04 FAQ          |-----------------------------------------------------------------|
| [Call] [WhatsApp]| [list item  ][list item  ]                                      |
|  (sticky, 288px) |-----------------------------------------------------------------|
|                  | [1 step  ][2 step  ][3 step  ][4 step  ]                         |
|                  |-----------------------------------------------------------------|
|                  | [faq q    ][faq q    ]                                          |
|----------------------------------------------------------------------------------|  <- rail stops
|                Interested in BMW Programming?  [Call] [WhatsApp]   (full width)  |
|           You might also be interested in   [card][card][card]  (max 112rem)    |
```

## 4. Motion at ultra

- Scroll reveals (`view()`, `cover 0% cover 30%`) are measured against window height, so their timing does not change. `reveal-stagger` covers up to the sixth child: 6 Popular cards, 6 features and up to 5 steps all fit. `reveal-left` and `reveal-right` stay inside their `overflow-clip` ancestors. The new FAQ grid, list grid and steps row add no side slide.
- Carousel depth: wide keyframes only (`depth-card-wide`, `depth-dim-wide`, `depth-ring-wide`, and `star-pop-wide-1` to `-5`), applied inside `carousel-depth` under `@media (min-width: 125rem)`. Side look held 0 to 28% and 72 to 100%, centre look 46 to 54%. Star n rests until 28+3(n-1)% and is full from 34+3(n-1)%. Neighbours rest at 18% to 23.4%, inside the flat stretch. Keyframe stops cannot use variables, so the wide set is a literal copy: comment the pair, and if `--slide` or `--gap` change, recheck `p` at 2000 and 2560. Tokens (`--depth-*`, `--star-rest`) unchanged. Without scroll-timeline support (older Firefox) or with reduced motion, three equal cards.
- `overflow-clip` rule: the rail sits outside every `SectionShell`. `overflow: clip` does not create a scroll container, so `sticky` still works against the page. The rail's own `overflow-y-auto` (short windows) makes it a scroller, so nothing inside it may carry a `view()` reveal.
- Rail marker (T8.6, a new block `index-mark`): each numbered section declares `view-timeline: --sec-N` from a literal record (N = 1 to 8). The rail and the sections share an ancestor with `timeline-scope`, and rail item N runs a `scale` 0, 1, 1, 0 keyframe on `--sec-N`, `fill: none`. Names must not contain "view" (`revealAudit` rule). It goes inside the reduced-motion and `@supports (animation-timeline: view())` guards. It animates `scale` only. Safari 26 support for `timeline-scope` is unverified: probe in Stage 1 and drop the marker to a follow-up if WebKit fails.
- Unchanged: `ScrollProgress`, hero settle, `hero-in`, `lead-in`. `PageTransition` is opacity only, so it does not break `sticky`.
- Risk: `MotionAudit.revealAudit` and `heldFillCount` will see the marker timelines. They must be live, on the page scroller and hold no fill. Check before writing T8.6 tests.

## 5. Section index rail (T8.6)

```
ServicePageTemplate
  ScrollProgress
  ServiceHero
  <div class="divide-y">
    <div class="relative divide-y [timeline-scope:...] ultra:[--rail-offset:calc(var(--rail-width)+var(--rail-gap))]">
      <SectionIndex sections plan />   // aside: hidden ultra:block, nav sticky below the header, max-h with overflow-y-auto
      {children}                       // SectionWrappers read --rail-offset
    </div>
    <ServiceCtaBand/> <RelatedServices/>  // no offset: full container
  </div>
```

- `planSections` moves to `src/lib/section-plan.ts` (pure, shared by `ServiceSections` and `SectionIndex`), in its own commit. It returns `{ section, number, layout, id }`, with `id = sectionAnchorId(title)`. Titles are unique per page (T6.7 gotcha). `SectionShell` gains an `id` prop.
- A `nav` with `aria-label` from the exported `SECTION_INDEX_LABEL = 'On this page'`: an `ol` of links ("01 Programming for Your BMW"), then Call (landline) and WhatsApp `LinkButton size="sm"`. It renders only with 2 or more titled sections. A Server Component, so it works with JavaScript off. `hidden ultra:block`, so it is out of the accessibility tree below ultra.

## 6. What must not change below 2000px (locked by T8.2)

- Container 1152 at 1280, 1440 and 1920. Header and content edges as today.
- Popular grid columns 2, 3, 3, 3 (375, 768, 1024 and up). Why Choose Us 1, 2, 4. Footer 2, then 4 from `lg`.
- Reviews: centre card at least 896 from `lg`, 1 visible at 1280 (104px peeks).
- Hero heights 500 or 600, service hero 400. Split sections side by side from `lg`. Dropdown five columns with level lists.
- WhatsApp widget 24px from the right and bottom. No sideways scroll. Every motion token and existing motion test unchanged. `reviews-depth.spec.ts` values at 375, 768 and 1280 unchanged.

## 7. Risks

1. 2560x1080 at 150% scaling (1707) gets the narrow layout. Accepted. Check Syd's real scaling (F1).
2. Until a new hero image arrives, the ultra hero is visibly soft. The layout can ship first.
3. Tailwind arbitrary values need underscores for spaces inside `calc` and `max`. Test the `max()` expressions on all three engines.
4. `SectionWrapper` is shared by every section, so one ultra class reaches every page. Every ultra ticket looks at all page types at 2000, 2560 and 3440.
5. CSS budget: about 1.5 to 2.5 KB gzipped for all ultra work (estimate).
6. The wide carousel keyframes duplicate 8 keyframe blocks.
7. The rail marker needs `timeline-scope` (not verified in WebKit).
8. An FAQ grid with an odd count, or a long open answer beside a short question, leaves white space. Accepted.
9. Services dropdown hover path: moving straight down from the button must land on the panel. Test at 2000 and 3440.
10. Big viewports in headless WebKit may be slow. Budget for it in T8.3.

## 8. Viewport presets (`tests/config/testData.ts`, added in T8.3)

Heights are a maximised browser's inner height, not the monitor's.

| Name                            | Size      | Role                                                                 |
| ------------------------------- | --------- | -------------------------------------------------------------------- |
| `fullHdViewport`                | 1920x960  | Negative: keeps today's layout (most common desktop)                 |
| `belowUltraViewport`            | 1999x960  | Negative boundary                                                    |
| `ultraViewports.ultraStart`     | 2000x960  | Positive boundary (2560x1080 at 125% is 2048)                        |
| `ultraViewports.ultrawide1080`  | 2560x960  | 2560x1080 at 100%, and QHD                                           |
| `ultraViewports.ultrawide1440`  | 3440x1320 | 3440x1440 (likely Syd's)                                             |
| `ultraViewports.superUltrawide` | 5120x1320 | 32:9                                                                 |
| `laptopOnUltrawideViewport`     | 1280x1320 | Negative: a snapped laptop-width window on a tall ultrawide          |
| `ultraShortViewport`            | 2560x600  | Ultra width, very short window: hero cap, rail scrolls inside itself |

Page-wide guards (`motion.spec.ts`): add `ultraStart` to the five loops (faded, sideways, layout shift, reduced motion, JS off) through a new `pageGuardViewports = { ...viewports, ultra: ultraViewports.ultraStart }` used only by the `sizes` line. That edits an existing spec without changing an assertion, so T8.3 Stage 1 needs approval. Cost about 45 tests per browser (about 120 on three browsers, layout shift is Chromium only), about +2 to 4 minutes at 4 workers (estimate). Held fills, the reveal audit and the hero checks stay phone-only (T5.6 decision).

## 9. Ultrawide tests (`tests/ultrawide.spec.ts`, tags `@ultrawide` and `@responsive`)

Page object `tests/pages/LayoutAudit.ts`, helpers: `box(locator)`, `rows(locator)` (boxes grouped by rounded top, count per row), `contentEdges(scope)` (min left, max right of visible text elements, skipping `aria-hidden`), `longestLineCh(locator)` (`Range.getClientRects()` line widths over the width of a measured `0`), `visibleFraction(el, container)`, `computed(el, prop)`. All read layout or computed style, never class names. R is red first, G is a guard that passes before and after.

| #   | Test                                                       | Asserts                                                                                                                                                        | Viewports                                                    | Ticket | R/G                                                                      |
| --- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------ | ------------------------------------------------------------------------ |
| U1  | the page content is capped and centred                     | `contentEdges(main)` width at most 2560 - 128 (+1px), left and right margins equal within 1px                                                                  | 2000, 2560, 3440, 5120 on home, about, `stage-1-tuning`, 404 | T8.3   | R                                                                        |
| U2  | the content uses the ultra width                           | Content left = (vw - min(vw, 2560)) / 2 + 64 within 1px                                                                                                        | 2000, 2560, 3440                                             | T8.3   | R                                                                        |
| U3  | below the ultra width the layout is today's                | Container left = (vw - 1152) / 2 + 32 within 1px                                                                                                               | 1920, 1999, 1280x1320                                        | T8.3   | G                                                                        |
| U4  | the header lines up with the content                       | Logo left = content left, call button right = content right, within 1px                                                                                        | 2000, 3440, 5120                                             | T8.3   | R                                                                        |
| U5  | no page scrolls sideways at ultra sizes                    | After `scrollThrough`, `horizontalOverflow()` is 0                                                                                                             | 2560, 3440, 5120 on 4 pages                                  | T8.3   | G                                                                        |
| U6  | the Services dropdown is centred and at most 1536 wide     | Hover opens it, width at most 1536, centre = container centre, 5 columns in one row, every row title at most 2 lines                                           | 2000, 3440                                                   | T8.3   | R                                                                        |
| U7  | the pointer path from Services down reaches the panel      | The point straight below the button centre, 8px under the header, hits the panel                                                                               | 2000, 3440                                                   | T8.3   | G                                                                        |
| U8  | the WhatsApp widget sits at the content edge               | Widget right = content right, bottom 24px. At 1280 right = vw - 24 (G)                                                                                         | 3440, 5120                                                   | T8.3   | R                                                                        |
| U9  | the footer columns fill the container                      | 4 columns in one row, first left = content left, last right at most content right                                                                              | 2000, 3440                                                   | T8.3   | R                                                                        |
| U39 | nothing on the page is wider than the window at 5120       | No element's right edge beyond vw (full-bleed ones equal vw)                                                                                                   | 5120                                                         | T8.3   | G                                                                        |
| U10 | body text never exceeds 75ch                               | `longestLineCh` of every visible `main p` at most 75                                                                                                           | 2560, 3440 on home, about, `motionServiceSlugs`              | T8.5   | G from T8.3 (`max-w-prose` already caps), it guards the two-column prose |
| U11 | home hero fills its box and keeps its height cap           | Image covers the hero box, height = min(768, 0.8 vh), `objectPosition` equals an exported `HERO_FOCUS` constant                                                | 2560, 3440, 2560x600                                         | T8.4   | R                                                                        |
| U12 | home hero image is sharp                                   | `naturalWidth` of `currentSrc` at least rendered width (DPR 1)                                                                                                 | 1280, 2560, 3440                                             | T8.4   | R, `test.fixme` until the new image (F2)                                 |
| U13 | hero headline is left-aligned with the content             | h1 left = content left                                                                                                                                         | 2000, 3440                                                   | T8.4   | R                                                                        |
| U14 | Popular services show one row of six                       | `rows(cards)` = [6]                                                                                                                                            | 2000, 2560, 3440                                             | T8.4   | R                                                                        |
| U15 | Popular services keep two then three columns               | [2,2,2] at 375, [3,3] at 768, 1024, 1280, 1920, 1999                                                                                                           | narrow set                                                   | T8.2   | G                                                                        |
| U16 | Why Choose Us cards sit side by side, icon beside the text | 4 in one row, each icon's right is left of its h3                                                                                                              | 2000, 3440                                                   | T8.4   | R                                                                        |
| U17 | the reviews strip shows exactly three cards                | Slides with `visibleFraction` at least 0.5 = 3, the 4th and 5th 0                                                                                              | 2000, 2560, 3440, 5120                                       | T8.4   | R                                                                        |
| U18 | the centre review is never narrower than 896               | Centre card width at least `reviewCardMinWidth`                                                                                                                | 2000, 3440                                                   | T8.4   | G                                                                        |
| U19 | side reviews rest on the side look at ultra                | `reviewDepth` of both neighbours: scale = `--depth-scale`, dim = `--depth-dim`, ring 0, stars = `--star-rest` (paused first, skipped without scroll timelines) | 2000, 2560, 3440                                             | T8.4   | R (old keyframes give about 0.94 to 0.97)                                |
| U20 | a review part-way to the centre is mirrored at ultra       | `scrollReviewsOffCentre` same card either side: same scale                                                                                                     | 2560                                                         | T8.4   | G after the new keyframes                                                |
| U21 | Find Us map takes two thirds                               | Map width about 2 x info column within 2%, height 448                                                                                                          | 2000, 3440                                                   | T8.4   | R                                                                        |
| U22 | service hero is taller and keeps its focus point           | Height = min(576, 0.6 vh), image covers the box, `objectPosition` per category from `CATEGORY_THEMES` (data-driven over `heroPages`)                           | 2560, 3440, 2560x600                                         | T8.5   | R                                                                        |
| U23 | split sections give the body three quarters                | Body width over (heading + body) is about 0.75 within 0.02 on prose, steps and faq                                                                             | 2560                                                         | T8.5   | R                                                                        |
| U24 | long prose flows in two columns, short prose in one        | 3 paragraphs: paragraph 2 and 3 left edges differ by more than 400px. 1 or 2: all lefts equal                                                                  | 2560                                                         | T8.5   | R                                                                        |
| U25 | steps run in one row                                       | `rows(steps)` = [count] on `stepsSlug`                                                                                                                         | 2000, 3440                                                   | T8.5   | R                                                                        |
| U26 | FAQ questions sit in two columns                           | Rows of 2 (the last may be 1). Opening one leaves its neighbour's height unchanged                                                                             | 2560                                                         | T8.5   | R                                                                        |
| U27 | feature grids fill one row                                 | `featureGridSlug`: `rows` = [count]                                                                                                                            | 2560                                                         | T8.5   | R                                                                        |
| U28 | alternating cards stay within 1440                         | Max right - min left at most 1440 (`featureAlternatingSlug`)                                                                                                   | 2560, 3440                                                   | T8.5   | R                                                                        |
| U29 | the video grows to 1152                                    | Player width 1152, `sizes` contains `(min-width: 2000px) 1152px`                                                                                               | 2560                                                         | T8.5   | R                                                                        |
| U30 | About category cards sit in one row                        | `rows` = [5], and the existing "rows fill full width" test also at 2000 and 3440                                                                               | 2000, 3440                                                   | T8.5   | R                                                                        |
| U31 | 404 stays a centred column                                 | h1 centre = viewport centre, width at most 672                                                                                                                 | 2560, 3440                                                   | T8.5   | G                                                                        |
| U32 | the section index lists every numbered section             | Rail `nav` "On this page" visible, link count = titled sections from data, hrefs match ids, order matches                                                      | 2000, 3440 on `motionServiceSlugs`                           | T8.6   | R, re-run once with JavaScript off                                       |
| U33 | the section index stays in view while scrolling            | At 50% and at the related section: rail top at least header bottom, rail bottom at most vh (rail may scroll itself at 2560x600)                                | 2560, 2560x600                                               | T8.6   | R                                                                        |
| U34 | a rail link brings its heading below the header            | Click link 3: h2 top within 65 to 105px                                                                                                                        | 2560                                                         | T8.6   | R                                                                        |
| U35 | the rail stops before the closing band                     | Rail bottom at most CTA band top after scrolling to the band                                                                                                   | 2560                                                         | T8.6   | R                                                                        |
| U36 | the rail is absent below ultra                             | `nav` "On this page" is hidden (not in the accessibility tree)                                                                                                 | 1280, 1999                                                   | T8.6   | G                                                                        |
| U37 | the rail marks the section being read                      | In section 2: item 2 marker `scale` about 1, others about 0 (skipped without scroll timelines)                                                                 | 2560                                                         | T8.6   | R                                                                        |
| U38 | the rail does not move the content below ultra             | Equals the T8.2 lock at 1280                                                                                                                                   | 1280                                                         | T8.6   | G                                                                        |

Engines: every geometry test on all three. U19, U20 and U37 skip through the `scrollTimeline` fixture. The layout-shift guard is Chromium only. Existing guards run at `ultraStart` through `pageGuardViewports`.

Vitest for ultrawide (no class assertions):

| Test                                                                                                                                                                                                                                                           | File                                                           | Ticket |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------ |
| `planSections` numbers titled sections and alternates split ones (moved cases), gives every titled section a unique id, gives untitled sections no id                                                                                                          | `lib/section-plan.test.ts`                                     | T8.6   |
| `sectionAnchorId` slugs a title and is stable                                                                                                                                                                                                                  | same                                                           | T8.6   |
| `SectionShell` forwards `id` to the section                                                                                                                                                                                                                    | `SectionShell.test.tsx` (new case)                             | T8.6   |
| `SectionIndex` renders a nav named "On this page", one link per titled section in order with href = the section id, shows the two-digit number, renders nothing with fewer than two titled sections, Call dials the landline and WhatsApp uses `WHATSAPP_LINK` | `SectionIndex.test.tsx`                                        | T8.6   |
| `ServicePageTemplate` renders the index before the sections and the CTA band after the index's region                                                                                                                                                          | new case                                                       | T8.6   |
| The ultra plan packs 1 to 6 features into one full row                                                                                                                                                                                                         | `FeatureSection.test.tsx` (uses `FEATURE_GRID_PLANS[n].ultra`) | T8.5   |
| `VideoEmbed` poster sizes include the ultra width                                                                                                                                                                                                              | `VideoEmbed.test.tsx` (attribute)                              | T8.5   |

Screenshots: no committed baselines. `toHaveScreenshot` needs no dependency, but baselines are tied to one OS, there is no CI, and fonts, autoplay, scroll timelines and decoding make 3440 and 5120 stills flaky and slow. Each ultra ticket writes a throwaway contact-sheet script (scratchpad, `@playwright/test`, `waitUntil: 'load'`, carousel paused, reduced motion on for the stills) at 1280, 1920, 2000, 2560, 3440 and 5120 and attaches the PNGs to the PR for Haider and Syd.
