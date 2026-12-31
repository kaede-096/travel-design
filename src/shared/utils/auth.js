const SESSION_KEY = "lakbay_ph_session_v1";
const SAVED_PREFIX = "lakbay_ph_saved_v1:";

export function readSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.email !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function signInAccount({ name, email }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = (name || cleanEmail.split("@")[0] || "Traveler").trim();
  const session = { name: cleanName, email: cleanEmail };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function signOutAccount() {
  window.localStorage.removeItem(SESSION_KEY);
}

export function readAccountSavedIds(email) {
  if (!email) return { ids: [], corrupted: false };
  try {
    const raw = window.localStorage.getItem(`${SAVED_PREFIX}${email}`);
    if (!raw) return { ids: [], corrupted: false };
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { ids: [], corrupted: true };
    return {
      ids: parsed.filter((id) => typeof id === "string"),
      corrupted: false,
    };
  } catch {
    return { ids: [], corrupted: true };
  }
}

export function writeAccountSavedIds(email, ids) {
  if (!email) return false;
  try {
    const clean = Array.isArray(ids) ? [...new Set(ids)] : [];
    window.localStorage.setItem(`${SAVED_PREFIX}${email}`, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function clearAccountSavedIds(email) {
  if (!email) return;
  try {
    window.localStorage.removeItem(`${SAVED_PREFIX}${email}`);
  } catch {
    // Ignore storage errors
  }
}
