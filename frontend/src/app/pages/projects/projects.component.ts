import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/api-error';
import { Project } from '../../core/models';
import { ProjectsService } from '../../core/projects.service';
import { ConfirmModalComponent } from '../../modals/confirm-modal/confirm-modal.component';
import { ProjectFormModalComponent } from '../../modals/project-form-modal/project-form-modal.component';
import { RiskBadgeComponent } from '../../shared/risk-badge/risk-badge.component';

@Component({
  selector: 'app-projects',
  imports: [RouterLink, DecimalPipe, RiskBadgeComponent, ProjectFormModalComponent, ConfirmModalComponent],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.css',
})
export class ProjectsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly projectsApi = inject(ProjectsService);

  readonly projects = signal<Project[]>([]);
  readonly loadError = signal(false);
  readonly retrying = signal(false);

  readonly formOpen = signal(false);
  readonly editing = signal<Project | null>(null);

  readonly deleting = signal<Project | null>(null);
  readonly deleteBusy = signal(false);
  readonly deleteError = signal('');

  constructor() {
    // Data comes from the route resolver, so the page only appears once it is ready.
    this.route.data.pipe(takeUntilDestroyed()).subscribe((d) => {
      const list = d['projects'] as Project[] | null;
      if (list) {
        this.projects.set(list);
        this.loadError.set(false);
      } else {
        this.loadError.set(true);
      }
    });
  }

  retry(): void {
    this.retrying.set(true);
    this.projectsApi.list().subscribe({
      next: (list) => {
        this.projects.set(list);
        this.loadError.set(false);
        this.retrying.set(false);
      },
      error: () => this.retrying.set(false),
    });
  }

  openCreate(): void {
    this.editing.set(null);
    this.formOpen.set(true);
  }

  openEdit(project: Project): void {
    this.editing.set(project);
    this.formOpen.set(true);
  }

  closeForm(): void {
    this.formOpen.set(false);
    this.editing.set(null);
  }

  onSaved(project: Project): void {
    this.projects.update((list) =>
      list.some((p) => p._id === project._id) ? list.map((p) => (p._id === project._id ? project : p)) : [project, ...list]
    );
    this.closeForm();
  }

  askDelete(project: Project): void {
    this.deleteError.set('');
    this.deleting.set(project);
  }

  cancelDelete(): void {
    if (this.deleteBusy()) return;
    this.deleting.set(null);
  }

  confirmDelete(): void {
    const project = this.deleting();
    if (!project || this.deleteBusy()) return;
    this.deleteBusy.set(true);
    this.deleteError.set('');
    this.projectsApi.remove(project._id).subscribe({
      next: () => {
        this.projects.update((list) => list.filter((p) => p._id !== project._id));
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
