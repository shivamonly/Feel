export function getCurrentUserIdentifier(): string {
  try {
    const email = localStorage.getItem('feel_user_email');
    if (email) return email;
    const users = JSON.parse(localStorage.getItem('feel_users') || '[]');
    const name = localStorage.getItem('feel_user_name');
    if (!name) return 'guest';
    const user = users.find((u: any) => u.name === name);
    return user?.email || name;
  } catch {
    return 'guest';
  }
}

function hash(str: string): string {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h) + str.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h).toString(36);
}

export function scopeKey(key: string): string {
  const uid = getCurrentUserIdentifier();
  if (uid === 'guest') return `feel_shared_${key}`;
  return `feel_${hash(uid)}_${key}`;
}

export function getItem(key: string): string | null {
  return localStorage.getItem(scopeKey(key));
}

export function setItem(key: string, value: string): void {
  localStorage.setItem(scopeKey(key), value);
}

export function removeItem(key: string): void {
  localStorage.removeItem(scopeKey(key));
}

export function getJSON<T>(key: string, fallback: T): T {
  try {
    const raw = getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function setJSON(key: string, value: any): void {
  setItem(key, JSON.stringify(value));
}
