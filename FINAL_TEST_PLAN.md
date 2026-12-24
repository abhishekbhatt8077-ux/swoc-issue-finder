# SWoC Issue Finder: final test plan

300 checks for the final release. Each line states what must be true.

- **unit** sections: write automated tests with `node --test`, using saved or mocked data.
- **browser** sections: automate with Playwright, using mocked GitHub responses. Only the last three checks need the live site.
- Tick a check only after a test or a real browser run proves it.
- If a check fails, fix the app. Never delete, skip or weaken a check to make it pass.
- One automated test may cover several checks. Put the check numbers in the test name.

## Known bugs to fix first

These were found in the version from 24 December 2026 (commit 76aebf9).

| Bug | Problem | Checks |
|---|---|---|
| 1 | A slow old search can replace a newer one, for example the heading says Java but a Rust issue is shown | T192, T193 |
| 2 | Going Back to the first page leaves the old results on screen | T278 |
| 3 | Remembered repository URLs stay hidden in the closed section, so searches are silently limited to them | T204, T205 |
| 4 | An invalid repository URL shows an error, but the box stays hidden and gets no focus | T202, T203 |
| 5 | If GitHub never answers, the buttons stay disabled forever | T133, T180 |
| 6 | Choosing JavaScript and React shows "Unknown language" on JavaScript issues | T149, T150 |
| 7 | When the network fails, the heading says "0 issues for Python" | T155, T187, T188 |
| 8 | The saved list shows the example note and messages from a running search | T262, T263, T264 |
| 9 | Saving in two tabs loses one of the issues | T265 |
| 10 | Show more moves issues the user has already seen | T216, T217 |
| 11 | The "Only show issues matching my skills" box stays ticked in a new search and can hide everything | T252 |
| 12 | Some modules load with v=6 and others with v=10, so four files load twice and old code can stay cached | T298 |
| 13 | Damaged saved data crashes the saved list | T267, T268 |
| 14 | A response that is not JSON shows a raw parser error | T132 |
| 15 | The skill C matches Objective-C | T032 |
| 16 | "More skills" shows an empty "Web" group | T163 |
| 17 | "1 saved issues" and "1 of 1 issues match" are wrong wording | T240, T259 |
| 18 | Saved issues store the full issue text, up to 60 KB each, which can fill browser storage | T266 |

## Skill parsing and aliases (unit)

- [x] **T001** "Python" parses to ["python"]
- [x] **T002** " Python , CSS " is trimmed to ["python","css"]
- [x] **T003** "Python,python,PYTHON" gives one skill
- [x] **T004** ",,Python,," ignores empty values
- [x] **T005** An empty string gives an empty list
- [x] **T006** A string of only spaces and commas gives an empty list
- [x] **T007** "js" normalises to "javascript"
- [x] **T008** "ts" normalises to "typescript"
- [x] **T009** "py" normalises to "python"
- [x] **T010** "cpp" normalises to "c++"
- [x] **T011** "c sharp" normalises to "c#"
- [x] **T012** "node" normalises to "node.js"
- [x] **T013** "nodejs" normalises to "node.js"
- [x] **T014** "k8s" normalises to "kubernetes"
- [x] **T015** "golang" normalises to "go"
- [x] **T016** "JS" in capitals normalises to "javascript"
- [x] **T017** "js, JavaScript" gives one skill
- [x] **T018** An unknown skill such as "Svelte" is kept as "svelte"
- [x] **T019** "Machine learning" keeps the space between its words
- [x] **T020** A non-English skill name is kept without errors
- [x] **T021** Adding "Python" to "Python, CSS" does not duplicate it
- [x] **T022** Adding "py" when "Python" is selected does not duplicate it
- [x] **T023** Adding "HTML, CSS" in one go adds both skills
- [x] **T024** Toggling a selected skill removes only that skill
- [x] **T025** Toggling "Python" removes a skill typed as "py"

## Skill matching (unit)

