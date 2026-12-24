# SWoC Issue Finder

A browser-based finder for open, unassigned GitHub issues. Enter public repositories and your skills to see a ranked list with issue links, labels, last activity and recommendation reasons.

## Setup

Requirements are a modern browser, Python 3 and Node.js 18 or newer for tests. There are no package dependencies.

From the project directory, start the local static server.

```sh
npm start
```

Open [http://localhost:8000](http://localhost:8000). You can also run `python3 -m http.server 8000` directly. The app uses browser modules, so serve the directory over HTTP.

## Usage

1. Enter one public GitHub repository URL per line, such as `https://github.com/firstcontributions/first-contributions`.
2. Enter comma-separated skills, such as `HTML, CSS, Markdown`.
3. Select **Find matching issues**. Open an issue title to view it on GitHub.
4. Filter the results by label or the repository's primary language. Select the All options to clear the filters.

The initial cards are illustrative samples. A search replaces them with live results. The app checks up to three pages of the most recently updated issues per repository, excluding pull requests, closed issues and assigned issues. A page can contain pull requests, so the results may be fewer than 300 per repository.

## Ranking

Each matching skill in the title, body, labels or repository language adds five points. A beginner label adds four points, a help wanted label adds two, and activity within 30 days adds one. Ties use the most recent update and then the issue URL. Recommendations are suggestions. Check the issue discussion and contribution guide before starting work.

## API behavior

The browser calls the public GitHub REST API without authentication. No tokens or secrets are needed or stored. GitHub may limit unauthenticated requests. The app displays a retry time when GitHub supplies one. If a repository cannot be fetched, the search reports the error and can be retried.

## Tests

```sh
npm test
```

The tests use saved fixtures and mocked responses. They make no live API calls.

## Screenshots

The initial page shows illustrative issue cards and the search form.

![SWoC Issue Finder sample page](docs/preview.jpg)

## Files

- `index.html`, `styles.css` and `app.js` provide the interface.
- `ranking.js` contains the scoring and eligibility rules.
- `github.js` handles repository URLs and public API requests.
- `filters.js` handles label and language filtering.
- `tests/` contains fixture-based tests.
