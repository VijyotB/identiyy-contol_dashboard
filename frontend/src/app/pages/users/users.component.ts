import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Role, User } from '../../core/models/models';
import { StatusPillComponent } from '../../shared/status-pill/status-pill.component';
import { severityToTone, userStatusToTone } from '../../shared/pill-utils';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, StatusPillComponent],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css',
})
export class UsersComponent implements OnInit {
  users: User[] = [];
  roles: Role[] = [];
  loading = true;
  userStatusToTone = userStatusToTone;
  severityToTone = severityToTone;

  // Role-request panel state
  activeUser: User | null = null;
  selectedRoleId = '';
  justification = '';
  previewConflicts: any[] | null = null;
  checkingConflicts = false;
  submitting = false;
  submitResult: { status: string } | null = null;

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.reload();
    this.api.getRoles().subscribe((roles) => (this.roles = roles));
  }

  reload(): void {
    this.loading = true;
    this.api.getUsers().subscribe((users) => {
      this.users = users;
      this.loading = false;
    });
  }

  availableRolesFor(user: User): Role[] {
    return this.roles.filter((r) => !user.roleIds.includes(r.id));
  }

  openRequestPanel(user: User): void {
    this.activeUser = user;
    this.selectedRoleId = '';
    this.justification = '';
    this.previewConflicts = null;
    this.submitResult = null;
  }

  closePanel(): void {
    this.activeUser = null;
  }

  onRoleSelected(): void {
    this.previewConflicts = null;
    if (!this.activeUser || !this.selectedRoleId) return;
    this.checkingConflicts = true;
    this.api.checkConflict(this.activeUser.id, this.selectedRoleId).subscribe((res) => {
      this.previewConflicts = res.conflicts;
      this.checkingConflicts = false;
    });
  }

  submitRequest(): void {
    if (!this.activeUser || !this.selectedRoleId) return;
    this.submitting = true;
    this.api
      .submitProvisioningRequest({
        userId: this.activeUser.id,
        roleId: this.selectedRoleId,
        requestedBy: this.activeUser.name,
        justification: this.justification,
      })
      .subscribe((req) => {
        this.submitting = false;
        this.submitResult = { status: req.status };
        this.reload();
      });
  }
}
