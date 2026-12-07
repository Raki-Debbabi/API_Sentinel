import { computeProjectRisk } from '../utils/scoring.js';

// projects: [{ _id }], apis: [{ project, riskPercent, riskLevel }]
// -> Map(projectId -> { apiCount, riskPercent, riskLevel })
export function buildProjectSummaries(projects, apis) {
  const byProject = new Map();
  for (const a of apis) {
    const key = String(a.project);
    if (!byProject.has(key)) byProject.set(key, []);
    byProject.get(key).push(a);
  }
  const out = new Map();
  for (const p of projects) {
    const list = byProject.get(String(p._id)) || [];
    out.set(String(p._id), { apiCount: list.length, ...computeProjectRisk(list) });
  }
  return out;
}

export function tally(levels) {
  const t = { critical: 0, medium: 0, low: 0, notAssessed: 0 };
  for (const l of levels) {
    if (l === 'CRITICAL') t.critical++;
    else if (l === 'MEDIUM') t.medium++;
    else if (l === 'LOW') t.low++;
    else t.notAssessed++;
  }
  return t;
}
