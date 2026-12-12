from uuid import uuid4

import httpx
import pytest
from fastapi.testclient import TestClient

import main

client = TestClient(main.app)
item = {
    "request_id": str(uuid4()),
    "code": "def solve(x): return x",
    "task": "Add one",
    "level": 1,
    "example": "1 -> 2",
}
auth = {"Authorization": "Bearer test"}


def test_health_and_auth():
    assert client.get("/health").json()["ok"]
    assert client.post("/hints", json=item).status_code == 401
    assert (
        client.post("/hints", json={**item, "level": 4}, headers=auth).status_code
        == 422
    )


def test_budget(monkeypatch):
    monkeypatch.setattr(main, "identify", lambda *a: "user")
    monkeypatch.setattr(main, "reserve", lambda *a: False)
    assert client.post("/hints", json=item, headers=auth).status_code == 429


@pytest.mark.parametrize(
    "reply,status",
    [("What changed?", 200), ("", 503), ("```solution```", 503), (None, 503)],
)
def test_provider(monkeypatch, reply, status):
    monkeypatch.setattr(main, "identify", lambda *a: "user")
    monkeypatch.setattr(main, "reserve", lambda *a: True)
    monkeypatch.setenv("OPENAI_API_KEY", "mock")
    monkeypatch.setenv("TUTOR_MODEL", "mock")

    def provider(*a, **kw):
        if reply is None:
            raise httpx.TimeoutException("offline")
        return httpx.Response(
            200,
            request=httpx.Request("POST", "https://example.org"),
            json={"choices": [{"message": {"content": reply}}]},
        )

    monkeypatch.setattr(httpx.Client, "post", provider)
    assert (
        client.request("POST", "/hints", json=item, headers=auth).status_code == status
    )
