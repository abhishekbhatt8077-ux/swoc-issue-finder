# SWoC Issue Finder

[Live demo](https://abhishekbhatt8077-ux.github.io/swoc-issue-finder-demo/)

A browser-based finder for open, unassigned GitHub issues. Enter public repositories and your skills to see a ranked list with issue links, labels, last activity and beginner labels. It helps beginners and new contributors choose a first contribution across several projects.

## Setup

Requirements are a modern browser, Python 3 and Node.js 18 or newer for tests. There are no package dependencies.

From the project directory, start the local static server.

```sh
npm start
```

Open [http://localhost:8000](http://localhost:8000). You can also run `python3 -m http.server 8000` directly. The app uses browser modules, so serve the directory over HTTP.

## Usage

1. Start with the skill chips or type custom skills. Selected skills appear in the headline and can be removed there. Optionally expand **Repository URLs (optional)** and enter one GitHub repository or issues URL per line.
2. Select popular skill chips or use **Add another skill** to enter custom skills, such as `Markdown`. The browser remembers both fields when local storage is available.
3. Select **Find issues**. The heading shows the number of visible issues and your selected skills. The summary shows how many issues match your skills. Failed repositories are listed with their reasons while successful results remain visible.
4. Open **More filters** to filter by label or the repository's primary language. Select **Only show issues matching my skills** to narrow the list further. Counts update with the filters. Use **Show more** to reveal another 20 results.
5. Open an issue title to view it in a new tab. Save issues locally and open **Saved issues** to revisit them. Searches are encoded in the page URL for sharing. The divided issue list groups results by reply count and shows relative activity and a six-month inactivity warning.
6. Use **Dark mode** to override the system theme, or return to the system setting.

Select **Try an example** to search Python and JavaScript with no repository URLs. If discovery is rate limited and returns no live issues, the app shows **Saved example results** with the snapshot capture date. The snapshot is a historical example, so check GitHub for the current issue status.

Use **Copy search link** to share the current skills and optional repository URLs. If clipboard access is unavailable, the app displays a selectable link. After a search, focus moves to the results heading.

Without repository URLs, discovery searches for open, unassigned `good first issue` issues in non-archived repositories. Programming languages use GitHub language qualifiers and other skills use keywords. To limit requests, discovery searches at most four skills and fetches one page per skill. GitHub may rate-limit unauthenticated searches.

Aliases include `js`, `ts`, `py`, `cpp`, `node`, `k8s` and `golang`.

The initial list shows a dated saved example snapshot. A search replaces it with live results. The app checks up to three pages of the most recently updated issues per repository, excluding pull requests, closed issues, assigned issues, and issues labelled `wontfix`, `duplicate`, `invalid` or `work in progress`. A page can contain pull requests, so the results may be fewer than 300 per repository.

## Ranking

Beginner-labelled issues appear first. Within each group, skill matches determine the order. A match in the title or labels adds three points per skill, a body match adds two, and a repository-language match adds one. Each skill contributes only its highest weight. Help-wanted labels and recent activity break ties, followed by the issue URL.

Recognised beginner labels include `good-first-issue`, `first-timers-only`, `good first bug` and `starter`, including prefixes such as `difficulty: easy` and decorative emoji. The skill `C` does not match `C++` or `C#`. The skill `Go` matches labels and repository language only. Recommendations are suggestions. Check the issue discussion and contribution guide before starting work.

## API behavior

The browser calls the public GitHub REST API without authentication. No tokens or secrets are needed or stored. GitHub may limit unauthenticated requests. The app displays a retry time when GitHub supplies one. If a repository cannot be fetched, its error is shown alongside any successful results. The search can be retried.

## Tests

```sh
npm test
```

The tests use saved fixtures and mocked responses. They make no live API calls.

## Screenshots

The results below show a live Python and JavaScript example search filtered to the documentation label.

![SWoC Issue Finder live search results](docs/results.jpg)

## Files

- `index.html`, `styles.css` and `app.js` provide the interface.
- `ranking.js` contains the scoring and eligibility rules.
- `github.js` handles repository URLs and public API requests.
- `filters.js` handles label and language filtering.
- `search.js`, `preferences.js` and `display.js` handle partial results, remembered inputs and result display.
- `activity.js` formats activity dates and identifies inactive issues.
- `example.js` provides the example search and uses the dated public snapshot in `example-snapshot.js` when rate limited.
- `discovery.js`, `skills.js`, `saved.js`, `search-url.js` and `theme.js` support discovery, chips, bookmarks, sharing and themes.
- `tests/` contains fixture-based tests.

## Codex

Codex assisted with implementing the interface, ranking and API integration, adding regression tests, and documenting the project. The test suite runs locally with saved fixtures.

## Release checks

Run `npm test` for the Node checks. For the mocked browser suite, run
`npm install`, `npx playwright install chromium`, then `npm run test:browser`.
The separate `npm run test:live` command opens the deployed demo.

See [the final test plan](FINAL_TEST_PLAN.md) and
[the verification report](RELEASE_TEST_RESULTS.md) for coverage and outstanding checks.
