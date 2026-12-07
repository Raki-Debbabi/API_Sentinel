export const DEFAULT_CHECKS = [
  { key: 'authentication', label: 'Authentication required', importance: 10 },
  { key: 'authorization', label: 'Authorization / role checks', importance: 10 },
  { key: 'https', label: 'HTTPS enforced', importance: 8 },
  { key: 'input_validation_backend', label: 'Input validation (backend)', importance: 8 },
  { key: 'input_validation_frontend', label: 'Input validation (frontend)', importance: 4 },
  { key: 'rate_limiting', label: 'Rate limiting', importance: 6 },
  { key: 'data_protection', label: 'Sensitive data not exposed in responses', importance: 8 },
  { key: 'security_headers', label: 'Security headers / CORS configured', importance: 5 },
  { key: 'safe_method', label: 'Safe HTTP method usage', importance: 4 },
];

export function buildDefaultChecks(usesHttps) {
  return DEFAULT_CHECKS.map((c) => ({
    ...c,
    recommended: c.importance,
    isCustom: false,
    implemented: c.key === 'https' ? Boolean(usesHttps) : false,
    notes: '',
  }));
}
