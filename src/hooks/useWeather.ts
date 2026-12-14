// A React "hook" that loads the weather for a spot and keeps it fresh.
// Screens use it like: const { weather, loading, error, updatedAt, reload } = useWeather(lat, lng);
//
// It refreshes:
//  - when first opened
//  - every 15 minutes while the screen stays open (Open-Meteo updates about every 15 min)
//  - when you come back to the app, if the last reading is over 5 minutes old
//  - whenever reload() is called (pull-to-refresh or the Refresh button)
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { fetchCurrentWeather, type CurrentWeather } from '../services/weather';

const AUTO_REFRESH_MS = 15 * 60 * 1000; // 15 minutes
const STALE_AFTER_MS = 5 * 60 * 1000; // 5 minutes

export function useWeather(latitude: number, longitude: number) {
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  // Each request gets a number. If a newer request starts (or the screen closes),
  // answers from older requests are ignored so they can't overwrite newer data.
  const latestRequest = useRef(0);
  const lastSuccess = useRef(0); // time of the last successful load (ms)

  const reload = useCallback(async () => {
    const requestId = ++latestRequest.current;
    setLoading(true);
    try {
      const result = await fetchCurrentWeather(latitude, longitude);
      if (requestId !== latestRequest.current) return;
      setWeather(result);
      setError(null);
      setUpdatedAt(new Date());
      lastSuccess.current = Date.now();
    } catch (err) {
      if (requestId !== latestRequest.current) return;
      console.warn('Weather failed to load:', err);
      setError("Couldn't load the weather. Check your internet connection.");
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  }, [latitude, longitude]);

  // Load now, then every 15 minutes. Stop when the screen closes.
  useEffect(() => {
    reload();
    const timer = setInterval(reload, AUTO_REFRESH_MS);
    return () => {
      clearInterval(timer);
      latestRequest.current++; // ignore any answer still on its way
    };
  }, [reload]);

  // Coming back to the app (e.g. after texting someone)? Refresh if the reading is old.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() - lastSuccess.current > STALE_AFTER_MS) reload();
    });
    return () => subscription.remove();
  }, [reload]);

  return { weather, loading, error, updatedAt, reload };
}

export type WeatherState = ReturnType<typeof useWeather>;
