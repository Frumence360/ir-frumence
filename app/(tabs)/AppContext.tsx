import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { getSecureItem, setSecureItem, migrateToSecureStorage } from '@/lib/secure-storage';

export interface PrayerRequest {
  id: string;
  title: string;
  intention: string;
  category: "Famille" | "Santé" | "Travail" | "Monde" | "Personnel";
  prayedCount: number;
  answered: boolean;
  createdAt: number;
}

export interface JournalEntry {
  id: string;
  prompt: string;
  content: string;
  date: number;
}

// Nouvelle interface pour les prières guidées, déplacée ici pour l'autonomie
export interface GuidedPrayer {
  id: string;
  title: string;
  duration: string;
  scripture: string;
  category: string;
  audioUrl: string;
  content: string[]; // Par exemple, les étapes de la prière
}

export interface Podcast {
  id: string;
  title: string;
  speaker: string;
  duration: string;
  thumbnail: string;
  audioUrl: string;
  category: string;
}

export interface LiveEvent {
  id: string;
  title: string;
  type: "Prière" | "Enseignement" | "Culte";
  startTime: number;
  isLive: boolean;
  whatsappLink?: string;
}

interface AppContextType {
  prayerRequests: PrayerRequest[];
  journal: JournalEntry[];
  streak: number;
  guidedPrayers: GuidedPrayer[]; // Nouveau: Prières guidées dynamiques
  podcasts: Podcast[];
  liveEvents: LiveEvent[];
  isLoading: boolean;
  addPrayerRequest: (req: Omit<PrayerRequest, "id" | "prayedCount" | "answered" | "createdAt">) => void;
  prayForRequest: (id: string) => void;
  toggleAnswered: (id: string) => void;
  removePrayerRequest: (id: string) => void;
  addJournalEntry: (entry: Omit<JournalEntry, "id" | "date">) => void;
  removeJournalEntry: (id: string) => void;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [prayerRequests, setPrayerRequests] = useState<PrayerRequest[]>([]);
  const [guidedPrayers, setGuidedPrayers] = useState<GuidedPrayer[]>([]);
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [liveEvents, setLiveEvents] = useState<LiveEvent[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [streak, setStreak] = useState(3);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Chargement initial (Local First)
  useEffect(() => {
    const loadPersistedData = async () => {
      try {
        // Migrate old AsyncStorage data to SecureStore on first run
        await migrateToSecureStorage([
          'prayer_requests',
          'journal_entries',
          'favorites',
        ]);

        const [reqs, entries, favs] = await Promise.all([
          getSecureItem('prayer_requests'),
          getSecureItem('journal_entries'),
          getSecureItem('favorites'),
        ]);

        if (reqs) setPrayerRequests(reqs);
        if (entries) setJournal(entries);
        if (favs) setFavorites(favs);
      } catch (error) {
        console.error("Erreur lors du chargement des données locales", error);
      }
    };
    loadPersistedData();
  }, []);

  // 2. Synchronisation Cloud (Si connecté)
  useEffect(() => {
    const fetchPublicContent = async () => {
      try {
        const [prayerRes, podcastRes, liveRes] = await Promise.all([
          supabase.from('guided_prayers').select('*'),
          supabase.from('podcasts').select('*'),
          supabase.from('live_events').select('*')
        ]);

        if (prayerRes.data) setGuidedPrayers(prayerRes.data as GuidedPrayer[]);
        if (podcastRes.data) setPodcasts(podcastRes.data as Podcast[]);
        if (liveRes.data) setLiveEvents(liveRes.data as LiveEvent[]);
      } catch (error) {
        console.error("Erreur chargement contenu public", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPublicContent();

    if (!user) {
      // Si l'utilisateur n'est pas connecté, on ne fait pas de sync user-specific
      return;
    }

    // On écoute les changements sur le document utilisateur dans Supabase
    const channel = supabase
      .channel('user_data')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'users',
        filter: `id=eq.${user.id}`,
      }, (payload) => {
        if (payload.new) {
          const data = payload.new as any;
          setPrayerRequests(prev => 
            JSON.stringify(data.prayerRequests) !== JSON.stringify(prev) ? (data.prayerRequests || []) : prev
          );
          setJournal(prev => 
            JSON.stringify(data.journal) !== JSON.stringify(prev) ? (data.journal || []) : prev
          );
          setFavorites(prev => 
            JSON.stringify(data.favorites) !== JSON.stringify(prev) ? (data.favorites || []) : prev
          );
        }
      })
      .subscribe();

    // Initial fetch
    supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          const d = data as any;
          setPrayerRequests(d.prayerRequests || []);
          setJournal(d.journal || []);
          setFavorites(d.favorites || []);
        } else {
          // Create user doc if not exists
          supabase
            .from('users')
            .insert({ id: user.id, prayerRequests: [], journal: [], favorites: [], lastSync: Date.now() })
            .then(() => console.log('User doc created'));
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]); // Dépendance uniquement sur 'user' pour éviter les boucles de sync

  // 3. Sauvegarde Locale Automatique
  useEffect(() => {
    setSecureItem('prayer_requests', prayerRequests).catch(err => console.warn('Failed to save prayers:', err));
  }, [prayerRequests]);

  useEffect(() => {
    setSecureItem('journal_entries', journal).catch(err => console.warn('Failed to save journal:', err));
  }, [journal]);

  useEffect(() => {
    setSecureItem('favorites', favorites).catch(err => console.warn('Failed to save favorites:', err));
  }, [favorites]);

  // Helper pour pousser les changements vers Supabase
  const syncToCloud = async (updates: any) => {
    if (user) {
      try {
        await supabase
          .from('users')
          .update({ ...updates, lastSync: Date.now() })
          .eq('id', user.id);
      } catch (e) { console.error("Sync failed", e); }
    }
  };

  const addPrayerRequest = (req: any) => {
    const newReq: PrayerRequest = {
      ...req,
      id: Date.now().toString(),
      prayedCount: 0,
      answered: false,
      createdAt: Date.now(),
    };
    const updated = [newReq, ...prayerRequests];
    setPrayerRequests(updated);
    syncToCloud({ prayerRequests: updated });
  };

  const prayForRequest = (id: string) => {
    const updated = prayerRequests.map(r => 
      r.id === id ? { ...r, prayedCount: r.prayedCount + 1 } : r
    );
    setPrayerRequests(updated);
    syncToCloud({ prayerRequests: updated });
  };

  const toggleAnswered = (id: string) => {
    const updated = prayerRequests.map(r => 
      r.id === id ? { ...r, answered: !r.answered } : r
    );
    setPrayerRequests(updated);
    syncToCloud({ prayerRequests: updated });
  };

  const removePrayerRequest = (id: string) => {
    const updated = prayerRequests.filter(r => r.id !== id);
    setPrayerRequests(updated);
    syncToCloud({ prayerRequests: updated });
  };

  const addJournalEntry = (entry: any) => {
    const newEntry: JournalEntry = {
      ...entry,
      id: Date.now().toString(),
      date: Date.now(),
    };
    const updated = [newEntry, ...journal];
    setJournal(updated);
    syncToCloud({ journal: updated });
  };

  const removeJournalEntry = (id: string) => {
    const updated = journal.filter(j => j.id !== id);
    setJournal(updated);
    syncToCloud({ journal: updated });
  };

  const isFavorite = (id: string) => favorites.includes(id);
  
  const toggleFavorite = (id: string) => {
    const updated = favorites.includes(id) 
      ? favorites.filter(f => f !== id) 
      : [...favorites, id];
    setFavorites(updated);
    syncToCloud({ favorites: updated });
  };

  return (
    <AppContext.Provider value={{ // Ajout de guidedPrayers au contexte
      prayerRequests, journal, streak,
      addPrayerRequest, prayForRequest, toggleAnswered, removePrayerRequest,
      addJournalEntry, removeJournalEntry, isFavorite, toggleFavorite, 
      guidedPrayers, podcasts, liveEvents, isLoading
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
