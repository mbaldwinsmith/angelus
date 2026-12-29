import { read, write } from './storage.js?v=11';
// streaks.js — Subtle streak tracking via localStorage

const KEY = 'angelus_streak';
const HISTORY_KEY = 'angelus_history';

function today() {
  return toDateKey(new Date());
}

function toDateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function recordPrayer() {
  const data = load();
  const t = today();
  if (data.lastDate === t) return data; // already prayed today
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = toDateKey(yesterday);
  data.streak = data.lastDate === yStr ? data.streak + 1 : 1;
  data.lastDate = t;
  data.total = (data.total || 0) + 1;
  save(data);
  saveHistory(t);
  return data;
}

export function getStreak() {
  return load();
}

export function hasPrayedToday() {
  return load().lastDate === today();
}

export function getHistory() {
  try {
    const h = JSON.parse(read(HISTORY_KEY));
    return h && typeof h === 'object' && !Array.isArray(h) ? h : {};
  } catch {
    return {};
  }
}

// Backfill history from streak data for prayers recorded before history tracking was added.
export function migrateHistoryFromStreak() {
  const data = load();
  if (!data.lastDate || data.streak < 1) return;
  const h = getHistory();
  let changed = false;
  for (let i = 0; i < data.streak; i++) {
    const d = new Date(data.lastDate + 'T12:00:00');
    d.setDate(d.getDate() - i);
    const dateStr = toDateKey(d);
    if (!h[dateStr]) {
      h[dateStr] = true;
      changed = true;
    }
  }
  if (changed) write(HISTORY_KEY, JSON.stringify(h));
}

function load() {
  try {
    const data = JSON.parse(read(KEY));
    if (
      Number.isSafeInteger(data?.streak) &&
      data.streak >= 0 &&
      data.streak < 100000 &&
      Number.isSafeInteger(data.total) &&
      typeof data.lastDate === 'string'
    )
      return data;
    return { streak: 0, lastDate: null, total: 0 };
  } catch {
    return { streak: 0, lastDate: null, total: 0 };
  }
}

function save(data) {
  write(KEY, JSON.stringify(data));
}

function saveHistory(dateStr) {
  const h = getHistory();
  h[dateStr] = true;
  write(HISTORY_KEY, JSON.stringify(h));
}
