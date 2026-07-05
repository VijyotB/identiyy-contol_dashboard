const test = require("node:test");
const assert = require("node:assert");

const { checkConflicts } = require("../services/sodEngine");
const auditLog = require("../services/auditLog");

test("checkConflicts flags a known SoD violation (AP Clerk + Finance Manager)", () => {
  const conflicts = checkConflicts(["ROLE-01"], "ROLE-02");
  assert.strictEqual(conflicts.length, 1);
  assert.strictEqual(conflicts[0].ruleId, "SOD-01");
  assert.strictEqual(conflicts[0].severity, "High");
});

test("checkConflicts returns nothing for a role with no configured conflicts", () => {
  const conflicts = checkConflicts(["ROLE-11"], "ROLE-12");
  assert.strictEqual(conflicts.length, 0);
});

test("checkConflicts is directional-agnostic (roleA/roleB order doesn't matter)", () => {
  const a = checkConflicts(["ROLE-07"], "ROLE-08");
  const b = checkConflicts(["ROLE-08"], "ROLE-07");
  assert.strictEqual(a.length, 1);
  assert.strictEqual(b.length, 1);
  assert.strictEqual(a[0].ruleId, b[0].ruleId);
});

test("audit log: chain is intact immediately after appending entries", () => {
  auditLog.record({ actor: "test-suite", action: "TEST_EVENT_1", entityType: "Test", entityId: "T-1", details: {} });
  auditLog.record({ actor: "test-suite", action: "TEST_EVENT_2", entityType: "Test", entityId: "T-2", details: {} });
  const result = auditLog.verifyChain();
  assert.strictEqual(result.intact, true);
});

test("audit log: each entry's hash is a function of the previous entry's hash", () => {
  const before = auditLog.getAll({ limit: 1 })[0];
  auditLog.record({ actor: "test-suite", action: "TEST_EVENT_3", entityType: "Test", entityId: "T-3", details: {} });
  const after = auditLog.getAll({ limit: 1 })[0];
  assert.strictEqual(after.prevHash, before.hash);
});

test("audit log: entries returned by getAll() are frozen (cannot be mutated in place)", () => {
  const [latest] = auditLog.getAll({ limit: 1 });
  assert.throws(() => {
    "use strict";
    latest.actor = "someone-else";
  });
});
