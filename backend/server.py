"""Sunnah Haramain Booking - FastAPI backend.

Provides hotel search, package catalog, bookings, wallet, jamaah, invoices,
reviews and admin endpoints. Data is seeded into MongoDB on startup.
"""
from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Literal
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Sunnah Haramain Booking API")
api_router = APIRouter(prefix="/api")

WHATSAPP_NUMBER = "966591341458"

# ---------- helpers ----------
def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id() -> str:
    return str(uuid.uuid4())


# ---------- models ----------
class Hotel(BaseModel):
    id: str
    name: str
    city: Literal["Makkah", "Madinah"]
    stars: int
    rating: float
    review_count: int
    distance_m: int  # meters to Haram/Nabawi
    price_per_night: int  # SAR
    promo: Optional[str] = None
    images: List[str]
    description: str
    facilities: List[str]
    rooms: List[dict]
    policies: List[str]
    coordinates: dict  # {lat, lng}


class Package(BaseModel):
    id: str
    type: Literal["land_arrangement", "handling", "transport"]
    title: str
    subtitle: str
    duration_days: Optional[int] = None
    cities: List[str] = []
    stars: Optional[int] = None
    inclusions: List[str]
    price_per_pax: int  # SAR
    image: str
    description: str


class BookingCreate(BaseModel):
    user_id: str
    item_type: Literal["hotel", "package", "dynamic"]
    item_id: str
    item_name: str
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    rooms: int = 1
    guests: int = 1
    total_price: int
    notes: Optional[str] = None


class Booking(BookingCreate):
    id: str
    status: Literal["pending", "confirmed", "cancelled", "completed"] = "pending"
    created_at: str


class WalletTopUp(BaseModel):
    user_id: str
    amount: int


class WalletMutation(BaseModel):
    id: str
    user_id: str
    type: Literal["deposit", "payment", "refund"]
    amount: int
    note: str
    created_at: str


class JamaahCreate(BaseModel):
    user_id: str
    name: str
    passport: str
    visa_status: Literal["pending", "issued", "expired"] = "pending"
    voucher: Optional[str] = None


class Jamaah(JamaahCreate):
    id: str
    created_at: str


class ReviewCreate(BaseModel):
    user_id: str
    hotel_id: str
    rating: int
    comment: str
    photos: List[str] = []


class Review(ReviewCreate):
    id: str
    created_at: str


class DynamicPackageRequest(BaseModel):
    user_id: str
    hotel_id: Optional[str] = None
    transport_id: Optional[str] = None
    handling_id: Optional[str] = None
    muthawwif: bool = False
    days: int = 9
    pax: int = 4


# ---------- seed data ----------
HOTEL_IMAGES_MAKKAH = [
    "https://images.unsplash.com/photo-1627728734379-a5f8c099763e?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1592326871020-04f58c1a52f3?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1513072064285-240f87fa81e8?auto=format&fit=crop&w=1200&q=80",
]
HOTEL_IMAGES_MADINAH = [
    "https://images.unsplash.com/photo-1605976528013-638e49b6599f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1646424857576-2a66db82a65c?auto=format&fit=crop&w=1200&q=80",
]
ROOM_IMG = "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80"
BUS_IMG = "https://images.unsplash.com/photo-1605068263928-dc295689add1?auto=format&fit=crop&w=1200&q=80"
SEED_VERSION = "2026-06-08-gold-v4-rooms"

