export function isInactive(updatedAt, now = Date.now()) {
  const updated = Date.parse(updatedAt);
  if (!Number.isFinite(updated)) return false;
  const cutoff = new Date(now);
  const day = cutoff.getUTCDate();
  cutoff.setUTCDate(1);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - 6);
  const lastDay = new Date(Date.UTC(cutoff.getUTCFullYear(), cutoff.getUTCMonth() + 1, 0)).getUTCDate();
  cutoff.setUTCDate(Math.min(day, lastDay));
  return updated <= cutoff.getTime();
}

export function issueActivity(issue, now = Date.now()) {
  return {
    comments: Number.isInteger(issue.comments) && issue.comments >= 0 ? issue.comments : 0,
    inactive: isInactive(issue.updated_at, now)
  };
}
