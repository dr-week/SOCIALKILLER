# Account and URLs

**Last updated:** 2026-12-16

## Session

- Sign in at `business.facebook.com` in the persistent browser before you start. The session lasts across turns until it expires.
- If the composer opens the login page, stop and ask for a fresh sign-in. Do not retry.

## URLs

Build both URLs from the brand's `business_id` and the Facebook Page's `asset_id`:

- Composer: `https://business.facebook.com/latest/composer?asset_id=<ASSET_ID>&business_id=<BUSINESS_ID>`
- Scheduled list: `https://business.facebook.com/latest/posts?business_id=<BUSINESS_ID>&asset_id=<ASSET_ID>`

Open the scheduled list, then click the **Scheduled** tab.

## Accounts in the composer

The composer shows the connected accounts for that asset. For the danger.labs brand the pair is:

- Instagram: `danger.labs`
- Facebook Page: `Danger.lab`

Other brands have their own pair. Read the account names from the **Post to** dropdown on the page instead of guessing.

## Time zone

- The composer uses the browser's time zone. Check the zone before you schedule a non-IST slot.
- Store the slot in the brand's posting database in IST (Asia/Kolkata, UTC+5:30), whatever time zone the page shows.
