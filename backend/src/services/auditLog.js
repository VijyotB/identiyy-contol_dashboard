/**
 * Tamper-evident audit log.
 *
 * Every event is chained to the previous one using SHA-256, the same
 * append-only hash-chain pattern used in tamper-evident ledgers: each
 * entry stores the hash of the previous entry alongside its own
 * content hash, so any retroactive edit to an entry breaks every hash
 * after it. verifyChain() recomputes the chain from scratch and
 * reports exactly where it would break, so stakeholders can trust the
 * log wasn't quietly altered between audits.
 */
const crypto = require("crypto");

const GENESIS_HASH = "0".repeat(64);

/** @type {Array<{seq:number, timestamp:string, actor:string, action:string, entityType:string, entityId:string, details:object, prevHash:string, hash:string}>} */
const entries = [];

function computeHash({ seq, timestamp, actor, action, entityType, entityId, details, prevHash }) {
  const payload = JSON.stringify({ seq, timestamp, actor, action, entityType, entityId, details, prevHash });
  return crypto.createHash("sha256").update(payload).digest("hex");
}

/**
 * Appends a new, immutable entry to the log. Returns the stored entry
 * (including its hash) so callers/UI can display it immediately.
 */
function record({ actor, action, entityType, entityId, details, timestamp: timestampOverride }) {
  const prevHash = entries.length > 0 ? entries[entries.length - 1].hash : GENESIS_HASH;
  const seq = entries.length + 1;
  const timestamp = timestampOverride || new Date().toISOString();

  const base = { seq, timestamp, actor, action, entityType, entityId, details: details || {}, prevHash };
  const hash = computeHash(base);

  const entry = Object.freeze({ ...base, hash });
  entries.push(entry);
  return entry;
}

/**
 * Recomputes every hash in the chain from the stored content and
 * compares it against the stored hash and against the next entry's
 * prevHash pointer. Returns whether the chain is intact and, if not,
 * the first sequence number where it breaks.
 */
function verifyChain() {
  let prevHash = GENESIS_HASH;

  for (const entry of entries) {
    if (entry.prevHash !== prevHash) {
      return { intact: false, brokenAtSeq: entry.seq, reason: "prevHash pointer does not match preceding entry's hash" };
    }
    const recomputed = computeHash({
      seq: entry.seq,
      timestamp: entry.timestamp,
      actor: entry.actor,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      details: entry.details,
      prevHash: entry.prevHash,
    });
    if (recomputed !== entry.hash) {
      return { intact: false, brokenAtSeq: entry.seq, reason: "stored hash does not match recomputed content hash" };
    }
    prevHash = entry.hash;
  }

  return { intact: true, brokenAtSeq: null, reason: null, verifiedEntries: entries.length };
}

function getAll({ limit, entityType, actor } = {}) {
  let result = entries;
  if (entityType) result = result.filter((e) => e.entityType === entityType);
  if (actor) result = result.filter((e) => e.actor === actor);
  result = [...result].sort((a, b) => b.seq - a.seq);
  return typeof limit === "number" ? result.slice(0, limit) : result;
}

module.exports = { record, verifyChain, getAll };
