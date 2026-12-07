import { RiskLevel } from './models';

// Mirrors backend/src/utils/scoring.js (same formula and thresholds). The server is the source of truth;
// this is only used for the live preview in the assessment modal and for the project header.
const THRESHOLDS = { critical: 50, medium: 25 };
const round2 = (n: number) => Math.round(n * 100) / 100;

export function riskLevelFor(riskPercent: number): RiskLevel {
  if (riskPercent > THRESHOLDS.critical) return 'CRITICAL';
  if (riskPercent > THRESHOLDS.medium) return 'MEDIUM';
  return 'LOW';
}

/** risk % = importance of the measures NOT in place / importance of all applicable measures x 100. */
export function computeRisk(
  checks: { importance: number; implemented: boolean }[],
  assessed = true
): { riskPercent: number; riskLevel: RiskLevel } {
  if (!assessed) return { riskPercent: 0, riskLevel: 'NOT_ASSESSED' };
  let total = 0;
  let missing = 0;
  for (const c of checks) {
    if (!(c.importance > 0)) continue;
    total += c.importance;
    if (!c.implemented) missing += c.importance;
  }
  if (total === 0) return { riskPercent: 0, riskLevel: 'NOT_ASSESSED' };
  const riskPercent = round2((missing / total) * 100);
  return { riskPercent, riskLevel: riskLevelFor(riskPercent) };
}

export function computeProjectRisk(apis: { riskPercent: number; riskLevel: RiskLevel }[]) {
  const assessed = apis.filter((a) => a.riskLevel !== 'NOT_ASSESSED');
  if (assessed.length === 0) return { riskPercent: 0, riskLevel: 'NOT_ASSESSED' as RiskLevel };
  const riskPercent = round2(assessed.reduce((s, a) => s + a.riskPercent, 0) / assessed.length);
  return { riskPercent, riskLevel: riskLevelFor(riskPercent) };
}
