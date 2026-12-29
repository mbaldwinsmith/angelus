import { angelus, reginaCoeli, getSeason, SEASON_LABELS, PRAYER_MODES } from './prayers.js?v=11';
import {
  recordPrayer,
  getStreak,
  hasPrayedToday,
  getHistory,
  migrateHistoryFromStreak,
} from './streaks.js?v=11';
import { ring, hours, calendar, schedule } from './notifications.js?v=11';
import { read, write, temporary } from './storage.js?v=11';
import { narrate, stop } from './audio.js?v=11';

const $ = (id) => document.getElementById(id);
function preference(key, options) {
  const value = read('angelus_' + key);
  return options.includes(value) ? value : options[0];
}
let mode = preference('mode', PRAYER_MODES);
let view = preference('view', ['full', 'guided']);
let step = 0;
let playing = false;
let install;
let season = getSeason();
let day = new Date().toDateString();
let month = new Date();
month.setDate(1);
migrateHistoryFromStreak();

const ICONS = {
  audio:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6.5 9H3v6h3.5l4.5 4V5Z"/><path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1"/></svg>',
  settings:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></svg>',
  bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4"/></svg>',
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z"/></svg>',
  download:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
  history:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
};

const choices = (name, values) =>
  Object.entries(values)
    .map(([value, label]) => `<button data-${name}="${value}">${label}</button>`)
    .join('');
$('app').innerHTML = `
  <div class="heading">
    <div class="crown" aria-hidden="true">${ICONS.bell}</div>
    <p id="season"></p>
    <h1 id="title"></h1>
  </div>
  <div class="toolbar">
    <div id="modes" role="group" aria-label="Prayer language">
      ${choices('mode', { traditional: 'Traditional', contemporary: 'Contemporary', latin: 'Latin' })}
    </div>
    <button id="audio" aria-label="Read aloud" title="Read aloud">${ICONS.audio}</button>
    <button id="open" aria-label="Prayer settings" title="Prayer settings" aria-haspopup="dialog">${ICONS.settings}</button>
  </div>
  <p id="message" role="status"></p>
  <div id="prayer"></div>
  <p id="confirmation" role="status"></p>
  <div class="foot">
    <details id="history"><summary>Prayer history</summary><div id="journal"></div></details>
    <details><summary>About this prayer</summary>
      <p>The Angelus recalls Mary’s yes to God and the Word becoming flesh. Its collect leads from the Annunciation through Christ’s Cross to the Resurrection.</p>
      <p>Pause in the morning, at noon or in the evening. Pray both parts alone, or let one person lead (V.) and the others respond (R.). Open a folded Hail Mary to see its words.</p>
      <p>In Eastertide the Regina Caeli celebrates the Resurrection. This app uses the Western date of Easter through Pentecost inclusive.</p>
      <p>See Luke 1:26–38 and John 1:14. <a href="https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html">Compare the Compendium, Appendix A</a>. The traditional and Latin Angelus here use an alternative closing.</p>
    </details>
  </div>
  <dialog id="settings" aria-labelledby="settings-title">
    <div class="top"><h2 id="settings-title">Prayer settings</h2><button id="close" autofocus>Done</button></div>
    <fieldset><legend>Reading view</legend>${choices('view', { full: 'Full text', guided: 'Guided' })}</fieldset>
    <fieldset><legend>Text size</legend>${choices('text_size', { small: 'Small', medium: 'Medium', large: 'Large' })}</fieldset>
    <fieldset><legend>Theme</legend>${choices('theme', { system: 'System', light: 'Light', dark: 'Dark' })}</fieldset>
    <label id="repeat-row"><input id="repeat" type="checkbox">Show every Hail Mary in full</label>
    <label><input id="hide" type="checkbox">Hide recording and history</label>
    <details id="bells"><summary>Bell reminders</summary>
      <p>Local time. Browser alerts need this app open and awake. Delivery can be delayed or skipped. For closed-app reminders, use the calendar instead.</p>
      <fieldset id="hours"><legend>Prayer times</legend>
        ${hours.map((h, i) => `<label><input type="checkbox" value="${h}">${['6 am', 'Noon', '6 pm'][i]}</label>`).join('')}
      </fieldset>
      <label><input id="enable" type="checkbox">Enable browser reminders</label>
      <p id="permission" role="status"></p>
      <button id="export">Download calendar (.ics)</button>
      <p>Import once into a separate calendar for the next 365 days. Check its time zone and alerts. Remove that calendar before reimporting. App settings cannot cancel imported events.</p>
      <p>Reminders pause from 6 pm on Holy Thursday through Holy Saturday. Easter reminders say Regina Caeli.</p>
    </details>
    <details><summary>Install and use offline</summary>
      <p id="offline" role="status">Checking offline availability…</p>
      <button id="install" hidden>Install Angelus</button>
      <p>Use Install app or Add to Home Screen in your browser menu. On iPhone or iPad, look under Share.</p>
    </details>
    <p id="storage" role="status"></p>
  </dialog>`;

