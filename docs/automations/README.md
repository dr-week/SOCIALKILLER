# Browser automation recipes

**Last updated:** 2026-12-16

Click-by-click recipes for browser tasks that have no usable public API. Each recipe is a small folder of short files: one file for one job. Selectors and URLs live in JSON so a script can read them.

## How this folder is kept

- One platform per folder, named in kebab-case, for example `meta-business-suite`.
- Inside a platform folder, one file per step of the flow. Keep every file under 150 lines.
- Put controls in `selectors.json` (URLs, labels, placeholders, aria-labels). Put the human steps in Markdown.
- Add the date you last checked the flow. Meta and LinkedIn change their UI, so re-check a step before trusting it.
- Never store passwords, cookies, session tokens, or account credentials here.
- Put an instance's account IDs (business ID, asset ID) in that brand's private database, not in this repo.
- Always use the 800 x 640 browser viewport for screenshots and element maps.

## Registry

| Platform | Task | Folder | Last verified |
| --- | --- | --- | --- |
| Meta Business Suite | Schedule an Instagram + Facebook post | [meta-business-suite](meta-business-suite/README.md) | 2026-12-16 |

## UI screen map

Element positions, roles and names for each screen state live in [ui-map](ui-map/README.md), with an index at [ui-map/index.json](ui-map/index.json).