# Per-hotel overrides: name → { cover image + room pricing in SAR/night, FB Far East}
HOTEL_OVERRIDES: dict[str, dict] = {
    "Makkah Clock Royal Tower, A Fairmont Hotel": {
        "image": "https://customer-assets.emergentagent.com/job_hajj-hotel-hub/artifacts/s4gtd0gb_IMG_0147.jpeg",
        "rooms": [
            {"type": "Double FB Far East", "price": 1580, "capacity": 2},
            {"type": "Triple FB Far East", "price": 1900, "capacity": 3},
            {"type": "Quad FB Far East", "price": 2240, "capacity": 4},
        ],
    },
    "Swissôtel Makkah": {
        "image": "https://customer-assets.emergentagent.com/job_hajj-hotel-hub/artifacts/ajfvkh13_IMG_0148.jpeg",
        "rooms": [
            {"type": "Double FB Far East", "price": 1400, "capacity": 2},
            {"type": "Triple FB Far East", "price": 1700, "capacity": 3},
            {"type": "Quad FB Far East", "price": 2000, "capacity": 4},
        ],
    },
    "Swissôtel Al Maqam Makkah": {
        "image": "https://customer-assets.emergentagent.com/job_hajj-hotel-hub/artifacts/s2219o9o_IMG_0149.jpeg",
        "rooms": [
            {"type": "Double FB Far East", "price": 1380, "capacity": 2},
            {"type": "Triple FB Far East", "price": 1680, "capacity": 3},
            {"type": "Quad FB Far East", "price": 1980, "capacity": 4},
        ],
    },
    "Pullman ZamZam Makkah": {
        "image": "https://customer-assets.emergentagent.com/job_hajj-hotel-hub/artifacts/7o5zv163_IMG_0150.jpeg",
        "rooms": [
            {"type": "Double FB Far East", "price": 1300, "capacity": 2},
            {"type": "Triple FB Far East", "price": 1550, "capacity": 3},
            {"type": "Quad FB Far East", "price": 1800, "capacity": 4},
        ],
    },
    "Conrad Makkah": {
        "image": "https://customer-assets.emergentagent.com/job_hajj-hotel-hub/artifacts/dfdgkiiw_IMG_0151.jpeg",
        "rooms": [
            {"type": "Double FB Far East", "price": 1100, "capacity": 2},
            {"type": "Triple FB Far East", "price": 1300, "capacity": 3},
            {"type": "Quad FB Far East", "price": 1600, "capacity": 4},
        ],
    },
}

MAKKAH_5 = [
    "Makkah Clock Royal Tower, A Fairmont Hotel",
    "Swissôtel Makkah",
    "Swissôtel Al Maqam Makkah",
    "Pullman ZamZam Makkah",
    "Conrad Makkah",
    "Hilton Suites Makkah",
    "Jabal Omar Hyatt Regency Makkah",
    "Makkah Hotel",
    "Makkah Towers",
    "Anjum Makkah Hotel",
    "Address Jabal Omar Makkah",
]
MAKKAH_4 = [
    "Elaf Kinda Hotel",
    "Emaar Grand Hotel",
    "Al Kiswah Towers Hotel",
    "Grand Al Massa",
    "Al Massa Dar Fayzeen",
    "Maysan Al Maqam",
    "Prestige Hotel",
    "Maysan Al Mashaer",
    "Makarem Ajyad",
    "Le Meridien Towers Makkah",
    "Olayan Ajyad",
    "Azka Al Safa",
    "Azka Al Maqam",
    "Elaf Al Bait",
]
MAKKAH_3 = [
    "Nada Ajyad",
    "Waha Ajyad",
    "Mather Al Eiman",
    "Snood Ajyad",
    "Sawaed Al Khair",
    "Barakah Mawaddah",
    "Fouad Tower",
    "Sunrise Hotel",
]
MADINAH_5 = [
    "Anwar Al Madinah Mövenpick Hotel",
    "Pullman ZamZam Madinah",
    "Sofitel Shahd Al Madinah",
    "Madinah Hilton",
    "Dar Al Taqwa Hotel",
    "InterContinental Dar Al Iman Madinah",
    "Millenium Taiba",
    "Millenium Al Aqeeq",
    "Dar Al Eiman Al Haram",
    "Ruve Hotel",
    "Muna Karim Hotel",
    "Grand Plaza Badr Maqam",
]
MADINAH_4 = [
    "Saja Al Madinah",
    "Rua Al Hijrah Hotel",
    "Frontel Al Harithia",
    "Deyar Al Eiman",
    "Odst Al Madinah",
    "Jiwar Al Saha",
    "Sanabel Madinah",
    "Royal Andalus Suites",
    "Grand Plaza Madinah",
    "Anshar Golden Tulip",
    "Abraj Tabah",
    "Safwat Al Madinah",
    "Arkan Al Manar",
]
MADINAH_3 = [
    "Qasr Anshar Golden Tulip", "Kayan International", "Dar Al Naem", "Rua International",
    "Arkan Golden", "Odst Madinah", "Marsha Hotel", "Durrat Al Madinah", "Durrat Al Eiman",
    "Zowar International", "Royal Al Madinah", "Rose Holiday i2", "Rose Holiday i1",
    "Wardat Al Rayan", "Wardat Al Saadah", "Sama Al Masi", "Manazel Al Taqwa",
    "Jawharat Rasheed", "Nada Al Salam", "Manazel Al Falah", "Mirage Al Salam",
    "Mokhtara Golden", "Ruaa Al Diyafah", "Roaa Grand", "Andalus Golden",
    "Andalus Dar Salam", "Triple One", "Sedrat Al Madinah", "Madinah Stars",
    "Arjwan Saadah", "Guest Time", "Diyar Al Salam", "Taiba Hills", "Amjad Salam",
    "Manazel Rahma", "Bara Taiba", "Huda Taiba", "Nusk Al Eiman", "Manazel Al Salafiyah",
]

