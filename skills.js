export const SKILL_GROUPS = {
  Languages: ['JavaScript','TypeScript','Python','Java','C','C++','C#','Go','Rust','Ruby','PHP'],
  Web: ['HTML','CSS','React','Node'],
  'Data and AI': ['SQL','Pandas','Machine learning'],
  Mobile: ['Swift','Kotlin','Dart','Flutter'],
  DevOps: ['Docker','Kubernetes','GitHub Actions'],
  'Non-code': ['Documentation','Design','Testing']
};

export function skillSelected(input, skill) {
  return input.split(',').some(value => value.trim().toLowerCase() === skill.toLowerCase());
}

export function toggleSkill(input, skill) {
  const values = input.split(',').map(value => value.trim()).filter(Boolean);
  const exists = skillSelected(input, skill);
  return (exists ? values.filter(value => value.toLowerCase() !== skill.toLowerCase()) : [...values, skill]).join(', ');
}
