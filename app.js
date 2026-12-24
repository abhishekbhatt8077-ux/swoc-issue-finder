import { samples } from './samples.js';
const results = document.querySelector('#results');
function render(items) {
  results.replaceChildren();
  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'issue';
    const heading = document.createElement('h3');
    const link = document.createElement('a');
    link.href = item.url;
    link.textContent = item.title;
    heading.append(link);
    card.append(heading);
    for (const label of item.labels) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = label;
      card.append(tag);
    }
    const detail = document.createElement('p');
    detail.textContent = item.reason;
    const activity = document.createElement('small');
    activity.textContent = 'Last activity: ' + new Date(item.updated).toLocaleDateString();
    card.append(detail, activity);
    results.append(card);
  }
}
render(samples);
document.querySelector('#finder').addEventListener('submit', event => {
  event.preventDefault();
  render(samples);
});
