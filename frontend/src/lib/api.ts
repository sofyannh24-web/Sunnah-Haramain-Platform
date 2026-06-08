// Backend API client — uses EXPO_PUBLIC_BACKEND_URL with /api prefix.
const BASE = `${process.env.EXPO_PUBLIC_BACKEND_URL}/api`;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export type Hotel = {
  id: string;
  name: string;
  city: "Makkah" | "Madinah";
  stars: number;
  rating: number;
  review_count: number;
  distance_m: number;
  price_per_night: number;
  promo?: string | null;
  images: string[];
  description: string;
  facilities: string[];
  rooms: { type: string; price: number; capacity: number; image: string }[];
  policies: string[];
  coordinates: { lat: number; lng: number };
};

export type Package = {
  id: string;
  type: "land_arrangement" | "handling" | "transport";
  title: string;
  subtitle: string;
  duration_days?: number;
  cities?: string[];
  stars?: number;
  inclusions: string[];
  price_per_pax: number;
  image: string;
  description: string;
};

export type Booking = {
  id: string;
  user_id: string;
  item_type: "hotel" | "package" | "dynamic";
  item_id: string;
  item_name: string;
  check_in?: string;
  check_out?: string;
  rooms: number;
  guests: number;
  total_price: number;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  created_at: string;
};

export type Promo = { id: string; title: string; subtitle: string; code: string; image: string };

export const api = {
  listHotels: (params: Record<string, string | number | undefined> = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "" && v !== null) qs.append(k, String(v));
    });
    return request<Hotel[]>(`/hotels?${qs.toString()}`);
  },
  getHotel: (id: string) => request<Hotel>(`/hotels/${id}`),
  listPackages: (type?: string) =>
    request<Package[]>(`/packages${type ? `?type=${type}` : ""}`),
  getPackage: (id: string) => request<Package>(`/packages/${id}`),
  listPromos: () => request<Promo[]>(`/promos`),

  createBooking: (body: any) =>
    request<Booking>(`/bookings`, { method: "POST", body: JSON.stringify(body) }),
  listBookings: (user_id: string, status?: string) =>
    request<Booking[]>(`/bookings?user_id=${user_id}${status ? `&status=${status}` : ""}`),
  updateBooking: (id: string, status: string) =>
    request<{ ok: boolean }>(`/bookings/${id}?status=${status}`, { method: "PATCH" }),

  wallet: (user_id: string) =>
    request<{ wallet: { balance: number; currency: string }; mutations: any[] }>(
      `/wallet/${user_id}`,
    ),
  deposit: (user_id: string, amount: number) =>
    request(`/wallet/deposit`, {
      method: "POST",
      body: JSON.stringify({ user_id, amount }),
    }),

  listJamaah: (user_id: string) => request<any[]>(`/jamaah?user_id=${user_id}`),
  addJamaah: (body: any) =>
    request(`/jamaah`, { method: "POST", body: JSON.stringify(body) }),

  listInvoices: (user_id: string, status?: string) =>
    request<any[]>(`/invoices?user_id=${user_id}${status ? `&status=${status}` : ""}`),

  listReviews: (hotel_id: string) => request<any[]>(`/reviews?hotel_id=${hotel_id}`),
  addReview: (body: any) =>
    request(`/reviews`, { method: "POST", body: JSON.stringify(body) }),

  dynamicPackage: (body: any) =>
    request(`/dynamic-package`, { method: "POST", body: JSON.stringify(body) }),

  adminStats: () => request<any>(`/admin/stats`),
  adminBookings: (status?: string) =>
    request<any[]>(`/admin/bookings${status ? `?status=${status}` : ""}`),
  adminCustomers: () => request<any[]>(`/admin/customers`),
};

export const WHATSAPP_NUMBER = "966591341458";
