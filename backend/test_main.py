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


def test_supabase_headers(monkeypatch):
    uid = str(uuid4())
    monkeypatch.setenv("SUPABASE_URL", "https://mock.invalid")
    monkeypatch.setenv("SUPABASE_PUBLISHABLE_KEY", "mock-public")
    monkeypatch.setenv("SUPABASE_SECRET_KEY", "mock-server")
    monkeypatch.setenv("DAILY_USER_REQUESTS", "2")
    monkeypatch.setenv("DAILY_BUDGET_MICRO_USD", "100")
    monkeypatch.setenv("MAX_REQUEST_MICRO_USD", "10")

    def handle(request):
        if request.url.path == "/auth/v1/user":
            assert request.headers["apikey"] == "mock-public"
            assert request.headers["authorization"] == "Bearer mock"
            return httpx.Response(200, json={"id": uid})
        assert request.url.path == "/rest/v1/rpc/reserve_hint"
        assert request.headers["apikey"] == "mock-server"
        assert "authorization" not in request.headers
        return httpx.Response(200, json=True)

    with httpx.Client(transport=httpx.MockTransport(handle)) as transport:
        assert main.identify(transport, "Bearer mock") == uid
        assert main.reserve(transport, uid, uuid4())
