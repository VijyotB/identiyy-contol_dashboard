const express = require("express");
const store = require("../data/store");
const { scanAllUsers } = require("../services/sodEngine");
const auditLog = require("../services/auditLog");

const router = express.Router();

router.get("/summary", (req, res) => {
  const activeUsers = store.users.filter((u) => u.status === "Active");
  const conflicts = scanAllUsers(activeUsers);
  const pendingRequests = store.provisioningRequests.filter((r) => r.status === "Flagged");
  const chain = auditLog.verifyChain();

  const roleDistribution = store.roles
    .map((role) => ({
      roleId: role.id,
      roleName: role.name,
      department: role.department,
      riskLevel: role.riskLevel,
      userCount: activeUsers.filter((u) => u.roleIds.includes(role.id)).length,
    }))
    .sort((a, b) => b.userCount - a.userCount);

  const conflictsBySeverity = {
    High: conflicts.filter((c) => c.severity === "High").length,
    Medium: conflicts.filter((c) => c.severity === "Medium").length,
    Low: conflicts.filter((c) => c.severity === "Low").length,
  };

  res.json({
    totalUsers: activeUsers.length,
    totalRoles: store.roles.length,
    activeConflicts: conflicts.length,
    conflictsBySeverity,
    pendingReviewCount: pendingRequests.length,
    totalProvisioningRequests: store.provisioningRequests.length,
    auditLogIntegrity: chain,
    roleDistribution,
  });
});

module.exports = router;
