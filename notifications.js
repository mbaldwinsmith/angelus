import { getSeason } from './prayers.js?v=11';
import { read, write } from './storage.js?v=11';

export const hours = [6, 12, 18];
export function schedule() {
  let saved;
  try {
    saved = JSON.parse(read('angelus_notif'));
  } catch {
    /* recover below */
  }
  return {
    enabled: saved?.enabled === true,
    hours: Array.isArray(saved?.hours) ? hours.filter((h) => saved.hours.includes(h)) : hours,
  };
}
export function bell(date, prefs) {
  const hour = date.getHours();
  if (!prefs.enabled || !hours.includes(hour) || !prefs.hours.includes(hour) || date.getMinutes())
    return;
  const season = getSeason(date);
  if (season === 'triduum') return;
  return season === 'eastertide' ? 'Regina Caeli' : 'Angelus';
}

export async function ring() {
  if (!bell(new Date(), schedule()) || !navigator.locks || !navigator.serviceWorker) return;
  await navigator.locks.request('angelus-bell', async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    const now = new Date();
    const title = bell(now, schedule());
    if (!registration?.active || !title || window.Notification?.permission !== 'granted') return;
    const tag = 'angelus-' + now.toDateString() + '-' + now.getHours();
    if (read('angelus_last') === tag || !write('angelus_last', tag)) return;
    await registration.showNotification(title, {
      tag,
      icon: './icons/icon-192.png',
      badge: './icons/badge-72.png',
      body: 'A moment for prayer',
      silent: false,
    });
  });
}

// Floating local times follow the importing calendar. Group contiguous days
// into finite series so the quiet interval and Easter title survive export.
export function calendar(selected, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const pad = (n) => String(n).padStart(2, '0');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Angelus.live//Prayer//EN'];
  for (const h of hours.filter((h) => selected.includes(h))) {
    let series;
    function flush() {
      if (!series) return;
      const { day, title, count } = series;
      const time = day + 'T' + pad(h) + '0000';
      lines.push(
        'BEGIN:VEVENT',
        'UID:' + time + '@angelus.live',
        'DTSTAMP:' + stamp,
        'DTSTART:' + time,
        'DURATION:PT5M',
        'TRANSP:TRANSPARENT',
        'SUMMARY:' + title,
        'URL:https://angelus.live/',
        'RRULE:FREQ=DAILY;COUNT=' + count,
        'BEGIN:VALARM',
        'TRIGGER:PT0S',
        'ACTION:DISPLAY',
        'DESCRIPTION:' + title,
        'END:VALARM',
        'END:VEVENT',
      );
    }
    for (let i = 0; i < 365; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h);
      const title = d > now && bell(d, { enabled: true, hours: selected });
      if (!title || series?.title !== title) {
        flush();
        series = title
          ? { title, count: 0, day: d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) }
          : null;
      }
      if (series) series.count++;
    }
    flush();
  }
  return [...lines, 'END:VCALENDAR', ''].join('\r\n');
}
