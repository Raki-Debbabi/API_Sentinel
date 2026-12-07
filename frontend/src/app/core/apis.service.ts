import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_BASE } from './api.config';
import { Api, ApiInput, CheckUpdate } from './models';

@Injectable({ providedIn: 'root' })
export class ApisService {
  private readonly http = inject(HttpClient);

  listByProject(projectId: string): Observable<Api[]> {
    return this.http.get<{ apis: Api[] }>(`${API_BASE}/projects/${projectId}/apis`).pipe(map((r) => r.apis));
  }

  create(projectId: string, body: ApiInput): Observable<Api> {
    return this.http.post<{ api: Api }>(`${API_BASE}/projects/${projectId}/apis`, body).pipe(map((r) => r.api));
  }

  update(id: string, body: Partial<ApiInput>): Observable<Api> {
    return this.http.put<{ api: Api }>(`${API_BASE}/apis/${id}`, body).pipe(map((r) => r.api));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${API_BASE}/apis/${id}`);
  }

  /** Save an assessment: measures in place, importance and notes. The server computes the risk. */
  updateChecks(id: string, checks: CheckUpdate[]): Observable<Api> {
    return this.http.put<{ api: Api }>(`${API_BASE}/apis/${id}/checks`, { checks }).pipe(map((r) => r.api));
  }

  addCheck(id: string, body: { label: string; importance: number; implemented: boolean }): Observable<Api> {
    return this.http.post<{ api: Api }>(`${API_BASE}/apis/${id}/checks`, body).pipe(map((r) => r.api));
  }

  deleteCheck(id: string, checkId: string): Observable<Api> {
    return this.http.delete<{ api: Api }>(`${API_BASE}/apis/${id}/checks/${checkId}`).pipe(map((r) => r.api));
  }
}
