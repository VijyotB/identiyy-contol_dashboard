const express = require("express");
const auditLog = require("../services/auditLog");

const router = express.Router();

router.get("/", (req, res) => {
  const { limit, entityType, actor } = req.query;
  const entries = auditLog.getAll({
    limit: limit ? parseInt(limit, 10) : undefined,
    entityType,
    actor,
  });
  res.json(entries);
});

// Recomputes the entire hash chain and reports whether it's intact.
// A real stakeholder audit would call this before trusting the log.
router.get("/verify", (req, res) => {
  const result = auditLog.verifyChain();
  res.json(result);
});

module.exports = router;
