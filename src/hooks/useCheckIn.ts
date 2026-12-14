// Everything the court screen needs about check-ins:
// how many players are here, whether YOU are checked in, and buttons to check in/out.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../lib/auth';
import {
  checkIn as checkInRequest,
  checkOut as checkOutRequest,
  fetchCourtActivity,
  fetchMyActiveCheckIn,
  type CheckIn,
  type CourtActivity,
  type SkillLevel,
} from '../services/checkIns';

const LAST_SKILL_KEY = 'courtcrowd.lastSkillLevel';

export function useCheckIn(courtId: string) {
  const { user } = useAuth();
  const [activity, setActivity] = useState<CourtActivity | null>(null);
  const [myCheckIn, setMyCheckIn] = useState<CheckIn | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false); // true while checking in/out
  const [error, setError] = useState<string | null>(null);
  const [lastSkill, setLastSkill] = useState<SkillLevel | null>(null);

  // Remember the skill level you picked last time, so you don't have to pick it again.
  useEffect(() => {
    AsyncStorage.getItem(LAST_SKILL_KEY).then((value) => {
      if (value === 'beginner' || value === 'intermediate' || value === 'advanced') setLastSkill(value);
    });
  }, []);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const [courtActivity, mine] = await Promise.all([
        fetchCourtActivity(courtId),
        user ? fetchMyActiveCheckIn() : Promise.resolve(null),
      ]);
      setActivity(courtActivity);
      setMyCheckIn(mine);
    } catch (err) {
      console.warn('Check-in data failed to load:', err);
      setError("Couldn't load who's playing. Pull down to try again.");
    } finally {
      setLoading(false);
    }
  }, [courtId, user]);

  useEffect(() => {
    reload();
  }, [reload]);

  // When your check-in runs out (2 hours), refresh so the screen updates by itself.
  useEffect(() => {
    if (!myCheckIn) return;
    const msLeft = new Date(myCheckIn.expires_at).getTime() - Date.now();
    const timer = setTimeout(reload, Math.max(msLeft, 0) + 1000);
    return () => clearTimeout(timer);
  }, [myCheckIn, reload]);

  async function checkIn(skillLevel: SkillLevel) {
    setBusy(true);
    setError(null);
    try {
      await checkInRequest(courtId, skillLevel);
      setLastSkill(skillLevel);
      AsyncStorage.setItem(LAST_SKILL_KEY, skillLevel);
      await reload();
    } catch (err) {
      console.warn('Check-in failed:', err);
      setError("Couldn't check you in. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function checkOut() {
    setBusy(true);
    setError(null);
    try {
      await checkOutRequest();
      await reload();
    } catch (err) {
      console.warn('Check-out failed:', err);
      setError("Couldn't check you out. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return {
    courtId,
    activity,
    myCheckIn, // your active check-in anywhere (might be at a different court)
    isCheckedInHere: myCheckIn?.court_id === courtId,
    lastSkill,
    loading,
    busy,
    error,
    reload,
    checkIn,
    checkOut,
  };
}

export type CheckInState = ReturnType<typeof useCheckIn>;
