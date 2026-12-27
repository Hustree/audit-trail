# Audit Trail POC — Frontend

Angular 21 (standalone components) single-page app demonstrating an
audit-log accountability layer over a simple CRUD entity.

## What's inside

- **Audit Trail** (`/audit-trail`, default): filterable log of every change with a
  field-by-field old and new diff, three views, **Restore** on Delete rows, and
  **CSV export** of the filtered set.
- **Incidents** (`/accidents`): list, create, edit (inline form) and soft-delete records.

## Prerequisites

This frontend talks to a .NET API at **`http://localhost:5080/api`**
(see `src/environments/environment.ts`). The API is built separately. The UI will
load and render without it, but data calls will show an error banner until the API
is running on port **5080**.

## Run

```bash
npm install     # install dependencies
npm start       # ng serve — opens http://localhost:4200
```

## Build

```bash
npm run build   # ng build — outputs to dist/frontend
```

## Tests

Unit tests run headlessly (Angular 21 `@angular/build:unit-test` builder on
vitest + jsdom — no browser required, CI-safe).

```bash
npm run test:ci   # ng test --watch=false — runs all specs once and exits
```

Coverage: the diff engine (`src/app/shared/diff.util.ts`), the CSV cell escaping,
the `AccidentService` and `AuditTrailService` HTTP contracts, and an app smoke test.

## API endpoints used

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/accidents` | List accidents (paged) |
| POST | `/api/accidents` | Create |
| PUT | `/api/accidents/{id}` | Update |
| DELETE | `/api/accidents/{id}` | Soft-delete |
| GET | `/api/audit-trail` | List audit entries (filterable) |
| POST | `/api/audit-trail/{id}/restore` | Restore a deleted record |

## Notes

- Export is **CSV only**, saved with `file-saver`.
- The incident form is an **inline card** on the page, not a modal dialog.
- The diff is computed in `src/app/shared/diff.util.ts` and drawn by
  `diff-viewer.component.ts`.
