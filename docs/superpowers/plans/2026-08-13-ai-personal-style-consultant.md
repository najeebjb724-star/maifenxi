# AI Personal Style Consultant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a tested React and FastAPI MVP that turns a locally previewed portrait plus explicit style preferences into a transparent, non-sensitive personal style plan.

**Architecture:** The React client owns the portrait and the three-step interaction, sending only occasion, direction, and notes to a versioned FastAPI endpoint. A deterministic backend service implements the initial advice engine behind typed request and response schemas so a consented model can replace it later without changing the UI contract.

**Tech Stack:** Node.js 24, React 19, TypeScript 5, Vite 7, Vitest, Testing Library, Python 3.13, FastAPI, Pydantic 2, pytest, HTTPX.

## Global Constraints

- The selected portrait stays in the browser and is never uploaded or persisted.
- Do not infer identity, age, ethnicity, health, personality, attractiveness, or other sensitive traits.
- Recommendations must say they are based on user-provided occasion and direction.
- The frontend reads `VITE_API_BASE_URL`; the backend reads `ALLOWED_ORIGINS`.
- Support mobile layouts, keyboard focus, and `prefers-reduced-motion`.
- Do not add accounts, payments, saved history, shopping integrations, camera capture, or real vision inference.

## File map

```text
README.md                                      local setup and commands
.gitignore                                     Python, Node, editor, and environment exclusions
backend/pyproject.toml                         backend dependencies and pytest settings
backend/.env.example                           backend configuration example
backend/app/__init__.py                        Python package marker
backend/app/main.py                            FastAPI app, CORS, routes
backend/app/settings.py                        environment-backed settings
backend/app/schemas.py                         public request and response models
backend/app/services/__init__.py               service package marker
backend/app/services/style_advisor.py           deterministic recommendation service
backend/tests/test_health.py                   health route behavior
backend/tests/test_analysis.py                 analysis contract and validation
frontend/package.json                          frontend scripts and dependencies
frontend/vite.config.ts                        Vite and test configuration
frontend/tsconfig.json                         browser TypeScript configuration
frontend/tsconfig.node.json                    tool TypeScript configuration
frontend/index.html                            HTML entry point
frontend/.env.example                          API URL example
frontend/src/main.tsx                          React mount point
frontend/src/App.tsx                           consultation state and submission
frontend/src/styles.css                        complete responsive visual system
frontend/src/types.ts                          shared frontend data types
frontend/src/api/styleConsultant.ts            typed API client
frontend/src/components/ProgressRail.tsx       three-step progress
frontend/src/components/PortraitUpload.tsx     local image validation and preview
frontend/src/components/StyleBrief.tsx         explicit preference form
frontend/src/components/StyleResult.tsx        mood-board result rendering
frontend/src/test/setup.ts                     DOM test setup
frontend/src/App.test.tsx                      flow, error, and retry tests
frontend/src/components/PortraitUpload.test.tsx file validation tests
```

---

### Task 1: Backend health foundation

**Files:**
- Create: `backend/pyproject.toml`
- Create: `backend/app/__init__.py`
- Create: `backend/app/main.py`
- Create: `backend/app/settings.py`
- Create: `backend/tests/test_health.py`

**Interfaces:**
- Produces: `app.main.app: FastAPI`, `GET /api/v1/health -> {"status": "ok"}`.

- [ ] **Step 1: Add the backend package manifest and failing health test**

```toml
[project]
name = "style-consultant-api"
version = "0.1.0"
requires-python = ">=3.11"
dependencies = ["fastapi>=0.116,<1", "pydantic-settings>=2.10,<3", "uvicorn[standard]>=0.35,<1"]

[project.optional-dependencies]
test = ["httpx>=0.28,<1", "pytest>=8.4,<9"]

[tool.pytest.ini_options]
pythonpath = ["."]
testpaths = ["tests"]
```

```python
# backend/tests/test_health.py
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint_reports_ok() -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
```

- [ ] **Step 2: Create the environment and verify the test fails because `app.main` is absent**

Run: `py -3.13 -m venv backend/.venv`, `backend\.venv\Scripts\python.exe -m pip install -e "backend[test]"`, then `backend\.venv\Scripts\python.exe -m pytest backend/tests/test_health.py -v`

Expected: collection fails with `ModuleNotFoundError: No module named 'app.main'`.

- [ ] **Step 3: Implement settings and the minimal FastAPI app**

```python
# backend/app/settings.py
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    allowed_origins: str = "http://localhost:5173"
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def origins(self) -> list[str]:
        return [value.strip() for value in self.allowed_origins.split(",") if value.strip()]
```

