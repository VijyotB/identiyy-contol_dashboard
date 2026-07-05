const auditLog = require("../services/auditLog");
const store = require("./store");

/**
 * Backfills a believable audit trail at server startup so the log
 * viewer isn't empty on first load. Timestamps are staggered over the
 * past two weeks to look like real historical activity, then the hash
 * chain is built forward from there exactly like live events would be.
 */
function seedAuditTrail() {
  const events = [
    { daysAgo: 14, actor: "system", action: "USER_CREATED", entityType: "User", entityId: "USR-1007", details: { name: "Liam Fitzgerald", title: "Systems Administrator" } },
    { daysAgo: 13, actor: "Daniel Osei", action: "ROLE_GRANTED", entityType: "User", entityId: "USR-1007", details: { roleId: "ROLE-07", roleName: "IT Systems Administrator" } },
    { daysAgo: 12, actor: "Hannah Kim", action: "ACCESS_REVIEW_COMPLETED", entityType: "User", entityId: "USR-1011", details: { reviewedRoles: ["ROLE-11"], outcome: "No action required" } },
    { daysAgo: 10, actor: "self-service", action: "PROVISIONING_REQUESTED", entityType: "ProvisioningRequest", entityId: "REQ-HIST-01", details: { userId: "USR-1009", roleId: "ROLE-09", roleName: "General Ledger Accountant", conflictsFound: 0 } },
    { daysAgo: 10, actor: "system", action: "ROLE_GRANTED", entityType: "User", entityId: "USR-1009", details: { roleId: "ROLE-09", roleName: "General Ledger Accountant" } },
    { daysAgo: 9, actor: "Fatima Siddiqui", action: "AUDIT_SAMPLE_PULLED", entityType: "ProvisioningRequest", entityId: "QTR-SAMPLE-Q1", details: { sampleSize: 12, period: "Q1 2026" } },
    { daysAgo: 7, actor: "Marcus Webb", action: "ROLE_GRANTED", entityType: "User", entityId: "USR-1002", details: { roleId: "ROLE-02", roleName: "Finance Manager", note: "Promotion effective date" } },
    { daysAgo: 6, actor: "system", action: "SOD_SCAN_COMPLETED", entityType: "System", entityId: "SCAN-0614", details: { conflictsFound: 1, scope: "All active users" } },
    { daysAgo: 5, actor: "Elena Kovacs", action: "FLAGGED_REQUEST_OVERRIDDEN_AND_APPROVED", entityType: "ProvisioningRequest", entityId: "REQ-HIST-02", details: { userId: "USR-1012", roleId: "ROLE-02", roleName: "Finance Manager", overrideJustification: "Interim coverage during Finance Manager backfill; time-boxed to 60 days per COO approval." } },
    { daysAgo: 3, actor: "Hannah Kim", action: "ACCESS_REVIEW_COMPLETED", entityType: "User", entityId: "USR-1007", details: { reviewedRoles: ["ROLE-07"], outcome: "Recertified" } },
    { daysAgo: 1, actor: "Fatima Siddiqui", action: "AUDIT_LOG_EXPORTED", entityType: "System", entityId: "EXPORT-0703", details: { format: "JSON", requestedFor: "External auditor - SOC 2 Type II fieldwork" } },
  ];

  const now = Date.now();
  for (const evt of events) {
    const fakeTimestamp = new Date(now - evt.daysAgo * 24 * 60 * 60 * 1000).toISOString();
    auditLog.record({
      actor: evt.actor,
      action: evt.action,
      entityType: evt.entityType,
      entityId: evt.entityId,
      details: evt.details,
      timestamp: fakeTimestamp,
    });
  }

  // Reflect USR-1012's pre-existing dual role (seeded in store.js) as an
  // already-detected, already-flagged historical conflict for realism.
  auditLog.record({
    actor: "system",
    action: "SOD_CONFLICT_DETECTED",
    entityType: "User",
    entityId: "USR-1012",
    details: {
      ruleId: "SOD-01",
      name: "Payment Initiation vs. Approval",
      roles: ["ROLE-01", "ROLE-02"],
      severity: "High",
      status: "Under remediation - override on file (REQ-HIST-02)",
    },
  });
}

module.exports = { seedAuditTrail };
