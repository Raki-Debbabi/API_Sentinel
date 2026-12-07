export interface User {
  id: string;
  username: string;
  email: string;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type AssessmentStatus = 'PASS' | 'FAIL' | 'NOT_TESTED';
export type RiskLevel = 'critical' | 'medium' | 'low' | 'notAssessed' | string;

export interface ProjectSummary {
  totalApis?: number;
  apiCount?: number;
  assessedApis?: number;
  averageScore?: number;
  score?: number;
  riskLevel?: RiskLevel;
  [key: string]: unknown;
}

export interface Project {
  _id: string;
  title: string;
  description: string;
  baseUrl: string;
  usesHttps: boolean;
  createdAt?: string;
  summary?: ProjectSummary;
}

export interface SecurityCheck {
  _id: string;
  key?: string;
  label: string;
  weight: number;
  status: AssessmentStatus;
  notes?: string;
  isCustom?: boolean;
}

export interface ApiEndpoint {
  _id: string;
  project: string;
  name: string;
  path: string;
  method: HttpMethod;
  description: string;
  score?: number;
  riskLevel?: RiskLevel;
  checks?: SecurityCheck[];
  createdAt?: string;
}

export interface RiskTally {
  critical: number;
  medium: number;
  low: number;
  notAssessed: number;
}

export interface StatsResponse {
  totalProjects: number;
  totalApis: number;
  projects: RiskTally;
  apis: RiskTally;
}