- [x] **T026** "java" does not match "Fix JavaScript parser"
- [x] **T027** "java" matches "Fix Java parser"
- [x] **T028** "javascript" does not match "Fix Java parser"
- [x] **T029** "c" matches "Write a C parser"
- [x] **T030** "c" does not match "Fix C++ build"
- [x] **T031** "c" does not match "Port C# client"
- [x] **T032** "c" does not match "Fix Objective-C bridge" _(Bug 15)_
- [x] **T033** "c++" matches "Fix C++ build"
- [x] **T034** "c++" does not match "Write a C parser"
- [x] **T035** "c#" matches "Port C# client"
- [x] **T036** "r" does not match the letter r inside "render error"
- [x] **T037** "r" matches "Add R examples"
- [x] **T038** "go" does not match "Links go to the wrong page" in a title
- [x] **T039** "go" does not match "go to settings" in a body
- [x] **T040** "go" matches an issue labelled "go"
- [x] **T041** "go" matches a repository whose language is Go
- [x] **T042** "css" matches "CSS" regardless of case
- [x] **T043** "css" matches "css," next to punctuation
- [x] **T044** "css" does not match "cssnano"
- [x] **T045** "node.js" matches "Node.js 22 support"
- [x] **T046** "node.js" does not match "nodeXjs"
- [x] **T047** A skill with regex characters such as "a+b(" does not throw
- [x] **T048** A null issue body does not throw
- [x] **T049** A missing title does not throw
- [x] **T050** Matching in a 60,000 character body finishes in under 100 ms

## Beginner and excluded labels (unit)

- [x] **T051** "good first issue" is a beginner label
- [x] **T052** "good-first-issue" is a beginner label
- [x] **T053** "Good First Issue" is a beginner label
- [x] **T054** "good first issue" followed by an emoji is a beginner label
- [x] **T055** "first-timers-only" is a beginner label
- [x] **T056** "good first bug" is a beginner label
- [x] **T057** "starter" is a beginner label
- [x] **T058** "beginner" is a beginner label
- [x] **T059** "beginner-friendly" is a beginner label
- [x] **T060** "difficulty: easy" is a beginner label
- [x] **T061** "level: beginner" is a beginner label
- [x] **T062** "easy" is a beginner label
- [x] **T063** "not easy" is not a beginner label
- [x] **T064** "non: beginner" is not a beginner label
- [x] **T065** "bug" is not a beginner label
- [x] **T066** An empty label is not a beginner label and does not throw
- [x] **T067** An issue labelled "wontfix" is excluded
- [x] **T068** An issue labelled "won't fix" is excluded
- [x] **T069** An issue labelled "duplicate" is excluded
- [x] **T070** An issue labelled "invalid" is excluded
- [x] **T071** An issue labelled "work in progress" is excluded
- [x] **T072** An issue labelled "work-in-progress" is excluded
- [x] **T073** An issue labelled "status: duplicate" is excluded
- [x] **T074** An issue labelled "bug" is not excluded
- [x] **T075** A label given as a string and as an object behaves the same

## Ranking and eligibility (unit)

- [x] **T076** A beginner issue ranks above a non-beginner issue with more skill matches
- [x] **T077** Within beginner issues, two skill matches rank above one
- [x] **T078** A title match scores higher than a body match
- [x] **T079** A label match scores the same as a title match
- [x] **T080** A body match scores higher than a repository language match
- [x] **T081** A skill found in title and body counts once at the higher weight
- [x] **T082** With equal scores, "help wanted" ranks first
- [x] **T083** With equal scores and labels, the most recently updated ranks first
- [x] **T084** With equal scores and dates, order is stable by URL
- [x] **T085** A closed issue is removed
- [x] **T086** An issue with an assignee is removed
- [x] **T087** An issue with a non-empty assignees list is removed
- [x] **T088** A pull request is removed
- [x] **T089** An issue with a missing assignees list is kept
- [x] **T090** An empty issue list returns an empty list
- [x] **T091** An empty skill list still returns eligible issues
- [x] **T092** An invalid updated_at does not break sorting
- [x] **T093** The input array is not changed by ranking
- [x] **T094** summarizeMatches counts only issues with at least one matching skill
- [x] **T095** skillMatchCount is 2 when two different skills match

## Repository URL parsing (unit)

