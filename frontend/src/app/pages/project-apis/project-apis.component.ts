import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { apiErrorMessage } from '../../core/api-error';
import { ApisService } from '../../core/apis.service';
import { Api, Project, ProjectData, RiskLevel } from '../../core/models';
import { ProjectsService } from '../../core/projects.service';
import { computeProjectRisk } from '../../core/scoring';
import { ApiEvaluationModalComponent } from '../../modals/api-evaluation-modal/api-evaluation-modal.component';
import { ApiFormModalComponent } from '../../modals/api-form-modal/api-form-modal.component';
import { ConfirmModalComponent } from '../../modals/confirm-modal/confirm-modal.component';
import { ProjectFormModalComponent } from '../../modals/project-form-modal/project-form-modal.component';
import { RiskBadgeComponent } from '../../shared/risk-badge/risk-badge.component';

@Component({
  selector: 'app-project-apis',
  imports: [
    RouterLink,
    DecimalPipe,
    RiskBadgeComponent,
    ProjectFormModalComponent,
    ApiFormModalComponent,
    ApiEvaluationModalComponent,
    ConfirmModalComponent,
  ],
  templateUrl: './project-apis.component.html',
  styleUrl: './project-apis.component.css',
})
export class ProjectApisComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly projectsApi = inject(ProjectsService);
  private readonly apisApi = inject(ApisService);

  readonly project = signal<Project | null>(null);
  readonly apis = signal<Api[]>([]);
  readonly loadError = signal(false);
  readonly retrying = signal(false);

  /** Project risk = average risk of its assessed APIs (same rule as the server). */
  readonly summary = computed(() => computeProjectRisk(this.apis()));

  readonly apiFormOpen = signal(false);
  readonly editingApi = signal<Api | null>(null);
  readonly evaluating = signal<Api | null>(null);
  readonly projectFormOpen = signal(false);

  readonly deleting = signal<Api | null>(null);
  readonly deleteBusy = signal(false);
  readonly deleteError = signal('');

  constructor() {
    // Data comes from the route resolver, so the page only appears once it is ready.
    this.route.data.pipe(takeUntilDestroyed()).subscribe((d) => this.load(d['data'] as ProjectData | null));
  }

  private load(data: ProjectData | null): void {
    if (data) {
      this.project.set(data.project);
      this.apis.set(data.apis);
      this.loadError.set(false);
    } else {
      this.loadError.set(true);
    }
  }

  retry(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.retrying.set(true);
    forkJoin({ project: this.projectsApi.get(id), apis: this.apisApi.listByProject(id) }).subscribe({
      next: (data) => {
        this.load(data);
        this.retrying.set(false);
      },
      error: () => this.retrying.set(false),
    });
  }

  /** Measures that apply to this API (importance above 0). */
  applicable(api: Api): number {
    return api.checks.filter((c) => c.importance > 0).length;
  }

  inPlace(api: Api): number {
    return api.checks.filter((c) => c.importance > 0 && c.implemented).length;
  }

  barClass(level: RiskLevel): string {
    return level === 'CRITICAL' ? 'critical' : level === 'MEDIUM' ? 'medium' : 'low';
  }

  private replaceApi(api: Api): void {
    this.apis.update((list) =>
      list.some((a) => a._id === api._id) ? list.map((a) => (a._id === api._id ? api : a)) : [api, ...list]
    );
  }

  // ----- add / edit API -----
  openAddApi(): void {
    this.editingApi.set(null);
    this.apiFormOpen.set(true);
  }

  openEditApi(api: Api): void {
    this.editingApi.set(api);
    this.apiFormOpen.set(true);
  }

  closeApiForm(): void {
    this.apiFormOpen.set(false);
    this.editingApi.set(null);
  }

  onApiSaved(api: Api): void {
    this.replaceApi(api);
    this.closeApiForm();
  }

  // ----- evaluation -----
  openEvaluate(api: Api): void {
    this.evaluating.set(api);
  }

  onApiChanged(api: Api): void {
    this.replaceApi(api); // custom check added/removed while the modal stays open
  }

  onEvaluationSaved(api: Api): void {
    this.replaceApi(api);
    this.evaluating.set(null);
  }

  // ----- edit project (HTTPS setting changes the https check of every API) -----
  onProjectSaved(project: Project): void {
    this.project.set(project);
    this.projectFormOpen.set(false);
    this.apisApi.listByProject(project._id).subscribe((apis) => this.apis.set(apis));
  }

  // ----- delete API -----
  askDelete(api: Api): void {
    this.deleteError.set('');
    this.deleting.set(api);
  }

  cancelDelete(): void {
    if (this.deleteBusy()) return;
    this.deleting.set(null);
  }

  confirmDelete(): void {
    const api = this.deleting();
    if (!api || this.deleteBusy()) return;
    this.deleteBusy.set(true);
    this.deleteError.set('');
    this.apisApi.remove(api._id).subscribe({
      next: () => {
        this.apis.update((list) => list.filter((a) => a._id !== api._id));
        this.deleteBusy.set(false);
        this.deleting.set(null);
      },
      error: (err) => {
        this.deleteBusy.set(false);
        this.deleteError.set(apiErrorMessage(err));
      },
    });
  }
}
