"""Les routes admin ne doivent être accessibles qu'aux emails listés dans ADMIN_EMAILS."""
import os
import sys
from pathlib import Path

import pytest

os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-0123456789abcdef0123456789")
os.environ["ADMIN_EMAILS"] = "admin@test.tn"
os.environ["DATABASE_URL"] = "sqlite:///:memory:"
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "backend"))

from auth import User, app, bcrypt, db  # noqa: E402


@pytest.fixture()
def client():
    app.config["TESTING"] = True
    with app.app_context():
        db.create_all()
        for name, email in [("admin", "admin@test.tn"), ("eve", "eve@test.tn")]:
            pw = bcrypt.generate_password_hash("secret123").decode("utf-8")
            db.session.add(User(username=name, email=email, password=pw))
        db.session.commit()
        yield app.test_client()
        db.session.remove()
        db.drop_all()


def login(client, email):
    res = client.post("/api/login", json={"email": email, "password": "secret123"})
    return {"Authorization": f"Bearer {res.get_json()['token']}"}


def test_admin_routes_require_a_token(client):
    assert client.get("/api/admin/users").status_code == 401


def test_regular_user_is_forbidden(client):
    headers = login(client, "eve@test.tn")
    assert client.get("/api/admin/users", headers=headers).status_code == 403
    assert client.delete("/api/admin/users/1", headers=headers).status_code == 403


def test_admin_can_list_users(client):
    res = client.get("/api/admin/users", headers=login(client, "admin@test.tn"))
    assert res.status_code == 200
    assert len(res.get_json()["users"]) == 2


def test_regular_routes_still_work(client):
    res = client.get("/api/daily-challenge", headers=login(client, "eve@test.tn"))
    assert res.status_code == 200
