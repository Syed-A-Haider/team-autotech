# Hosting and DNS

Where each part of teamautotech.co.uk lives and which records matter. Recorded by Haider on 2026-11-07 (his "Hosting and DNS State" notes) and added to the repo on 2026-11-28. It is the owner's account of the panels, not something the code can check, so confirm a value in the panel before relying on it. No passwords or tokens belong here.

## Who hosts what

| Part                | Provider                                  | Notes                                                                                                                                         |
| ------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain registration | GoDaddy                                   | Registration and renewal only. Its Nameservers tab shows "DNS Provider: Livedns", which is expected. The "Connect Domain" button was not used |
| DNS records         | Fasthosts (livedns nameservers)           | Edit under Control Panel, Web Hosting, teamautotech.co.uk, Advanced DNS                                                                       |
| The website         | Vercel, Production, **Hobby (free) plan** | Hobby is non-commercial only, so this is a known stopgap (see Open items). Vercel issues and renews the HTTPS certificate itself              |
| Business email      | Fasthosts (`livemail.co.uk`)              | Unchanged                                                                                                                                     |
| Old WordPress site  | Fasthosts web hosting, 77.68.64.21        | No longer receives traffic                                                                                                                    |
| Shop (T7.1)         | Shopify, on `shop.teamautotech.co.uk`     | `shop` CNAME to `shops.myshopify.com`, added 2026-11-28                                                                                       |

The site is fully static with no API routes or backend, so the only traffic is HTTPS (443) and HTTP (80), handled by Vercel. No ports to configure. Nothing in the repo records the dev server port (Next's default is 3000).

## Records pointing at Vercel

- A, `teamautotech.co.uk` (blank host in Fasthosts): `216.198.79.1` (was 77.68.64.21).
- CNAME, `www`: `7990d41c3e3d2f20.vercel-dns-017.com` (was an A record to 77.68.64.21). The value is project-specific: copy it from the Vercel domain card, never from here if they differ.
- Intended redirect: `www` to the apex with a 308, matching `siteConfig.url` = `https://teamautotech.co.uk`.
- Check in Vercel, Settings, Domains: the apex must be the primary domain. Vercel's dialog defaults to the opposite (apex redirects to `www`). If that was saved, change `siteConfig.url` in `constants.ts` to the `www` address.

## Record for Shopify

- CNAME, `shop`: `shops.myshopify.com` (T7.1, 2026-11-28).

## Records to leave alone (email and Fasthosts services)

- MX: `mailserver.livemail.co.uk`, priority 10.
- TXT (SPF): `v=spf1 mx include:_spf.livemail.co.uk -all`
- TXT (DMARC, host `_dmarc`): `v=DMARC1; p=none;`
- A: `mail` and `mailserver` to 213.171.216.40, `smtp` to 213.171.216.50, `webmail` to 213.171.216.231, `mcp` to 213.171.195.10, `sftp` to 77.68.64.36, `ssh` to 77.68.64.22.
- There are no AAAA, ALIAS, SRV or CAA records.
- The list above has no Search Console TXT record. `search-console.md` says one may have been added (host `@`), so check the live zone for a `google-site-verification` value.

## Cautions

- Do not cancel the whole Fasthosts account: DNS and email depend on it. Only the WordPress hosting package can eventually go, and only after a backup.
- Do not move the nameservers without copying every record first, above all MX and TXT, or email breaks.
- On the Advanced DNS page, avoid "Restore Default DNS Records". Re-check the records after any change to the web hosting package, because Automatic DNS Updates can overwrite them.
- Rollback for the Vercel move: point the apex A record back to 77.68.64.21, delete the `www` CNAME, and recreate the `www` A record to 77.68.64.21. It works only while the old hosting is active.

## Open items

- Leave Vercel Hobby: Vercel Pro ($20 a month, not verified) or a free host that allows commercial use (Cloudflare Pages, Netlify). Only the two Vercel records at Fasthosts change. The shop is a separate Shopify store, so this site no longer sells anything, but a business site on a non-commercial plan is still a question to settle (not verified).
- Redirects from old WordPress URLs (T6.2 covers the service pages, T7.3 the shop URLs).
- Back up the WordPress files and database before cancelling that hosting.
- Fix the existing DKIM warning in Fasthosts.
- Check the Google Business Profile link (`search-console.md`).

## Planned change

T7.4 (optional, owner work) moves the DNS zone from Fasthosts to GoDaddy. Because email stays at Fasthosts (above), Fasthosts stays an email supplier, so read the ticket's note on what that move does and does not achieve.
