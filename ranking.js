export function parseSkills(input) {
  return [...new Set(input.split(',').map(skill => skill.trim().toLowerCase()).filter(Boolean))];
}

const beginnerLabels = new Set([
  'good first issue', 'first timers only', 'good first bug', 'starter',
  'beginner', 'beginner friendly', 'easy', 'first timer'
]);

export function isBeginnerLabel(label) {
  const normalized = label.toLowerCase().trim().replace(/[-\s]+/g, ' ');
  return beginnerLabels.has(normalized);
}

// Match whole skill names so short names such as R do not match every word.
function containsSkill(text, skill) {
  const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('(?<![\\p{L}\\p{N}_])' + escaped + '(?![\\p{L}\\p{N}_])', 'u').test(text);
}

// The input uses GitHub issue fields plus an optional repository language.
export function rankIssues(issues, skills, now = Date.now()) {
  const normalized = skills.map(skill => skill.toLowerCase().trim()).filter(Boolean);
  return issues
    .filter(issue => issue.state === 'open' && !issue.pull_request &&
      !issue.assignee && !(issue.assignees?.length))
    .map(issue => {
      const labels = (issue.labels ?? []).map(label =>
        (typeof label === 'string' ? label : label.name ?? '').toLowerCase());
      const searchable = [issue.title, issue.body, issue.language, ...labels].join(' ').toLowerCase();
      const matches = normalized.filter(skill => containsSkill(searchable, skill));
      const beginner = labels.some(isBeginnerLabel);
      const help = labels.some(label => label.includes('help wanted'));
      const age = now - Date.parse(issue.updated_at);
      const recent = Number.isFinite(age) && age >= 0 && age < 30 * 86400000;
      const score = matches.length * 5 + (beginner ? 4 : 0) + (help ? 2 : 0) + (recent ? 1 : 0);
      const reasons = [];
      if (matches.length) reasons.push('Matches your ' + matches.join(', ') + ' skills');
      if (beginner) reasons.push('marked beginner-friendly');
      else if (help) reasons.push('marked help wanted');
      if (!reasons.length) reasons.push('Open and available for a first contribution');
      const reason = reasons.join('; ');
      return { ...issue, score, reason: reason[0].toUpperCase() + reason.slice(1) + '.' };
    })
    .sort((a, b) => b.score - a.score ||
      (Date.parse(b.updated_at) || 0) - (Date.parse(a.updated_at) || 0) ||
      (a.html_url ?? '').localeCompare(b.html_url ?? ''));
}
