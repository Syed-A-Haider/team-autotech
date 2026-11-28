# Shop setup (owner checklist)

For Haider and Syd. The shop runs on Shopify: Shopify holds products, stock, payments, tax, shipping, orders and emails. The products come from a partner company that ships them to the customer, so we never hold or post stock (dropshipping, section 5a). Our site never handles a payment. Planned in T7.0, carried out in T7.1 (hosted store) and T7.4 and T7.10 (our own shop pages). Tick and date each step. Anything marked "check" was not verified when written (2026-11-28): Shopify changes its screens and plans.

Never paste a token, password or API key into the repo, a ticket, a PR or a chat. Tokens go into Vercel's environment variables only.

## 1. Account and plan (Syd)

- [ ] Create the Shopify store with Syd's business email. Syd is the owner and pays
- [ ] Plan: Basic (check the current plan names and prices on signup)
- Access (S5, decided 2026-11-28): Syd owns and pays, Haider uses Syd's account directly, so no staff or collaborator account is set up
- [ ] Settings > Store details: legal business name, workshop address, phone and email, the same as on the site

## 2. Products (Syd)

- [ ] For each product: title, description (plain paragraphs read best on our site), price, at least one photo 1200px wide or more, SKU, stock tracked
- [ ] Photos and descriptions: only what the partner has agreed in writing we may use (S15). Otherwise write our own and take our own photos
- [ ] Variants (size, colour, model) as options, each with its own stock figure, kept in step with the partner's stock (section 5a)
- [ ] Each product's SKU matches the partner's code, so an order can be routed without guessing
- [ ] Publish each product to both the Online Store and the Headless sales channel (step 9)

## 3. Payments (Syd)

- [ ] Settings > Payments: Shopify Payments (cards, Apple Pay, Google Pay). Identity and bank checks can take days, start early
- [ ] PayPal: only if customers ask
- [ ] Keep test mode on until step 11

## 4. Tax and VAT (Syd with his accountant)

- [ ] Is the business VAT registered? If yes: Settings > Taxes and duties > United Kingdom, add the VAT number, prices include tax
- [ ] If not registered: no VAT collected. The accountant watches the registration threshold (check the current figure)

## 5. Shipping (Syd)

- [ ] Settings > Shipping and delivery: a UK zone with one flat rate (or rates by weight if items vary a lot). Check the rate covers what the partner charges for delivery (S12)
- [ ] No local pickup: we hold no stock, so turn it off
- [ ] Turn off any zone outside the UK unless Syd wants to ship abroad
- [ ] Write the delivery estimate in the shipping policy and checkout in the partner's words (S13), for example "usually X to Y working days"

## 5a. Supplier and fulfilment (Syd, with Haider)

Dropshipping: we sell the product and take payment, and the partner packs and posts it. We stay the seller in law, so we answer for late, missing or faulty orders.

- [ ] Get the partner's terms in writing: price list, delivery times, delivery charges, how they take returns and faulty goods, whether they pack with our name or theirs, and whether we may use their photos and descriptions (S14, S15)
- [ ] Choose how an order reaches them (S11): a Shopify app, an email, their portal or a manual step by Syd. If it is manual, Syd checks new orders every working day
- [ ] Choose how stock and prices reach Shopify (S12): a feed or app, a spreadsheet import, or typed in by hand. Write down how often it runs
- [ ] Agree a routine for an order the partner cannot fulfil: Syd refunds it in Shopify and tells the customer the same day
- [ ] The packaging and any paperwork in the parcel should show Team AutoTech as the seller, or at least not a competing shop's name (ask the partner)
- [ ] Sharing the customer's name, address and phone with the partner must be covered by the privacy policy (section 6)
- [ ] Syd confirms the margin: retail price including VAT, less VAT, less the partner's price and delivery charge, less Shopify's fees

## 6. Policies and legal (Syd)

Not legal advice. Shopify's templates are a starting point, Syd confirms the wording.

- [ ] Settings > Policies: refund, privacy, terms of service, shipping and contact information
- [ ] Refunds: the 14-day cancellation right for online orders (UK Consumer Contracts Regulations), the customer pays return postage unless the goods are faulty (confirmed), faulty goods. The returns address is the partner's if their terms allow it (S14), otherwise the workshop
- [ ] Privacy policy: says order details are shared with the supplier that ships the goods
- [ ] The trader's name, geographic address and email appear in the contact information policy
- [ ] Settings > Customer privacy: cookie banner on for the UK

## 7. Theme (Haider)

- [ ] A free theme (Dawn or the current default). Dark colours, our orange accent, Inter if offered, the logo when the final file arrives
- [ ] Header menu: "Back to Team AutoTech" linking to `https://teamautotech.co.uk`

## 8. Domain (Haider)

- [ ] Screenshot every DNS record first (email and the main site depend on them)
- [x] At the DNS host, which is Fasthosts today (not GoDaddy), under Control Panel, Web Hosting, Advanced DNS (`hosting-and-dns.md`): add `shop` as a CNAME to `shops.myshopify.com`. Change nothing else. `www` already points to Vercel. Added 2026-11-28 (Haider). T7.12 later moves the whole zone to GoDaddy, so keep a copy of the records
- [x] Shopify > Settings > Domains > Connect existing domain: `shop.teamautotech.co.uk`. Store reported running on the subdomain, 2026-11-28 (Haider). Whether it is the primary domain was not stated
- [x] SSL and loading: the store is up and running at `https://shop.teamautotech.co.uk` (Haider, 2026-11-28)
- [ ] Check `https://teamautotech.co.uk` and business email still work

## 9. Storefront API for our shop pages (Haider, before T7.4)

- [ ] Install the Headless sales channel and create a storefront
- [ ] Permissions: product and collection read, inventory read, cart read and write (check the exact names on the permissions screen). Nothing else
- [ ] Copy the private access token (server use) and the public one, straight into Vercel > Project > Settings > Environment Variables: `SHOPIFY_STORE_DOMAIN` (the `.myshopify.com` name), `SHOPIFY_STOREFRONT_TOKEN`. Production and Preview
- [ ] `SHOP_MODE`: `hosted` on Production, `headless` on Preview
- [ ] Locally: `vercel env pull .env.local` (git-ignored)

## 10. Webhooks

Not used yet. Our pages refresh product data every five minutes. A webhook is a later option.

## 11. Test orders and go live (Syd and Haider)

- [ ] In test mode: a test card order, a refund, and the order reaching the partner by the chosen route (S11). Check the emails Syd receives and their wording
- [ ] Turn test mode off and remove the store password
- [ ] One real low-value order, then refund it

## 12. Cutover to our shop pages (T7.10)

- [ ] Vercel Production: `SHOP_MODE=headless`, redeploy
- [ ] Shopify: point the theme's storefront pages at `https://teamautotech.co.uk/shop`, keep checkout and account working (method chosen in T7.10)
- [ ] One real order through our pages, then refund it
- [ ] Rollback if needed: `SHOP_MODE=hosted`, redeploy, remove the theme redirect
