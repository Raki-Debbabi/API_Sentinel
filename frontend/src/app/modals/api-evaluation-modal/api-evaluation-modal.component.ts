import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { apiErrorMessage } from '../../core/api-error';
import { ApisService } from '../../core/apis.service';
import { Api, Check, CheckUpdate } from '../../core/models';
import { computeRisk } from '../../core/scoring';
import { ModalComponent } from '../../shared/modal/modal.component';
import { RiskBadgeComponent } from '../../shared/risk-badge/risk-badge.component';

interface Row {
  id: string;
  key: string;
  label: string;
  importance: number;
  recommended: number | null;
  isCustom: boolean;
  implemented: boolean;
  notes: string;
}

const toRow = (c: Check): Row => ({
  id: c._id,
  key: c.key,
  label: c.label,
  importance: c.importance,
  recommended: c.recommended ?? null,
  isCustom: c.isCustom,
  implemented: c.implemented,
  notes: c.notes ?? '',
});

const wholeNumber = (c: AbstractControl): ValidationErrors | null =>
  Number.isInteger(c.value) ? null : { whole: true };

@Component({
  selector: 'app-api-evaluation-modal',
  imports: [ReactiveFormsModule, DecimalPipe, ModalComponent, RiskBadgeComponent],
  templateUrl: './api-evaluation-modal.component.html',
  styleUrl: './api-evaluation-modal.component.css',
})
export class ApiEvaluationModalComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly apis = inject(ApisService);

  readonly api = input.required<Api>();
  /** Emitted when a custom measure is added/removed (these are saved immediately on the server). */
  readonly apiChanged = output<Api>();
  /** Emitted after "Save assessment". */
  readonly saved = output<Api>();
  readonly closed = output<void>();

  readonly rows = signal<Row[]>([]);

  /** Live risk while the user edits (same formula as the server). */
  readonly preview = computed(() => computeRisk(this.rows()));

  /** Measures that are not in place, biggest share of the risk first. */
  readonly gaps = computed(() => {
    const applicable = this.rows().filter((r) => r.importance > 0);
    const total = applicable.reduce((s, r) => s + r.importance, 0);
    return applicable
      .filter((r) => !r.implemented)
      .sort((a, b) => b.importance - a.importance)
      .map((r) => ({ label: r.label, share: total ? (r.importance / total) * 100 : 0 }));
  });

  readonly saving = signal(false);
  readonly adding = signal(false);
  readonly removingId = signal<string | null>(null);
  readonly error = signal<string | null>(null);
  readonly customSubmitted = signal(false);

  readonly customForm = this.fb.nonNullable.group({
    label: ['', [Validators.required, Validators.maxLength(100)]],
    importance: [5, [Validators.required, Validators.min(1), Validators.max(10), wholeNumber]],
    implemented: [false],
  });

  ngOnInit(): void {
    this.rows.set(this.api().checks.map(toRow));
  }

  importanceLabel(value: number): string {
    if (value === 0) return 'Not applicable';
    if (value <= 3) return 'Low';
    if (value <= 6) return 'Medium';
    if (value <= 8) return 'High';
    return 'Critical';
  }

  setImplemented(id: string, event: Event): void {
    const implemented = (event.target as HTMLInputElement).checked;
    this.rows.update((list) => list.map((r) => (r.id === id && r.key !== 'https' ? { ...r, implemented } : r)));
  }

  setImportance(id: string, event: Event): void {
    const importance = Number((event.target as HTMLInputElement).value);
    this.rows.update((list) => list.map((r) => (r.id === id ? { ...r, importance } : r)));
  }

  setNotes(id: string, event: Event): void {
    const notes = (event.target as HTMLInputElement).value;
    this.rows.update((list) => list.map((r) => (r.id === id ? { ...r, notes } : r)));
  }

  customInvalid(name: 'label' | 'importance'): boolean {
    const c = this.customForm.controls[name];
    return c.invalid && (c.touched || this.customSubmitted());
  }

  addCheck(): void {
    this.customSubmitted.set(true);
    this.error.set(null);
    if (this.adding()) return;
    if (this.customForm.invalid) {
      this.customForm.markAllAsTouched();
      return;
    }
    const body = this.customForm.getRawValue();
    this.adding.set(true);
    this.apis.addCheck(this.api()._id, body).subscribe({
      next: (updated) => {
        const added = updated.checks[updated.checks.length - 1];
        this.rows.update((list) => [...list, toRow(added)]); // keep the user's unsaved edits
        this.customForm.reset({ label: '', importance: 5, implemented: false });
        this.customSubmitted.set(false);
        this.adding.set(false);
        this.apiChanged.emit(updated);
      },
      error: (err) => {
        this.adding.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }

  removeCheck(row: Row): void {
    if (this.removingId()) return;
    this.error.set(null);
    this.removingId.set(row.id);
    this.apis.deleteCheck(this.api()._id, row.id).subscribe({
      next: (updated) => {
        this.rows.update((list) => list.filter((r) => r.id !== row.id));
        this.removingId.set(null);
        this.apiChanged.emit(updated);
      },
      error: (err) => {
        this.removingId.set(null);
        this.error.set(apiErrorMessage(err));
      },
    });
  }

  save(): void {
    if (this.saving()) return;
    this.error.set(null);
    // HTTPS "in place" comes from the project setting, so only its importance and notes are sent.
    const checks: CheckUpdate[] = this.rows().map((r) =>
      r.key === 'https'
        ? { id: r.id, importance: r.importance, notes: r.notes }
        : { id: r.id, implemented: r.implemented, importance: r.importance, notes: r.notes }
    );
    this.saving.set(true);
    this.apis.updateChecks(this.api()._id, checks).subscribe({
      next: (updated) => this.saved.emit(updated),
      error: (err) => {
        this.saving.set(false);
        this.error.set(apiErrorMessage(err));
      },
    });
  }
}
