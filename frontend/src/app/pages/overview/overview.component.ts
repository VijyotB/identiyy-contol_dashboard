import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { ConflictFinding, DashboardSummary } from '../../core/models/models';
import { StatusPillComponent } from '../../shared/status-pill/status-pill.component';
import { severityToTone } from '../../shared/pill-utils';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule, StatusPillComponent],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.css',
})
export class OverviewComponent implements OnInit {
  summary: DashboardSummary | null = null;
  topConflicts: ConflictFinding[] = [];
  loading = true;
  severityToTone = severityToTone;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getDashboardSummary().subscribe((summary) => {
      this.summary = summary;
      this.loading = false;
    });
    this.api.getConflicts().subscribe((conflicts) => {
      this.topConflicts = conflicts.slice(0, 5);
    });
  }

  maxUserCount(): number {
    if (!this.summary) return 1;
    return Math.max(...this.summary.roleDistribution.map((r) => r.userCount), 1);
  }

  barWidth(count: number): string {
    return `${(count / this.maxUserCount()) * 100}%`;
  }
}