function presses(key, value) {
  document
    .querySelectorAll('button[data-' + key + ']')
    .forEach((b) => b.setAttribute('aria-pressed', b.dataset[key] === value));
}
function bind(key, initial, update) {
  presses(key, initial);
  document.querySelectorAll('button[data-' + key + ']').forEach(
    (b) =>
      (b.onclick = () => {
        const value = b.dataset[key];
        presses(key, value);
        write('angelus_' + key, value);
        update(value);
        storageNotice();
      }),
  );
}
function storageNotice() {
  $('storage').textContent = temporary() ? 'Some changes are available only in this tab.' : '';
}
const root = document.documentElement;
root.dataset.theme = preference('theme', ['system', 'light', 'dark']);
root.dataset.size = preference('text_size', ['medium', 'small', 'large']);
bind('theme', root.dataset.theme, (v) => (root.dataset.theme = v));
bind('text_size', root.dataset.size, (v) => (root.dataset.size = v));
bind('mode', mode, (v) => {
  mode = v;
  render();
});
bind('view', view, (v) => {
  if (view !== v) step = 0;
  view = v;
  render();
});
for (const [id, key] of [
  ['repeat', 'repeat_full'],
  ['hide', 'hide_history'],
]) {
  $(id).checked = read('angelus_' + key) === 'true';
  $(id).onchange = () => {
    write('angelus_' + key, $(id).checked);
    storageNotice();
    render();
  };
}
$('open').onclick = () => {
  storageNotice();
  syncBells();
  $('settings').showModal();
};
$('close').onclick = () => $('settings').close();
$('settings').onclick = (event) => {
  const box = event.currentTarget.getBoundingClientRect();
  if (
    event.target === event.currentTarget &&
    (event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom)
  )
    event.currentTarget.close();
};
$('settings').onclose = () => $('open').focus();

