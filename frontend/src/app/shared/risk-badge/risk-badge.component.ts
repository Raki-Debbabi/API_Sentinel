import { Component, computed, input } from '@angular/core';
import { RiskLevel } from '../../core/models';

const LABELS: Record<RiskLevel, string> = {
  CRITICAL: 'Critical',
  MEDIUM: 'Medium',
  LOW: 'Low',
  NOT_ASSESSED: 'Not assessed',
};
const CLASSES: Record<RiskLevel, string> = {
  CRITICAL: 'badge-critical',
  MEDIUM: 'badge-medium',
  LOW: 'badge-low',
  NOT_ASSESSED: 'badge-na',
};

@Component({
  selector: 'app-risk-badge',
  templateUrl: './risk-badge.component.html',
  styleUrl: './risk-badge.component.css',
})
export class RiskBadgeComponent {
  readonly level = input.required<RiskLevel>();
  protected readonly label = computed(() => LABELS[this.level()]);
  protected readonly cssClass = computed(() => 'badge ' + CLASSES[this.level()]);
}