FACILITIES_5 = ["Free WiFi", "Sarapan Halal", "Shuttle ke Haram", "Family Room", "Laundry", "Spa", "Gym", "Mushola"]
FACILITIES_4 = ["Free WiFi", "Sarapan", "Shuttle Hotel", "Family Room", "Laundry", "Mushola"]
FACILITIES_3 = ["Free WiFi", "Sarapan", "Mushola", "Laundry"]
POLICIES = [
    "Check-in: 14:00 / Check-out: 12:00",
    "Pembatalan gratis 7 hari sebelum check-in",
    "Hotel ramah keluarga & jamaah",
    "ID/Passport wajib saat check-in",
]


def build_hotel(name: str, city: str, stars: int, idx: int) -> dict:
    base_price = {5: 1200, 4: 700, 3: 380}[stars]
    distance = {5: 80, 4: 320, 3: 700}[stars] + (idx * 25)
    rating = round(min(4.95, 3.8 + (stars - 3) * 0.4 + (idx % 3) * 0.05), 2)
    reviews = 120 + idx * 37 + stars * 80
    pool = HOTEL_IMAGES_MAKKAH if city == "Makkah" else HOTEL_IMAGES_MADINAH
    primary = pool[idx % len(pool)]
    secondary = pool[(idx + 2) % len(pool)]
    tertiary = pool[(idx + 4) % len(pool)]

    override = HOTEL_OVERRIDES.get(name)
    if override:
        # Real hotel photo leads the gallery, then two generic shots for variety.
        primary = override["image"]
        rooms = [
            {**r, "image": override["image"]} for r in override["rooms"]
        ]
        price_per_night = min(r["price"] for r in override["rooms"])
    else:
        rooms = [
            {"type": "Quad Room", "price": base_price, "capacity": 4, "image": ROOM_IMG},
            {"type": "Triple Room", "price": int(base_price * 1.15), "capacity": 3, "image": ROOM_IMG},
            {"type": "Double Room", "price": int(base_price * 1.4), "capacity": 2, "image": ROOM_IMG},
        ]
        price_per_night = base_price + idx * 18

    images = [primary, secondary, tertiary]
    fac = {5: FACILITIES_5, 4: FACILITIES_4, 3: FACILITIES_3}[stars]
    promo = None
    if idx % 5 == 0:
        promo = "Early Bird -15%"
    elif idx % 7 == 0:
        promo = "Flash Sale -10%"
    coords = {"lat": 21.4225 if city == "Makkah" else 24.4672,
              "lng": 39.8262 if city == "Makkah" else 39.6111}
    landmark = "Masjidil Haram" if city == "Makkah" else "Masjid Nabawi"
    return {
        "id": new_id(),
        "name": name,
        "city": city,
        "stars": stars,
        "rating": rating,
        "review_count": reviews,
        "distance_m": distance,
        "price_per_night": price_per_night,
        "promo": promo,
        "images": images,
        "description": (
            f"{name} adalah hotel bintang {stars} di {city}, hanya "
            f"{distance} meter dari {landmark}. Lokasi strategis dan "
            f"pelayanan ramah jamaah Indonesia."
        ),
        "facilities": fac,
        "rooms": rooms,
        "policies": POLICIES,
        "coordinates": coords,
    }