function parts() {
  const data = (season === 'eastertide' ? reginaCoeli : angelus)[mode];
  return [
    ...(data.verses || data.body),
    {
      versicle: data.collectVersicle,
      response: data.collectResponse,
      label: data.collectTitle,
      collect: data.collect,
      closing: data.closing,
    },
  ];
}
function verse(part, i) {
  const line = (letter, text) =>
    text
      ? `<p class="line"><span class="rubric"><span aria-hidden="true">${letter}.</span><span class="sr" lang="en">${letter === 'V' ? 'Versicle' : 'Response'}</span></span><span>${text}</span></p>`
      : '';
  const folded = i > 0 && view === 'full' && !$('repeat').checked;
  const ave = part.prayer;
  return `<section>
    ${line('V', part.versicle)}${line('R', part.response)}
    ${
      ave
        ? folded
          ? `<details class="ave"><summary>${ave.title}</summary><p>${ave.text}</p></details>`
          : `<div class="ave"><h2>${ave.title}</h2><p>${ave.text}</p></div>`
        : ''
    }
    ${part.collect ? `<h2>${part.label}</h2><p>${part.collect}</p>` : ''}
    ${part.closing ? `<p class="closing">${part.closing}</p>` : ''}
  </section>`;
}
function render(focus = false) {
  silence();
  $('confirmation').textContent = '';
  const quiet = season === 'triduum';
  const guided = view === 'guided' && !quiet;
  const lang = !quiet && mode === 'latin' ? 'la' : 'en';
  root.dataset.season = season;
  $('title').lang = lang;
  $('title').textContent = quiet
    ? 'The Sacred Triduum'
    : (season === 'eastertide' ? reginaCoeli : angelus)[mode].title;
  $('season').textContent = quiet
    ? 'Holy Thursday evening through Holy Saturday'
    : season === 'eastertide'
      ? 'Eastertide'
      : SEASON_LABELS[season];
  $('modes').hidden = quiet;
  $('repeat-row').hidden = season === 'eastertide' || quiet || guided;
  $('audio').hidden = quiet || !window.speechSynthesis;
  const list = parts();
  const last = step === list.length - 1;
  const hidden = $('hide').checked;
  $('history').hidden = hidden;
  const recorded = hasPrayedToday();
  $('prayer').innerHTML = `
    ${guided ? `<p id="position">Step ${step + 1} of ${list.length}</p>` : ''}
    <article tabindex="-1" lang="${lang}" aria-labelledby="${guided ? 'position' : 'title'}">
      ${
        quiet
          ? `<p>In this app, reminders pause from 6 pm on Holy Thursday through Holy Saturday. The Regina Caeli begins on Easter Sunday.</p>
        <h2>An Act of Adoration</h2><p>We adore you, O Christ, and we bless you,<br>because by your holy Cross you have redeemed the world.</p>`
          : guided
            ? verse(list[step], step)
            : list.map(verse).join('')
      }
    </article>
    <div class="actions">
      ${guided ? `<button id="back" ${step ? '' : 'disabled'}>Back</button><button id="next">${last ? 'Begin again' : 'Continue'}</button>` : ''}
      ${!hidden && (!guided || last) ? (recorded ? '<p>Prayed today</p>' : '<button id="record">Mark as prayed</button>') : ''}
    </div>`;
  if (guided) {
    $('back').onclick = () => {
      step--;
      render(true);
    };
    $('next').onclick = () => {
      step = last ? 0 : step + 1;
      render(true);
    };
  }
  if ($('record'))
    $('record').onclick = () => {
      recordPrayer();
      render();
      $('confirmation').textContent = temporary()
        ? 'Recorded for this tab only.'
        : 'Prayer recorded for today.';
      $('confirmation').tabIndex = -1;
      $('confirmation').focus();
    };
  if (focus) {
    const article = document.querySelector('article');
    article.focus({ preventScroll: true });
    $('prayer').scrollIntoView({ block: 'start' });
  }
  journal();
}
function journal() {
  const data = getStreak();
  const history = getHistory();
  const y = month.getFullYear(),
    m = month.getMonth();
  const label = month.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const today = new Date();
  const current = y === today.getFullYear() && m === today.getMonth();
  const dates = [];
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const key = [y, String(m + 1).padStart(2, '0'), String(d).padStart(2, '0')].join('-');
    const marked = history[key] === true;
    dates.push(
      `<span class="${marked ? 'marked' : ''}" ${current && today.getDate() === d ? 'aria-current="date"' : ''}>${d}${marked ? '<span class="sr"> recorded</span>' : ''}</span>`,
    );
  }
  $('journal').innerHTML = `
    <p>Days recorded · ${data.total || 0} <br>Last recorded streak · ${data.streak} ${data.streak === 1 ? 'day' : 'days'}</p>
    <div class="top"><button id="prev" aria-label="Previous month">‹</button><strong aria-live="polite">${label}</strong>
    <button id="later" aria-label="Next month" ${current ? 'disabled' : ''}>›</button></div>
    <div class="grid">${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => '<span>' + d + '</span>').join('')}
    ${'<span></span>'.repeat(month.getDay())}${dates.join('')}</div>
    <p>Underlined dates have a prayer recorded. Each day counts once.</p>`;
  for (const id of ['prev', 'later'])
    $(id).onclick = () => {
      month.setMonth(m + (id === 'prev' ? -1 : 1));
      journal();
      ($(id).disabled ? $('prev') : $(id)).focus();
    };
}
function silence(message = '') {
  stop();
  playing = false;
  $('message').textContent = message;
  $('audio').innerHTML = ICONS.audio;
  $('audio').title = 'Read aloud';
  $('audio').setAttribute('aria-label', 'Read aloud');
}
window.speechSynthesis?.getVoices();
$('audio').onclick = () => {
  if (playing) return silence();
  const list = parts();
  const text = (view === 'guided' ? [list[step]] : list)
    .map((p) =>
      [p.versicle, p.response, p.prayer?.text, p.label, p.collect, p.closing].filter(Boolean).join(' '),
    )
    .join(' ');
  const error = 'Narration unavailable. You can continue reading here.';
  try {
    if (
      !narrate(text, mode === 'latin', (failed) => {
        silence(failed ? error : '');
        if (!failed && view === 'guided' && step < list.length - 1) {
          step++;
          render(true);
        }
      })
    )
      return silence('No local ' + (mode === 'latin' ? 'Latin' : 'English') + ' voice available.');
    playing = true;
    $('message').textContent = '';
    $('audio').innerHTML = ICONS.stop;
    $('audio').title = 'Stop narration';
    $('audio').setAttribute('aria-label', 'Stop narration');
  } catch {
    silence(error);
  }
};

