from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_analysis_returns_preference_based_plan() -> None:
    response = client.post(
        "/api/v1/analyze",
        json={
            "occasion": "work",
            "direction": "polished",
            "notes": " Comfortable layers ",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["title"] == "Quiet authority"
    assert body["basis"] == (
        "Based on your work occasion and polished style direction."
    )
    assert len(body["palette"]) == 4
    assert body["palette"][0] == {"name": "Ink", "hex": "#17233C"}
    assert body["outfit"]


def test_analysis_rejects_unknown_choices() -> None:
    response = client.post(
        "/api/v1/analyze",
        json={"occasion": "unknown", "direction": "polished"},
    )

    assert response.status_code == 422


def test_analysis_rejects_notes_over_300_characters() -> None:
    response = client.post(
        "/api/v1/analyze",
        json={
            "occasion": "work",
            "direction": "polished",
            "notes": "x" * 301,
        },
    )

    assert response.status_code == 422
