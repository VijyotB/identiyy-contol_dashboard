import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuditLogEntry,
  ChainVerification,
  ConflictFinding,
  DashboardSummary,
  Permission,
  ProvisioningRequest,
  Role,
  SodRule,
  User,
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  // Dashboard
  getDashboardSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.base}/dashboard/summary`);
  }

  // Users
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.base}/users`);
  }

  createUser(payload: Partial<User> & { requestedBy?: string }): Observable<User> {
    return this.http.post<User>(`${this.base}/users`, payload);
  }

  // Roles
  getRoles(): Observable<Role[]> {
    return this.http.get<Role[]>(`${this.base}/roles`);
  }

  getPermissions(): Observable<Permission[]> {
    return this.http.get<Permission[]>(`${this.base}/roles/permissions/all`);
  }

  // Conflicts / SoD
  getConflicts(): Observable<ConflictFinding[]> {
    return this.http.get<ConflictFinding[]>(`${this.base}/conflicts`);
  }

  getSodRules(): Observable<SodRule[]> {
    return this.http.get<SodRule[]>(`${this.base}/conflicts/rules`);
  }

  checkConflict(userId: string, candidateRoleId: string): Observable<{ userId: string; candidateRoleId: string; conflicts: any[] }> {
    return this.http.post<any>(`${this.base}/conflicts/check`, { userId, candidateRoleId });
  }

  // Provisioning
  getProvisioningRequests(): Observable<ProvisioningRequest[]> {
    return this.http.get<ProvisioningRequest[]>(`${this.base}/provisioning`);
  }

  submitProvisioningRequest(payload: {
    userId: string;
    roleId: string;
    requestedBy: string;
    justification: string;
  }): Observable<ProvisioningRequest> {
    return this.http.post<ProvisioningRequest>(`${this.base}/provisioning`, payload);
  }

  approveRequest(id: string, reviewedBy: string, overrideJustification?: string): Observable<ProvisioningRequest> {
    return this.http.patch<ProvisioningRequest>(`${this.base}/provisioning/${id}/approve`, {
      reviewedBy,
      overrideJustification,
    });
  }

  rejectRequest(id: string, reviewedBy: string, reason?: string): Observable<ProvisioningRequest> {
    return this.http.patch<ProvisioningRequest>(`${this.base}/provisioning/${id}/reject`, {
      reviewedBy,
      reason,
    });
  }

  // Audit log
  getAuditLog(limit?: number): Observable<AuditLogEntry[]> {
    const query = limit ? `?limit=${limit}` : '';
    return this.http.get<AuditLogEntry[]>(`${this.base}/audit-log${query}`);
  }

  verifyAuditChain(): Observable<ChainVerification> {
    return this.http.get<ChainVerification>(`${this.base}/audit-log/verify`);
  }
}