```python
# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.settings import Settings

settings = Settings()
app = FastAPI(title="AI Personal Style Consultant API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=settings.origins, allow_credentials=False,
                   allow_methods=["GET", "POST"], allow_headers=["*"])

@app.get("/api/v1/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
```

- [ ] **Step 4: Run the test and verify it passes**

Run: `backend\.venv\Scripts\python.exe -m pytest backend/tests/test_health.py -v`

Expected: `1 passed`.

- [ ] **Step 5: Commit the backend foundation**

Run: `git add backend && git commit -m "feat: add FastAPI health endpoint"`

---

### Task 2: Deterministic style analysis API

**Files:**
- Create: `backend/app/schemas.py`
- Create: `backend/app/services/__init__.py`
- Create: `backend/app/services/style_advisor.py`
- Modify: `backend/app/main.py`
- Create: `backend/tests/test_analysis.py`

**Interfaces:**
- Consumes: `app.main.app` from Task 1.
- Produces: `StyleRequest`, `StylePlan`, `build_style_plan(request: StyleRequest) -> StylePlan`, and `POST /api/v1/analyze`.

- [ ] **Step 1: Write failing contract and validation tests**

```python
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_analysis_returns_preference_based_plan() -> None:
    response = client.post("/api/v1/analyze", json={
        "occasion": "work", "direction": "polished", "notes": " Comfortable layers "
    })
    assert response.status_code == 200
    body = response.json()
    assert body["title"] == "Quiet authority"
    assert body["basis"] == "Based on your work occasion and polished style direction."
    assert len(body["palette"]) == 4
    assert body["palette"][0] == {"name": "Ink", "hex": "#17233C"}
    assert body["outfit"]

def test_analysis_rejects_unknown_choices() -> None:
    response = client.post("/api/v1/analyze", json={"occasion": "unknown", "direction": "polished"})
    assert response.status_code == 422

def test_analysis_rejects_notes_over_300_characters() -> None:
    response = client.post("/api/v1/analyze", json={
        "occasion": "work", "direction": "polished", "notes": "x" * 301
    })
    assert response.status_code == 422
```

- [ ] **Step 2: Run tests and verify a missing route failure**

Run: `backend\.venv\Scripts\python.exe -m pytest backend/tests/test_analysis.py -v`

Expected: valid request test fails with HTTP `404`.

- [ ] **Step 3: Implement strict schemas and curated mappings**

Create enums for occasions `work`, `weekend`, `event`, `date` and directions `polished`, `relaxed`, `creative`, `minimal`. Define `StyleRequest` with a whitespace-stripping `notes: str | None` limited to 300 characters; define `PaletteColor(name, hex)`, and `StylePlan(title, summary, basis, palette, outfit, hair, eyewear, next_step)`. Implement one curated recommendation record per direction plus occasion-specific summary phrasing. `build_style_plan` must produce four palette colors and the exact work/polished title and basis asserted above.

- [ ] **Step 4: Add the route**

```python
from app.schemas import StylePlan, StyleRequest
from app.services.style_advisor import build_style_plan

@app.post("/api/v1/analyze", response_model=StylePlan)
def analyze(request: StyleRequest) -> StylePlan:
    return build_style_plan(request)
```

- [ ] **Step 5: Run the full backend suite**

Run: `backend\.venv\Scripts\python.exe -m pytest backend/tests -v`

Expected: `4 passed`.

- [ ] **Step 6: Commit the analysis contract**

Run: `git add backend && git commit -m "feat: add deterministic style analysis"`

---

### Task 3: Frontend foundation and portrait upload

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/tsconfig.json`
- Create: `frontend/tsconfig.node.json`
- Create: `frontend/index.html`
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`
- Create: `frontend/src/types.ts`
- Create: `frontend/src/components/PortraitUpload.tsx`
- Create: `frontend/src/components/PortraitUpload.test.tsx`
- Create: `frontend/src/test/setup.ts`

**Interfaces:**
- Produces: `PortraitUpload({ previewUrl, onSelect })`, where `onSelect(file: File, previewUrl: string): void`; accepted MIME types are JPEG, PNG, and WebP with a 10 MB limit.

- [ ] **Step 1: Create frontend configuration and install dependencies**

Use scripts `dev`, `build` (`tsc -b && vite build`), and `test` (`vitest run`). Add runtime dependencies `react` and `react-dom`; development dependencies include Vite React, TypeScript, Vitest, jsdom, and Testing Library.

Run: `cd frontend; npm.cmd install`

Expected: dependencies install and `package-lock.json` is created.

- [ ] **Step 2: Write failing file validation tests**

