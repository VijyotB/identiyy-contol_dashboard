const express = require("express");
const store = require("../data/store");
const auditLog = require("../services/auditLog");

const router = express.Router();

router.get("/", (req, res) => {
  const withRoles = store.users.map((u) => ({
    ...u,
    roles: u.roleIds.map((id) => store.findRole(id)).filter(Boolean),
  }));
  res.json(withRoles);
});

router.get("/:id", (req, res) => {
  const user = store.findUser(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json({ ...user, roles: user.roleIds.map((id) => store.findRole(id)).filter(Boolean) });
});

router.post("/", (req, res) => {
  const { name, email, department, title, manager } = req.body;
  if (!name || !email || !department || !title) {
    return res.status(400).json({ error: "name, email, department, and title are required" });
  }
  const user = store.createUser({ name, email, department, title, manager });

  auditLog.record({
    actor: req.body.requestedBy || "system",
    action: "USER_CREATED",
    entityType: "User",
    entityId: user.id,
    details: { name: user.name, department: user.department, title: user.title },
  });

  res.status(201).json(user);
});

module.exports = router;
