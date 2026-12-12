# Show My Work

A personal engineering toolkit: unit converter, formulas that show their steps,
spec tables, a "Make my own" builder, and jobs with a timer, tasks, checklists,
measured photos and parts lists, a calendar with reminders, a daily update, PDF reports, backup files,
and English or Spanish. It runs as a plain website, works offline, and keeps everything on your own phone.
No accounts, no server.

**All 6 stages are done** (Tools; Jobs; Calendar and reminders; Daily update and leave-a-note;
Reports; Backup, search, dark mode and Spanish).

## What's in the folder

| File | What it is |
|---|---|
| `index.html` | The app page |
| `js/data.js` | **The one data file**: every unit, formula and spec table. Edit this to change them. |
| `js/mathparse.js` | The math engine. It never runs typed text as code. |
| `js/units.js`, `js/calc.js` | Unit conversion, the step-by-step working, and the checks for formulas you make |
| `js/store.js`, `js/app.js` | Saving, the Tools screens, Settings and search |
| `js/i18n.js` | Switches the screens to Spanish. It never changes what you type. |
| `js/es.js` | **The Spanish words**, one `English \| Español` line each. Edit this to change a translation. |
| `js/backup.js` | Save a backup file, and import one on a new phone |
| `js/welcome.js` | The first-visit language question and the install help |
| `js/logic.js` | The timer, task, reminder, calendar and daily-update rules (no screens, so the tests can check them) |
| `js/jobs.js` | Today, Jobs, the timer and its check when you come back, tasks, checklists, templates, photos |
| `js/buy.js` | Where to buy, Need to buy, and each job's Parts/BOM |
| `js/cal.js` | Calendar, reminders, reminder types, and reminder notifications |
| `js/daily.js` | The daily update, past days, and the leave-a-note pop-up |
| `js/report.js` | The report builder, the page layout and the preview |
| `js/pdf.js` | Writes the PDF file (no outside library) |
| `js/photos.js` | Keeps photos on the phone (made smaller) and draws measurement lines |
| `js/start.js` | Starts the app once every file has loaded |
| `css/app.css` | The "Calm Sage" look, light and dark |
| `sw.js` | Offline support. **Change `VERSION` in it every time you publish an update.** |
| `tests.html` | Accuracy tests. Open it to check every formula, converter, timer, task, reminder, calendar and daily-update rule, and the PDF file layout, against known answers, plus the Spanish wording and the backup file checks. |

## Put it on GitHub Pages (free)

1. Sign in at github.com (a free account is enough).
2. Click **+** (top right), then **New repository**. Name it, for example
   `show-my-work`. Choose **Public**, because free accounts can only publish
   public repositories with Pages. Click **Create repository**.
3. On the new page, click **uploading an existing file**. Drag in everything
   from this folder (`index.html`, `sw.js`, `manifest.webmanifest`, `tests.html`,
   `README.md`, and the `css`, `js` and `icons` folders). Click **Commit changes**.
4. Go to **Settings**, then **Pages**. Under "Build and deployment", set
   **Source: Deploy from a branch**, **Branch: main**, folder **/(root)**. Click **Save**.
5. Wait a minute or two, then refresh that page. It shows your address, like
   `https://YOUR-NAME.github.io/show-my-work/`.

### GitHub Pages free limits

- Site size up to 1 GB (this app is well under 1 MB).
- About 100 GB of traffic a month (a "soft" limit: GitHub may email you if you
  go far past it, and it never charges you).
- About 10 publishes an hour.
- No credit card, no paid upgrade needed. Each person's data stays on their own
  device, so more users never add load to anything of yours.

## Put it on your iPhone

1. Open your GitHub Pages address in **Safari** (it has to be Safari).
2. Tap **Share** (the square with the arrow), then **Add to Home Screen**, then **Add**.
3. Open it from the Home Screen icon.

Please do this. Safari may clear a website's saved data if you don't visit for
7 days, but apps added to the Home Screen are kept.

## Check it works offline

1. Open the app once with signal, and tap around (Tools, a formula, the converter).
2. Turn on Airplane Mode.
3. Close the app fully, then open it again from the Home Screen. It should load
   and work as normal.

## Publishing an update

