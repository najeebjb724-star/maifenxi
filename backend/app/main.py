from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import StylePlan, StyleRequest
from app.services.style_advisor import build_style_plan
from app.settings import Settings


settings = Settings()
app = FastAPI(title="AI Personal Style Consultant API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.get("/api/v1/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/v1/analyze", response_model=StylePlan)
def analyze(request: StyleRequest) -> StylePlan:
    return build_style_plan(request)
