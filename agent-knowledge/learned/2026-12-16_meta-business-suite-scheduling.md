# Meta Business Suite scheduling playbook (2026-12-16)

Verified while scheduling danger.labs posts in Meta Business Suite.

- Open the composer: https://business.facebook.com/latest/composer?asset_id=1311248912081426&business_id=26923181994028730
- The Push notifications dialog must be closed first.
- Both accounts should be selected on every post: Instagram `danger.labs` and Facebook page `Danger.lab`. The Post to combobox toggles each account. Start with both ticked.
- Click Add photo/video and set the file. Wait for the upload to finish.
- Type the caption into the `[contenteditable='true']` box. Each post needs its own unique caption.
- Turn on Set date and time. The date field uses dd/mm/yyyy. Use the calendar Next month button and day aria-label like `Friday, 25 December 2026`.
- Set hours and minutes. Click Schedule. Success URL contains `content_calendar` and `ref=BIZWEB_SCHEDULED_POST_COMPOSER`.
- 29-day limit: Meta Business Suite only accepts dates inside the rolling 29-day window. A later date silently resets to today.
- 29-day limit observed 2026-12-16: in the calendar, days after the rolling 29-day window are greyed out. On 16 Dec 2026, days from 15 Jan 2027 onward were disabled.
- Typing an out-of-window date such as `01/02/2027` into the dd/mm/yyyy field and leaving the field silently resets it to the current date. No error message appears.
- The 800x640 viewport puts Set date and time below the fold. Scroll the composer card or use a taller viewport to click it.
- Scheduled list: the table is virtualized. Scroll `table[role=grid]` to load rows. Each row has an Open Drop-down menu and a Boost button.
- Do not schedule more than 29 days ahead. Always check the existing database for duplicate dates and times first.

Element positions and coordinates: see `agent-knowledge/data/2026-12-16_meta-business-suite_composer-empty.json`, `..._composer-post-to-open.json`, and `..._scheduled-list.json`. Screenshots: `agent-knowledge/screenshots/2026-12-16_meta-business-suite_*.png`, including `filled-composer`, `filled-schedule`, `29-day-limit`, and `date-reset`.
