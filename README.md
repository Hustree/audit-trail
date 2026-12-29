<div align="center">

# 🧾 Audit Trail

### Know **who did what, when**, see the **before/after**, and **undo it**.

A small, production-shaped reference implementation of a system-wide audit log for **.NET + EF Core**, with an **Angular** admin UI. Every create, update, and delete is captured automatically at the persistence layer, rendered as a field-level diff, and any deletion can be **restored** from its snapshot.

[![CI](https://github.com/Hustree/audit-trail/actions/workflows/ci.yml/badge.svg)](https://github.com/Hustree/audit-trail/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?logo=dotnet&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-standalone-DD0031?logo=angular&logoColor=white)
![EF Core](https://img.shields.io/badge/EF%20Core-SQLite-512BD4)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)

</div>

![Editing one field on an incident, then the Audit Trail showing exactly which field changed and its old-to-new values, across three view modes with one-click restore](docs/audit-trail-demo.gif)

> It doesn't just say *something changed.* It tells you **exactly which field**, and **what it went from and to**.

---

## Why this exists

Most apps bolt on audit logging field by field, which is tedious, easy to forget, and drifts out of sync the moment someone adds a column. This project shows the better pattern: **capture changes once, at the ORM boundary**, so every mutation is logged the same way with zero per-feature wiring, and the full before/after snapshot is kept so a record is never truly lost.

It is intentionally small and dependency-light so you can read the whole thing in an afternoon and lift the mechanism into your own stack.

## ✨ Features

- **Automatic capture** of every Insert / Update / Delete via an EF Core `SaveChangesInterceptor`. Add a column tomorrow, it is audited with no extra code.
- **Who / what / when** on every entry: actor, action, entity, table, UTC timestamp.
- **Before/after JSON snapshots**, with the primary key excluded.
- **Soft-delete awareness:** an `IsActive` flip is recorded as a real `Delete`, not a confusing `Update`.
- **No-op suppression:** saves that change nothing write nothing.
- **Field-level diff UI:** every change renders as a unified change-row (`field · old → new`, with colorblind-safe `+ / − / ~` glyphs), and the classic side-by-side layout is one click away.
- **Three ways to read the log:** Detailed (the full diff), Compact (one scannable line per change), and Timeline (grouped by day on a rail).
- **One-click Restore:** rebuild a deleted record from its newest delete snapshot. The restore is itself audited, so history stays append-only.
- **Filter + export:** filter by action, module, actor, and date, and export the loaded view to CSV.
- **Polished admin UI:** light and dark themes, accent and density controls (persisted), styled dialogs and toasts, skeleton loading, and an optional guided tour. Angular standalone with signals, no UI library.

## 🏗️ How it works (the one idea worth stealing)

The entire mechanism is a single interceptor that runs inside the same transaction as your save:

```
┌──────────────┐    HTTP / JSON     ┌─────────────────────────────────────┐
│  Angular UI  │ ─────────────────▶ │  .NET Minimal API                   │
│  CRUD page   │                    │                                     │
│  Audit tab   │ ◀───────────────── │  EF Core DbContext                  │
│  (diff +     │                    │    └── AuditSaveChangesInterceptor   │
│   restore)   │                    │          • walk ChangeTracker        │
└──────────────┘                    │          • classify Insert/Update/   │
                                    │            Delete (soft-delete aware)│
                                    │          • serialize old/new JSON    │
                                    │          • append AuditTrail rows    │
                                    │                  │                   │
                                    │                  ▼                   │
                                    │         SQLite (data + audit)        │
                                    └─────────────────────────────────────┘
```

On every `SaveChanges`, the interceptor walks the change tracker, classifies each touched entity, serializes the relevant snapshot side(s), and appends an `AuditTrail` row, all before the transaction commits. See [`backend/Auditing/AuditSaveChangesInterceptor.cs`](backend/Auditing/AuditSaveChangesInterceptor.cs).

> 📖 **Want the full walkthrough** (action classification, soft-delete handling, the restore flow, a sequence diagram, and how to port the pattern to another ORM)? See [ARCHITECTURE.md](ARCHITECTURE.md).

## ⚠️ Limits you should know

This is a reference for the capture pattern, meant to run on your own machine. Do not deploy it as is.

- **No authentication or authorization.** Anyone who can reach the API can read the log and restore records.
- **The actor is not proven.** It comes from the `X-Demo-User` header, which the caller can set to anything.
- **Only `SaveChanges` is captured.** `ExecuteUpdate`, `ExecuteDelete`, raw SQL and direct database access skip the interceptor.
- **Append-only is an application rule.** `SaveChanges` refuses to change audit rows, but anything with database access can.
- **No masking.** Every property except the primary key goes into the snapshot, secrets and personal data included.
- **The UI loads the newest 200 entries.** Its filters and CSV export work on those, and it says so when there are more. The API filters and pages the whole log.
- **Give a new audited entity a `ReferenceCode`.** Without one, its `Insert` entry records EF Core's temporary key, not the real one.
- **Restore knows the incident fields only** (title, severity, location, status). Capture is generic, restore is not.

See [ARCHITECTURE.md](ARCHITECTURE.md#limitations-and-production-hardening) for how to harden it.

## 🚀 Quick start

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download) and [Node.js](https://nodejs.org) 22.22.3+ or 24.15+.

```bash
# 1. Backend  (http://localhost:5080)
cd backend
dotnet run

# 2. Frontend (http://localhost:4200), in a second terminal
cd frontend
npm install
npm start
```

Or run both at once from the repo root:

```bash
make dev
```

Then open **http://localhost:4200**.

### See it in 30 seconds

The app opens on **Audit Trail**, pre-seeded with a week of incident history (logged, escalated, resolved, and one soft-deleted as a duplicate). Then:

1. On **Incidents**, create a record, edit its severity, and delete it.
2. Back on **Audit Trail** you will see your `Insert`, `Update` (only the changed field highlighted), and `Delete` (with the full prior snapshot). Switch between Detailed, Compact, and Timeline.
3. Click **Restore** on a `Delete` row. The record reappears in Incidents, and a new `Restore` entry is logged.

Prefer a hands-off walkthrough? Click **Tour** in the top-right for a guided tour of the screen.

## 🤖 Hand off to an AI agent

This repo is built to be picked up by a coding agent (Claude Code, Codex, Cursor, and friends). It
ships an [AGENTS.md](AGENTS.md) (and a [CLAUDE.md](CLAUDE.md)) that orient an agent in seconds: what
the project is, how to run and test it, a map of the code, and the things to know before changing
anything.

Clone the repo, open your terminal AI inside it, and paste this prompt:

```text
You are picking up the Audit Trail repo. Read AGENTS.md and README.md, then the
core file backend/Auditing/AuditSaveChangesInterceptor.cs. Build and run it with
`make dev` (backend on :5080, frontend on :4200), then run the tests:
`dotnet test`, `cd frontend && npm run test:ci`, and `cd e2e && npm test`.
Summarize the architecture in a few bullets, then propose the next improvement
from the README roadmap. Do not change behavior until I approve the plan.
```

## 🔌 API

Base URL `http://localhost:5080/api`. Pass an optional `X-Demo-User` header to set the actor. An interactive API explorer (Scalar, backed by OpenAPI) is served at **http://localhost:5080/scalar** when the backend is running.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/accidents` | List active records (paged) |
| `POST` | `/accidents` | Create, writes an `Insert` audit entry |
| `PUT` | `/accidents/{id}` | Update, writes an `Update` audit entry |
| `DELETE` | `/accidents/{id}` | Soft-delete, writes a `Delete` audit entry |
| `GET` | `/audit-trail` | List audit entries (filter: `actionType`, `module`, `createdBy`, `createdDate`, paged, sorted) |
| `POST` | `/audit-trail/{id}/restore` | Restore from the record's newest `Delete` entry, writes a `Restore` entry |

## 🗂️ Project structure

```
audit-trail/
├── backend/                       # .NET 10 minimal API + EF Core (SQLite)
│   ├── Auditing/
│   │   └── AuditSaveChangesInterceptor.cs   ← the audit mechanism
│   ├── Data/AppDbContext.cs
│   ├── Domain/                    # Accident, AuditTrail, ActionType
│   ├── Services/                  # current-user stub
│   ├── Models/Contracts.cs        # request/response DTOs
│   └── Program.cs                 # endpoints + DI + seed
├── frontend/                      # Angular standalone app (signals, no UI library)
│   ├── src/styles.scss            # design system: tokens, light/dark themes, components
│   └── src/app/
│       ├── pages/accidents/       # Incidents CRUD page
│       ├── pages/audit-trail/     # the trail: diff hero + Detailed/Compact/Timeline
│       ├── shared/                # diff engine, theming, toasts, dialogs, guided tour
│       └── services/              # typed API clients
├── backend.Tests/                 # xUnit: interceptor + endpoint integration tests
└── e2e/                           # Playwright end-to-end tests
```

## 🧭 Roadmap / ideas

- [ ] Revert an `Update` (not just restore a `Delete`)
- [ ] Pluggable storage (separate audit DB / schema), the production-grade isolation pattern
- [ ] XLSX export alongside CSV
- [ ] Real auth + per-permission gating for view / export / restore
- [ ] Postgres + SQL Server providers
- [ ] A "history timeline" view per record (all entries by `referenceCode`)

## 🧪 Tests

Three layers, all runnable locally and in CI:

```bash
# Backend: unit tests for the audit interceptor + endpoint integration tests
dotnet test                       # from repo root (AuditTrail.sln)

# Frontend: component + service unit tests (headless, no browser needed)
cd frontend && npm run test:ci

# End-to-end: drives the real UI through create -> edit -> delete -> restore
cd e2e && npm install && npx playwright install chromium && npm test
```

- **Backend** (`backend.Tests/`, xUnit): proves the `SaveChangesInterceptor` classifies Insert/Update/Delete (with the soft-delete override), excludes the primary key, skips no-ops, and that every endpoint writes the right audit entry, including restore's `409`/`404` cases.
- **Frontend** (`frontend/src/**/*.spec.ts`, Vitest): unit-tests the diff engine (`computeDiff` classification, snapshot parsing, value formatting) and the typed API clients.
- **E2E** (`e2e/`, Playwright): runs the full demo flow in a real browser and asserts the audit trail records every step. `npx playwright test` boots both servers automatically; set `E2E_BASE_URL` to test an already-running stack.

## 🤝 Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Good first issues: add the XLSX exporter, add the per-record history view, or port the interceptor pattern to another ORM in a `examples/` folder.

## 📄 License

[MIT](LICENSE) © Joshua Bascos
