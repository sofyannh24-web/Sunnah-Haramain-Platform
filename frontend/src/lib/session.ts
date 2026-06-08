// Session/role helpers backed by AsyncStorage via our storage util.
import { storage } from "@/src/utils/storage";

export type Role = "customer" | "travel" | "admin";

const USER_ID_KEY = "sunnah.user_id";
const ROLE_KEY = "sunnah.role";

function uuid(): string {
  // Lightweight RFC4122-ish v4 string. Good enough for guest IDs.
  const r = () => Math.random().toString(16).slice(2, 10);
  return `${r()}-${r()}-${r()}-${r()}`;
}

export async function getUserId(): Promise<string> {
  const existing = await storage.getItem<string>(USER_ID_KEY, "");
  if (existing) return existing;
  const id = `guest-${uuid()}`;
  await storage.setItem(USER_ID_KEY, id);
  return id;
}

export async function getRole(): Promise<Role> {
  const r = await storage.getItem<string>(ROLE_KEY, "customer");
  return (r as Role) || "customer";
}

export async function setRole(role: Role): Promise<void> {
  await storage.setItem(ROLE_KEY, role);
}