const checks = [...document.querySelectorAll('#hours input')];
const selected = () => checks.filter((c) => c.checked).map((c) => Number(c.value));
function syncBells(note = '') {
  const prefs = schedule();
  checks.forEach((c) => (c.checked = prefs.hours.includes(Number(c.value))));
  const support = window.Notification && navigator.serviceWorker && navigator.locks;
  const denied = window.Notification?.permission === 'denied';
  $('enable').checked = prefs.enabled && notificationsAvailable();
  $('enable').disabled = !support || denied || !prefs.hours.length;
  $('export').disabled = !prefs.hours.length;
  $('permission').textContent =
    note ||
    (!prefs.hours.length
      ? 'Choose at least one time.'
      : !support
        ? 'Browser reminders unavailable here.'
        : denied
          ? 'Notifications blocked in browser settings.'
          : $('enable').checked
            ? 'On while Angelus is open and awake.'
            : 'Browser reminders off.');
}
function notificationsAvailable() {
  return window.Notification?.permission === 'granted' && !!navigator.serviceWorker && !!navigator.locks;
}
function saveBells(enabled, note = '') {
  const times = selected();
  const saved = write(
    'angelus_notif',
    JSON.stringify({ enabled: enabled && times.length > 0, hours: times }),
  );
  syncBells(saved ? note : 'Settings could not be saved. Use the calendar instead.');
}
$('enable').onchange = async () => {
  if (!$('enable').checked) return saveBells(false);
  $('enable').disabled = true;
  try {
    if ((await Notification.requestPermission()) !== 'granted')
      return saveBells(false, 'Notifications unavailable. Try the calendar.');
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg?.active)
      return saveBells(false, 'Offline setup incomplete. Try again or use the calendar.');
    saveBells(true);
  } catch {
    saveBells(false, 'Could not enable notifications. Try the calendar.');
  }
};
checks.forEach((c) => (c.onchange = () => saveBells($('enable').checked)));
$('export').onclick = () => {
  const a = document.createElement('a');
  a.download = 'Angelus.ics';
  a.href = URL.createObjectURL(
    new Blob([calendar(selected())], { type: 'text/calendar;charset=utf-8' }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};
function refresh() {
  const now = new Date();
  const next = getSeason(now);
  if (day !== now.toDateString() || next !== season) {
    if (next !== season) step = 0;
    day = now.toDateString();
    season = next;
    month = new Date(now.getFullYear(), now.getMonth(), 1);
    render();
  }
  ring().catch(() => syncBells('Reminder could not be delivered. Try the calendar.'));
}
window.addEventListener('storage', (e) => {
  if (e.key === 'angelus_notif') syncBells();
  if (e.key === 'angelus_history') render();
});
window.addEventListener('pageshow', refresh);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh();
});
function tick() {
  refresh();
  setTimeout(tick, 60000 - (Date.now() % 60000) + 20);
}
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  install = e;
  $('install').hidden = false;
});
$('install').onclick = async () => {
  $('install').hidden = true;
  await install.prompt();
  install = null;
};
window.addEventListener('appinstalled', () => {
  $('install').hidden = true;
});
async function offline() {
  const timer = setTimeout(() => {
    $('offline').textContent =
      'Offline setup is taking longer than expected. Reopen online to retry if it does not finish.';
  }, 15000);
  try {
    await navigator.serviceWorker.register('./sw.js');
    await navigator.serviceWorker.ready;
    $('offline').textContent =
      'Ready for offline prayer on this device. Clearing site data removes saved prayers and preferences.';
  } catch {
    $('offline').textContent = 'Offline setup unavailable. Reopen online in a supported browser.';
  } finally {
    clearTimeout(timer);
  }
}
render();
offline();
tick();
