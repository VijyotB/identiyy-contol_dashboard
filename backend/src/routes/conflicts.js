const express = require("express");
const store = require("../data/store");
const { scanAllUsers, checkConflicts } = require("../services/sodEngine");

const router = express.Router();

// Full sweep of existing conflicts across all current role assignments
router.get("/", (req, res) => {
  const findings = scanAllUsers(store.users.filter((u) => u.status === "Active"));
  res.json(findings);
});

// Rule catalog (useful for a "controls matrix" view)
router.get("/rules", (req, res) => {
  const withNames = store.sodRules.map((r) => ({
    ...r,
    roleAName: store.findRole(r.roleA)?.name,
    roleBName: store.findRole(r.roleB)?.name,
  }));
  res.json(withNames);
});

// Ad-hoc check: "if user X were also granted role Y, what would conflict?"
router.post("/check", (req, res) => {
  const { userId, candidateRoleId } = req.body;
  const user = store.findUser(userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  if (!store.findRole(candidateRoleId)) return res.status(404).json({ error: "Role not found" });

  const conflicts = checkConflicts(user.roleIds, candidateRoleId);
  res.json({ userId, candidateRoleId, conflicts });
});

module.exports = router;
