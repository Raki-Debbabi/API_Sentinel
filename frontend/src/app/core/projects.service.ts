import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_BASE } from './api.config';
import { Project, ProjectInput } from './models';

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE}/projects`;

  list(): Observable<Project[]> {
    return this.http.get<{ projects: Project[] }>(this.url).pipe(map((r) => r.projects));
  }

  get(id: string): Observable<Project> {
    return this.http.get<{ project: Project }>(`${this.url}/${id}`).pipe(map((r) => r.project));
  }

  create(body: ProjectInput): Observable<Project> {
    return this.http.post<{ project: Project }>(this.url, body).pipe(map((r) => r.project));
  }

  update(id: string, body: Partial<ProjectInput>): Observable<Project> {
    return this.http.put<{ project: Project }>(`${this.url}/${id}`, body).pipe(map((r) => r.project));
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
