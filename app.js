import { samples } from './samples.js';
import { parseSkills, rankIssues } from './ranking.js';
import { parseRepoUrls, fetchRepoIssues } from './github.js';
const results = document.querySelector('#results');
const resultsTitle = document.querySelector('#results-title');
const status = document.querySelector('#status');
const form = document.querySelector('#finder');
const submit = form.querySelector('button');
function render(items) {
  results.replaceChildren();
  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'issue';
    const heading = document.createElement('h3');
    const link = document.createElement('a');
    link.href = item.html_url;
    link.textContent = item.title;
    heading.append(link);
    card.append(heading);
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
    card.append(detail, activity);
    results.append(card);
  }
}
render(rankIssues(samples, []));
form.addEventListener('submit', async event => {
  event.preventDefault();
  let repos;
  try {
    repos = parseRepoUrls(document.querySelector('#repos').value);
  } catch (error) {
    resultsTitle.textContent = 'Results';
    results.replaceChildren();
    status.textContent = error.message;
    document.querySelector('#repos').focus();
    return;
  }
  const skills = parseSkills(document.querySelector('#skills').value);
  resultsTitle.textContent = 'Results';
  results.replaceChildren();
  status.textContent = 'Searching GitHub for open issues…';
  submit.disabled = true;
  try {
    const issues = (await Promise.all(repos.map(repo => fetchRepoIssues(repo)))).flat();
    const ranked = rankIssues(issues, skills);
    render(ranked);
    status.textContent = ranked.length
      ? ranked.length + ' matching issues found.'
      : 'No open, unassigned issues found in the searched pages. Try another repository.';
  } catch (error) {
    status.textContent = error.message || 'Something went wrong. Please try again.';
    if (error.resetAt) status.textContent += ' Limit resets at ' + new Date(error.resetAt).toLocaleString() + '.';
  } finally {
    submit.disabled = false;
  }
});