- [x] **T096** https://github.com/a/b gives a/b
- [x] **T097** http://github.com/a/b gives a/b
- [x] **T098** github.com/a/b without a scheme gives a/b
- [x] **T099** www.github.com/a/b gives a/b
- [x] **T100** https://github.com/a/b/ with a trailing slash gives a/b
- [x] **T101** https://github.com/a/b.git gives a/b
- [x] **T102** https://github.com/a/b/issues gives a/b
- [x] **T103** https://github.com/a/b/issues/12 gives a/b
- [x] **T104** https://github.com/a/b/issues?q=is:open gives a/b
- [x] **T105** The same repository in different letter case is searched once
- [x] **T106** Blank lines between URLs are ignored
- [x] **T107** Windows line endings are handled
- [x] **T108** https://gitlab.com/a/b is rejected with a helpful message
- [x] **T109** https://github.com/a without a repository is rejected
- [x] **T110** https://github.com/a/b/pull/3 is rejected
- [ ] **T111** https://github.com.evil.com/a/b is rejected
- [ ] **T112** https://user:pass@github.com/a/b is rejected
- [ ] **T113** javascript:alert(1) is rejected
- [ ] **T114** https://github.com/a/.. is rejected
- [x] **T115** "not a url" is rejected with a helpful message

## GitHub API requests (unit, mocked)

- [ ] **T116** Requests send no credentials and no token
- [x] **T117** Requests ask for the GitHub JSON format
- [x] **T118** Repository search reads page 2 only when the Link header has rel="next"
- [x] **T119** Repository search never reads more than 3 pages
- [x] **T120** Repository language is added to every issue
- [x] **T121** Pull requests are removed from repository results
- [x] **T122** Status 404 gives "Repository not found or not public."
- [x] **T123** Status 429 is reported as a rate limit
- [x] **T124** Status 403 with x-ratelimit-remaining 0 is reported as a rate limit
- [x] **T125** Status 403 with Retry-After is reported as a rate limit
- [x] **T126** Status 403 without those headers is reported as a normal HTTP error
- [x] **T127** The reset time comes from x-ratelimit-reset when present
- [x] **T128** The reset time comes from Retry-After when there is no reset header
- [x] **T129** Status 500 gives a readable message with the status code
- [x] **T130** Status 410 for disabled issues gives a readable message
- [x] **T131** A network failure gives "Could not reach GitHub"
- [x] **T132** A response that is not JSON gives a friendly message, not a parser error _(Bug 14)_
- [x] **T133** A request with no answer stops after 15 seconds with a retry message _(Bug 5)_
- [x] **T134** One failed repository does not hide results from the others
- [x] **T135** Each failed repository is listed with its own reason

## Skill discovery (unit, mocked)

- [x] **T136** "Python" searches with language:"Python"
- [x] **T137** "C++" searches with language:"C++"
- [x] **T138** "C#" searches with language:"C#"
- [x] **T139** "React" searches as a keyword, not a language
- [x] **T140** Every query contains is:issue, is:open and no:assignee
- [x] **T141** Every query contains archived:false
- [x] **T142** Every query contains label:"good first issue"
- [x] **T143** "js, JavaScript" sends one request
- [x] **T144** Four skills send four requests
- [x] **T145** Six skills send four requests and report two skipped
- [ ] **T146** Quotes in a custom skill cannot break out of the search query
- [x] **T147** A skill of only symbols is skipped without a request
- [x] **T148** The same issue returned by two skills appears once
- [x] **T149** A JavaScript issue also found by React keeps its JavaScript language _(Bug 6)_
- [x] **T150** The same is true when React is listed before JavaScript _(Bug 6)_
- [x] **T151** The repository name is read from repository_url
- [x] **T152** A missing repository_url does not throw
- [x] **T153** An empty items list returns no issues and no error
- [x] **T154** One failed skill search still shows results from the others
- [x] **T155** All skill searches failing is reported as a failure, not as zero issues _(Bug 7)_

## Choosing skills (browser)

- [x] **T156** With no skills the sentence shows "a few skills"
- [x] **T157** Clicking Python puts it in the sentence as a yellow button
- [x] **T158** Clicking a selected skill in the sentence removes it
- [x] **T159** A selected skill disappears from the popular row
- [x] **T160** A removed popular skill returns to the popular row
- [x] **T161** All 10 popular skills are visible on first load
- [x] **T162** "More skills" opens and closes by mouse
- [x] **T163** "More skills" shows no group that has no skills in it _(Bug 16)_
- [x] **T164** Clicking TypeScript in "More skills" selects it
- [x] **T165** A selected skill in "More skills" looks selected
- [x] **T166** Typing "Markdown" and clicking Add adds it and clears the box
- [x] **T167** Pressing Enter in the skill box adds the skill and does not submit
- [x] **T168** Adding an empty value does nothing
- [x] **T169** Typing "HTML, CSS" and clicking Add adds both
- [x] **T170** Adding an existing skill does not duplicate it
- [x] **T171** A typed but not added skill is included when Find issues is clicked
- [x] **T172** Find issues with no skills shows "Choose or add at least one skill"
- [x] **T173** The no-skill error disappears once a skill is added
- [x] **T174** An 80 character skill does not overflow at 320 px
- [ ] **T175** HTML typed as a skill is shown as text and never runs

