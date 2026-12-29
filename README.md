[![Angelus — a golden bell against the midnight sky](social-preview.png)](https://angelus.live/)

# Angelus

*The Incarnation, thrice daily.*

At the start of the day, in the middle of work and as evening falls, the Angelus invites us to pause with Mary and remember that the Word became flesh.

**[Pray the Angelus](https://angelus.live/)** · [See the mobile reader](docs/mobile.png) · [Prayer sources](#prayer-and-tradition)

![Installable PWA](https://img.shields.io/badge/PWA-installable-29364b)
![Offline reading](https://img.shields.io/badge/reading-offline-456455)
![English and Latin](https://img.shields.io/badge/English-Latin-805816)
[![GPL v3](https://img.shields.io/badge/licence-GPLv3-60476a)](LICENSE)

> **Annunciation Edition preview.** This branch describes the proposed edition. The live link opens the current public release.

## A moment for prayer

Choose traditional English, contemporary English or Latin. Read straight through, unfold the words of a repeated Hail Mary, or let **Guided** take you through one exchange at a time. Praying together? One person leads the versicle (V.) and the others answer (R.).

Open the cog to change the text size, follow your device’s theme or keep every Hail Mary in view. Where a matching local voice is available, the speaker reads the prayer aloud. In Guided view it reads one step and moves to the next.

Recording is optional. Each day counts once, however often you pray. You can hide the button and history together without erasing earlier entries.

![Desktop reader in the light theme](docs/desktop.png)

<details>
<summary>See the midnight theme on a phone</summary>

<img src="docs/mobile.png" width="320" alt="The Angelus in dark mode with the opening versicle, response and Hail Mary">

</details>

## Carry it with you

Open the app online and check **Prayer settings → Install and use offline**. When it reports ready, the prayers are available without a connection. Choose **Install app** or **Add to Home Screen** in a supporting browser. On iPhone and iPad, look in the Share menu.

Preferences, reminders and history stay in this browser. Clearing site data removes them and the offline copy. When storage is blocked, changes may last only for the current tab. No account or analytics. An imported calendar is managed separately by your calendar provider.

### Morning, noon and evening

Choose any combination of **6 am, noon and 6 pm** in local time.

- **Browser reminders** need permission, a supported browser and an open, awake app. Closing or suspending it can skip a reminder. There is no push server.
- **Calendar download** works without notification permission. Import the file once into a separate calendar for the coming 365 days. Check its time zone and alerts. Delete that calendar before replacing it. Changing app settings will leave imported events in place.

Choose one method to avoid duplicate alerts.

## Prayer and tradition

The Angelus draws on Luke 1:26–38 and John 1:14. Its collect carries us from the Incarnation through the Cross to the Resurrection. See [Paul VI, *Marialis Cultus*, §41](https://www.vatican.va/content/paul-vi/en/apost_exhortations/documents/hf_p-vi_exh_19740202_marialis-cultus.html).

Advent and Lent have their own colours. The app pauses reminders from **6 pm on Holy Thursday through Holy Saturday**, offering an Act of Adoration. This is the app’s local schedule. From Easter Sunday through Pentecost inclusive, the **Regina Caeli** takes the place of the Angelus, following the Western calendar. See the [Directory on Popular Piety, §§195–196](https://www.vatican.va/content/dam/wss/roman_curia/congregations/ccdds/documents/rc_con_ccdds_doc_20020513_vers-direttorio_en.html).

Compare the [Compendium, Appendix A](https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html) with the [texts used here](prayers.js). The English versions differ in diction. The traditional and Latin Angelus close with a prayer for divine assistance where the Compendium gives the Gloria Patri. [Read the comparison notes](docs/review.md).

<details>
<summary>Development and testing</summary>

No build step or application dependencies. Serve the repository over HTTPS or localhost.

```sh
git clone --branch dev/annunciation-edition https://github.com/mbaldwinsmith/angelus.git
cd angelus
python -m http.server 8040 --bind 127.0.0.1
```

Open http://127.0.0.1:8040/ in a modern browser. In a second terminal run the following checks with Node 24 and Python Playwright with Chromium installed. Optionally set AXE to a local axe.min.js and CHROME to the Chromium executable.

```sh
TZ=Europe/London node tests/calendar.mjs
python tests/browser.py
python tests/resilience.py
```

The reader and narration share the prayer sequence in app.js. The seasonal logic lives in prayers.js. notifications.js handles local alerts and calendar downloads. storage.js supports streaks.js and preferences. For each release bump the asset queries in the HTML, module imports and sw.js together with the cache version. Close all existing tabs to activate an updated worker.

</details>

[GNU General Public License v3.0](LICENSE)
