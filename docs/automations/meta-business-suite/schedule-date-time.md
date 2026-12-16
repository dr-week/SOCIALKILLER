# Set the date and time

**Last updated:** 2026-12-16

1. Click **Set date and time**.
2. Click the date input (`input[placeholder="dd/mm/yyyy"]`). A calendar opens.
3. Move forward with **Next month** until the target month is visible.
4. Click the day button. Its `aria-label` is the full date, for example `Friday, 25 December 2026`. If two buttons match inside the current month, pick the one inside the open calendar grid.
5. Set the hours and minutes in their number inputs.
6. Read the date and time back on screen. Confirm the day, month, year, hour, and minute.
7. Click **Schedule**.

## Do not type the date

Typing into the date field does not commit the date. Always use the calendar picker.

## Success signal

The page moves to the content calendar. The URL has `focus_time` and `ref=BIZWEB_SCHEDULED_POST_COMPOSER`. `focus_time` carries the scheduled time; convert it to IST before writing the database row.
