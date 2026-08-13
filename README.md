# Atelier Mei — AI Personal Style Consultant

A privacy-conscious foundation for a personal style consultation website. The visitor chooses a portrait locally, sets an occasion and style direction, and receives a practical color, silhouette, hair, and eyewear edit.

This MVP is intentionally transparent: recommendations are generated from the visitor's explicit choices. The selected portrait stays in the browser and is never uploaded to the API. The application does not infer identity, age, ethnicity, health, personality, attractiveness, or other sensitive traits.

## Project structure

```text
frontend/  React, TypeScript, Vite, and Vitest
backend/   FastAPI, Pydantic, and pytest
docs/      Product design and implementation plan
```

## Prerequisites

- Node.js 20 or newer (developed with Node.js 24)
- Python 3.11 or newer (verified with Python 3.13)
- Git

The examples below use Windows PowerShell. Use `npm` instead of `npm.cmd` on systems without PowerShell script restrictions.

## Start the backend

From the repository root:

```powershell
py -3.13 -m venv backend/.venv
backend\.venv\Scripts\python.exe -m pip install -e "backend[test]"
Set-Location backend
.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

If Python 3.11 is installed instead, replace `py -3.13` with `py -3.11`.

The API is available at `http://localhost:8000`. Interactive documentation is at `http://localhost:8000/docs`.

## Start the frontend

Open another PowerShell window from the repository root:

```powershell
Set-Location frontend
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`.

## Configuration

Copy the example files only when you need to override the local defaults:

- `backend/.env.example` → `backend/.env`
- `frontend/.env.example` → `frontend/.env`

Backend setting:

- `ALLOWED_ORIGINS`: comma-separated browser origins allowed to call the API. Default: `http://localhost:5173`.

Frontend setting:

- `VITE_API_BASE_URL`: deployed API origin. Default: `http://localhost:8000`.

## Tests and production build

Run backend tests from the repository root:

```powershell
backend\.venv\Scripts\python.exe -m pytest backend/tests -v
```

Run frontend tests and build:

```powershell
Set-Location frontend
npm.cmd test
npm.cmd run build
```

The production frontend is written to `frontend/dist`.

## API

### Health check

`GET /api/v1/health`

```json
{"status":"ok"}
```

### Create a style edit

`POST /api/v1/analyze`

```json
{
  "occasion": "work",
  "direction": "polished",
  "notes": "Prefer comfortable layers"
}
```

Supported occasions are `work`, `weekend`, `event`, and `date`. Supported directions are `polished`, `relaxed`, `creative`, and `minimal`. Notes are optional and limited to 300 characters.

Only these preferences are sent to the API. The portrait is used for the local mood-board presentation and is not included in the request.

## Deployment outline

1. Deploy `frontend/dist` to a static web host.
2. Deploy `backend` to a Python application host with `uvicorn app.main:app`.
3. Set `VITE_API_BASE_URL` to the public API origin before building the frontend.
4. Set `ALLOWED_ORIGINS` to the public frontend origin on the backend.
5. Use HTTPS for both services.

Provider-specific files are deliberately deferred until a hosting provider is selected.

## Future AI integration boundary

The UI calls one typed endpoint and the backend delegates recommendations to `backend/app/services/style_advisor.py`. A future image model can replace that service only after adding explicit image-upload consent, retention and deletion rules, provider review, and a separate product design update. The current application must not be described as having inspected the portrait.