## Searching and states (browser)

- [x] **T176** Find issues shows a searching message straight away
- [x] **T177** Find issues and Try an example are disabled during a search
- [x] **T178** Both buttons are enabled again after success
- [x] **T179** Both buttons are enabled again after a failure
- [x] **T180** Both buttons are enabled again after a timeout _(Bug 5)_
- [x] **T181** After a search the page moves to the results heading
- [x] **T182** After a search, keyboard focus is on the results heading
- [x] **T183** The heading reads "1 issue for Python" for one result
- [x] **T184** The heading reads "60 issues for Python and JavaScript" for two skills
- [x] **T185** The heading joins three skills with commas and "and"
- [x] **T186** Zero results show a helpful message and a next step
- [x] **T187** A network failure heading does not say "0 issues for Python" _(Bug 7)_
- [x] **T188** A rate limit heading does not say "0 issues for Python" _(Bug 7)_
- [x] **T189** A rate limit shows when the limit resets
- [x] **T190** A repository rate limit suggests searching by skill instead
- [x] **T191** Double clicking Find issues sends only one search
- [x] **T192** A slow old search never replaces the results of a newer search _(Bug 1)_
- [x] **T193** The heading, URL and results always belong to the same search _(Bug 1)_
- [x] **T194** Changing skills after a search does not change the shown results until the next search
- [x] **T195** More than four skills shows the "first four skills" note

## Repository search in the page (browser)

- [x] **T196** The Repository URLs section is closed on a first visit
- [x] **T197** Opening it shows the text box and help text
- [x] **T198** A valid repository shows issues only from that repository
- [x] **T199** Two repositories show issues from both
- [x] **T200** One valid and one missing repository shows results plus a named error
- [x] **T201** An invalid URL shows an error message
- [x] **T202** An invalid URL opens the section so the box is visible _(Bug 4)_
- [x] **T203** An invalid URL moves keyboard focus to the box _(Bug 4)_
- [x] **T204** Saved repository URLs open the section on the next visit _(Bug 3)_
- [x] **T205** The page makes clear when a search is limited to certain repositories _(Bug 3)_
- [x] **T206** Clearing the box returns to searching all of GitHub
- [x] **T207** Pressing Enter in the box adds a line and does not submit
- [x] **T208** A repository with no open issues shows the empty message
- [x] **T209** A repository with only assigned issues shows the empty message
- [x] **T210** Try an example clears the repository box

## Results list (browser)

- [x] **T211** Issues with 0 comments are under "Nobody has replied yet"
- [x] **T212** Issues with 1 or more comments are under "People are talking"
- [x] **T213** A group with no issues has no heading
- [x] **T214** The first page shows 20 issues
- [x] **T215** Show more adds the next 20
- [x] **T216** Show more keeps the already visible issues in the same order _(Bug 10)_
- [x] **T217** New issues from Show more appear only below the ones already shown _(Bug 10)_
- [x] **T218** Show more disappears when everything is shown
- [x] **T219** Exactly 20 results show no Show more button
- [x] **T220** 21 results show the Show more button
- [x] **T221** The beginner badge appears once per issue
- [x] **T222** Beginner labels are not repeated in the tags
- [x] **T223** At most 2 tags are shown
- [x] **T224** Extra tags are shown as "+N"
- [x] **T225** 1 comment reads "1 reply"
- [x] **T226** 2 comments reads "2 replies"
- [x] **T227** An issue updated today reads "Today"
- [x] **T228** An issue updated yesterday reads "Yesterday"
- [x] **T229** An issue updated 3 days ago reads "3 days ago"
- [x] **T230** An issue updated 7 days ago reads "1 week ago"
- [x] **T231** An issue updated 45 days ago reads "1 month ago"
- [x] **T232** An issue updated 400 days ago reads "1 year ago"
- [x] **T233** An issue untouched for over 6 months shows "May be inactive"
- [x] **T234** An issue updated 5 months ago does not show "May be inactive"
- [x] **T235** A missing date shows "Activity date unavailable"
- [x] **T236** An issue title opens in a new tab with rel="noopener"
- [ ] **T237** HTML in an issue title is shown as text and never runs
- [ ] **T238** HTML in a label is shown as text and never runs
- [x] **T239** A 200 character title wraps without overflow at 320 px
- [x] **T240** "1 of 1" results use the correct singular wording _(Bug 17)_

