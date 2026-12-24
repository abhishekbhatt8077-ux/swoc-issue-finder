import { samples } from './samples.js';
import { parseSkills, rankIssues } from './ranking.js';
import { parseRepoUrls, fetchRepoIssues } from './github.js';
const results = document.querySelector('#results');
const resultsTitle = document.querySelector('#results-title');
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
document.querySelector('#finder').addEventListener('submit', async event => {
  event.preventDefault();
  try {
    const repos = parseRepoUrls(document.querySelector('#repos').value);
    const skills = parseSkills(document.querySelector('#skills').value);
    resultsTitle.textContent = 'Results';
    const issues = (await Promise.all(repos.map(repo => fetchRepoIssues(repo)))).flat();
    render(rankIssues(issues, skills));
  } catch (error) {
    results.replaceChildren(document.createTextNode(error.message));
  }
});
