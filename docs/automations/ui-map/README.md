# UI screen map

Flat, fast-lookup map of browser screens: element lists with positions, plus a screenshot reference.

- Default viewport for every capture: **800 x 640** (`page.setViewportSize` before you screenshot or measure).
- One JSON file per screen state under `screens/<platform>/<state>.json`.
- Register every screen in `index.json`.
- Coordinates are CSS pixels from the top-left of the 800 x 640 viewport. Re-check if the page layout changed.
- Always prefer role/label selectors over x/y. Use x/y to find a button fast or to click by position.
- Screenshot files are saved in the assistant workspace at `ui-db/screens/<platform>/<state>.png` with the same names.
- Never store passwords or cookies here.

## Screens

| ID | Platform | State | Screenshot |
| --- | --- | --- | --- |
| slack-signin | Slack | workspace sign-in | screens/slack/signin.png |
| mbs-composer-empty | Meta Business Suite | Create post composer, empty | screens/meta-business-suite/composer-empty.png |
| mbs-composer-post-to-open | Meta Business Suite | composer with Post to dropdown open | screens/meta-business-suite/composer-post-to-open.png |
| mbs-scheduled-list | Meta Business Suite | Content > Scheduled list | screens/meta-business-suite/scheduled-list.png |