```tsx
import { fireEvent, render, screen } from '@testing-library/react'
import { vi } from 'vitest'
import { PortraitUpload } from './PortraitUpload'

test('rejects a non-image file with correction guidance', () => {
  render(<PortraitUpload previewUrl={null} onSelect={vi.fn()} />)
  const file = new File(['text'], 'notes.txt', { type: 'text/plain' })
  fireEvent.change(screen.getByLabelText(/choose a portrait/i), { target: { files: [file] } })
  expect(screen.getByRole('alert')).toHaveTextContent('Choose a JPG, PNG, or WebP image.')
})

test('returns a local preview for a valid image', () => {
  const onSelect = vi.fn()
  vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:portrait') })
  render(<PortraitUpload previewUrl={null} onSelect={onSelect} />)
  const file = new File(['image'], 'portrait.jpg', { type: 'image/jpeg' })
  fireEvent.change(screen.getByLabelText(/choose a portrait/i), { target: { files: [file] } })
  expect(onSelect).toHaveBeenCalledWith(file, 'blob:portrait')
})
```

- [ ] **Step 3: Run the component test and verify it fails because the component is absent**

Run: `cd frontend; npm.cmd test -- src/components/PortraitUpload.test.tsx`

Expected: failure resolving `./PortraitUpload`.

- [ ] **Step 4: Implement the minimal upload component and app shell**

Implement a visually labelled file input, privacy statement, file type and 10 MB checks, a specific alert message for each error, and an `<img>` preview when `previewUrl` exists. `App` stores the selected file and preview URL but performs no network call yet.

- [ ] **Step 5: Run the portrait tests**

Run: `cd frontend; npm.cmd test -- src/components/PortraitUpload.test.tsx`

Expected: `2 passed`.

- [ ] **Step 6: Commit the upload foundation**

Run: `git add frontend && git commit -m "feat: add local portrait upload"`

---

### Task 4: Typed client and three-step consultation

**Files:**
- Create: `frontend/src/api/styleConsultant.ts`
- Create: `frontend/src/components/ProgressRail.tsx`
- Create: `frontend/src/components/StyleBrief.tsx`
- Create: `frontend/src/components/StyleResult.tsx`
- Modify: `frontend/src/types.ts`
- Modify: `frontend/src/App.tsx`
- Create: `frontend/src/App.test.tsx`

**Interfaces:**
- Consumes: `POST /api/v1/analyze` from Task 2 and `PortraitUpload` from Task 3.
- Produces: `analyzeStyle(input: StyleRequest, signal?: AbortSignal): Promise<StylePlan>` and a complete retryable consultation flow.

- [ ] **Step 1: Write the failing happy-path flow test**

```tsx
test('completes the consultation and renders the style plan', async () => {
  vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:portrait') })
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => samplePlan }))
  render(<App />)
  fireEvent.change(screen.getByLabelText(/choose a portrait/i), {
    target: { files: [new File(['image'], 'portrait.jpg', { type: 'image/jpeg' })] },
  })
  fireEvent.click(screen.getByRole('button', { name: /continue to your brief/i }))
  fireEvent.click(screen.getByLabelText(/work/i))
  fireEvent.click(screen.getByLabelText(/polished/i))
  fireEvent.click(screen.getByRole('button', { name: /create my style edit/i }))
  expect(await screen.findByRole('heading', { name: samplePlan.title })).toBeInTheDocument()
  expect(fetch).toHaveBeenCalledWith(expect.stringContaining('/api/v1/analyze'), expect.objectContaining({ method: 'POST' }))
})
```

- [ ] **Step 2: Run the test and verify it fails because the flow controls are absent**

Run: `cd frontend; npm.cmd test -- src/App.test.tsx`

Expected: failure finding `Continue to your brief`.

- [ ] **Step 3: Implement types, API client, progress, brief, and result components**

`StyleRequest` uses the backend enum strings. `StylePlan` mirrors every response field exactly. The API client uses `${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000'}/api/v1/analyze`, JSON headers, and throws `We couldn't create your edit. Check that the style service is running, then try again.` for non-OK or network responses. The form requires one occasion and direction before submission. The result renders the portrait, basis, palette, outfit list, hair, eyewear, and next step.

- [ ] **Step 4: Add and run a retry test**

Mock the first fetch as rejected and the second as a successful `samplePlan`. Assert that the error message is shown without losing the brief, click `Try again`, and assert the result heading appears.

Run: `cd frontend; npm.cmd test -- src/App.test.tsx`

Expected: happy path and retry tests pass.

- [ ] **Step 5: Run all frontend tests**

Run: `cd frontend; npm.cmd test`

Expected: `4 passed` across the upload and app suites.

- [ ] **Step 6: Commit the consultation flow**

Run: `git add frontend && git commit -m "feat: add style consultation flow"`

