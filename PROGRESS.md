# Progress

Project started with plain HTML, CSS and JavaScript. Tests use saved fixtures.

## 1. Page and samples
Added the form, sample cards and base styling. JavaScript syntax checks passed and the page was inspected in a browser.

## 2. Ranking
Added skill matching, beginner labels, recency ordering and eligibility checks in ranking.js. Four fixture tests passed and ranked sample cards were checked in the browser.

## 3. Public GitHub data
Connected repository metadata and paginated issue endpoints. Requests omit credentials and filter out pull requests and assigned issues. Six fixture tests passed, and a public search returned live results in the browser. Searches examine up to three pages per repository.

## 4. Search states
Added accessible status messages for loading, invalid URLs, empty results, network errors and rate limits, including reset time when available. Nine fixture tests passed and invalid input feedback was checked in the browser.

## 5. Filters and mobile layout
Added combined label and repository-language filters, issue context and responsive styling. Twelve fixture tests passed. Browser checks covered combined filters, clearing filters and a 390-pixel mobile viewport.

## 6. Documentation and final checks
Added setup, usage, API limits, ranking details and a browser screenshot to the README. Corrected short skill matching and added a regression test. All 13 fixture tests passed and the final page was checked in the browser.
