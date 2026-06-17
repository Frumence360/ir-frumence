import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { supabase } from "../lib/supabase";
import {
  setSecureItem,
  getSecureItem,
  migrateToSecureStorage,
} from "../lib/secure-storage";
import {
  addPrayerRequest as dbAddPrayer,
  updatePrayerRequest as dbUpdatePrayer,
  deletePrayerRequest as dbDeletePrayer,
} from "../lib/db/prayers";

const STORAGE_KEYS = {
  prayerRequests: "@lumiere/prayer_requests",
  journal: "@lumiere/journal_entries",
  streak: "@lumiere/streak",
  favorites: "@lumiere/favorite_podcasts",
  reminders: "@lumiere/reminders",
};

export type PrayerRequest = {
  id: string;
  title: string;
  intention: string;
  category: "Famille" | "Santé" | "Travail" | "Monde" | "Personnel";
  createdAt: number;
  prayedCount: number;
  answered: boolean;
};

export type JournalEntry = {
  id: string;
  date: number;
  prompt: string;
  content: string;
  prayerId?: string;
};

export type Reminder = {
  id: string;
  hour: number;
  minute: number;
  label: string;
  enabled: boolean;
};

type AppState = {
  prayerRequests: PrayerRequest[];
  journal: JournalEntry[];
  favorites: string[];
  reminders: Reminder[];
  streak: number;
  lastPrayerAt: number | null;
  hydrated: boolean;
  addPrayerRequest: (
    data: Omit<PrayerRequest, "id" | "createdAt" | "prayedCount" | "answered">,
  ) => void;
  prayForRequest: (id: string) => void;
  toggleAnswered: (id: string) => void;
  removePrayerRequest: (id: string) => void;
  addJournalEntry: (data: Omit<JournalEntry, "id" | "date">) => void;
  removeJournalEntry: (id: string) => void;
  toggleFavorite: (podcastId: string) => void;
  isFavorite: (podcastId: string) => boolean;
  addReminder: (data: Omit<Reminder, "id">) => void;
  toggleReminder: (id: string) => void;
  removeReminder: (id: string) => void;
  recordPrayerSession: () => void;
};

const AppContext = createContext<AppState | undefined>(undefined);

const genId = () =>
  Date.now().toString() + Math.random().toString(36).substring(2, 10);

const isSameDay = (a: number, b: number) => {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
};

