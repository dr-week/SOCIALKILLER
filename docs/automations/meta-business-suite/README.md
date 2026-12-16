# Meta Business Suite: scheduling a post

**Last updated:** 2026-12-16

This recipe schedules one image post to Instagram, the Facebook Page, or both, using the Meta Business Suite composer in a signed-in browser.

## Files

| File | Job |
| --- | --- |
| [account-and-urls.md](account-and-urls.md) | Browser session, composer URL, scheduled-posts list URL |
| [composer-flow.md](composer-flow.md) | The full order of steps |
| [select-accounts.md](select-accounts.md) | Tick Instagram, the Facebook Page, or both |
| [media-and-caption.md](media-and-caption.md) | Add the image, add the caption |
| [schedule-date-time.md](schedule-date-time.md) | Pick the date and time, then schedule |
| [limits-and-rules.md](limits-and-rules.md) | The 29-day limit and other hard rules |
| [verify-scheduled.md](verify-scheduled.md) | Confirm the post is in the scheduled list |
| [pitfalls.md](pitfalls.md) | Known UI traps and their fixes |
| [selectors.json](selectors.json) | URLs and selectors in machine-readable form |

## Inputs

- The image file on local disk (1024x1024 PNG for the feed).
- The caption text, ready to paste.
- The target accounts, the date, and the time.
- The brand's `business_id` and `asset_id` from its private database.

## Output

One scheduled post. Read [verify-scheduled.md](verify-scheduled.md) before you write the post into the brand's posting database.
