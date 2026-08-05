"""
Florida Premier Roofing - Backend Server
Handles lead submissions, dynamic content, admin auth, and email notifications.
"""
import os
import io
import csv
import base64
import logging
import httpx
import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Depends, APIRouter, status, UploadFile, File, Request, Response, Cookie
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import jwt

load_dotenv()

# =============================================================================
# CONFIGURATION
# =============================================================================
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "*")

EMAIL_BASE_URL = "https://integrations.emergentagent.com"
EMAIL_KEY = os.environ["EMERGENT_EMAIL_KEY"]
EMAIL_FROM_NAME = os.environ["EMAIL_FROM_NAME"]
OWNER_EMAIL = os.environ["OWNER_EMAIL"]

ADMIN_EMAIL = os.environ["ADMIN_EMAIL"]
ADMIN_PASSWORD = os.environ["ADMIN_PASSWORD"]
JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = 24

# Emergent Google Auth
EMERGENT_AUTH_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"
ADMIN_EMAILS = set(
    e.strip().lower() for e in os.environ.get("ADMIN_EMAILS", ADMIN_EMAIL).split(",") if e.strip()
)
SESSION_EXPIRY_DAYS = 7

# =============================================================================
# DATABASE
# =============================================================================
client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# Collections
leads_collection = db["leads"]
services_collection = db["services"]
faqs_collection = db["faqs"]
gallery_collection = db["gallery"]
testimonials_collection = db["testimonials"]
users_collection = db["users"]
sessions_collection = db["user_sessions"]

# =============================================================================
# MODELS
# =============================================================================
class LeadCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    phone: str = Field(..., min_length=7, max_length=30)
    email: EmailStr
    address: str = Field(..., min_length=3, max_length=300)
    issue: str = Field(..., min_length=3, max_length=2000)
    source: str = Field(default="hero_form")


class LeadNote(BaseModel):
    id: str
    text: str
    created_at: str


class Lead(BaseModel):
    id: str
    name: str
    phone: str
    email: str
    address: str
    issue: str
    source: str
    status: str = "new"
    created_at: str
    notes: List[LeadNote] = Field(default_factory=list)
    next_contact_at: Optional[str] = None


class ServiceModel(BaseModel):
    id: Optional[str] = None
    title: str
    description: str
    icon: str
    order: int = 0


class FAQModel(BaseModel):
    id: Optional[str] = None
    question: str
    answer: str
    order: int = 0


class GalleryItemModel(BaseModel):
    id: Optional[str] = None
    title: str
    location: str
    before: str
    after: str
    order: int = 0


class TestimonialModel(BaseModel):
    id: Optional[str] = None
    name: str
    location: str
    rating: int = Field(default=5, ge=1, le=5)
    text: str
    date: str = ""
    order: int = 0
    approved: bool = True


class TestimonialSubmit(BaseModel):
    """Payload for a public review submission."""
    name: str = Field(..., min_length=2, max_length=100)
    location: str = Field(..., min_length=2, max_length=100)
    rating: int = Field(default=5, ge=1, le=5)
    text: str = Field(..., min_length=10, max_length=2000)


class AdminLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# =============================================================================
# HELPERS
# =============================================================================
def strip_mongo_id(doc: dict) -> dict:
    """Remove Mongo _id from document."""
    if doc and "_id" in doc:
        doc.pop("_id")
    return doc


