export interface User {
  id: string;
  username: string;
  email: string;
}

export type RiskLevel = 'CRITICAL' | 'MEDIUM' | 'LOW' | 'NOT_ASSESSED';
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ProjectSummary {
  apiCount: number;
  riskPercent: number;
  riskLevel: RiskLevel;
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  baseUrl: string;
  usesHttps: boolean;
  createdAt: string;
  updatedAt: string;
  summary: ProjectSummary;
}

export interface ProjectInput {
  title: string;
  description: string;
  baseUrl: string;
  usesHttps: boolean;
}

/** A security measure of an API: is it in place, and how important is it for this API (0 = not applicable). */
export interface Check {
  _id: string;
  key: string;
  label: string;
  importance: number;
  recommended: number | null;
  implemented: boolean;
  notes: string;
  isCustom: boolean;
}

export interface Api {
  _id: string;
  project: string;
  name: string;
  path: string;
  method: HttpMethod;
  description: string;
  checks: Check[];
  assessed: boolean;
  /** Computed by the server from the measures and their importance. */
  riskPercent: number;
  riskLevel: RiskLevel;
  createdAt: string;
}

export interface ApiInput {
  name: string;
  path: string;
  method: HttpMethod;
  description: string;
}

export interface CheckUpdate {
  id: string;
  implemented?: boolean;
  importance?: number;
  notes?: string;
}

/** What the project page resolver delivers. */
export interface ProjectData {
  project: Project;
  apis: Api[];
}