const isYesterday = (a: number, b: number) => {
  const da = new Date(a);
  const yesterday = new Date(b);
  yesterday.setDate(yesterday.getDate() - 1);
  return (
    da.getFullYear() === yesterday.getFullYear() &&
    da.getMonth() === yesterday.getMonth() &&
    da.getDate() === yesterday.getDate()
  );
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([
    {
      id: "default-morning",
      hour: 7,
      minute: 30,
      label: "Prière du matin",
      enabled: true,
    },
    {
      id: "default-evening",
      hour: 21,
      minute: 0,
      label: "Examen du soir",
      enabled: false,
    },
  ]);
  const [streak, setStreak] = useState(0);
  const [lastPrayerAt, setLastPrayerAt] = useState<number | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    (async () => {
      try {
        // Migrate old AsyncStorage data to SecureStore on first run
        await migrateToSecureStorage([
          STORAGE_KEYS.prayerRequests,
          STORAGE_KEYS.journal,
          STORAGE_KEYS.favorites,
          STORAGE_KEYS.reminders,
          STORAGE_KEYS.streak,
        ]);

        // Load data from secure storage
        const [pr, jr, fav, rem, str] = await Promise.all([
          getSecureItem(STORAGE_KEYS.prayerRequests),
          getSecureItem(STORAGE_KEYS.journal),
          getSecureItem(STORAGE_KEYS.favorites),
          getSecureItem(STORAGE_KEYS.reminders),
          getSecureItem(STORAGE_KEYS.streak),
        ]);
        if (pr) setPrayerRequests(pr);
        if (jr) setJournal(jr);
        if (fav) setFavorites(fav);
        if (rem) setReminders(rem);
        if (str) {
          setStreak(str.streak ?? 0);
          setLastPrayerAt(str.lastPrayerAt ?? null);
        }
      } catch (error) {
        console.warn('Failed to load app state from storage:', error);
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (hydrated && !user) {
      setSecureItem(
        STORAGE_KEYS.prayerRequests,
        prayerRequests,
      ).catch(err => console.warn('Failed to save prayer requests:', err));
    }
  }, [prayerRequests, hydrated, user]);

  useEffect(() => {
    if (user && hydrated) {
      const channel = supabase
        .channel('prayers')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'prayers',
          filter: `userId=eq.${user.id}`,
        }, (payload) => {
          // Handle real-time updates
          // For simplicity, refetch all prayers
          supabase
            .from('prayers')
            .select('*')
            .eq('userId', user.id)
            .then(({ data }) => {
              if (data) setPrayerRequests(data as PrayerRequest[]);
            });
        })
        .subscribe();

      // Initial fetch
      supabase
        .from('prayers')
        .select('*')
        .eq('userId', user.id)
        .then(({ data }) => {
          if (data) setPrayerRequests(data as PrayerRequest[]);
        });

      return () => {
      supabase.removeChannel(channel);
    };
    }
  }, [user, hydrated]);

  useEffect(() => {
    if (hydrated)
      setSecureItem(STORAGE_KEYS.journal, journal).catch(err => console.warn('Failed to save journal:', err));
  }, [journal, hydrated]);

  useEffect(() => {
    if (hydrated)
      setSecureItem(STORAGE_KEYS.favorites, favorites).catch(err => console.warn('Failed to save favorites:', err));
  }, [favorites, hydrated]);

  useEffect(() => {
    if (hydrated)
      setSecureItem(STORAGE_KEYS.reminders, reminders).catch(err => console.warn('Failed to save reminders:', err));
  }, [reminders, hydrated]);

  useEffect(() => {
    if (hydrated)
      setSecureItem(
        STORAGE_KEYS.streak,
        { streak, lastPrayerAt },
      ).catch(err => console.warn('Failed to save streak:', err));
  }, [streak, lastPrayerAt, hydrated]);

  const addPrayerRequest = useCallback(
    (data: Omit<PrayerRequest, "id" | "createdAt" | "prayedCount" | "answered">) => {
      if (user) {
        dbAddPrayer(user.id, { 
          title: data.title, 
          intention: data.intention, 
          category: data.category, 
          isPublic: false 
        }).catch(console.error);
      } else {
        setPrayerRequests((cur) => [
          {
            ...data,
            id: genId(),
            createdAt: Date.now(),
            prayedCount: 0,
            answered: false,
          },
          ...cur,
        ]);
      }
    },
    [user],
  );

  const prayForRequest = useCallback((id: string) => {
    if (user) {
      const p = prayerRequests.find((r) => r.id === id);
      if (p) dbUpdatePrayer(user.id, id, { prayedCount: p.prayedCount + 1 }).catch(console.error);
    } else {
      setPrayerRequests((cur) =>
        cur.map((r) =>
          r.id === id ? { ...r, prayedCount: r.prayedCount + 1 } : r,
        ),
      );
    }
  }, [user, prayerRequests]);

  const toggleAnswered = useCallback((id: string) => {
    if (user) {
      const p = prayerRequests.find((r) => r.id === id);
      if (p) dbUpdatePrayer(user.id, id, { answered: !p.answered }).catch(console.error);
    } else {
      setPrayerRequests((cur) =>
        cur.map((r) => (r.id === id ? { ...r, answered: !r.answered } : r)),
      );
    }
  }, [user, prayerRequests]);

  const removePrayerRequest = useCallback((id: string) => {
    if (user) {
      dbDeletePrayer(user.id, id).catch(console.error);
    } else {
      setPrayerRequests((cur) => cur.filter((r) => r.id !== id));
    }
  }, [user]);

  const addJournalEntry = useCallback(
    (data: Omit<JournalEntry, "id" | "date">) => {
      setJournal((cur) => [
        { ...data, id: genId(), date: Date.now() },
        ...cur,
      ]);
    },
    [],
  );

  const removeJournalEntry = useCallback((id: string) => {
    setJournal((cur) => cur.filter((e) => e.id !== id));
  }, []);

  const toggleFavorite = useCallback((podcastId: string) => {
    setFavorites((cur) =>
      cur.includes(podcastId)
        ? cur.filter((p) => p !== podcastId)
        : [...cur, podcastId],
    );
  }, []);

  const isFavorite = useCallback(
    (podcastId: string) => favorites.includes(podcastId),
    [favorites],
  );

  const addReminder = useCallback((data: Omit<Reminder, "id">) => {
    setReminders((cur) => [...cur, { ...data, id: genId() }]);
  }, []);

  const toggleReminder = useCallback((id: string) => {
    setReminders((cur) =>
      cur.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    );
  }, []);

  const removeReminder = useCallback((id: string) => {
    setReminders((cur) => cur.filter((r) => r.id !== id));
  }, []);

  const recordPrayerSession = useCallback(() => {
    const now = Date.now();
    setStreak((curStreak) => {
      if (lastPrayerAt && isSameDay(lastPrayerAt, now)) return curStreak;
      if (!lastPrayerAt) return 1;
      if (isYesterday(lastPrayerAt, now)) return curStreak + 1;
      return 1;
    });
    setLastPrayerAt(now);
  }, [lastPrayerAt]);

  const value = useMemo<AppState>(
    () => ({
      prayerRequests,
      journal,
      favorites,
      reminders,
      streak,
      lastPrayerAt,
      hydrated,
      addPrayerRequest,
      prayForRequest,
      toggleAnswered,
      removePrayerRequest,
      addJournalEntry,
      removeJournalEntry,
      toggleFavorite,
      isFavorite,
      addReminder,
      toggleReminder,
      removeReminder,
      recordPrayerSession,
    }),
    [
      prayerRequests,
      journal,
      favorites,
      reminders,
      streak,
      lastPrayerAt,
      hydrated,
      addPrayerRequest,
      prayForRequest,
      toggleAnswered,
      removePrayerRequest,
      addJournalEntry,
      removeJournalEntry,
      toggleFavorite,
      isFavorite,
      addReminder,
      toggleReminder,
      removeReminder,
      recordPrayerSession,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
