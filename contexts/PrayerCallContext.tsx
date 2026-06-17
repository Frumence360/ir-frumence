import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState, type AppStateStatus } from "react-native";

import { fetchActiveCall, type PrayerCall } from "@/lib/api";
import { getSecureItem, setSecureItem } from "@/lib/secure-storage";

const POLL_INTERVAL_MS = 20_000;
const DISMISSED_KEY = "@lumiere/dismissed_prayer_calls";
const MAX_DISMISSED = 50;

type PrayerCallContextValue = {
  activeCall: PrayerCall | null;
  visible: boolean;
  dismiss: () => void;
  manualRefresh: () => Promise<void>;
};

const PrayerCallContext = createContext<PrayerCallContextValue | undefined>(
  undefined,
);

export function PrayerCallProvider({ children }: { children: React.ReactNode }) {
  const [activeCall, setActiveCall] = useState<PrayerCall | null>(null);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const dismissedRef = useRef<string[]>([]);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    getSecureItem(DISMISSED_KEY)
      .then((parsed) => {
        if (parsed && Array.isArray(parsed)) {
          setDismissedIds(parsed);
          dismissedRef.current = parsed;
        }
      })
      .catch(() => {});
  }, []);

  const persistDismissed = useCallback((ids: string[]) => {
    setSecureItem(DISMISSED_KEY, ids).catch(() => {});
  }, []);

  const poll = useCallback(async (signal?: AbortSignal) => {
    try {
      const call = await fetchActiveCall(signal);
      setActiveCall(call);
    } catch {
      /* network errors are silent — we just retry on next interval */
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    poll(controller.signal);

    const interval = setInterval(() => {
      if (appStateRef.current === "active") {
        poll();
      }
    }, POLL_INTERVAL_MS);

    const sub = AppState.addEventListener("change", (next) => {
      const wasBackground = appStateRef.current !== "active";
      appStateRef.current = next;
      if (wasBackground && next === "active") {
        poll();
      }
    });

    return () => {
      controller.abort();
      clearInterval(interval);
      sub.remove();
    };
  }, [poll]);

  const dismiss = useCallback(() => {
    if (!activeCall) return;
    const id = activeCall.id;
    const next = [id, ...dismissedRef.current.filter((x) => x !== id)].slice(
      0,
      MAX_DISMISSED,
    );
    dismissedRef.current = next;
    setDismissedIds(next);
    persistDismissed(next);
  }, [activeCall, persistDismissed]);

  const manualRefresh = useCallback(async () => {
    await poll();
  }, [poll]);

  const visible = useMemo(() => {
    if (!activeCall) return false;
    if (activeCall.expiresAt <= Date.now()) return false;
    return !dismissedIds.includes(activeCall.id);
  }, [activeCall, dismissedIds]);

  const value = useMemo<PrayerCallContextValue>(
    () => ({ activeCall, visible, dismiss, manualRefresh }),
    [activeCall, visible, dismiss, manualRefresh],
  );

  return (
    <PrayerCallContext.Provider value={value}>
      {children}
    </PrayerCallContext.Provider>
  );
}

export function usePrayerCall(): PrayerCallContextValue {
  const ctx = useContext(PrayerCallContext);
  if (!ctx) {
    throw new Error("usePrayerCall must be used within PrayerCallProvider");
  }
  return ctx;
}