def seed_packages() -> list:
    return [
        # Land arrangement
        {
            "id": new_id(), "type": "land_arrangement",
            "title": "LA 9 Hari Reguler",
            "subtitle": "Makkah 4 mlm • Madinah 3 mlm • Bus VIP",
            "duration_days": 9, "cities": ["Makkah", "Madinah"], "stars": 3,
            "inclusions": ["Hotel ★3", "Bus VIP", "Handling Bandara", "Muthawwif"],
            "price_per_pax": 7200,
            "image": HOTEL_IMAGES_MAKKAH[0],
            "description": "Land arrangement 9 hari hotel bintang 3 untuk grup hemat.",
        },
        {
            "id": new_id(), "type": "land_arrangement",
            "title": "LA 9 Hari VIP",
            "subtitle": "Makkah 4 mlm • Madinah 3 mlm • Hotel ★5",
            "duration_days": 9, "cities": ["Makkah", "Madinah"], "stars": 5,
            "inclusions": ["Hotel ★5 dekat Haram", "Bus VIP", "Handling", "Muthawwif", "Welcome drink"],
            "price_per_pax": 14500,
            "image": HOTEL_IMAGES_MAKKAH[1],
            "description": "Paket VIP 9 hari hotel bintang 5 dekat Haram & Nabawi.",
        },
        {
            "id": new_id(), "type": "land_arrangement",
            "title": "LA 12 Hari Premium",
            "subtitle": "Makkah 5 mlm • Madinah 4 mlm • Hotel ★4",
            "duration_days": 12, "cities": ["Makkah", "Madinah"], "stars": 4,
            "inclusions": ["Hotel ★4", "Bus VIP", "Handling Bandara", "Muthawwif Senior"],
            "price_per_pax": 11200,
            "image": HOTEL_IMAGES_MADINAH[0],
            "description": "Paket 12 hari hotel bintang 4 untuk pengalaman lebih panjang.",
        },
        # Handling
        {
            "id": new_id(), "type": "handling",
            "title": "Handling Bandara Jeddah",
            "subtitle": "Welcome drink • Porter • VIP Lane",
            "inclusions": ["Welcome drink", "Handling imigrasi", "Porter koper", "VIP lane"],
            "price_per_pax": 250,
            "image": BUS_IMG,
            "description": "Layanan handling penyambutan di bandara Jeddah dengan jalur VIP.",
        },
        {
            "id": new_id(), "type": "handling",
            "title": "Handling Hotel Makkah",
            "subtitle": "Penyambutan bunga • Porter",
            "inclusions": ["Penyambutan bunga", "Porter koper", "Briefing kamar"],
            "price_per_pax": 120,
            "image": HOTEL_IMAGES_MAKKAH[2],
            "description": "Penyambutan jamaah di hotel Makkah dengan kalung bunga & porter.",
        },
        {
            "id": new_id(), "type": "handling",
            "title": "Handling Bandara Madinah",
            "subtitle": "Welcome drink • Porter",
            "inclusions": ["Welcome drink", "Handling imigrasi", "Porter koper"],
            "price_per_pax": 220,
            "image": BUS_IMG,
            "description": "Layanan handling lengkap di bandara Madinah.",
        },
        # Transport
        {
            "id": new_id(), "type": "transport",
            "title": "Hiace VIP (10 seat)",
            "subtitle": "Jeddah → Makkah",
            "inclusions": ["AC", "Driver", "BBM"],
            "price_per_pax": 180,
            "image": BUS_IMG,
            "description": "Hiace VIP kapasitas 10 seat untuk grup kecil.",
        },
        {
            "id": new_id(), "type": "transport",
            "title": "GMC SUV (6 seat)",
            "subtitle": "Madinah → Airport",
            "inclusions": ["AC", "Driver berpengalaman"],
            "price_per_pax": 320,
            "image": BUS_IMG,
            "description": "GMC mewah untuk perjalanan eksklusif.",
        },
        {
            "id": new_id(), "type": "transport",
            "title": "Coaster (25 seat)",
            "subtitle": "Makkah → Madinah",
            "inclusions": ["AC", "Driver", "WiFi"],
            "price_per_pax": 95,
            "image": BUS_IMG,
            "description": "Coaster 25 seat untuk grup medium.",
        },
        {
            "id": new_id(), "type": "transport",
            "title": "Bus 50 Seat",
            "subtitle": "Makkah → Madinah",
            "inclusions": ["AC", "Driver", "WiFi", "Charger"],
            "price_per_pax": 55,
            "image": BUS_IMG,
            "description": "Bus besar untuk grup jamaah hingga 50 orang.",
        },
    ]


