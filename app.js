import { samples } from './samples.js';
import { parseSkills, rankIssues } from './ranking.js';
import { filterOptions, resultView } from './filters.js';
import { parseRepoUrls } from './github.js';
import { searchRepos } from './search.js';
import { loadPreferences, savePreferences } from './preferences.js';
import { issueActivity } from './activity.js';
import { runExample } from './example.js';
import { PAGE_SIZE, resultPage, issueLinkAttributes } from './display.js';
const results = document.querySelector('#results');
const resultsTitle = document.querySelector('#results-title');
const status = document.querySelector('#status');
const failuresList = document.querySelector('#failures');
function showFailures(failures) {
  failuresList.replaceChildren();
  failuresList.hidden = !failures.length;
  for (const failure of failures) {
    const item = document.createElement('li');
    item.textContent = failure.repo + ' — ' + failure.reason +
      (failure.resetAt ? ' Limit resets at ' + new Date(failure.resetAt).toLocaleString() + '.' : '');
    failuresList.append(item);
  }
}
const form = document.querySelector('#finder');
const submit = form.querySelector('[type="submit"]');
const exampleButton = document.querySelector('#try-example');
const reposInput = document.querySelector('#repos');
const skillsInput = document.querySelector('#skills');
const preferences = loadPreferences();
reposInput.value = preferences.repos;
skillsInput.value = preferences.skills;
function rememberInputs() {
  savePreferences({ repos: reposInput.value, skills: skillsInput.value });
}
reposInput.addEventListener('input', rememberInputs);
skillsInput.addEventListener('input', rememberInputs);
exampleButton.addEventListener('click', () => {
  runExample(reposInput, skillsInput, () => form.requestSubmit());
});
const filters = document.querySelector('#filters');
const labelFilter = document.querySelector('#label-filter');
const languageFilter = document.querySelector('#language-filter');
const skillsFilter = document.querySelector('#skills-filter');
let rankedItems = [];
let visibleLimit = PAGE_SIZE;
const showMore = document.querySelector('#show-more');
showMore.addEventListener('click', () => {
  visibleLimit += PAGE_SIZE;
  showFiltered();
});

function setItems(items) {
  rankedItems = items;
  visibleLimit = PAGE_SIZE;
  const options = filterOptions(items);
  for (const [select, values, defaultText] of [
    [labelFilter, options.labels, 'All labels'],
    [languageFilter, options.languages, 'All languages']
  ]) {
    select.replaceChildren(new Option(defaultText, ''), ...values.map(value => new Option(value, value)));
  }
  filters.hidden = !items.length;
  showFiltered();
}

function showFiltered() {
  const { items: visible, total, matched } = resultView(rankedItems, labelFilter.value, languageFilter.value, skillsFilter.checked);
  const page = resultPage(visible, visibleLimit);
  render(page.items);
  showMore.hidden = !page.hasMore;
  if (rankedItems.length) {
    status.textContent = matched + ' of ' + total + ' issues match your skills. ' + page.items.length + ' shown.';
    if (!visible.length) status.textContent += ' Change the filters to see more results.';
  }
}

function applyFilters() {
  visibleLimit = PAGE_SIZE;
  showFiltered();
}
labelFilter.addEventListener('change', applyFilters);
languageFilter.addEventListener('change', applyFilters);
skillsFilter.addEventListener('change', applyFilters);
function render(items) {
  results.replaceChildren();
  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'issue';
    const heading = document.createElement('h3');
    const link = document.createElement('a');
    Object.assign(link, issueLinkAttributes(item.html_url));
    link.textContent = item.title;
    heading.append(link);
    card.append(heading);
    if (item.repository || item.language) {
      const context = document.createElement('p');
      context.className = 'context';
      context.textContent = [item.repository, item.language || 'Unknown language'].filter(Boolean).join(' · ');
      card.append(context);
    }
    for (const label of item.labels ?? []) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = typeof label === 'string' ? label : label.name;
      card.append(tag);
    }
    const detail = document.createElement('p');
    detail.textContent = item.reason;
    const activity = document.createElement('small');
    activity.textContent = 'Last activity: ' + new Date(item.updated_at).toLocaleDateString();
    const { comments, inactive } = issueActivity(item);
    const commentCount = document.createElement('small');
    commentCount.textContent = comments + (comments === 1 ? ' comment' : ' comments');
    card.append(detail, activity, document.createTextNode(' · '), commentCount);
    if (inactive) {
      const note = document.createElement('p');
      note.className = 'inactive';
      note.textContent = 'May be inactive';
      card.append(note);
    }
    results.append(card);
  }
}
setItems(rankIssues(samples, []));
status.textContent = "";
form.addEventListener('submit', async event => {
  event.preventDefault();
  rememberInputs();
  showFailures([]);
  let repos;
  try {
    repos = parseRepoUrls(reposInput.value);
  } catch (error) {
    resultsTitle.textContent = 'Results';
    setItems([]);
    status.textContent = error.message;
    reposInput.focus();
    return;
  }
  const skills = parseSkills(skillsInput.value);
  resultsTitle.textContent = 'Results';
  setItems([]);
  status.textContent = 'Searching GitHub for open issues…';
  submit.disabled = true;
  exampleButton.disabled = true;
  try {
    const { issues, failures } = await searchRepos(repos);
    const ranked = rankIssues(issues, skills);
    setItems(ranked);
    showFailures(failures);
    if (!ranked.length) {
      status.textContent = failures.length === repos.length ? 'No repositories could be loaded.'
        : 'No open, unassigned issues found in the searched pages.';
    }
    if (failures.length && failures.length < repos.length) status.textContent += ' Some repositories could not be loaded.';
  } catch (error) {
    status.textContent = error.message || 'Something went wrong. Please try again.';
    if (error.resetAt) status.textContent += ' Limit resets at ' + new Date(error.resetAt).toLocaleString() + '.';
  } finally {
    submit.disabled = false;
    exampleButton.disabled = false;
  }
});
