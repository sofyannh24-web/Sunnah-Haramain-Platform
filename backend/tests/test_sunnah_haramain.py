"""Backend regression tests for Sunnah Haramain Booking API.

Covers: hotels, packages, promos, bookings + invoice, wallet, jamaah,
dynamic-package, admin stats/bookings/customers, reviews.
"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("EXPO_PUBLIC_BACKEND_URL", "https://hajj-hotel-hub.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

USER_ID = f"TEST_guest-{uuid.uuid4().hex[:10]}"


@pytest.fixture(scope="module")
def s():
    sess = requests.Session()
    sess.headers.update({"Content-Type": "application/json"})
    return sess


# ---------- hotels ----------
class TestHotels:
    def test_list_hotels_returns_97(self, s):
        r = s.get(f"{API}/hotels", params={"limit": 300})
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        # 11 + 14 + 8 + 12 + 13 + 39 = 97
        assert len(data) == 97, f"expected 97 hotels, got {len(data)}"

    def test_filter_city_makkah(self, s):
        r = s.get(f"{API}/hotels", params={"city": "Makkah", "limit": 300})
        assert r.status_code == 200
        data = r.json()
        assert len(data) > 0
        assert all(h["city"] == "Makkah" for h in data)

    def test_filter_stars_5(self, s):
        r = s.get(f"{API}/hotels", params={"stars": 5, "limit": 300})
        assert r.status_code == 200
        data = r.json()
        assert all(h["stars"] == 5 for h in data)

    def test_filter_max_distance(self, s):
        r = s.get(f"{API}/hotels", params={"max_distance": 300, "limit": 300})
        assert r.status_code == 200
        data = r.json()
        assert all(h["distance_m"] <= 300 for h in data)

    def test_sort_price_asc(self, s):
        r = s.get(f"{API}/hotels", params={"sort": "price_asc", "limit": 50})
        assert r.status_code == 200
        prices = [h["price_per_night"] for h in r.json()]
        assert prices == sorted(prices)

    def test_search_q(self, s):
        r = s.get(f"{API}/hotels", params={"q": "Hilton", "limit": 300})
        assert r.status_code == 200
        data = r.json()
        assert len(data) > 0
        assert all("hilton" in h["name"].lower() for h in data)

    def test_get_single_hotel(self, s):
        first = s.get(f"{API}/hotels", params={"limit": 1}).json()[0]
        r = s.get(f"{API}/hotels/{first['id']}")
        assert r.status_code == 200
        h = r.json()
        for k in ["id", "name", "rooms", "facilities", "coordinates", "policies"]:
            assert k in h
        assert "lat" in h["coordinates"] and "lng" in h["coordinates"]

    def test_get_hotel_404(self, s):
        r = s.get(f"{API}/hotels/does-not-exist")
        assert r.status_code == 404


# ---------- packages ----------
class TestPackages:
    def test_list_all(self, s):
        r = s.get(f"{API}/packages")
        assert r.status_code == 200
        assert len(r.json()) == 10

    @pytest.mark.parametrize("t", ["land_arrangement", "handling", "transport"])
    def test_filter_type(self, s, t):
        r = s.get(f"{API}/packages", params={"type": t})
        assert r.status_code == 200
        data = r.json()
        assert len(data) > 0
        assert all(p["type"] == t for p in data)

    def test_get_single(self, s):
        p = s.get(f"{API}/packages").json()[0]
        r = s.get(f"{API}/packages/{p['id']}")
        assert r.status_code == 200
        assert r.json()["id"] == p["id"]


# ---------- promos ----------
class TestPromos:
    def test_promos(self, s):
        r = s.get(f"{API}/promos")
        assert r.status_code == 200
        data = r.json()
        assert len(data) == 3
        for p in data:
            assert "code" in p and "title" in p


# ---------- bookings + invoice ----------
class TestBookings:
    booking_id = None

    def test_create_booking_creates_invoice(self, s):
        hotel = s.get(f"{API}/hotels", params={"limit": 1}).json()[0]
        payload = {
            "user_id": USER_ID,
            "item_type": "hotel",
            "item_id": hotel["id"],
            "item_name": hotel["name"],
            "rooms": 1,
            "guests": 2,
            "total_price": 1500,
            "notes": "TEST",
        }
        r = s.post(f"{API}/bookings", json=payload)
        assert r.status_code == 200, r.text
        b = r.json()
        assert b["status"] == "pending"
        assert b["total_price"] == 1500
        TestBookings.booking_id = b["id"]

        # verify invoice auto-created and unpaid
        inv = s.get(f"{API}/invoices", params={"user_id": USER_ID}).json()
        assert any(i["booking_id"] == b["id"] and i["status"] == "unpaid" for i in inv)

    def test_list_bookings(self, s):
        r = s.get(f"{API}/bookings", params={"user_id": USER_ID})
        assert r.status_code == 200
        ids = [b["id"] for b in r.json()]
        assert TestBookings.booking_id in ids

    def test_patch_confirm_marks_invoice_paid(self, s):
        assert TestBookings.booking_id
        r = s.patch(f"{API}/bookings/{TestBookings.booking_id}", params={"status": "confirmed"})
        assert r.status_code == 200
        # invoice should be paid
        inv = s.get(f"{API}/invoices", params={"user_id": USER_ID}).json()
        match = [i for i in inv if i["booking_id"] == TestBookings.booking_id]
        assert match and match[0]["status"] == "paid"

    def test_patch_404(self, s):
        r = s.patch(f"{API}/bookings/no-such", params={"status": "confirmed"})
        assert r.status_code == 404


# ---------- wallet ----------
class TestWallet:
    def test_deposit_and_get(self, s):
        r = s.post(f"{API}/wallet/deposit", json={"user_id": USER_ID, "amount": 500})
        assert r.status_code == 200
        r2 = s.post(f"{API}/wallet/deposit", json={"user_id": USER_ID, "amount": 250})
        assert r2.status_code == 200
        w = s.get(f"{API}/wallet/{USER_ID}").json()
        assert w["wallet"]["balance"] == 750
        assert len(w["mutations"]) >= 2
        assert w["mutations"][0]["type"] == "deposit"


# ---------- jamaah ----------
class TestJamaah:
    def test_add_and_list(self, s):
        payload = {"user_id": USER_ID, "name": "TEST Ahmad", "passport": "TEST123"}
        r = s.post(f"{API}/jamaah", json=payload)
        assert r.status_code == 200
        j = r.json()
        assert j["id"]
        lst = s.get(f"{API}/jamaah", params={"user_id": USER_ID}).json()
        assert any(x["id"] == j["id"] for x in lst)


# ---------- dynamic package ----------
class TestDynamicPackage:
    def test_compute(self, s):
        hotel = s.get(f"{API}/hotels", params={"limit": 1, "sort": "price_asc"}).json()[0]
        transport = s.get(f"{API}/packages", params={"type": "transport"}).json()[0]
        handling = s.get(f"{API}/packages", params={"type": "handling"}).json()[0]
        body = {
            "user_id": USER_ID,
            "hotel_id": hotel["id"],
            "transport_id": transport["id"],
            "handling_id": handling["id"],
            "muthawwif": True,
            "days": 5,
            "pax": 4,
        }
        r = s.post(f"{API}/dynamic-package", json=body)
        assert r.status_code == 200
        q = r.json()
        expected = (
            hotel["price_per_night"] * 5
            + transport["price_per_pax"] * 4
            + handling["price_per_pax"] * 4
            + 150 * 4
        )
        assert q["total"] == expected
        assert q["per_pax"] == int(expected / 4)
        assert len(q["breakdown"]) == 4


# ---------- reviews ----------
class TestReviews:
    def test_create_and_list(self, s):
        hotel = s.get(f"{API}/hotels", params={"limit": 1}).json()[0]
        payload = {"user_id": USER_ID, "hotel_id": hotel["id"], "rating": 5, "comment": "TEST nice"}
        r = s.post(f"{API}/reviews", json=payload)
        assert r.status_code == 200
        lst = s.get(f"{API}/reviews", params={"hotel_id": hotel["id"]}).json()
        assert any(rv["comment"] == "TEST nice" for rv in lst)


# ---------- admin ----------
class TestAdmin:
    def test_stats(self, s):
        r = s.get(f"{API}/admin/stats")
        assert r.status_code == 200
        d = r.json()
        for k in ["hotels", "packages", "bookings", "pending_bookings",
                  "confirmed_bookings", "users", "invoices_unpaid", "invoices_paid"]:
            assert k in d
        assert d["hotels"] == 97
        assert d["packages"] == 10

    def test_admin_bookings(self, s):
        r = s.get(f"{API}/admin/bookings")
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_admin_customers(self, s):
        r = s.get(f"{API}/admin/customers")
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert any(c["user_id"] == USER_ID for c in data)
