// A React "hook" that loads the weather for a spot and tracks loading/error state.
// Screens use it like: const { weather, loading, error, reload } = useWeather(lat, lng);
import { useCallback, useEffect, useState } from 'react';
import { fetchCurrentWeather, type CurrentWeather } from '../services/weather';

export function useWeather(latitude: number, longitude: number) {
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0); // bump this to load again

  useEffect(() => {
    const controller = new AbortController(); // lets us cancel if the screen closes
    setLoading(true);
    setError(null);

    fetchCurrentWeather(latitude, longitude, controller.signal)
      .then(setWeather)
      .catch((err) => {
        if (controller.signal.aborted) return; // screen closed; ignore
        console.warn('Weather failed to load:', err);
        setError("Couldn't load the weather. Check your internet connection.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [latitude, longitude, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  return { weather, loading, error, reload };
}
