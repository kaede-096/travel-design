const STORAGE_KEY = "ph_travel_saved_ids_v1";

export function readSavedIds() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ids: [], corrupted: false };

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { ids: [], corrupted: true };
    }

    const ids = parsed.filter((id) => typeof id === "string");
    return { ids, corrupted: false };
  } catch {
    return { ids: [], corrupted: true };
  }
}

export function writeSavedIds(ids) {
  try {
    const clean = Array.isArray(ids) ? [...new Set(ids)] : [];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function corruptSavedCache() {
  try {
    window.localStorage.setItem(STORAGE_KEY, "{broken-json");
  } catch {
    // Ignore storage errors
  }
}

export const corruptSavedIds = corruptSavedCache;

export function clearSavedIds() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const clearSavedCache = clearSavedIds;