PROMOS = [
    {"id": new_id(), "title": "Early Bird Umroh 2026", "subtitle": "Diskon 15% paket LA",
     "code": "EARLY15", "image": HOTEL_IMAGES_MAKKAH[1]},
    {"id": new_id(), "title": "Flash Sale Hotel Makkah", "subtitle": "Mulai SAR 320/malam",
     "code": "FLASH320", "image": HOTEL_IMAGES_MAKKAH[0]},
    {"id": new_id(), "title": "Voucher Travel Gold", "subtitle": "Tambahan diskon 5%",
     "code": "GOLD5", "image": HOTEL_IMAGES_MADINAH[0]},
]


async def ensure_seed():
    meta = await db.meta.find_one({"_id": "seed"})
    if meta and meta.get("version") == SEED_VERSION:
        return
    # Wipe stale collections so the gold/elegant pool replaces the old images.
    await db.hotels.delete_many({})
    await db.packages.delete_many({})
    await db.promos.delete_many({})

    docs = []
    groups = [
        (MAKKAH_5, "Makkah", 5),
        (MAKKAH_4, "Makkah", 4),
        (MAKKAH_3, "Makkah", 3),
        (MADINAH_5, "Madinah", 5),
        (MADINAH_4, "Madinah", 4),
        (MADINAH_3, "Madinah", 3),
    ]
    for names, city, stars in groups:
        for i, name in enumerate(names):
            docs.append(build_hotel(name, city, stars, i))
    await db.hotels.insert_many(docs)
    logging.info("Seeded %s hotels", len(docs))

    await db.packages.insert_many(seed_packages())
    await db.promos.insert_many(PROMOS)
    await db.meta.update_one(
        {"_id": "seed"}, {"$set": {"version": SEED_VERSION}}, upsert=True
    )


# ---------- routes ----------
@api_router.get("/")
async def root():
    return {"message": "Sunnah Haramain Booking API", "whatsapp": WHATSAPP_NUMBER}


