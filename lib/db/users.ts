import { supabase } from '../supabase';
import type { UserDoc } from './schema';

export const createUserDoc = async (userId: string, email: string, displayName: string = '') => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 is "not found"
    throw error;
  }

  if (!data) {
    const newUser: UserDoc = {
      id: userId,
      email,
      displayName,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
      preferences: {
        theme: 'light',
        language: 'fr',
        dailyReminderTime: '08:00',
        notificationsEnabled: true,
      },
      subscription: {
        plan: 'free'
      }
    };
    const { error: insertError } = await supabase
      .from('users')
      .insert(newUser);
    if (insertError) throw insertError;
    return newUser;
  }

  return data as UserDoc;
};

export const getUserPreferences = async (userId: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('preferences')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data?.preferences || null;
};

export const updateUserPreferences = async (userId: string, prefs: Partial<UserDoc['preferences']>) => {
  const { error } = await supabase
    .from('users')
    .update({ preferences: prefs, lastActiveAt: Date.now() })
    .eq('id', userId);
  if (error) throw error;
};
