const express = require("express");
const store = require("../data/store");

const router = express.Router();

router.get("/", (req, res) => {
  res.json(store.roles);
});

router.get("/permissions/all", (req, res) => {
  res.json(store.permissions);
});

router.get("/:id", (req, res) => {
  const role = store.findRole(req.params.id);
  if (!role) return res.status(404).json({ error: "Role not found" });
  res.json(role);
});

module.exports = router;