@api_router.get("/hotels")
async def list_hotels(
    city: Optional[str] = None,
    stars: Optional[int] = None,
    min_price: Optional[int] = None,
    max_price: Optional[int] = None,
    max_distance: Optional[int] = None,
    facility: Optional[str] = None,
    q: Optional[str] = None,
    sort: Optional[Literal["price_asc", "price_desc", "rating", "distance"]] = "rating",
    limit: int = Query(100, le=300),
):
    query: dict = {}
    if city:
        query["city"] = city
    if stars:
        query["stars"] = stars
    if min_price is not None or max_price is not None:
        query["price_per_night"] = {}
        if min_price is not None:
            query["price_per_night"]["$gte"] = min_price
        if max_price is not None:
            query["price_per_night"]["$lte"] = max_price
    if max_distance is not None:
        query["distance_m"] = {"$lte": max_distance}
    if facility:
        query["facilities"] = facility
    if q:
        query["name"] = {"$regex": q, "$options": "i"}

    sort_map = {
        "price_asc": [("price_per_night", 1)],
        "price_desc": [("price_per_night", -1)],
        "rating": [("rating", -1)],
        "distance": [("distance_m", 1)],
    }
    cursor = db.hotels.find(query, {"_id": 0}).sort(sort_map[sort or "rating"]).limit(limit)
    return await cursor.to_list(limit)


