# Enterprise Identity Lifecycle & Internal Controls Dashboard

A full-stack dashboard (Angular + Node.js/Express) that automates user role
provisioning, automatically flags segregation-of-duties (SoD) /
conflict-of-interest violations, and writes every decision to a tamper-evident,
hash-chained audit log built for rapid internal and external stakeholder audits.

## What it actually does

- **Role provisioning workflow** — request a role for a user, and the backend
  runs it against a configurable Segregation-of-Duties rule set *before*
  granting anything. Clean requests are auto-approved; conflicting ones are
  held in a "Flagged" queue until a reviewer approves with a documented
  override justification or rejects it.
- **Conflict-of-interest / SoD detection engine** — a rules engine
  (`backend/src/services/sodEngine.js`) checks every role pair a user would
  hold against a rule catalog (e.g. *Payment Initiation vs. Approval*,
  *Access Provisioning vs. Access Approval*, *Auditor Independence*), and can
  also sweep all existing assignments to surface conflicts that predate the
  tool.
- **Tamper-evident audit log** — every event (`backend/src/services/auditLog.js`)
  is chained with SHA-256: each entry stores the hash of the entry before it,
  so retroactively editing any entry breaks every hash that follows. A
  `/audit-log/verify` endpoint recomputes the whole chain on demand and
  reports exactly where it would break, which is what the dashboard's
  "Verify Chain Integrity" action calls live.

## Project structure

```
identity-controls-dashboard/
├── backend/                     Node.js + Express API (plain JS, in-memory data store)
│   ├── src/
│   │   ├── data/store.js        Seeded users, roles, permissions, SoD rules
│   │   ├── data/seedAuditTrail.js  Backfills realistic audit history at boot
│   │   ├── services/sodEngine.js   Conflict-of-interest / SoD detection
│   │   ├── services/auditLog.js    Hash-chained tamper-evident log
│   │   ├── routes/               users, roles, conflicts, provisioning, audit-log, dashboard
│   │   ├── __tests__/            node:test suite (6 passing tests)
│   │   ├── app.js / server.js
│   └── package.json
├── frontend/                    Angular 18 standalone app
│   └── src/app/
│       ├── core/                 models + ApiService (HttpClient)
│       ├── shell/                sidebar + topbar shell, persistent chain-integrity pill
│       ├── shared/                status-pill component, tone-mapping helpers
│       └── pages/
│           ├── overview/          KPI cards, role distribution, top conflicts
│           ├── users/             directory + role-request drawer (live SoD preview)
│           ├── provisioning/       flagged-request review/approve/reject workflow
│           ├── conflicts/          full SoD conflict listing, severity filter
│           ├── controls-matrix/    the configured SoD rule catalog
│           └── audit-log/          chain-link timeline + live integrity verification
└── README.md (this file)
```

## Running it locally

**Backend** (Node 18+, no external DB required — data is seeded in memory):
```bash
cd backend
npm install
npm start          # http://localhost:4000
npm test           # run the test suite
```

**Frontend** (Angular 18):
```bash
cd frontend
npm install
npx ng serve        # http://localhost:4200
```

Open `http://localhost:4200`. The frontend calls the API at
`http://localhost:4000/api` (see `src/environments/environment.ts`).

## A realistic seeded scenario

The data store seeds one intentional, real conflict rather than a sanitized
demo: **Elena Kovacs (VP Finance & Procurement)** holds both the
*Accounts Payable Clerk* and *Finance Manager* roles — i.e. payment
initiation and payment approval — which the SoD engine flags as a **High**
severity violation on the Conflicts page. The audit log shows the historical
override that was granted for it (`REQ-HIST-02`), with a documented
compensating-control justification, exactly like a real internal-controls
finding would look going into a SOC 2 or SOX walkthrough.

## Design notes

The UI uses a "compliance ledger" visual language — deep navy chrome,
monospace identifiers/hashes/timestamps (since those are real audited data,
not decoration), and a consistent "stamp" pill used for every status/severity
value across the app. The Audit Log page's chain-link timeline is the
signature element: it renders the actual `prevHash → hash` pointers from the
backend so the tamper-evidence claim is something a reviewer can literally
see, not just a label.

## Extending toward production

- Swap the in-memory store (`backend/src/data/store.js`) for a real database;
  the rest of the codebase only talks to it through the exported accessor
  functions, so this is a contained change.
- Add authentication/authorization (e.g. SSO/OIDC) before exposing this
  outside a trusted network — none is included in this portfolio build.
- Persist the audit log to an append-only store (or externally anchor recent
  root hashes, e.g. to a separate write-once log) so the tamper-evidence
  guarantee survives a server restart, not just runtime.
