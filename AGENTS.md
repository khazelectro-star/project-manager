# AGENTS.md

## Cursor Cloud specific instructions

This repo is a Persian task-management app: React + Vite frontend (`frontend/`) and a FastAPI + SQLite backend (`backend/`). Standard run/build commands live in `README.md`; only the non-obvious cloud caveats are captured here.

### Services

| Service  | Dir         | Dev command                                                        | Port |
|----------|-------------|-------------------------------------------------------------------|------|
| Backend  | `backend/`  | `. .venv/bin/activate && uvicorn main:app --reload --port 8000`   | 8000 |
| Frontend | `frontend/` | `npm run dev`                                                      | 5173 |

Start the backend before the frontend. The frontend calls the backend at `http://localhost:8000` (override with `VITE_API_URL`).

### Non-obvious caveats

- The backend uses a Python virtualenv at `backend/.venv` (created by the update script). Always `source backend/.venv/bin/activate` (or use `backend/.venv/bin/uvicorn`) before running backend commands. `python3 -m venv` needs the `python3.12-venv` system package, which is already provisioned in the environment.
- API collection routes require a **trailing slash** because the app sets `redirect_slashes=False`. Use `POST /api/tasks/` and `GET /api/tasks/`, not `/api/tasks`. Item routes like `/api/tasks/{id}` have no trailing slash.
- The backend seeds itself on startup (see `backend/main.py`): it creates tables and default users if missing. Default accounts — manager `admin`/`admin123`, employee `employee1`/`emp123`.
- SQLite file `backend/taskmanager.db` is committed and already seeded. It is written at runtime, so avoid staging its runtime changes. `__pycache__/` and `frontend/node_modules/` are also committed in the app branch; there is no `.gitignore`.
- Password hashing uses `sha256_crypt` (passlib), not bcrypt, so bcrypt/passlib version mismatches do not affect login.
- The app code currently lives on branch `cursor/task-manager-app-d09c` (PR #11); `main` is an empty scaffold. Guard any dependency commands against missing `backend/`/`frontend/` when working off `main`.
