# Game CSV download review

Baseline: development df2b4cf9478d88bece80fdcdb56dadf17c13a4e9.
Baseline index.html blob: a987d5a738148f406d950ac0b627fd8f8723584a.
Task branch: feature/game-csv-download.

Scope: Download CSV in the approved Games and Game Details PageHeader action areas. Reuses UniversalPage V1, its existing up1-actions/up1-action controls, the existing dialog and download helper, and GameTraceCore statsCSV/eventsCSV. No CSS or data model changes.

Games downloads all nondeleted records by default, including a current game; active Games filters limit the export. Game Details downloads only the selected game. The dialog offers Stats CSV (whole-game and period rows) or Plays CSV (each recorded action). Deleted games are rechecked before exporting. Empty exports are disabled. CSV retains established UTF-8 BOM, CRLF, quoting and formula protection. No network upload is required.

Preserved: storage keys, records, camera, controller, navigation, family access and sync, existing Backup exports. No SQL, reset, deployment or credentials changes.

Files: index.html; this manifest; tests/game-csv-download.cjs; tests/game-csv-browser.cjs; tests/GameTrace_Game_CSV_Review.html; tests/core-regression.cjs; tests/family-sync.cjs. The latter two select the inline core by its stable module marker; their old hardcoded script index selected a different module in the baseline and failed before assertions.

Validation:
- Governance: 89 assertions pass.
- Core regression: 12 timing/storage cases plus 25 core checks pass.
- Family sync: 22 cases pass.
- Live game realtime: 5 cases pass.
- CSV UI: 5 cases pass, covering selected-game accuracy, filters, deleted/empty records, CSV escaping, formula protection and unchanged records.
- Real Chromium: stats and plays files download and match the existing exporters byte for byte. No page errors.
- Browser screenshots compared to pinned DEV at 390x844, 844x390 and 1280x900, light theme, identical synthetic fixture. Difference: an additional approved action row shifts page content down; content and other controls retain their baseline layout. Dialog labels were shortened to fit the existing two-column actions at 390px. No CSS changes.

The review HTML is byte-identical to index.html and contains no synthetic records or test hooks. Browser tests inject fixtures only into isolated test contexts and block external requests. Physical iPhone/Safari file-save behavior remains a device check.

Run:
```
node tests/governance.cjs
node tests/core-regression.cjs
node tests/family-sync.cjs
node tests/game-csv-download.cjs
GAMETRACE_TEST_MODULES=/tmp/gametrace-test/node_modules node tests/live-game-realtime.cjs
node tests/game-csv-browser.cjs
```
Browser test requires Playwright and a Chromium installation (optional CHROMIUM_EXECUTABLE_PATH). DOM suites require jsdom via GAMETRACE_TEST_MODULES or /tmp/gametrace-test/node_modules.

Status: Ready for review. DEV/PROD deployment is not authorized by this implementation request and has not occurred. Historical V42 builders/templates are not regenerated; live DEV index.html is the governing baseline.
