import assert from 'node:assert/strict';
import { buildProjectSummaries, tally } from './projectSummary.js';

const projects = [{ _id: 'p1' }, { _id: 'p2' }, { _id: 'p3' }];
const apis = [
  { project: 'p1', riskPercent: 0, riskLevel: 'LOW' },
  { project: 'p1', riskPercent: 60, riskLevel: 'CRITICAL' },
  { project: 'p2', riskPercent: 0, riskLevel: 'NOT_ASSESSED' },
];
const m = buildProjectSummaries(projects, apis);
assert.deepEqual(m.get('p1'), { apiCount: 2, riskPercent: 30, riskLevel: 'MEDIUM' });
assert.deepEqual(m.get('p2'), { apiCount: 1, riskPercent: 0, riskLevel: 'NOT_ASSESSED' });
assert.deepEqual(m.get('p3'), { apiCount: 0, riskPercent: 0, riskLevel: 'NOT_ASSESSED' });
assert.deepEqual(tally(['CRITICAL', 'MEDIUM', 'MEDIUM', 'LOW', 'NOT_ASSESSED']), { critical: 1, medium: 2, low: 1, notAssessed: 1 });
console.log('project summary tests passed');
