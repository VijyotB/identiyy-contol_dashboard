/**
 * Segregation of Duties (SoD) / conflict-of-interest detection engine.
 *
 * Given a user's current roles plus a candidate role being requested,
 * checks every combination against the SoD rule set and returns any
 * violations. This is what lets provisioning be checked automatically
 * instead of relying on a reviewer to remember every restricted
 * role combination.
 */
const { sodRules, findRole } = require("../data/store");

/**
 * @param {string[]} existingRoleIds  roles the user already holds
 * @param {string} candidateRoleId    role being requested/added
 * @returns {Array<{ruleId:string, name:string, severity:string, rationale:string, conflictingRole:{id:string,name:string}}>}
 */
function checkConflicts(existingRoleIds, candidateRoleId) {
  const conflicts = [];
  const allHeldRoles = [...new Set([...existingRoleIds])];

  for (const rule of sodRules) {
    const pair = [rule.roleA, rule.roleB];
    if (!pair.includes(candidateRoleId)) continue;

    const otherRoleInPair = pair.find((r) => r !== candidateRoleId);
    if (allHeldRoles.includes(otherRoleInPair)) {
      const otherRole = findRole(otherRoleInPair);
      conflicts.push({
        ruleId: rule.id,
        name: rule.name,
        severity: rule.severity,
        rationale: rule.rationale,
        conflictingRole: otherRole ? { id: otherRole.id, name: otherRole.name } : { id: otherRoleInPair, name: "Unknown Role" },
      });
    }
  }
  return conflicts;
}

/**
 * Full sweep across every user's current role set, used to power the
 * "existing conflicts" view (e.g. conflicts that predate this tool, or
 * were granted through an emergency/break-glass exception).
 */
function scanAllUsers(users) {
  const findings = [];
  for (const user of users) {
    const seen = new Set();
    for (const roleId of user.roleIds) {
      const conflicts = checkConflicts(
        user.roleIds.filter((r) => r !== roleId),
        roleId
      );
      for (const conflict of conflicts) {
        // avoid double-reporting the same pair twice (A-vs-B and B-vs-A)
        const key = [roleId, conflict.conflictingRole.id].sort().join("|");
        if (seen.has(key)) continue;
        seen.add(key);
        findings.push({
          userId: user.id,
          userName: user.name,
          department: user.department,
          ...conflict,
          role: findRole(roleId),
        });
      }
    }
  }
  return findings;
}

module.exports = { checkConflicts, scanAllUsers };
