import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProjectApiService } from '../../core/project-api.service';
import { apiErrorMessage } from '../../core/api-error';
import { RiskTally, StatsResponse } from '../../core/models copy';

@Component({
  selector: 'app-stats',
  imports: [RouterLink],
  templateUrl: './stats.component.html',
  styleUrl: './stats.component.css',
})
export class StatsComponent {
  private readonly service = inject(ProjectApiService);
  readonly stats = signal<StatsResponse | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.service.getStats().subscribe({
      next: (stats) => { this.stats.set(stats); this.loading.set(false); },
      error: (err) => { this.error.set(apiErrorMessage(err)); this.loading.set(false); },
    });
  }

  total(tally?: RiskTally): number {
    if (!tally) return 0;
    return tally.critical + tally.medium + tally.low + tally.notAssessed;
  }

  percent(value: number, tally?: RiskTally): number {
    const sum = this.total(tally);
    return sum ? Math.round((value / sum) * 100) : 0;
  }
}
