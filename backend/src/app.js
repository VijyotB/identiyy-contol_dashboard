const express = require("express");
const cors = require("cors");

const usersRoutes = require("./routes/users");
const rolesRoutes = require("./routes/roles");
const conflictsRoutes = require("./routes/conflicts");
const provisioningRoutes = require("./routes/provisioning");
const auditLogRoutes = require("./routes/auditLog");
const dashboardRoutes = require("./routes/dashboard");
const { seedAuditTrail } = require("./data/seedAuditTrail");

const app = express();

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/users", usersRoutes);
app.use("/api/roles", rolesRoutes);
app.use("/api/conflicts", conflictsRoutes);
app.use("/api/provisioning", provisioningRoutes);
app.use("/api/audit-log", auditLogRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

seedAuditTrail();

module.exports = app;
