import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';
import { ApiEndpoint, HttpMethod, Project, StatsResponse } from './models copy';

export interface CreateProjectPayload {
  title: string;
  description: string;
  baseUrl: string;
  usesHttps: boolean;
}

export interface CreateApiPayload {
  name: string;
  path: string;
  method: HttpMethod;
  description: string;
}

@Injectable({ providedIn: 'root' })
export class ProjectApiService {
  private readonly http = inject(HttpClient);

  listProjects(): Observable<{ projects: Project[] }> {
    return this.http.get<{ projects: Project[] }>(`${API_BASE}/projects`);
  }

  getProject(id: string): Observable<{ project: Project }> {
    return this.http.get<{ project: Project }>(`${API_BASE}/projects/${encodeURIComponent(id)}`);
  }

  createProject(payload: CreateProjectPayload): Observable<{ project: Project }> {
    return this.http.post<{ project: Project }>(`${API_BASE}/projects`, payload);
  }

  listApis(projectId: string): Observable<{ apis: ApiEndpoint[] }> {
    return this.http.get<{ apis: ApiEndpoint[] }>(
      `${API_BASE}/projects/${encodeURIComponent(projectId)}/apis`
    );
  }

  createApi(projectId: string, payload: CreateApiPayload): Observable<{ api: ApiEndpoint }> {
    return this.http.post<{ api: ApiEndpoint }>(
      `${API_BASE}/projects/${encodeURIComponent(projectId)}/apis`,
      payload
    );
  }

  getStats(): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${API_BASE}/stats`);
  }
}
