export const RISK = Object.freeze({
  CRITICAL: 'CRITICAL',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
  NOT_ASSESSED: 'NOT_ASSESSED',
});

// Risk exposure above 50% -> CRITICAL, above 25% -> MEDIUM, otherwise LOW
export const THRESHOLDS = Object.freeze({ critical: 50, medium: 25 });

const round2 = (n) => Math.round(n * 100) / 100;

export function riskLevelFor(riskPercent) {
  if (riskPercent > THRESHOLDS.critical) return RISK.CRITICAL;
  if (riskPercent > THRESHOLDS.medium) return RISK.MEDIUM;
  return RISK.LOW;
}

/**
 * The user states facts (is the measure in place? how important is it for this API?).
 * The app derives the verdict:
 *   risk % = importance of the measures that are NOT in place / importance of all applicable measures x 100
 * Importance 0 = not applicable (excluded). An API stays NOT_ASSESSED until its first assessment is saved.
 */
export function computeRisk(checks = [], assessed = true) {
  if (!assessed) return { riskPercent: 0, riskLevel: RISK.NOT_ASSESSED };
  let total = 0;
  let missing = 0;
  for (const c of checks) {
    if (!(c.importance > 0)) continue;
    total += c.importance;
    if (!c.implemented) missing += c.importance;
  }
  if (total === 0) return { riskPercent: 0, riskLevel: RISK.NOT_ASSESSED };
  const riskPercent = round2((missing / total) * 100);
  return { riskPercent, riskLevel: riskLevelFor(riskPercent) };
}

// Project risk = average risk of its assessed APIs.
export function computeProjectRisk(apis = []) {
  const assessed = apis.filter((a) => a.riskLevel !== RISK.NOT_ASSESSED);
  if (assessed.length === 0) return { riskPercent: 0, riskLevel: RISK.NOT_ASSESSED };
  const riskPercent = round2(assessed.reduce((s, a) => s + a.riskPercent, 0) / assessed.length);
  return { riskPercent, riskLevel: riskLevelFor(riskPercent) };
}
