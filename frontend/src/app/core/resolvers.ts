import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { EMPTY, catchError, forkJoin, of } from 'rxjs';
import { ApisService } from './apis.service';
import { Project, ProjectData } from './models';
import { ProjectsService } from './projects.service';

// Pages open only after their data has arrived (the loader overlay covers the wait).
// `null` means the load failed; the page then shows an error state with a retry button.

export const projectsResolver: ResolveFn<Project[] | null> = () =>
  inject(ProjectsService).list().pipe(catchError(() => of(null)));

export const projectApisResolver: ResolveFn<ProjectData | null> = (route) => {
  const router = inject(Router);
  const projects = inject(ProjectsService);
  const apis = inject(ApisService);
  const id = route.paramMap.get('id') ?? '';

  return forkJoin({ project: projects.get(id), apis: apis.listByProject(id) }).pipe(
    catchError((err: unknown) => {
      // Unknown or invalid project id: back to the list.
      if (err instanceof HttpErrorResponse && (err.status === 404 || err.status === 400)) {
        router.navigate(['/projects']);
        return EMPTY;
      }
      return of(null);
    })
  );
};
