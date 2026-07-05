const express = require("express");
const store = require("../data/store");
const { checkConflicts } = require("../services/sodEngine");
const auditLog = require("../services/auditLog");

const router = express.Router();

router.get("/", (req, res) => {
  const enriched = store.provisioningRequests.map((r) => ({
    ...r,
    user: store.findUser(r.userId),
    role: store.findRole(r.roleId),
  }));
  res.json([...enriched].sort((a, b) => new Date(b.requestedAt) - new Date(a.requestedAt)));
});

// Submit a new role request. Automatically runs the SoD check; if
// conflicts are found the request is held in "Flagged" status pending
// human review instead of being silently granted.
router.post("/", (req, res) => {
  const { userId, roleId, requestedBy, justification } = req.body;
  const user = store.findUser(userId);
  const role = store.findRole(roleId);
  if (!user) return res.status(404).json({ error: "User not found" });
  if (!role) return res.status(404).json({ error: "Role not found" });
  if (user.roleIds.includes(roleId)) {
    return res.status(409).json({ error: "User already holds this role" });
  }

  const conflicts = checkConflicts(user.roleIds, roleId);
  const status = conflicts.length > 0 ? "Flagged" : "Approved";

  const request = store.createProvisioningRequest({
    userId,
    roleId,
    requestedBy: requestedBy || "self-service",
    justification,
    conflicts,
    status,
  });

  auditLog.record({
    actor: requestedBy || "self-service",
    action: "PROVISIONING_REQUESTED",
    entityType: "ProvisioningRequest",
    entityId: request.id,
    details: { userId, roleId, roleName: role.name, conflictsFound: conflicts.length, autoStatus: status },
  });

  // Auto-approved (no conflicts) requests take effect immediately
  if (status === "Approved") {
    user.roleIds.push(roleId);
    request.reviewedBy = "system (no SoD conflicts detected)";
    request.reviewedAt = new Date().toISOString();
    auditLog.record({
      actor: "system",
      action: "ROLE_GRANTED",
      entityType: "User",
      entityId: user.id,
      details: { roleId, roleName: role.name, viaRequest: request.id },
    });
  }

  res.status(201).json({ ...request, user, role });
});

router.patch("/:id/approve", (req, res) => {
  const request = store.provisioningRequests.find((r) => r.id === req.params.id);
  if (!request) return res.status(404).json({ error: "Request not found" });
  if (request.status === "Approved") return res.status(409).json({ error: "Request already approved" });

  const { reviewedBy, overrideJustification } = req.body;
  if (request.conflicts.length > 0 && !overrideJustification) {
    return res.status(400).json({ error: "An override justification is required to approve a flagged request" });
  }

  const user = store.findUser(request.userId);
  const role = store.findRole(request.roleId);
  user.roleIds.push(request.roleId);

  request.status = "Approved";
  request.reviewedBy = reviewedBy || "unknown reviewer";
  request.reviewedAt = new Date().toISOString();
  request.overrideJustification = overrideJustification || null;

  auditLog.record({
    actor: reviewedBy || "unknown reviewer",
    action: request.conflicts.length > 0 ? "FLAGGED_REQUEST_OVERRIDDEN_AND_APPROVED" : "REQUEST_APPROVED",
    entityType: "ProvisioningRequest",
    entityId: request.id,
    details: {
      userId: user.id,
      roleId: role.id,
      roleName: role.name,
      conflictsAtApproval: request.conflicts,
      overrideJustification: overrideJustification || null,
    },
  });

  res.json({ ...request, user, role });
});

router.patch("/:id/reject", (req, res) => {
  const request = store.provisioningRequests.find((r) => r.id === req.params.id);
  if (!request) return res.status(404).json({ error: "Request not found" });
  if (request.status === "Rejected") return res.status(409).json({ error: "Request already rejected" });

  const { reviewedBy, reason } = req.body;
  request.status = "Rejected";
  request.reviewedBy = reviewedBy || "unknown reviewer";
  request.reviewedAt = new Date().toISOString();
  request.rejectionReason = reason || null;

  auditLog.record({
    actor: reviewedBy || "unknown reviewer",
    action: "REQUEST_REJECTED",
    entityType: "ProvisioningRequest",
    entityId: request.id,
    details: { userId: request.userId, roleId: request.roleId, reason: reason || null },
  });

  res.json(request);
});

module.exports = router;