1. Change `VERSION` in `sw.js` (for example `smw-stage6-v5`).
2. Upload the changed files to the repository again.
3. On the phone, open the app, close it, and open it again to get the new version.

## About the timer

- The timer saves the time it started, not a running count, so closing the app never loses time.
- If you come back after more than 2 minutes away with a timer running, the app asks what
  happened before it counts anything: stop when you were last here, stop now, pick a time,
  or keep it running.
- Away longer than the safety limit (10 hours unless you change it in Settings, at least 1)
  marks the time "Needs review". It is listed on Today until you check it and tap Looks right.
- The "Is your timer still on?" notification only works where the browser allows it.
  On iPhone it usually won't; the check when you open the app always works.

## About reminders

- Completing a repeating reminder makes the next one. By default it is counted from the day you
  complete it (good for calibrations and service). Under More you can count it from the due date
  instead (good for fixed deadlines). Ignore skips to the next date.
- The bell and the banner on Today always show what is overdue or due today.
- Phone notifications only come while the app is open or in the background, where the browser
  allows them. iPhone may not show them. For a reliable alert, open a reminder and tap
  **Add to my phone's calendar**; your phone's Calendar app then alerts at 9 AM on the day.
- The repeat on the built-in reminder types is only a starting point. Use what the maker,
  the code or your company asks for.

## Daily update and leave-a-note

- The daily update is written only from what you saved in the app that day: hours per job,
  calculations, tasks and reminders completed, checklist items, and photos. It never adds work
  that isn't there. You can edit the text, add notes, and look back at past days.
- After 5 PM, Today shows "Your daily update is ready".
- Leave-a-note: a website can't always tell when it is being closed (especially on iPhone).
  So the app asks "What do you have to finish when you come back?" when it goes to the
  background (at most every 30 minutes) or when you tap **Done for now**, and your last note
  is always shown first when you come back. You can turn the question off in Settings.

## Reports

- Open a job and tap **Build report** (or use the Report tab). Tick what to include, drag ↕ to
  change the order, and set the title, your name and the date. Tap **Preview report**, check every
  page, then **Save PDF** or **Share** (text, email, AirDrop and so on).
- The PDF has a cover page, contents with page numbers, then each item. Every calculation shows the
  formula, the numbers entered, the steps and the answer with units.
- Each page is saved as a picture, so every symbol (δ, ², µ) prints exactly as on screen. The
  trade-off: you can't select or search the text in the PDF.
- Photos are made smaller for the report. Pages are US Letter unless you pick A4 under More.
- On iPhone, **Save PDF** puts the file in the Files app (Downloads). **Share** opens the share sheet.

## Photos

Photos are made smaller and kept only on this phone, inside the browser's storage.
They are included in backup files, so back up before you clear Safari's website data.

## Backup and moving to a new phone

- Settings → Your data → **Save a backup file**. One file holds every job, calculation, part,
  reminder, note, setting and photo. On iPhone it goes to the Files app, in Downloads.
  **Share the backup** opens the share sheet, so you can save it to iCloud Drive or email it to yourself.
- Keep a copy off the phone. Today reminds you if you have never backed up, or not for a month.
- On the new phone: open the app, Settings → **Import a backup**, pick the file. The app shows
  what is in it first. **Importing replaces everything on that phone** with the backup, so it
  offers to back up that phone first.
- The app checks the file before using it: other files, damaged files, and anything that isn't
  a picture are refused.

## Language

- The first visit asks English or Español. After that, the **EN | ES** switch is in the top corner
  of every screen, and in Settings.
- Spanish covers every screen, message, the daily update and the PDF report. What you type
  (job names, notes, parts) is never translated. Dates follow the language; numbers stay as 1,234.5.
- Search finds things in either language and ignores accents (`deflexion` finds Deflexión).
- To change a Spanish word, edit `js/es.js`: each line is `English | Español`.
  A screen text with no line in that file simply stays in English.

## Install help

After the language question, the first visit shows how to put the app on a phone or computer.
It never pops up by itself again, and doesn't show if the app is already installed.
To see it again: Settings → **Install help**.

## Dark mode

Settings → Look: **Light**, **Dark** or **Match my phone**.
