# Release test results

The checkboxes in [FINAL_TEST_PLAN.md](FINAL_TEST_PLAN.md) reflect passing checks from the runs below. Grouped browser tests name each check they cover.

## Local verification

- `npm test` passed 206 Node tests.
- `npx playwright test` passed the mocked Chromium suite, including light and dark accessibility scans.
- Browser setup requires `npm install` and `npx playwright install chromium`.
- `npm run test:live` checks the deployed demo separately.

The browser suite uses saved fixtures and mocked GitHub responses. It covers desktop and mobile widths, keyboard navigation, search timing, history, saved issues, and theme preferences.

## Outstanding checks

T111–T114, T116, T146, T175, T237 and T238 remain unchecked. These are security-focused checks and need an appropriately authorized reviewer.

## Published verification

- T299 passed. `node scripts/compare-demo.mjs` compared 18 app files across the main and demo repository branches. The demo build for `20c7804` completed.
- T300 passed. `npm run test:live` loaded the deployed demo without browser console errors.

The release is not fully verified while the nine outstanding checks remain open.
