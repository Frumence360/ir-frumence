import { supabase } from '../supabase';
import type { PrayerRequest } from './schema';

export const addPrayerRequest = async (userId: string, prayer: Omit<PrayerRequest, 'id' | 'userId' | 'createdAt' | 'prayedCount' | 'answered'>) => {
  const newPrayer = { ...prayer, userId, createdAt: Date.now(), prayedCount: 0, answered: false };
  const { data, error } = await supabase
    .from('prayers')
    .insert(newPrayer)
    .select()
    .single();
  if (error) throw error;
  return data as PrayerRequest;
};

export const getPrayerRequests = async (userId: string) => {
  const { data, error } = await supabase
    .from('prayers')
    .select('*')
    .eq('userId', userId);
  if (error) throw error;
  return data as PrayerRequest[];
};

export const updatePrayerRequest = async (userId: string, prayerId: string, updates: Partial<PrayerRequest>) => {
  const { error } = await supabase
    .from('prayers')
    .update(updates)
    .eq('id', prayerId)
    .eq('userId', userId);
  if (error) throw error;
};

export const deletePrayerRequest = async (userId: string, prayerId: string) => {
  const { error } = await supabase
    .from('prayers')
    .delete()
    .eq('id', prayerId)
    .eq('userId', userId);
  if (error) throw error;
};