## Filters (browser)

- [x] **T241** More filters is hidden when there are no results
- [x] **T242** The label list contains every label in the results once
- [x] **T243** The language list contains every language in the results once
- [x] **T244** Choosing a label shows only issues with that label
- [x] **T245** Choosing a language shows only issues in that language
- [x] **T246** Label and language work together
- [x] **T247** "Only show issues matching my skills" hides issues without a match
- [x] **T248** The counts update after every filter change
- [x] **T249** Choosing "All labels" restores the full list
- [x] **T250** Filters that match nothing explain how to see more results
- [x] **T251** A filter returns to the first 20 results
- [x] **T252** Starting a new search resets label, language and the skills checkbox _(Bug 11)_

## Saved issues (browser)

- [x] **T253** The bookmark saves an issue and looks filled
- [x] **T254** Clicking the bookmark again removes the issue
- [x] **T255** Saved issues opens the saved list
- [x] **T256** Back to results returns to the same search results
- [x] **T257** Saved issues survive a page reload
- [x] **T258** The saved list with nothing in it says "No saved issues yet"
- [x] **T259** One saved issue reads "1 saved issue" _(Bug 17)_
- [x] **T260** Removing an issue inside the saved list removes its row
- [x] **T261** Keyboard focus stays in a sensible place after removing a saved issue
- [x] **T262** The "Saved example results" note is hidden in the saved list _(Bug 8)_
- [x] **T263** Search errors are not shown in the saved list _(Bug 8)_
- [x] **T264** Opening saved issues during a search does not mix the two messages _(Bug 8)_
- [x] **T265** Saving in two tabs keeps both issues _(Bug 9)_
- [x] **T266** A saved issue does not store its full body text _(Bug 18)_
- [x] **T267** Damaged saved data does not break the page _(Bug 13)_
- [x] **T268** Damaged entries are skipped and valid entries still show _(Bug 13)_
- [x] **T269** With storage blocked, saving works until the page closes and says so

## Links, history and remembered input (browser)

- [x] **T270** A search puts skills in the page URL
- [x] **T271** A repository search puts repositories in the page URL
- [x] **T272** "C++" and "C#" survive a round trip through the URL
- [x] **T273** Opening a shared link fills in the skills and runs the search
- [x] **T274** Opening a link with repositories but no skills does not search or fail
- [x] **T275** Copy search link copies the URL and confirms it
- [x] **T276** With clipboard blocked, a selectable link is shown instead
- [x] **T277** Browser Back returns to the previous search and its results
- [x] **T278** Back to the first page with no search clears the old results _(Bug 2)_
- [x] **T279** Browser Forward returns to the newer search
- [x] **T280** Skills are remembered after a reload
- [x] **T281** Damaged remembered input does not break the page

## Theme (browser)

- [x] **T282** With no choice made, the theme follows the system
- [x] **T283** The button reads "Dark mode" in light and "Light mode" in dark
- [x] **T284** The chosen theme survives a reload
- [x] **T285** "System" returns to the system theme and then hides
- [x] **T286** The page does not flash light before dark on reload

## Example, accessibility, layout and release (browser)

- [x] **T287** Try an example shows live Python and JavaScript issues
- [x] **T288** When rate limited, Try an example shows saved results with their date
- [x] **T289** When offline, Try an example also shows the saved results
- [x] **T290** Every action works with the keyboard alone
- [x] **T291** Keyboard focus is always visible in both themes
- [x] **T292** The skip link moves to the results
- [x] **T293** An axe scan has no violations in light mode, with all sections open
- [x] **T294** An axe scan has no violations in dark mode, with all sections open
- [x] **T295** All buttons are at least 44 px high at 390 px
- [x] **T296** There is no sideways scroll at 320, 390, 768 and 1280 px
- [x] **T297** The page is usable at 200% zoom
- [x] **T298** All modules use the same version number, so none load twice _(Bug 12)_
- [x] **T299** The main repository and the demo site contain the same app code
- [x] **T300** The live demo loads with no console errors