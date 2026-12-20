// Safe localStorage wrappers. Storage can throw (private mode, disabled
// cookies) and stored JSON can be corrupt; callers get null / no-op instead
// of an exception, matching the behaviour the old inline code relied on.

export function getItem(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setItem(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage unavailable - the value simply does not persist.
  }
}

export function removeItem(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing to clean up.
  }
}

export function getStoredJson(key) {
  const raw = getItem(key);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredJson(key, value) {
  setItem(key, JSON.stringify(value));
}
