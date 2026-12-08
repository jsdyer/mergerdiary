# Merger Diary

By Jeffrey Dyer · [Open Merger Diary](https://coolcode.ca/mergerdiary/)

Search the Competition Bureau’s current and archived merger tables. Follow the parties, the review dates and the recorded outcome.

<!-- coolcode:guide -->
Search Rogers, then filter to consent agreements or a particular year. A concluded review describes the Bureau’s action. Verify completion of the transaction separately.
<!-- /coolcode:guide -->

## Coverage and privacy

Competition Bureau review tables are checked weekly. Older records give the conclusion month. The page links to original publishers and explains the limitations beside the results. Data entered in the controls is handled in the browser. Only non-sensitive, shareable selections use URL fragments. Following an external link contacts its publisher. The standard CoolCode aggregate counter receives the tool ID.

## Expand or customize

Change reports, example queries and outcome labels in web/config.json. Keep the recent report first. The importer checks both tables and preserves month precision in older records. If the publisher moves a row between tables, its detail link may change.

## Check and publish

Use Python 3.12 and Node 24. From the repository root, run the following commands.

```sh
python3 -m pip install -r scripts/requirements.txt
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

Preview at http://localhost:8000/. The build uses the checked-in edition offline. Push tested changes to main using the CoolCode noreply identity. GitHub Pages uses Actions. Pull requests test without publishing. Run the Pages workflow manually to republish. A failed check leaves the previous deployment available.

The Pages workflow refreshes on main pushes, manual runs and UTC cron `23 12 * * 4`. Run `python3 scripts/collect.py` before building to refresh locally. The separate schedule guard and CoolCode watchdog cover pages.yml. Update their registrations and the hub documentation if the schedule or paths change. Inspect data/status.json for the actual check time.
Scheduled runs publish the fresh build directly to Pages. To update the offline edition, commit a checked local refresh.

Data Drawer opens #year=2025&closed=1 for a matching concluded-year chart. An optional outcome code further filters the report.

The link below the year chart opens national concluded-review counts in Data Drawer. It carries the outcome and end year where applicable. Company searches stay in Merger Diary.
