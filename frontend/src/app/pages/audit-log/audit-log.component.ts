import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { AuditLogEntry, ChainVerification } from '../../core/models/models';
import { timeAgo, truncateHash } from '../../shared/pill-utils';

@Component({
  selector: 'app-audit-log',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-log.component.html',
  styleUrl: './audit-log.component.css',
})
export class AuditLogComponent implements OnInit {
  entries: AuditLogEntry[] = [];
  loading = true;
  verifying = false;
  verification: ChainVerification | null = null;
  timeAgo = timeAgo;
  truncateHash = truncateHash;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.getAuditLog().subscribe((entries) => {
      this.entries = entries;
      this.loading = false;
    });
    this.runVerification();
  }

  runVerification(): void {
    this.verifying = true;
    this.verification = null;
    // brief delay so the verification action reads as deliberate work,
    // not an instantaneous (and therefore less trustworthy-feeling) flicker
    setTimeout(() => {
      this.api.verifyAuditChain().subscribe((result) => {
        this.verification = result;
        this.verifying = false;
      });
    }, 550);
  }

  actionTone(action: string): string {
    if (action.includes('REJECTED') || action.includes('BROKEN')) return 'alert';
    if (action.includes('FLAG') || action.includes('OVERRIDDEN') || action.includes('CONFLICT')) return 'flag';
    return 'verified';
  }

  detailsPreview(details: Record<string, unknown>): string {
    const entries = Object.entries(details || {}).slice(0, 3);
    return entries.map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join('  ·  ');
  }
}