def create_access_token(email: str) -> str:
    """Create JWT access token."""
    payload = {
        "sub": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRE_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


# NOTE: We intentionally do NOT use FastAPI's HTTPBearer dependency for admin auth,
# because the playbook requires reading the session_token from a cookie as the
# primary source, with Authorization header as fallback.


async def _resolve_session_user(session_token: str) -> Optional[dict]:
    """Look up a Google-auth session by session_token. Returns user dict or None."""
    sess = await sessions_collection.find_one({"session_token": session_token}, {"_id": 0})
    if not sess:
        return None
    # Timezone-aware expiry check
    expires_at = sess.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at and expires_at < datetime.now(timezone.utc):
        return None
    user = await users_collection.find_one({"user_id": sess["user_id"]}, {"_id": 0})
    return user


async def verify_admin(request: Request):
    """
    Verify the caller is an authenticated admin. Accepts:
      1. `session_token` cookie (Emergent Google Auth)
      2. `Authorization: Bearer <session_token>` (Emergent Google Auth fallback)
      3. `Authorization: Bearer <legacy JWT>` (legacy password login)

    For Google sessions, the user's email must be in ADMIN_EMAILS whitelist.
    """
    # 1. Cookie
    session_token = request.cookies.get("session_token")

    # 2. Bearer token (either session_token or legacy JWT)
    auth_header = request.headers.get("authorization", "")
    bearer = None
    if auth_header.lower().startswith("bearer "):
        bearer = auth_header.split(" ", 1)[1].strip()

    # Try Google session first (cookie)
    if session_token:
        user = await _resolve_session_user(session_token)
        if user and user["email"].lower() in ADMIN_EMAILS:
            return user["email"]

    # Then try bearer as session_token
    if bearer:
        user = await _resolve_session_user(bearer)
        if user and user["email"].lower() in ADMIN_EMAILS:
            return user["email"]

        # Fallback: legacy JWT
        try:
            payload = jwt.decode(bearer, JWT_SECRET, algorithms=[JWT_ALGORITHM])
            email = payload.get("sub")
            if email == ADMIN_EMAIL:
                return email
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token expired")
        except jwt.InvalidTokenError:
            pass

    raise HTTPException(status_code=401, detail="Not authenticated as admin")


async def send_email_async(recipient: str, subject: str, html: str, reply_to: Optional[str] = None):
    """Send email via Emergent managed proxy (non-blocking)."""
    payload = {
        "to": [recipient],
        "subject": subject,
        "html": html,
        "from_name": EMAIL_FROM_NAME,
    }
    if reply_to:
        payload["contact_email"] = reply_to
    try:
        async with httpx.AsyncClient(timeout=30) as http_client:
            resp = await http_client.post(
                f"{EMAIL_BASE_URL}/api/v1/email/send",
                headers={"X-Email-Key": EMAIL_KEY},
                json=payload,
            )
        resp.raise_for_status()
        logger.info(f"Email sent to {recipient}: {resp.json().get('id')}")
        return True
    except Exception as e:
        logger.error(f"Email send error: {str(e)}")
        return False


def build_lead_email_html(lead: dict) -> str:
    """Build HTML email for new lead notification."""
    return f"""
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:24px 0;font-family:Arial,sans-serif;">
      <tr><td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#1A1A1A;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background:#FF6A00;padding:24px;text-align:center;">
              <h1 style="color:#fff;margin:0;font-size:24px;">🏠 New Lead Alert</h1>
              <p style="color:#fff;margin:8px 0 0;opacity:0.9;">Florida Premier Roofing</p>
            </td>
          </tr>
          <tr><td style="padding:32px;color:#fff;">
            <p style="font-size:16px;color:#ccc;margin:0 0 24px;">You have a new lead from your website:</p>
            <table width="100%" cellpadding="12" cellspacing="0" style="background:#0F0F0F;border-radius:8px;">
              <tr><td style="color:#FF6A00;font-weight:bold;width:120px;">Name:</td><td style="color:#fff;">{lead['name']}</td></tr>
              <tr><td style="color:#FF6A00;font-weight:bold;">Phone:</td><td style="color:#fff;">{lead['phone']}</td></tr>
              <tr><td style="color:#FF6A00;font-weight:bold;">Email:</td><td style="color:#fff;">{lead['email']}</td></tr>
              <tr><td style="color:#FF6A00;font-weight:bold;">Address:</td><td style="color:#fff;">{lead['address']}</td></tr>
              <tr><td style="color:#FF6A00;font-weight:bold;vertical-align:top;">Issue:</td><td style="color:#fff;">{lead['issue']}</td></tr>
              <tr><td style="color:#FF6A00;font-weight:bold;">Source:</td><td style="color:#fff;">{lead['source']}</td></tr>
              <tr><td style="color:#FF6A00;font-weight:bold;">Received:</td><td style="color:#fff;">{lead['created_at']}</td></tr>
            </table>
            <div style="margin-top:24px;text-align:center;">
              <a href="tel:{lead['phone']}" style="display:inline-block;background:#FF6A00;color:#fff;padding:14px 28px;border-radius:24px;text-decoration:none;font-weight:bold;">Call {lead['name']} Now</a>
            </div>
          </td></tr>
          <tr><td style="background:#0F0F0F;padding:16px;text-align:center;color:#666;font-size:12px;">Sent from Florida Premier Roofing website</td></tr>
        </table>
      </td></tr>
    </table>
    """


# =============================================================================
# SEED DEFAULT DATA
# =============================================================================
async def seed_default_data():
    """Seed default services, FAQs, gallery items, testimonials if empty."""
    # Services
    if await services_collection.count_documents({}) == 0:
        defaults = [
            {"id": str(uuid.uuid4()), "title": "Emergency Roof Repair", "description": "24/7 rapid response for storm damage, leaks, and urgent roofing emergencies. We arrive fast and fix it right.", "icon": "shield-alert", "order": 1},
            {"id": str(uuid.uuid4()), "title": "Roof Replacement", "description": "Complete roof replacement with premium materials. Licensed contractors, lifetime warranty, and financing available.", "icon": "home", "order": 2},
            {"id": str(uuid.uuid4()), "title": "Storm Damage Repair", "description": "Hurricane and storm damage specialists. We work directly with your insurance company for hassle-free claims.", "icon": "cloud-lightning", "order": 3},
            {"id": str(uuid.uuid4()), "title": "Roof Inspection", "description": "Comprehensive roof inspection with detailed report. Identify issues before they become costly problems.", "icon": "search", "order": 4},
            {"id": str(uuid.uuid4()), "title": "Insurance Claim Assistance", "description": "Expert help navigating insurance claims. We document everything and fight for your maximum coverage.", "icon": "file-text", "order": 5},
        ]
        await services_collection.insert_many(defaults)

    # FAQs
    if await faqs_collection.count_documents({}) == 0:
        defaults = [
            {"id": str(uuid.uuid4()), "question": "How quickly can you respond to a roofing emergency?", "answer": "We offer 24/7 emergency roofing services and can typically have a crew on-site within 2 hours for urgent situations like active leaks or storm damage. For standard inspections, we usually schedule within 24-48 hours.", "order": 1},
            {"id": str(uuid.uuid4()), "question": "Do you work with insurance companies?", "answer": "Absolutely! We have extensive experience working with all major insurance providers. We'll document the damage, meet with adjusters, and help you navigate the entire claims process to ensure you receive the maximum coverage you're entitled to.", "order": 2},
            {"id": str(uuid.uuid4()), "question": "What types of roofing materials do you offer?", "answer": "We work with all premium roofing materials including asphalt shingles, metal roofing, tile, and flat roofing systems. During your free inspection, we'll recommend the best materials for your home's architecture, budget, and Florida's climate.", "order": 3},
            {"id": str(uuid.uuid4()), "question": "How long does a typical roof replacement take?", "answer": "Most residential roof replacements are completed in 3-5 days, depending on the size and complexity. We work efficiently while maintaining the highest quality standards. Weather conditions may occasionally extend timelines.", "order": 4},
            {"id": str(uuid.uuid4()), "question": "What kind of warranty do you offer?", "answer": "We provide a comprehensive lifetime warranty on workmanship and manufacturer warranties on materials (typically 25-50 years depending on the product). Our warranty is transferable if you sell your home.", "order": 5},
            {"id": str(uuid.uuid4()), "question": "Do you offer financing options?", "answer": "Yes! We offer flexible financing options including 0% interest plans for qualified customers. We work with multiple lenders to find the best solution for your budget. Ask us about our current promotions.", "order": 6},
        ]
        await faqs_collection.insert_many(defaults)

    # Gallery
    if await gallery_collection.count_documents({}) == 0:
        defaults = [
            {"id": str(uuid.uuid4()), "title": "Storm Damage Restoration", "location": "Miami, FL", "before": "https://images.unsplash.com/photo-1590856029620-0f23e6b0db59?w=800&q=80", "after": "https://images.unsplash.com/photo-1632778437619-8daaf6fd7b80?w=800&q=80", "order": 1},
            {"id": str(uuid.uuid4()), "title": "Complete Roof Replacement", "location": "Orlando, FL", "before": "https://images.unsplash.com/photo-1604537466608-109fa2f16c3b?w=800&q=80", "after": "https://images.unsplash.com/photo-1513584684374-8bab748fbf90?w=800&q=80", "order": 2},
            {"id": str(uuid.uuid4()), "title": "Shingle Repair & Upgrade", "location": "Tampa, FL", "before": "https://images.unsplash.com/photo-1588880331179-bc9b93a8cb5e?w=800&q=80", "after": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80", "order": 3},
            {"id": str(uuid.uuid4()), "title": "Commercial Re-Roofing", "location": "Jacksonville, FL", "before": "https://images.unsplash.com/photo-1597211833712-5f3fd4d65829?w=800&q=80", "after": "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80", "order": 4},
        ]
        await gallery_collection.insert_many(defaults)

    # Testimonials
    if await testimonials_collection.count_documents({}) == 0:
        defaults = [
            {"id": str(uuid.uuid4()), "name": "Sarah Martinez", "location": "Miami, FL", "rating": 5, "text": "After Hurricane Ian damaged our roof, Florida Premier Roofing responded within hours. They handled everything with our insurance and had us covered in less than a week. Absolutely professional!", "date": "2 weeks ago", "order": 1, "approved": True},
            {"id": str(uuid.uuid4()), "name": "James Thompson", "location": "Orlando, FL", "rating": 5, "text": "Best roofing company in Florida, hands down. They replaced our entire roof in 3 days and the quality is outstanding. The financing options made it affordable too.", "date": "1 month ago", "order": 2, "approved": True},
            {"id": str(uuid.uuid4()), "name": "Maria Rodriguez", "location": "Tampa, FL", "rating": 5, "text": "I called them for a leak and they came out the same day. Fixed the problem quickly and the price was very fair. Will definitely use them again!", "date": "3 weeks ago", "order": 3, "approved": True},
            {"id": str(uuid.uuid4()), "name": "David Chen", "location": "Jacksonville, FL", "rating": 5, "text": "From inspection to completion, the entire process was seamless. The crew was respectful, cleaned up everything, and the new roof looks amazing. Highly recommend!", "date": "2 months ago", "order": 4, "approved": True},
        ]
        await testimonials_collection.insert_many(defaults)

    # One-time migration: mark any legacy testimonials without the `approved` field as approved
    await testimonials_collection.update_many(
        {"approved": {"$exists": False}},
        {"$set": {"approved": True}}
    )

    logger.info("Default data seeded/verified")


# =============================================================================
# LIFESPAN
# =============================================================================
@asynccontextmanager
async def lifespan(app: FastAPI):
    await seed_default_data()
    yield
    client.close()


# =============================================================================
# APP + ROUTER
# =============================================================================
app = FastAPI(title="Florida Premier Roofing API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in CORS_ORIGINS.split(",")] if CORS_ORIGINS != "*" else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_router = APIRouter(prefix="/api")


# ------------------------------------
# HEALTH
# ------------------------------------
@api_router.get("/")
async def root():
    return {"status": "ok", "service": "Florida Premier Roofing API"}


# ------------------------------------
# PUBLIC: SERVICES
# ------------------------------------
@api_router.get("/services", response_model=List[ServiceModel])
async def get_services():
    cursor = services_collection.find({}, {"_id": 0}).sort("order", 1)
    return await cursor.to_list(length=100)


# ------------------------------------
# PUBLIC: FAQS
# ------------------------------------
@api_router.get("/faqs", response_model=List[FAQModel])
async def get_faqs():
    cursor = faqs_collection.find({}, {"_id": 0}).sort("order", 1)
    return await cursor.to_list(length=100)


# ------------------------------------
# PUBLIC: GALLERY
# ------------------------------------
@api_router.get("/gallery", response_model=List[GalleryItemModel])
async def get_gallery():
    cursor = gallery_collection.find({}, {"_id": 0}).sort("order", 1)
    return await cursor.to_list(length=100)


# ------------------------------------
# PUBLIC: TESTIMONIALS
# ------------------------------------
@api_router.get("/testimonials", response_model=List[TestimonialModel])
async def get_testimonials():
    # Only return approved reviews on the public site
    cursor = testimonials_collection.find({"approved": True}, {"_id": 0}).sort("order", 1)
    return await cursor.to_list(length=100)


@api_router.post("/testimonials", response_model=TestimonialModel, status_code=201)
async def submit_testimonial(payload: TestimonialSubmit):
    """Public endpoint for customers to submit a review. Starts as unapproved."""
    doc = {
        "id": str(uuid.uuid4()),
        "name": payload.name.strip(),
        "location": payload.location.strip(),
        "rating": payload.rating,
        "text": payload.text.strip(),
        "date": datetime.now(timezone.utc).strftime("%b %d, %Y"),
        "order": 999,  # New reviews go to end until admin reorders
        "approved": False,
    }
    await testimonials_collection.insert_one(doc.copy())
    return TestimonialModel(**doc)


# ------------------------------------
# PUBLIC: LEAD SUBMISSION
# ------------------------------------
@api_router.post("/leads", response_model=Lead)
async def create_lead(payload: LeadCreate):
    lead_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        "id": lead_id,
        "name": payload.name.strip(),
        "phone": payload.phone.strip(),
        "email": payload.email.lower().strip(),
        "address": payload.address.strip(),
        "issue": payload.issue.strip(),
        "source": payload.source,
        "status": "new",
        "created_at": now,
        "notes": [],
        "next_contact_at": None,
    }
    await leads_collection.insert_one(doc.copy())

    # Send email notification (non-blocking, don't fail lead if email fails)
    try:
        await send_email_async(
            recipient=OWNER_EMAIL,
            subject=f"🏠 New Lead: {doc['name']} - {doc['issue'][:50]}",
            html=build_lead_email_html(doc),
            reply_to=doc["email"],
        )
    except Exception as e:
        logger.error(f"Failed to send lead notification email: {e}")

    return Lead(**doc)


# ------------------------------------
# ADMIN: AUTH
# ------------------------------------
@api_router.post("/admin/login", response_model=TokenResponse)
async def admin_login(payload: AdminLogin):
    if payload.email.lower() != ADMIN_EMAIL.lower() or payload.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(ADMIN_EMAIL)
    return TokenResponse(access_token=token)


@api_router.get("/admin/me")
async def admin_me(email: str = Depends(verify_admin)):
    return {"email": email}


# ------------------------------------
# EMERGENT GOOGLE AUTH
# REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS,
# THIS BREAKS THE AUTH. The frontend derives redirect from window.location.origin.
# ------------------------------------
@api_router.post("/auth/session")
async def auth_process_session(request: Request, response: Response):
    """
    Exchange a session_id (from URL fragment after Google Auth) for a session_token.
    Called by the frontend AuthCallback immediately after redirect.
    """
    session_id = request.headers.get("x-session-id")
    if not session_id:
        # Also accept from JSON body as a fallback
        try:
            body = await request.json()
            session_id = body.get("session_id")
        except Exception:
            session_id = None
    if not session_id:
        raise HTTPException(status_code=400, detail="Missing session_id")

    # Call Emergent Auth service to exchange session_id
    try:
        async with httpx.AsyncClient(timeout=15) as http_client:
            resp = await http_client.get(
                EMERGENT_AUTH_URL,
                headers={"X-Session-ID": session_id}
            )
        resp.raise_for_status()
    except httpx.HTTPStatusError as e:
        logger.error(f"Emergent session-data failed: {e.response.status_code} {e.response.text}")
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    except Exception as e:
        logger.error(f"Emergent session-data error: {e}")
        raise HTTPException(status_code=502, detail="Auth provider unreachable")

    data = resp.json()
    email = (data.get("email") or "").lower().strip()
    name = data.get("name") or ""
    picture = data.get("picture") or ""
    session_token = data.get("session_token")

    if not email or not session_token:
        raise HTTPException(status_code=401, detail="Invalid session data")

    # Upsert user (never create duplicates by email)
    existing_user = await users_collection.find_one({"email": email}, {"_id": 0})
    if existing_user:
        user_id = existing_user["user_id"]
        await users_collection.update_one(
            {"user_id": user_id},
            {"$set": {"name": name, "picture": picture, "updated_at": datetime.now(timezone.utc)}}
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await users_collection.insert_one({
            "user_id": user_id,
            "email": email,
            "name": name,
            "picture": picture,
            "created_at": datetime.now(timezone.utc),
        })

    # Store session (with tz-aware expiry)
    expires_at = datetime.now(timezone.utc) + timedelta(days=SESSION_EXPIRY_DAYS)
    await sessions_collection.update_one(
        {"session_token": session_token},
        {"$set": {
            "user_id": user_id,
            "session_token": session_token,
            "expires_at": expires_at,
            "created_at": datetime.now(timezone.utc),
        }},
        upsert=True,
    )

    # Set httpOnly cookie for cross-site session
    response.set_cookie(
        key="session_token",
        value=session_token,
        max_age=SESSION_EXPIRY_DAYS * 24 * 3600,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
    )

    is_admin = email in ADMIN_EMAILS
    return {
        "user_id": user_id,
        "email": email,
        "name": name,
        "picture": picture,
        "is_admin": is_admin,
    }


@api_router.get("/auth/me")
async def auth_me(request: Request):
    """Return the currently authenticated user, or 401."""
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("authorization", "")
        if auth_header.lower().startswith("bearer "):
            session_token = auth_header.split(" ", 1)[1].strip()

    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    user = await _resolve_session_user(session_token)
    if not user:
        raise HTTPException(status_code=401, detail="Session expired or invalid")

    return {
        "user_id": user["user_id"],
        "email": user["email"],
        "name": user.get("name", ""),
        "picture": user.get("picture", ""),
        "is_admin": user["email"].lower() in ADMIN_EMAILS,
    }


@api_router.post("/auth/logout")
async def auth_logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("authorization", "")
        if auth_header.lower().startswith("bearer "):
            session_token = auth_header.split(" ", 1)[1].strip()
    if session_token:
        await sessions_collection.delete_one({"session_token": session_token})
    response.delete_cookie("session_token", path="/", samesite="none", secure=True)
    return {"status": "success"}


# ------------------------------------
# ADMIN: LEADS
# ------------------------------------
@api_router.get("/admin/leads", response_model=List[Lead])
async def admin_get_leads(email: str = Depends(verify_admin)):
    cursor = leads_collection.find({}, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(length=1000)


@api_router.get("/admin/leads/export")
async def admin_export_leads_csv(email: str = Depends(verify_admin)):
    """Stream all leads as a CSV download."""
    cursor = leads_collection.find({}, {"_id": 0}).sort("created_at", -1)
    leads = await cursor.to_list(length=10000)

    buffer = io.StringIO()
    writer = csv.writer(buffer, quoting=csv.QUOTE_ALL)
    writer.writerow(["ID", "Name", "Phone", "Email", "Address", "Issue", "Source", "Status", "Created At"])
    for lead in leads:
        writer.writerow([
            lead.get("id", ""),
            lead.get("name", ""),
            lead.get("phone", ""),
            lead.get("email", ""),
            lead.get("address", ""),
            lead.get("issue", "").replace("\n", " "),
            lead.get("source", ""),
            lead.get("status", ""),
            lead.get("created_at", ""),
        ])
    buffer.seek(0)

    filename = f"leads_export_{datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')}.csv"
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@api_router.post("/admin/upload/image")
async def admin_upload_image(file: UploadFile = File(...), email: str = Depends(verify_admin)):
    """Accept an image file, return a base64 data-URL for embedding."""
    allowed = {"image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"}
    if file.content_type not in allowed:
        raise HTTPException(status_code=400, detail=f"Unsupported file type. Allowed: {', '.join(allowed)}")

    contents = await file.read()
    # 8 MB cap
    if len(contents) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large. Maximum size: 8 MB.")

    b64 = base64.b64encode(contents).decode("ascii")
    data_url = f"data:{file.content_type};base64,{b64}"
    return {"url": data_url, "size": len(contents), "content_type": file.content_type}


@api_router.patch("/admin/leads/{lead_id}")
async def admin_update_lead_status(lead_id: str, status_update: dict, email: str = Depends(verify_admin)):
    new_status = status_update.get("status")
    if new_status not in ["new", "contacted", "quoted", "won", "lost"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    result = await leads_collection.update_one({"id": lead_id}, {"$set": {"status": new_status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"status": "success"}


@api_router.delete("/admin/leads/{lead_id}")
async def admin_delete_lead(lead_id: str, email: str = Depends(verify_admin)):
    result = await leads_collection.delete_one({"id": lead_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"status": "success"}


class NoteCreate(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)


@api_router.post("/admin/leads/{lead_id}/notes", response_model=Lead)
async def admin_add_lead_note(lead_id: str, payload: NoteCreate, email: str = Depends(verify_admin)):
    note = {
        "id": str(uuid.uuid4()),
        "text": payload.text.strip(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    result = await leads_collection.update_one(
        {"id": lead_id},
        {"$push": {"notes": note}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    doc = await leads_collection.find_one({"id": lead_id}, {"_id": 0})
    # Ensure legacy leads without notes/next_contact_at fields don't break the response
    doc.setdefault("notes", [])
    doc.setdefault("next_contact_at", None)
    return Lead(**doc)


@api_router.delete("/admin/leads/{lead_id}/notes/{note_id}", response_model=Lead)
async def admin_delete_lead_note(lead_id: str, note_id: str, email: str = Depends(verify_admin)):
    result = await leads_collection.update_one(
        {"id": lead_id},
        {"$pull": {"notes": {"id": note_id}}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    doc = await leads_collection.find_one({"id": lead_id}, {"_id": 0})
    doc.setdefault("notes", [])
    doc.setdefault("next_contact_at", None)
    return Lead(**doc)


class NextContactUpdate(BaseModel):
    next_contact_at: Optional[str] = None  # ISO datetime string or None to clear


@api_router.patch("/admin/leads/{lead_id}/next-contact", response_model=Lead)
async def admin_update_next_contact(lead_id: str, payload: NextContactUpdate, email: str = Depends(verify_admin)):
    result = await leads_collection.update_one(
        {"id": lead_id},
        {"$set": {"next_contact_at": payload.next_contact_at}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    doc = await leads_collection.find_one({"id": lead_id}, {"_id": 0})
    doc.setdefault("notes", [])
    doc.setdefault("next_contact_at", None)
    return Lead(**doc)


# ------------------------------------
# ADMIN: SERVICES CRUD
# ------------------------------------
@api_router.post("/admin/services", response_model=ServiceModel)
async def admin_create_service(item: ServiceModel, email: str = Depends(verify_admin)):
    doc = item.model_dump()
    doc["id"] = str(uuid.uuid4())
    await services_collection.insert_one(doc.copy())
    return ServiceModel(**doc)


@api_router.put("/admin/services/{item_id}", response_model=ServiceModel)
async def admin_update_service(item_id: str, item: ServiceModel, email: str = Depends(verify_admin)):
    doc = item.model_dump()
    doc["id"] = item_id
    result = await services_collection.update_one({"id": item_id}, {"$set": doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return ServiceModel(**doc)


@api_router.delete("/admin/services/{item_id}")
async def admin_delete_service(item_id: str, email: str = Depends(verify_admin)):
    result = await services_collection.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"status": "success"}


# ------------------------------------
# ADMIN: FAQS CRUD
# ------------------------------------
@api_router.post("/admin/faqs", response_model=FAQModel)
async def admin_create_faq(item: FAQModel, email: str = Depends(verify_admin)):
    doc = item.model_dump()
    doc["id"] = str(uuid.uuid4())
    await faqs_collection.insert_one(doc.copy())
    return FAQModel(**doc)


@api_router.put("/admin/faqs/{item_id}", response_model=FAQModel)
async def admin_update_faq(item_id: str, item: FAQModel, email: str = Depends(verify_admin)):
    doc = item.model_dump()
    doc["id"] = item_id
    result = await faqs_collection.update_one({"id": item_id}, {"$set": doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return FAQModel(**doc)


@api_router.delete("/admin/faqs/{item_id}")
async def admin_delete_faq(item_id: str, email: str = Depends(verify_admin)):
    result = await faqs_collection.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"status": "success"}


# ------------------------------------
# ADMIN: GALLERY CRUD
# ------------------------------------
@api_router.post("/admin/gallery", response_model=GalleryItemModel)
async def admin_create_gallery(item: GalleryItemModel, email: str = Depends(verify_admin)):
    doc = item.model_dump()
    doc["id"] = str(uuid.uuid4())
    await gallery_collection.insert_one(doc.copy())
    return GalleryItemModel(**doc)


@api_router.put("/admin/gallery/{item_id}", response_model=GalleryItemModel)
async def admin_update_gallery(item_id: str, item: GalleryItemModel, email: str = Depends(verify_admin)):
    doc = item.model_dump()
    doc["id"] = item_id
    result = await gallery_collection.update_one({"id": item_id}, {"$set": doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return GalleryItemModel(**doc)


@api_router.delete("/admin/gallery/{item_id}")
async def admin_delete_gallery(item_id: str, email: str = Depends(verify_admin)):
    result = await gallery_collection.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"status": "success"}


# ------------------------------------
# ADMIN: TESTIMONIALS CRUD + APPROVAL
# ------------------------------------
@api_router.get("/admin/testimonials", response_model=List[TestimonialModel])
async def admin_get_testimonials(email: str = Depends(verify_admin)):
    """Returns ALL testimonials (approved + pending). Sort: pending first, then by order."""
    cursor = testimonials_collection.find({}, {"_id": 0}).sort([("approved", 1), ("order", 1)])
    return await cursor.to_list(length=500)


@api_router.post("/admin/testimonials", response_model=TestimonialModel)
async def admin_create_testimonial(item: TestimonialModel, email: str = Depends(verify_admin)):
    doc = item.model_dump()
    doc["id"] = str(uuid.uuid4())
    if "approved" not in doc:
        doc["approved"] = True  # Admin-created testimonials are approved by default
    await testimonials_collection.insert_one(doc.copy())
    return TestimonialModel(**doc)


@api_router.put("/admin/testimonials/{item_id}", response_model=TestimonialModel)
async def admin_update_testimonial(item_id: str, item: TestimonialModel, email: str = Depends(verify_admin)):
    doc = item.model_dump()
    doc["id"] = item_id
    result = await testimonials_collection.update_one({"id": item_id}, {"$set": doc})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return TestimonialModel(**doc)


class ApprovalUpdate(BaseModel):
    approved: bool


@api_router.patch("/admin/testimonials/{item_id}/approve", response_model=TestimonialModel)
async def admin_approve_testimonial(item_id: str, payload: ApprovalUpdate, email: str = Depends(verify_admin)):
    result = await testimonials_collection.update_one(
        {"id": item_id},
        {"$set": {"approved": payload.approved}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    doc = await testimonials_collection.find_one({"id": item_id}, {"_id": 0})
    return TestimonialModel(**doc)


@api_router.delete("/admin/testimonials/{item_id}")
async def admin_delete_testimonial(item_id: str, email: str = Depends(verify_admin)):
    result = await testimonials_collection.delete_one({"id": item_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"status": "success"}


# Register router
app.include_router(api_router)
