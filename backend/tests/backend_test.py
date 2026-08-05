"""Backend API tests for Florida Premier Roofing."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ["REACT_APP_BACKEND_URL"].rstrip("/") if os.environ.get("REACT_APP_BACKEND_URL") else None
if not BASE_URL:
    # read from frontend/.env
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE_URL = line.split("=", 1)[1].strip().rstrip("/")

API = f"{BASE_URL}/api"
ADMIN_EMAIL = "khadijaashraf319@gmail.com"
ADMIN_PASSWORD = "psd_12345678"


@pytest.fixture(scope="session")
def token():
    r = requests.post(f"{API}/admin/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


@pytest.fixture(scope="session")
def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


# ---------------- Public reads ----------------
def test_health():
    r = requests.get(f"{API}/")
    assert r.status_code == 200
    assert r.json().get("status") == "ok"


def test_get_services():
    r = requests.get(f"{API}/services")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list) and len(data) >= 5
    for s in data:
        for k in ["id", "title", "description", "icon", "order"]:
            assert k in s


def test_get_faqs():
    r = requests.get(f"{API}/faqs")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 6
    for f in data:
        for k in ["id", "question", "answer", "order"]:
            assert k in f


def test_get_gallery():
    r = requests.get(f"{API}/gallery")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 4
    for g in data:
        for k in ["id", "title", "location", "before", "after", "order"]:
            assert k in g


def test_get_testimonials():
    r = requests.get(f"{API}/testimonials")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 4
    for t in data:
        for k in ["id", "name", "location", "rating", "text", "date", "order"]:
            assert k in t


# ---------------- Leads ----------------
def test_create_lead_valid():
    payload = {
        "name": "TEST User",
        "phone": "555-123-4567",
        "email": "TEST_lead@example.com",
        "address": "123 Test St, Miami FL",
        "issue": "Leak in living room after storm",
    }
    r = requests.post(f"{API}/leads", json=payload)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["id"] and data["status"] == "new" and data["created_at"]
    assert data["name"] == "TEST User"
    assert data["email"] == "test_lead@example.com"


def test_create_lead_invalid_email():
    r = requests.post(f"{API}/leads", json={
        "name": "Bad", "phone": "1234567", "email": "not-an-email",
        "address": "Somewhere", "issue": "issue text"
    })
    assert r.status_code == 422


def test_create_lead_missing_fields():
    r = requests.post(f"{API}/leads", json={"name": "Only"})
    assert r.status_code == 422


# ---------------- Admin auth ----------------
def test_admin_login_success(token):
    assert isinstance(token, str) and len(token) > 20


def test_admin_login_wrong_password():
    r = requests.post(f"{API}/admin/login", json={"email": ADMIN_EMAIL, "password": "wrong"})
    assert r.status_code == 401


def test_admin_me_valid(auth_headers):
    r = requests.get(f"{API}/admin/me", headers=auth_headers)
    assert r.status_code == 200
    assert r.json()["email"].lower() == ADMIN_EMAIL.lower()


def test_admin_me_no_token():
    r = requests.get(f"{API}/admin/me")
    assert r.status_code in (401, 403)


def test_admin_me_invalid_token():
    r = requests.get(f"{API}/admin/me", headers={"Authorization": "Bearer invalid.token.here"})
    assert r.status_code == 401


# ---------------- Admin leads ----------------
def test_admin_leads_list_and_update_delete(auth_headers):
    # Create a lead first
    payload = {
        "name": "TEST Update Lead", "phone": "5551112222",
        "email": "TEST_update@example.com", "address": "1 Way", "issue": "Test issue for update"
    }
    lead = requests.post(f"{API}/leads", json=payload).json()
    lead_id = lead["id"]

    # List
    r = requests.get(f"{API}/admin/leads", headers=auth_headers)
    assert r.status_code == 200
    leads = r.json()
    assert any(l["id"] == lead_id for l in leads)
    # sorted desc
    dates = [l["created_at"] for l in leads]
    assert dates == sorted(dates, reverse=True)

    # Update status
    r = requests.patch(f"{API}/admin/leads/{lead_id}", headers=auth_headers, json={"status": "contacted"})
    assert r.status_code == 200

    # Invalid status
    r = requests.patch(f"{API}/admin/leads/{lead_id}", headers=auth_headers, json={"status": "bogus"})
    assert r.status_code == 400

    # Nonexistent
    r = requests.patch(f"{API}/admin/leads/{uuid.uuid4()}", headers=auth_headers, json={"status": "won"})
    assert r.status_code == 404

    # Delete
    r = requests.delete(f"{API}/admin/leads/{lead_id}", headers=auth_headers)
    assert r.status_code == 200
    r = requests.delete(f"{API}/admin/leads/{lead_id}", headers=auth_headers)
    assert r.status_code == 404


def test_admin_leads_requires_auth():
    r = requests.get(f"{API}/admin/leads")
    assert r.status_code in (401, 403)


# ---------------- Services CRUD ----------------
def test_admin_services_crud(auth_headers):
    payload = {"title": "TEST Service", "description": "desc", "icon": "star", "order": 99}
    r = requests.post(f"{API}/admin/services", headers=auth_headers, json=payload)
    assert r.status_code == 200
    sid = r.json()["id"]

    r = requests.put(f"{API}/admin/services/{sid}", headers=auth_headers,
                     json={"title": "TEST Updated", "description": "d2", "icon": "s2", "order": 100})
    assert r.status_code == 200 and r.json()["title"] == "TEST Updated"

    r = requests.delete(f"{API}/admin/services/{sid}", headers=auth_headers)
    assert r.status_code == 200

    # unauthenticated
    r = requests.post(f"{API}/admin/services", json=payload)
    assert r.status_code in (401, 403)


# ---------------- FAQs CRUD ----------------
def test_admin_faqs_crud(auth_headers):
    payload = {"question": "TEST Q?", "answer": "A", "order": 99}
    r = requests.post(f"{API}/admin/faqs", headers=auth_headers, json=payload)
    assert r.status_code == 200
    fid = r.json()["id"]

    r = requests.put(f"{API}/admin/faqs/{fid}", headers=auth_headers,
                     json={"question": "TEST Q2?", "answer": "A2", "order": 100})
    assert r.status_code == 200

    r = requests.delete(f"{API}/admin/faqs/{fid}", headers=auth_headers)
    assert r.status_code == 200

    r = requests.post(f"{API}/admin/faqs", json=payload)
    assert r.status_code in (401, 403)


# ---------------- Gallery CRUD ----------------
def test_admin_gallery_crud(auth_headers):
    payload = {"title": "TEST G", "location": "Loc", "before": "http://x/b.jpg", "after": "http://x/a.jpg", "order": 99}
    r = requests.post(f"{API}/admin/gallery", headers=auth_headers, json=payload)
    assert r.status_code == 200
    gid = r.json()["id"]

    r = requests.put(f"{API}/admin/gallery/{gid}", headers=auth_headers,
                     json={"title": "TEST G2", "location": "Loc2", "before": "http://x/b2.jpg", "after": "http://x/a2.jpg", "order": 100})
    assert r.status_code == 200

    r = requests.delete(f"{API}/admin/gallery/{gid}", headers=auth_headers)
    assert r.status_code == 200

    r = requests.post(f"{API}/admin/gallery", json=payload)
    assert r.status_code in (401, 403)