@api_router.get("/hotels/{hotel_id}")
async def get_hotel(hotel_id: str):
    doc = await db.hotels.find_one({"id": hotel_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Hotel not found")
    return doc


@api_router.get("/packages")
async def list_packages(type: Optional[str] = None):
    query = {"type": type} if type else {}
    return await db.packages.find(query, {"_id": 0}).to_list(200)


@api_router.get("/packages/{package_id}")
async def get_package(package_id: str):
    doc = await db.packages.find_one({"id": package_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Package not found")
    return doc


@api_router.get("/promos")
async def list_promos():
    return await db.promos.find({}, {"_id": 0}).to_list(50)


@api_router.post("/bookings", response_model=Booking)
async def create_booking(payload: BookingCreate):
    data = payload.dict()
    booking = Booking(id=new_id(), status="pending", created_at=now_iso(), **data)
    await db.bookings.insert_one(booking.dict())
    # generate invoice
    invoice = {
        "id": new_id(),
        "user_id": payload.user_id,
        "booking_id": booking.id,
        "amount": payload.total_price,
        "status": "unpaid",
        "created_at": now_iso(),
        "item_name": payload.item_name,
    }
    await db.invoices.insert_one(invoice)
    return booking


@api_router.get("/bookings")
async def list_bookings(user_id: str, status: Optional[str] = None):
    query: dict = {"user_id": user_id}
    if status:
        query["status"] = status
    cursor = db.bookings.find(query, {"_id": 0}).sort("created_at", -1)
    return await cursor.to_list(200)


@api_router.patch("/bookings/{booking_id}")
async def update_booking(booking_id: str, status: str):
    res = await db.bookings.update_one({"id": booking_id}, {"$set": {"status": status}})
    if res.matched_count == 0:
        raise HTTPException(404, "Booking not found")
    if status == "confirmed":
        await db.invoices.update_one({"booking_id": booking_id}, {"$set": {"status": "paid"}})
    return {"ok": True}


@api_router.get("/wallet/{user_id}")
async def get_wallet(user_id: str):
    wallet = await db.wallets.find_one({"user_id": user_id}, {"_id": 0})
    if not wallet:
        wallet = {"user_id": user_id, "balance": 0, "currency": "SAR"}
        await db.wallets.insert_one(dict(wallet))
    mutations = await db.wallet_mutations.find(
        {"user_id": user_id}, {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return {"wallet": wallet, "mutations": mutations}


@api_router.post("/wallet/deposit")
async def deposit_wallet(payload: WalletTopUp):
    await db.wallets.update_one(
        {"user_id": payload.user_id},
        {"$inc": {"balance": payload.amount},
         "$setOnInsert": {"user_id": payload.user_id, "currency": "SAR"}},
        upsert=True,
    )
    mut = {
        "id": new_id(),
        "user_id": payload.user_id,
        "type": "deposit",
        "amount": payload.amount,
        "note": "Top up wallet",
        "created_at": now_iso(),
    }
    await db.wallet_mutations.insert_one(dict(mut))
    return {"ok": True, "mutation": mut}


@api_router.post("/jamaah", response_model=Jamaah)
async def add_jamaah(payload: JamaahCreate):
    j = Jamaah(id=new_id(), created_at=now_iso(), **payload.dict())
    await db.jamaah.insert_one(j.dict())
    return j


@api_router.get("/jamaah")
async def list_jamaah(user_id: str):
    return await db.jamaah.find({"user_id": user_id}, {"_id": 0}).to_list(500)


@api_router.get("/invoices")
async def list_invoices(user_id: str, status: Optional[str] = None):
    q: dict = {"user_id": user_id}
    if status:
        q["status"] = status
    return await db.invoices.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)


@api_router.post("/reviews", response_model=Review)
async def create_review(payload: ReviewCreate):
    r = Review(id=new_id(), created_at=now_iso(), **payload.dict())
    await db.reviews.insert_one(r.dict())
    return r


@api_router.get("/reviews")
async def list_reviews(hotel_id: str):
    return await db.reviews.find({"hotel_id": hotel_id}, {"_id": 0}).sort("created_at", -1).to_list(100)


@api_router.post("/dynamic-package")
async def calc_dynamic_package(req: DynamicPackageRequest):
    total = 0
    breakdown: list = []
    if req.hotel_id:
        hotel = await db.hotels.find_one({"id": req.hotel_id}, {"_id": 0})
        if hotel:
            sub = hotel["price_per_night"] * req.days
            total += sub
            breakdown.append({"label": f"Hotel {hotel['name']} ({req.days} mlm)", "amount": sub})
    if req.transport_id:
        t = await db.packages.find_one({"id": req.transport_id}, {"_id": 0})
        if t:
            sub = t["price_per_pax"] * req.pax
            total += sub
            breakdown.append({"label": f"Transport {t['title']} ({req.pax} pax)", "amount": sub})
    if req.handling_id:
        h = await db.packages.find_one({"id": req.handling_id}, {"_id": 0})
        if h:
            sub = h["price_per_pax"] * req.pax
            total += sub
            breakdown.append({"label": f"Handling {h['title']} ({req.pax} pax)", "amount": sub})
    if req.muthawwif:
        sub = 150 * req.pax
        total += sub
        breakdown.append({"label": f"Muthawwif ({req.pax} pax)", "amount": sub})
    quotation = {
        "id": new_id(),
        "user_id": req.user_id,
        "breakdown": breakdown,
        "total": total,
        "per_pax": int(total / req.pax) if req.pax else total,
        "days": req.days,
        "pax": req.pax,
        "created_at": now_iso(),
    }
    await db.quotations.insert_one(dict(quotation))
    return quotation


@api_router.get("/admin/stats")
async def admin_stats():
    return {
        "hotels": await db.hotels.count_documents({}),
        "packages": await db.packages.count_documents({}),
        "bookings": await db.bookings.count_documents({}),
        "pending_bookings": await db.bookings.count_documents({"status": "pending"}),
        "confirmed_bookings": await db.bookings.count_documents({"status": "confirmed"}),
        "users": len(await db.bookings.distinct("user_id")),
        "invoices_unpaid": await db.invoices.count_documents({"status": "unpaid"}),
        "invoices_paid": await db.invoices.count_documents({"status": "paid"}),
    }


@api_router.get("/admin/bookings")
async def admin_bookings(status: Optional[str] = None):
    q = {"status": status} if status else {}
    return await db.bookings.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)


@api_router.get("/admin/customers")
async def admin_customers():
    user_ids = await db.bookings.distinct("user_id")
    out = []
    for uid in user_ids:
        bookings = await db.bookings.count_documents({"user_id": uid})
        out.append({"user_id": uid, "bookings": bookings})
    return out


# ---------- app setup ----------
app.include_router(api_router)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def on_startup():
    await ensure_seed()
    logger.info("Sunnah Haramain Booking ready.")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
