/**
 * In-memory data store with seeded, realistic sample data.
 *
 * This stands in for a real persistence layer (e.g. Postgres). All
 * services in /services and routes in /routes go through the accessor
 * functions here, so swapping in a real database later only means
 * rewriting this one file.
 */

let nextUserId = 1;
let nextRequestId = 1;

const permissions = [
  { code: "PAY_INITIATE", name: "Initiate Payment", category: "Finance" },
  { code: "PAY_APPROVE", name: "Approve Payment", category: "Finance" },
  { code: "VENDOR_MAINTAIN", name: "Maintain Vendor Master", category: "Finance" },
  { code: "PO_CREATE", name: "Create Purchase Requisition", category: "Procurement" },
  { code: "PO_APPROVE", name: "Approve Purchase Order", category: "Procurement" },
  { code: "PAYROLL_PROCESS", name: "Process Payroll Run", category: "HR" },
  { code: "PAYROLL_APPROVE", name: "Approve Payroll Run", category: "HR" },
  { code: "USER_PROVISION", name: "Provision User Accounts", category: "IT" },
  { code: "ACCESS_APPROVE", name: "Approve Access Requests", category: "IT" },
  { code: "GL_POST", name: "Post General Ledger Entries", category: "Finance" },
  { code: "GL_RECONCILE", name: "Reconcile General Ledger", category: "Finance" },
  { code: "AUDIT_REVIEW", name: "Perform Internal Audit Review", category: "Audit" },
  { code: "SYS_ADMIN", name: "System Administrator Access", category: "IT" },
  { code: "EMP_RECORD_EDIT", name: "Edit Employee Records", category: "HR" },
];

const roles = [
  { id: "ROLE-01", name: "Accounts Payable Clerk", department: "Finance", riskLevel: "Medium", permissions: ["PAY_INITIATE", "VENDOR_MAINTAIN"] },
  { id: "ROLE-02", name: "Finance Manager", department: "Finance", riskLevel: "High", permissions: ["PAY_APPROVE", "GL_POST"] },
  { id: "ROLE-03", name: "Procurement Specialist", department: "Procurement", riskLevel: "Medium", permissions: ["PO_CREATE"] },
  { id: "ROLE-04", name: "Procurement Director", department: "Procurement", riskLevel: "High", permissions: ["PO_APPROVE"] },
  { id: "ROLE-05", name: "Payroll Administrator", department: "HR", riskLevel: "High", permissions: ["PAYROLL_PROCESS", "EMP_RECORD_EDIT"] },
  { id: "ROLE-06", name: "HR Director", department: "HR", riskLevel: "High", permissions: ["PAYROLL_APPROVE", "EMP_RECORD_EDIT"] },
  { id: "ROLE-07", name: "IT Systems Administrator", department: "IT", riskLevel: "High", permissions: ["USER_PROVISION", "SYS_ADMIN"] },
  { id: "ROLE-08", name: "IT Access Reviewer", department: "IT", riskLevel: "High", permissions: ["ACCESS_APPROVE"] },
  { id: "ROLE-09", name: "General Ledger Accountant", department: "Finance", riskLevel: "Medium", permissions: ["GL_POST", "GL_RECONCILE"] },
  { id: "ROLE-10", name: "Internal Auditor", department: "Audit", riskLevel: "High", permissions: ["AUDIT_REVIEW"] },
  { id: "ROLE-11", name: "Helpdesk Analyst", department: "IT", riskLevel: "Low", permissions: [] },
  { id: "ROLE-12", name: "Financial Analyst", department: "Finance", riskLevel: "Low", permissions: [] },
];

// Segregation of Duties rules: a pair of roles that should never be held
// by the same person, plus why.
const sodRules = [
  {
    id: "SOD-01",
    roleA: "ROLE-01",
    roleB: "ROLE-02",
    severity: "High",
    name: "Payment Initiation vs. Approval",
    rationale: "The same person could initiate and approve their own payment, enabling fraudulent disbursements.",
  },
  {
    id: "SOD-02",
    roleA: "ROLE-01",
    roleB: "ROLE-09",
    severity: "Medium",
    name: "Vendor Maintenance vs. GL Posting",
    rationale: "Ability to create/edit vendor records and post GL entries increases risk of fictitious vendor schemes.",
  },
  {
    id: "SOD-03",
    roleA: "ROLE-03",
    roleB: "ROLE-04",
    severity: "Medium",
    name: "Requisition vs. PO Approval",
    rationale: "The same person could request and approve their own purchase, bypassing spend controls.",
  },
  {
    id: "SOD-04",
    roleA: "ROLE-05",
    roleB: "ROLE-06",
    severity: "High",
    name: "Payroll Processing vs. Approval",
    rationale: "Payroll processor and approver duties must remain separate to prevent unauthorized pay changes.",
  },
  {
    id: "SOD-05",
    roleA: "ROLE-07",
    roleB: "ROLE-08",
    severity: "High",
    name: "Access Provisioning vs. Access Approval",
    rationale: "A systems administrator who can also approve access requests could grant and self-approve their own entitlements.",
  },
  {
    id: "SOD-06",
    roleA: "ROLE-10",
    roleB: "ROLE-02",
    severity: "High",
    name: "Auditor Independence",
    rationale: "Internal Auditors must remain independent of operational finance duties they may be required to test.",
  },
  {
    id: "SOD-07",
    roleA: "ROLE-10",
    roleB: "ROLE-07",
    severity: "High",
    name: "Auditor Independence - IT",
    rationale: "Internal Auditors must remain independent of IT administrative functions subject to audit review.",
  },
];

