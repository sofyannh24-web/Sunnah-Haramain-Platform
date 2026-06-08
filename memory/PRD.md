# Sunnah Haramain Booking — PRD

## Vision
Mobile booking app (Expo / React Native) untuk jamaah Umroh/Haji Indonesia,
travel agent (PIHK/PPIU/agen reseller) dan admin. Mirip Booking.com, fokus
hotel di Makkah/Madinah + paket Land Arrangement / Handling / Transport,
dengan **Dynamic Package Builder** sebagai fitur unggulan.

## Roles (manual switcher, no auth)
- **Customer / Jamaah** — cari hotel, paket, booking via WhatsApp.
- **Travel Agent** — dashboard manage booking, jamaah, invoice.
- **Admin** — manage hotel stats, approval booking, customer overview.

User dapat berpindah peran via **Profile → Mode Pengguna**.

## Core Features
### Hotel
- Search & filter (kota Makkah/Madinah, bintang 3/4/5, jarak ke Haram/Nabawi, sort).
- Detail hotel (gallery, deskripsi, fasilitas, room types, mock map, kebijakan, review).
- Book Now → buka WhatsApp `+966591341458` dengan pesan pre-filled.

### Packages
- Land Arrangement / Handling / Transport (10 paket seed).
- Detail paket dengan pax counter & total kalkulasi otomatis.
- **Dynamic Package Builder** — pilih hotel + transport + handling + muthawwif
  → POST `/api/dynamic-package` → quotation breakdown → konfirmasi WhatsApp.

### Travel & Admin Dashboard
- Bento metrics (booking, jamaah, revenue paid, unpaid).
- Add jamaah (nama + passport).
- Admin approval/cancel booking → invoice auto-update.

### Wallet, Promo, Membership
- Wallet SAR deposit (mock) + mutasi history.
- Promo & voucher cards (EARLY15 / FLASH320 / GOLD5).
- Membership tier Silver / Gold / Platinum (display only).

## Tech
- Frontend: Expo Router, React Native, TypeScript, Ionicons, safe-area-context.
- Backend: FastAPI + MongoDB (Motor), auto-seed 97 hotel + 10 paket + 3 promo on startup.
- WhatsApp deep link untuk konfirmasi booking (no payment gateway in MVP).

## Hotel Seed
- Makkah ★5: 11 hotel (Clock Royal Tower, Swissôtel, Pullman, dll.)
- Makkah ★4: 14 hotel
- Makkah ★3: 8 hotel
- Madinah ★5: 12 hotel (Mövenpick, Pullman, Sofitel, dll.)
- Madinah ★4: 13 hotel
- Madinah ★3: 39 hotel

## Out of Scope (MVP)
Auth, payment gateway, Google Maps real, push notification, real chat,
PDF generation (quotation di-render in-app + dikirim via WhatsApp text).
