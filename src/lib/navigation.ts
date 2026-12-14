// Close a screen like Log in or Account and return to the screen underneath.
// If there's nothing underneath (e.g. the page was opened directly by its web
// address or refreshed), go to `fallback` instead: a court page, or the map.
import { router } from 'expo-router';

export function closePopup(fallback: string = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(safePath(fallback));
}

// Only allow paths inside the app (e.g. "/court/court-1"), never outside links.
function safePath(path: string): string {
  return path.startsWith('/') && !path.startsWith('//') ? path : '/';
}
