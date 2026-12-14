// Check-ins: talking to the Supabase database.
// The database rules live in supabase/migrations/0001_check_ins.sql.
import { supabase } from '../lib/supabase';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

export const SKILL_LEVELS: { value: SkillLevel; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export type CheckIn = {
  id: string;
  court_id: string;
  skill_level: SkillLevel;
  checked_in_at: string;
  expires_at: string;
  checked_out_at: string | null;
};

// Totals only: the database never tells the app WHO is at a court.
export type CourtActivity = {
  players: number;
  beginner: number;
  intermediate: number;
  advanced: number;
};

const EMPTY: CourtActivity = { players: 0, beginner: 0, intermediate: 0, advanced: 0 };

export async function fetchCourtActivity(courtId: string): Promise<CourtActivity> {
  const { data, error } = await supabase.rpc('court_activity', { p_court_id: courtId });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return row ?? EMPTY;
}

// Your own active check-in (anywhere), or null.
export async function fetchMyActiveCheckIn(): Promise<CheckIn | null> {
  const { data, error } = await supabase
    .from('check_ins')
    .select('*')
    .is('checked_out_at', null)
    .gt('expires_at', new Date().toISOString())
    .order('checked_in_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function checkIn(courtId: string, skillLevel: SkillLevel): Promise<CheckIn> {
  const { data, error } = await supabase.rpc('check_in', {
    p_court_id: courtId,
    p_skill_level: skillLevel,
  });
  if (error) throw error;
  return data as CheckIn;
}

export async function checkOut(): Promise<void> {
  const { error } = await supabase.rpc('check_out');
  if (error) throw error;
}