const users = [
  { id: "USR-1001", name: "Priya Nair", email: "priya.nair@acmecorp.com", department: "Finance", title: "AP Clerk", manager: "Daniel Osei", status: "Active", roleIds: ["ROLE-01"] },
  { id: "USR-1002", name: "Marcus Webb", email: "marcus.webb@acmecorp.com", department: "Finance", title: "Finance Manager", manager: "Elena Kovacs", status: "Active", roleIds: ["ROLE-02"] },
  { id: "USR-1003", name: "Sofia Delgado", email: "sofia.delgado@acmecorp.com", department: "Procurement", title: "Procurement Specialist", manager: "Daniel Osei", status: "Active", roleIds: ["ROLE-03"] },
  { id: "USR-1004", name: "James Okafor", email: "james.okafor@acmecorp.com", department: "Procurement", title: "Procurement Director", manager: "Elena Kovacs", status: "Active", roleIds: ["ROLE-04"] },
  { id: "USR-1005", name: "Wei Zhang", email: "wei.zhang@acmecorp.com", department: "HR", title: "Payroll Administrator", manager: "Amara Chukwu", status: "Active", roleIds: ["ROLE-05"] },
  { id: "USR-1006", name: "Amara Chukwu", email: "amara.chukwu@acmecorp.com", department: "HR", title: "HR Director", manager: "Elena Kovacs", status: "Active", roleIds: ["ROLE-06"] },
  { id: "USR-1007", name: "Liam Fitzgerald", email: "liam.fitzgerald@acmecorp.com", department: "IT", title: "Systems Administrator", manager: "Daniel Osei", status: "Active", roleIds: ["ROLE-07"] },
  { id: "USR-1008", name: "Hannah Kim", email: "hannah.kim@acmecorp.com", department: "IT", title: "Access Reviewer", manager: "Daniel Osei", status: "Active", roleIds: ["ROLE-08"] },
  { id: "USR-1009", name: "Diego Ramirez", email: "diego.ramirez@acmecorp.com", department: "Finance", title: "GL Accountant", manager: "Marcus Webb", status: "Active", roleIds: ["ROLE-09"] },
  { id: "USR-1010", name: "Fatima Siddiqui", email: "fatima.siddiqui@acmecorp.com", department: "Audit", title: "Internal Auditor", manager: "Elena Kovacs", status: "Active", roleIds: ["ROLE-10"] },
  { id: "USR-1011", name: "Noah Bergstrom", email: "noah.bergstrom@acmecorp.com", department: "IT", title: "Helpdesk Analyst", manager: "Liam Fitzgerald", status: "Active", roleIds: ["ROLE-11"] },
  {
    id: "USR-1012",
    name: "Elena Kovacs",
    email: "elena.kovacs@acmecorp.com",
    department: "Finance",
    title: "VP Finance & Procurement",
    manager: "CEO",
    status: "Active",
    // Pre-existing conflict, seeded intentionally: this person holds
    // both payment initiation and payment approval rights, so the
    // dashboard has a real, non-manufactured conflict to surface.
    roleIds: ["ROLE-01", "ROLE-02"],
  },
  { id: "USR-1013", name: "Daniel Osei", email: "daniel.osei@acmecorp.com", department: "Operations", title: "COO", manager: "CEO", status: "Active", roleIds: ["ROLE-12"] },
  { id: "USR-1014", name: "Grace Muthoni", email: "grace.muthoni@acmecorp.com", department: "Finance", title: "Financial Analyst", manager: "Marcus Webb", status: "Inactive", roleIds: [] },
];
nextUserId = users.length + 1;

const provisioningRequests = [];
nextRequestId = 1;

function findUser(userId) {
  return users.find((u) => u.id === userId);
}

function findRole(roleId) {
  return roles.find((r) => r.id === roleId);
}

function createUser({ name, email, department, title, manager }) {
  const user = {
    id: `USR-${1000 + nextUserId}`,
    name,
    email,
    department,
    title,
    manager: manager || "Unassigned",
    status: "Active",
    roleIds: [],
  };
  nextUserId += 1;
  users.push(user);
  return user;
}

function createProvisioningRequest({ userId, roleId, requestedBy, justification, conflicts, status }) {
  const request = {
    id: `REQ-${String(nextRequestId).padStart(4, "0")}`,
    userId,
    roleId,
    requestedBy,
    requestedAt: new Date().toISOString(),
    justification: justification || "",
    conflicts: conflicts || [],
    status,
    reviewedBy: null,
    reviewedAt: null,
  };
  nextRequestId += 1;
  provisioningRequests.push(request);
  return request;
}

module.exports = {
  permissions,
  roles,
  sodRules,
  users,
  provisioningRequests,
  findUser,
  findRole,
  createUser,
  createProvisioningRequest,
};
