import assert from 'node:assert/strict';
import { computeRisk, computeProjectRisk } from './scoring.js';

const c = (importance, implemented) => ({ importance, implemented });

// 6 of 20 importance missing -> 30% -> MEDIUM
assert.deepEqual(computeRisk([c(10, true), c(6, false), c(4, true)]), { riskPercent: 30, riskLevel: 'MEDIUM' });
// everything in place -> 0% LOW; nothing in place -> 100% CRITICAL
assert.deepEqual(computeRisk([c(5, true), c(5, true)]), { riskPercent: 0, riskLevel: 'LOW' });
assert.deepEqual(computeRisk([c(5, false), c(5, false)]), { riskPercent: 100, riskLevel: 'CRITICAL' });
// importance 0 = not applicable, excluded from the calculation
assert.deepEqual(computeRisk([c(0, false), c(5, true)]), { riskPercent: 0, riskLevel: 'LOW' });
// thresholds: 50 -> MEDIUM, 51 -> CRITICAL, 25 -> LOW
assert.equal(computeRisk([c(5, true), c(5, false)]).riskLevel, 'MEDIUM');
assert.equal(computeRisk([c(49, true), c(51, false)]).riskLevel, 'CRITICAL');
assert.equal(computeRisk([c(3, false), c(9, true)]).riskLevel, 'LOW');
// not assessed yet, or no applicable measure at all
assert.equal(computeRisk([c(5, false)], false).riskLevel, 'NOT_ASSESSED');
assert.equal(computeRisk([c(0, false)]).riskLevel, 'NOT_ASSESSED');
assert.equal(computeRisk([]).riskLevel, 'NOT_ASSESSED');

// project: average of assessed APIs only
assert.deepEqual(
  computeProjectRisk([
    { riskPercent: 0, riskLevel: 'LOW' },
    { riskPercent: 60, riskLevel: 'CRITICAL' },
    { riskPercent: 0, riskLevel: 'NOT_ASSESSED' },
  ]),
  { riskPercent: 30, riskLevel: 'MEDIUM' }
);

console.log('scoring tests passed');
