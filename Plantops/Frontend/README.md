# PlantOps Frontend

Database-backed frontend for the PlantOps FastAPI + SQLite project.

## Run

1. Start the existing backend from `Plantops/Backend`:
   `python -m uvicorn app.main:app --reload`
2. Open `index.html` using VS Code Live Server (recommended), or serve this folder with a static HTTP server.
3. The frontend expects the API at `http://127.0.0.1:8000`.

## Architecture

The browser does **not** connect directly to SQLite. It calls the existing FastAPI API, and FastAPI reads/writes `Plantops.db`.

## Existing backend limitations

The supplied backend currently exposes POST/GET/DELETE for most resources but does not expose update endpoints for incidents, work orders, technicians, or assignments. The frontend therefore derives an **effective workload/status** from active assignment records so that assignment state remains correct after refresh, without pretending that a database status was changed when no API exists to persist that change.

For persistent incident acknowledgement/status changes and persistent work-order status transitions, add PATCH/PUT endpoints to the backend. The frontend is structured so those actions can be wired in without changing the UI architecture.
