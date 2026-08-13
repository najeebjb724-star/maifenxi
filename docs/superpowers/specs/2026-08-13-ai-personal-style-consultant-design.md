# AI Personal Style Consultant — MVP Design

## Purpose

Build a deployable foundation for a personal style consultation website. A visitor uploads a portrait, chooses a use case and style preferences, and receives practical color, outfit, hair, and eyewear suggestions.

The MVP is a style guidance tool, not an identity or medical analysis system. It will not infer identity, age, ethnicity, health, personality, attractiveness, or other sensitive traits. Uploaded photos remain in the browser for preview and are not persisted by the application.

## Success criteria

- A visitor can complete the upload, preference, and results flow on desktop or mobile.
- The frontend communicates with a documented backend analysis endpoint.
- The first analysis service returns transparent, deterministic demo recommendations based on user-provided preferences.
- The backend can later swap in an approved vision model without changing the public API or rebuilding the user flow.
- Frontend and backend have automated tests, production build commands, and local setup instructions.

## Architecture

The repository contains three primary areas:

```text
ai-personal-style-consultant/
├── frontend/   React, TypeScript, and Vite
├── backend/    FastAPI application and tests
├── docs/       Product and technical documentation
├── .gitignore
└── README.md
```

The browser owns image selection and preview. For the MVP, the frontend sends only the visitor's selected occasion, style direction, and optional notes to `POST /api/v1/analyze`. The backend returns a structured style plan. This avoids unnecessary photo transmission while preserving an API boundary that can support an explicitly consented image-analysis service later.

The backend also exposes `GET /api/v1/health` for local and deployment health checks. CORS origins are configured through environment settings, with local development defaults.

## User experience

The page is a focused three-step consultation:

1. **Add a portrait.** The interface explains framing guidance and that the image stays in the browser.
2. **Set the brief.** The visitor selects an occasion and a preferred style direction, with optional notes.
3. **Reveal the edit.** The site presents a concise style plan with a color palette, outfit direction, hair and eyewear notes, and a next action.

The interface must provide useful empty and error states. Invalid files are rejected with a specific correction. If the API is unavailable, the current inputs remain intact and the visitor can retry.

## Visual direction

The product should feel like a contemporary private styling studio rather than an AI dashboard.

- **Ink:** `#17233C` for primary text and deep surfaces.
- **Porcelain:** `#F7F4EE` for the main canvas.
- **Coral thread:** `#E66A5C` for primary actions and selected states.
- **Soft gold:** `#C8A66A` for restrained highlights.
- **Mist:** `#DCE4E8` for quiet boundaries and secondary surfaces.

A characterful editorial display face is paired with a highly legible sans-serif body face, both loaded with resilient system fallbacks. The page uses asymmetric editorial spacing without sacrificing a clear reading order.

The signature element is a set of movable-looking style cards and color swatches arranged around the uploaded portrait when results appear, evoking a stylist's physical mood board. Motion is limited to the result reveal and subtle card settling. `prefers-reduced-motion` removes nonessential animation.

## Frontend components

- `App`: owns the three-step consultation state and API request lifecycle.
- `PortraitUpload`: validates image type and size, creates a local preview, and communicates privacy guidance.
- `StyleBrief`: collects occasion, style direction, and optional notes.
- `StyleResult`: renders the structured response and color palette.
- `ProgressRail`: communicates the current step and allows safe navigation to completed steps.
- `api/styleConsultant`: contains the typed backend client.

Components should be split only where they have a clear interaction or rendering responsibility. No global state library is needed for this flow.

## Backend components

- `main.py`: FastAPI application setup, routing, and CORS.
- `schemas.py`: request and response contracts.
- `services/style_advisor.py`: deterministic recommendation rules behind one service interface.
- `settings.py`: environment-backed configuration.

The style advisor maps explicit user choices to curated recommendations. It does not claim that a model inspected the portrait. Responses include a short basis statement so users understand what informed the advice.

## API contract

`POST /api/v1/analyze`

Request:

```json
{
  "occasion": "work",
  "direction": "polished",
  "notes": "Prefer comfortable layers"
}
```

Response:

```json
{
  "title": "Quiet authority",
  "summary": "A polished work edit built around comfortable structure.",
  "basis": "Based on your work occasion and polished style direction.",
  "palette": [
    { "name": "Ink", "hex": "#17233C" }
  ],
  "outfit": ["Use one softly tailored layer"],
  "hair": "Keep the silhouette clean with natural movement.",
  "eyewear": "Try a medium-scale frame with a defined brow line.",
  "next_step": "Start with the ink layer and add one lighter texture."
}
```

Supported occasions and directions are enumerated in the API schema. Invalid values return FastAPI's standard validation response. Notes are trimmed and length-limited.

## Privacy and safety

- The MVP never uploads or stores the selected portrait.
- The interface states this before file selection and near the result.
- Recommendations are presented as optional style guidance, not objective judgments.
- No biometric identification or sensitive-trait inference is implemented.
- A future image feature requires explicit consent, retention rules, provider review, and a separate design update.

## Testing and verification

Backend tests cover the health endpoint, valid analysis responses, deterministic preference mapping, and invalid requests. Frontend tests cover file validation, progression through the consultation, API success rendering, and retryable API failure.

Completion requires:

- backend test suite passing;
- frontend test suite passing;
- frontend TypeScript production build passing;
- documented local start commands working with the configured development ports;
- a visual check at desktop and mobile widths, including keyboard focus and reduced-motion behavior.

## Deployment path

The frontend can deploy to a static web host and the FastAPI service to a Python application host. The frontend reads its API base URL from `VITE_API_BASE_URL`; the backend reads allowed origins from environment configuration. Deployment provider files are deferred until a provider is selected, avoiding premature platform coupling.

## Out of scope for the MVP

- User accounts, saved wardrobes, payments, and consultation history.
- Direct camera capture.
- Real computer-vision inference or third-party AI calls.
- Photo persistence or cloud storage.
- Identity, demographic, health, personality, or attractiveness analysis.
- Shopping links and retailer integrations.
