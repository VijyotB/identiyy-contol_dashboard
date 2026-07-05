export interface Role {
  id: string;
  name: string;
  department: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  permissions: string[];
}

export interface Permission {
  code: string;
  name: string;
  category: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  department: string;
  title: string;
  manager: string;
  status: 'Active' | 'Inactive';
  roleIds: string[];
  roles?: Role[];
}

export interface ConflictFinding {
  userId: string;
  userName: string;
  department: string;
  ruleId: string;
  name: string;
  severity: 'High' | 'Medium' | 'Low';
  rationale: string;
  conflictingRole: { id: string; name: string };
  role: Role;
}

export interface SodRule {
  id: string;
  roleA: string;
  roleB: string;
  roleAName: string;
  roleBName: string;
  severity: 'High' | 'Medium' | 'Low';
  name: string;
  rationale: string;
}

export interface ProvisioningRequest {
  id: string;
  userId: string;
  roleId: string;
  requestedBy: string;
  requestedAt: string;
  justification: string;
  conflicts: Array<{
    ruleId: string;
    name: string;
    severity: 'High' | 'Medium' | 'Low';
    rationale: string;
    conflictingRole: { id: string; name: string };
  }>;
  status: 'Approved' | 'Flagged' | 'Rejected';
  reviewedBy: string | null;
  reviewedAt: string | null;
  overrideJustification?: string | null;
  rejectionReason?: string | null;
  user?: User;
  role?: Role;
}

export interface AuditLogEntry {
  seq: number;
  timestamp: string;
  actor: string;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, unknown>;
  prevHash: string;
  hash: string;
}

export interface ChainVerification {
  intact: boolean;
  brokenAtSeq: number | null;
  reason: string | null;
  verifiedEntries?: number;
}

export interface RoleDistributionItem {
  roleId: string;
  roleName: string;
  department: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  userCount: number;
}

export interface DashboardSummary {
  totalUsers: number;
  totalRoles: number;
  activeConflicts: number;
  conflictsBySeverity: { High: number; Medium: number; Low: number };
  pendingReviewCount: number;
  totalProvisioningRequests: number;
  auditLogIntegrity: ChainVerification;
  roleDistribution: RoleDistributionItem[];
}
