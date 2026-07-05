import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { ProvisioningRequest } from '../../core/models/models';
import { StatusPillComponent } from '../../shared/status-pill/status-pill.component';
import { requestStatusToTone, severityToTone, timeAgo } from '../../shared/pill-utils';

type FilterKey = 'All' | 'Flagged' | 'Approved' | 'Rejected';

@Component({
  selector: 'app-provisioning',
  standalone: true,
  imports: [CommonModule, FormsModule, StatusPillComponent],
  templateUrl: './provisioning.component.html',
  styleUrl: './provisioning.component.css',
})
export class ProvisioningComponent implements OnInit {
  requests: ProvisioningRequest[] = [];
  loading = true;
  filter: FilterKey = 'Flagged';
  requestStatusToTone = requestStatusToTone;
  severityToTone = severityToTone;
  timeAgo = timeAgo;

  filterOptions: FilterKey[] = ['Flagged', 'Approved', 'Rejected', 'All'];

  reviewingId: string | null = null;
  reviewerName = 'Hannah Kim';
  overrideJustification = '';
  rejectionReason = '';
  actionInFlight = false;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loading = true;
    this.api.getProvisioningRequests().subscribe((requests) => {
      this.requests = requests;
      this.loading = false;
    });
  }

  get filtered(): ProvisioningRequest[] {
    if (this.filter === 'All') return this.requests;
    return this.requests.filter((r) => r.status === this.filter);
  }

  countFor(status: FilterKey): number {
    if (status === 'All') return this.requests.length;
    return this.requests.filter((r) => r.status === status).length;
  }

  startReview(request: ProvisioningRequest): void {
    this.reviewingId = request.id;
    this.overrideJustification = '';
    this.rejectionReason = '';
  }

  cancelReview(): void {
    this.reviewingId = null;
  }

  approve(request: ProvisioningRequest): void {
    this.actionInFlight = true;
    this.api.approveRequest(request.id, this.reviewerName, this.overrideJustification || undefined).subscribe({
      next: () => {
        this.actionInFlight = false;
        this.reviewingId = null;
        this.reload();
      },
      error: () => {
        this.actionInFlight = false;
      },
    });
  }

  reject(request: ProvisioningRequest): void {
    this.actionInFlight = true;
    this.api.rejectRequest(request.id, this.reviewerName, this.rejectionReason || undefined).subscribe(() => {
      this.actionInFlight = false;
      this.reviewingId = null;
      this.reload();
    });
  }
}