---

### Task 5: Studio visual system and responsive polish

**Files:**
- Create: `frontend/src/styles.css`
- Modify: `frontend/src/main.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/components/PortraitUpload.tsx`
- Modify: `frontend/src/components/ProgressRail.tsx`
- Modify: `frontend/src/components/StyleBrief.tsx`
- Modify: `frontend/src/components/StyleResult.tsx`

**Interfaces:**
- Consumes: semantic markup and state from Tasks 3–4.
- Produces: responsive private-studio presentation with an editorial mood-board result.

- [ ] **Step 1: Define the token system and page structure**

Use CSS custom properties for Ink `#17233C`, Porcelain `#F7F4EE`, Coral thread `#E66A5C`, Soft gold `#C8A66A`, and Mist `#DCE4E8`. Use `Georgia`/`Times New Roman` for restrained display roles and `Aptos`/`Segoe UI` for body roles, avoiding a network font dependency. Build a narrow masthead, asymmetric two-column consultation stage, and generous mobile stacking at `760px`.

- [ ] **Step 2: Build the signature result composition**

Place the portrait in a bordered editorial frame and arrange palette and advice cards like physical samples around it. Use one `style-settle` reveal animation; cards may rotate at most two degrees. Remove rotations and animations under `prefers-reduced-motion: reduce`.

- [ ] **Step 3: Add accessibility states**

Every interactive element gets a visible `:focus-visible` outline using Coral thread with a 3px offset. Selected radio cards expose native checked state and a visible text label. Maintain readable contrast and a logical DOM order independent of visual placement.

- [ ] **Step 4: Run tests and production build**

Run: `cd frontend; npm.cmd test; npm.cmd run build`

Expected: all tests pass and Vite emits `frontend/dist` without TypeScript errors.

- [ ] **Step 5: Commit the studio design**

Run: `git add frontend && git commit -m "feat: apply responsive studio design"`

---

### Task 6: Configuration, documentation, and end-to-end verification

**Files:**
- Create: `.gitignore`
- Create: `backend/.env.example`
- Create: `frontend/.env.example`
- Create: `README.md`

**Interfaces:**
- Consumes: all commands and environment variables from Tasks 1–5.
- Produces: reproducible local setup and deployment-ready configuration boundary.

- [ ] **Step 1: Add environment examples and exclusions**

`backend/.env.example` contains `ALLOWED_ORIGINS=http://localhost:5173`. `frontend/.env.example` contains `VITE_API_BASE_URL=http://localhost:8000`. Ignore `.venv/`, `__pycache__/`, `.pytest_cache/`, `node_modules/`, `dist/`, `.env`, editor metadata, and OS metadata while retaining both example files.

- [ ] **Step 2: Write the README**

Document the product boundary, repository structure, prerequisites, backend creation/install/start commands, frontend install/start commands, test and build commands, environment variables, API endpoints, privacy behavior, and a short deployment outline. Use Windows-friendly `npm.cmd` examples and note that `npm` works on systems without PowerShell execution restrictions.

- [ ] **Step 3: Run the complete automated verification**

Run: `backend\.venv\Scripts\python.exe -m pytest backend/tests -v`

Run: `cd frontend; npm.cmd test; npm.cmd run build`

Expected: backend `4 passed`, frontend `4 passed`, and successful Vite production build.

- [ ] **Step 4: Start both services and smoke-test their real HTTP endpoints**

Start Uvicorn from `backend` on port 8000 and Vite from `frontend` on port 5173. Verify `GET http://127.0.0.1:8000/api/v1/health` returns `{"status":"ok"}`, `POST /api/v1/analyze` returns a style plan, and `GET http://127.0.0.1:5173` returns the application HTML.

- [ ] **Step 5: Visually inspect desktop and mobile layouts**

At approximately 1440px and 390px widths, complete the full flow. Verify portrait containment, no horizontal overflow, readable result cards, visible keyboard focus, retained inputs on a simulated API error, and no nonessential animation when reduced motion is enabled.

- [ ] **Step 6: Commit the runnable project handoff**

Run: `git add . && git commit -m "docs: add local setup and deployment guide"`

## Plan self-review

- Spec coverage: architecture, user flow, visual direction, component boundaries, API contract, privacy rules, testing, and deployment configuration each map to a task above.
- Scope: every task contributes directly to the MVP; platform-specific deployment files remain deferred as specified.
- Type consistency: backend and frontend use the same `occasion`, `direction`, `notes`, `title`, `summary`, `basis`, `palette`, `outfit`, `hair`, `eyewear`, and `next_step` names.
- Placeholder scan: no implementation placeholder or unresolved design choice remains.
