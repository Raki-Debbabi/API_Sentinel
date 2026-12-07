import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { apiErrorMessage } from '../../core/api-error';
import { ApisService } from '../../core/apis.service';
import { Api, HttpMethod } from '../../core/models';
import { ModalComponent } from '../../shared/modal/modal.component';

@Component({
  selector: 'app-api-form-modal',
  imports: [ReactiveFormsModule, ModalComponent],
  templateUrl: './api-form-modal.component.html',
  styleUrl: './api-form-modal.component.css',
})
export class ApiFormModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly apis = inject(ApisService);

  /** Project the new API belongs to (needed when creating). */
  readonly projectId = input<string | null>(null);
  /** Pass an API to edit it; leave empty to add one. */
  readonly api = input<Api | null>(null);
  readonly saved = output<Api>();
  readonly closed = output<void>();

  readonly methods: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
  readonly isEdit = computed(() => this.api() !== null);
  readonly submitted = signal(false);
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    method: ['GET' as HttpMethod, [Validators.required]],
    path: ['', [Validators.required, Validators.maxLength(300), Validators.pattern(/^\/\S*$/)]],
    description: ['', [Validators.maxLength(500)]],
  });

  ngOnInit(): void {
    const a = this.api();
    if (a) {
      this.form.patchValue({ name: a.name, method: a.method, path: a.path, description: a.description });
    }
  }

  showError(name: 'name' | 'path' | 'description'): boolean {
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
    const existing = this.api();
    const projectId = this.projectId();
    if (!existing && !projectId) {
      this.error.set('Missing project.');
      return;
    }
    const request = existing ? this.apis.update(existing._id, body) : this.apis.create(projectId as string, body);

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
