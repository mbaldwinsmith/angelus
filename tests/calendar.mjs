import assert from 'node:assert/strict';
import { getSeason } from '../prayers.js';
import { bell, calendar, ring } from '../notifications.js';
const all = { enabled: true, hours: [6, 12, 18] };
for (const [time, season] of Object.entries({
  '2027-02-09T12:00': 'ordinary',
  '2027-02-10T06:00': 'lent',
  '2027-03-25T17:59': 'lent',
  '2027-03-25T18:00': 'triduum',
  '2027-03-27T23:59': 'triduum',
  '2027-03-28T00:00': 'eastertide',
  '2027-05-16T23:59': 'eastertide',
  '2027-05-17T00:00': 'ordinary',
  '2027-11-28T06:00': 'advent',
  '2027-12-24T18:00': 'advent',
}))
  assert.equal(getSeason(new Date(time)), season, time);
const date = new Date('2027-03-28T12:00');
assert.equal(bell(date, all), 'Regina Caeli');
assert.equal(bell(date, { enabled: true, hours: [6] }), undefined);
assert.equal(bell(date, { ...all, enabled: false }), undefined);
assert.equal(bell(new Date('2027-03-25T18:00'), all), undefined);
assert.equal(bell(new Date('2027-03-28T12:01'), all), undefined);
const ics = calendar(all.hours, new Date('2027-01-01T00:00'));
const occurrences = new Map();
for (const event of ics.split('BEGIN:VEVENT').slice(1)) {
  const [, m, d, h] = event.match(/DTSTART:2027(..)(..)T(..)/);
  const count = Number(event.match(/COUNT=(\d+)/)[1]);
  for (let i = 0; i < count; i++) {
    const key = new Date(2027, m - 1, +d + i, +h).getTime();
    assert(!occurrences.has(key));
    occurrences.set(key, event.match(/SUMMARY:([^\r]+)/)[1]);
  }
}
for (let i = 0; i < 365; i++)
  for (const h of all.hours) {
    const t = new Date(2027, 0, 1 + i, h);
    assert.equal(occurrences.get(+t), bell(t, all));
  }
assert.equal(occurrences.size, 1088);
assert(!calendar([12], date).includes('T060000'));
console.log('Season boundaries and 1,095 local calendar slots passed');

// Exercise concurrent callers at a fixed wall-clock time with simulated browser APIs.
const RealDate = Date;
globalThis.Date = class extends RealDate {
  constructor(...args) {
    super(...(args.length ? args : [+date]));
  }
};
const store = new Map([['angelus_notif', JSON.stringify(all)]]);
globalThis.localStorage = { getItem: (key) => store.get(key), setItem: (k, v) => store.set(k, v) };
globalThis.window = { Notification: { permission: 'granted' } };
const delivered = [];
const reg = { active: true, showNotification: async (title) => delivered.push(title) };

Object.assign(navigator, { serviceWorker: { getRegistration: async () => reg } });
await Promise.all([ring(), ring()]);
assert.deepEqual(delivered, ['Regina Caeli']);
store.delete('angelus_last');
window.Notification.permission = 'denied';
await ring();
assert.equal(delivered.length, 1);
window.Notification.permission = 'granted';
reg.showNotification = async () => {
  throw Error('delivery failed');
};
await assert.rejects(ring());
await ring();
console.log('Duplicate suppression, revoked permission and failed delivery passed');
