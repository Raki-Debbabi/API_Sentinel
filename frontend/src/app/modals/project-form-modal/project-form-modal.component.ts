import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { apiErrorMessage } from '../../core/api-error';
import { Project } from '../../core/models';
import { ProjectsService } from '../../core/projects.service';
import { ModalComponent } from '../../shared/modal/modal.component';

@Component({
  selector: 'app-project-form-modal',
  imports: [ReactiveFormsModule, ModalComponent],
  templateUrl: './project-form-modal.component.html',
  styleUrl: './project-form-modal.component.css',
})
export class ProjectFormModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly projects = inject(ProjectsService);

  /** Pass a project to edit it; leave empty to create one. */
  readonly project = input<Project | null>(null);
  readonly saved = output<Project>();
  readonly closed = output<void>();

  readonly isEdit = computed(() => this.project() !== null);
  readonly submitted = signal(false);
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(500)]],
    baseUrl: ['', [Validators.maxLength(300), Validators.pattern(/^(https?:\/\/\S+)?$/i)]],
    usesHttps: [true],
  });

  ngOnInit(): void {
    const p = this.project();
    if (p) {
      this.form.patchValue({
        title: p.title,
        description: p.description,
        baseUrl: p.baseUrl,
        usesHttps: p.usesHttps,
      });
    }
  }

  showError(name: 'title' | 'description' | 'baseUrl'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || this.submitted());
  }

  submit(): void {
    this.submitted.set(true);
    this.error.set(null);
    if (this.submitting()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const body = this.form.getRawValue();
    const p = this.project();
    const request = p ? this.projects.update(p._id, body) : this.projects.create(body);

    this.submitting.set(true);
    request.subscribe({
      next: (saved) => this.saved.emit(saved),
      error: (err) => {
        this.submitting.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }
}
