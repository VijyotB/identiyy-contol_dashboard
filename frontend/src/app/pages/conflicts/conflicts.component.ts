import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { ConflictFinding } from '../../core/models/models';
import { StatusPillComponent } from '../../shared/status-pill/status-pill.component';
import { severityToTone } from '../../shared/pill-utils';

@Component({
  selector: 'app-conflicts',
  standalone: true,
  imports: [CommonModule, StatusPillComponent],
  templateUrl: './conflicts.component.html',
  styleUrl: './conflicts.component.css',
})
export class ConflictsComponent implements OnInit {
  conflicts: ConflictFinding[] = [];
  loading = true;
  severityToTone = severityToTone;
  severityFilter: 'All' | 'High' | 'Medium' | 'Low' = 'All';
  severityOptions: Array<'All' | 'High' | 'Medium' | 'Low'> = ['All', 'High', 'Medium', 'Low'];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getConflicts().subscribe((conflicts) => {
      this.conflicts = conflicts;
      this.loading = false;
    });
  }

  get filtered(): ConflictFinding[] {
    if (this.severityFilter === 'All') return this.conflicts;
    return this.conflicts.filter((c) => c.severity === this.severityFilter);
  }

  countBySeverity(sev: 'High' | 'Medium' | 'Low'): number {
    return this.conflicts.filter((c) => c.severity === sev).length;
  }
}
