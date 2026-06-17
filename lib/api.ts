import { Platform } from "react-native";

function resolveBase(): string {
  const explicit = process.env["EXPO_PUBLIC_API_URL"];
  if (explicit) return explicit.replace(/\/$/, "");

  const domain = process.env["EXPO_PUBLIC_DOMAIN"];
  if (domain) return `https://${domain}/api`;

  if (Platform.OS === "web" && typeof window !== "undefined") {
    return `${window.location.origin}/api`;
  }

  return "/api";
}

export const API_BASE = resolveBase();

export type PrayerCall = {
  id: string;
  startedAt: number;
  expiresAt: number;
  link: string;
  message: string | null;
};

export async function fetchActiveCall(
  signal?: AbortSignal,
): Promise<PrayerCall | null> {
  const res = await fetch(`${API_BASE}/prayer-call/active`, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Active call request failed: ${res.status}`);
  const data = (await res.json()) as { call: PrayerCall | null };
  return data.call;
}

export async function startPrayerCall(input: {
  link: string;
  message?: string | null;
  durationMinutes?: number;
  adminToken: string;
}): Promise<PrayerCall> {
  const res = await fetch(`${API_BASE}/prayer-call/start`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-admin-token": input.adminToken,
    },
    body: JSON.stringify({
      link: input.link,
      message: input.message ?? null,
      durationMinutes: input.durationMinutes,
    }),
  });

  if (res.status === 401) throw new Error("Code admin invalide");
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Échec de l'envoi (${res.status})`);
  }

  const data = (await res.json()) as { call: PrayerCall };
  return data.call;
}

export async function stopPrayerCall(adminToken: string): Promise<void> {
  const res = await fetch(`${API_BASE}/prayer-call/stop`, {
    method: "POST",
    headers: { "x-admin-token": adminToken },
  });
  if (res.status === 401) throw new Error("Code admin invalide");
  if (!res.ok) throw new Error(`Échec (${res.status})`);
}
