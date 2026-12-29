# Annunciation Edition review

The existing prayer texts in [prayers.js](../prayers.js) and the words of the Act of Adoration are preserved. The app’s explanatory copy, seasonal timing descriptions and reading controls have been revised on this branch.

## Texts and calendar

- Compare the Hail Mary, Angelus and Regina Caeli with the [Compendium, Appendix A](https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_en.html). It provides a reference for comparison. The original sources of every English adaptation have not been established.
- The traditional English and Latin Angelus use a closing for divine assistance and absent brethren. The contemporary version ends with the collect. The Compendium gives the Gloria Patri. Keep the existing variants unless a change is approved.
- Latin differences include *Genitrix* alongside the Compendium’s *génetrix*, unaccented text, and *eundem* in the Regina Caeli conclusion. A possible editorial change would set off the vocative in *quaesumus, Domine,* with commas. No changes applied.
- The app observes a fixed interval of quiet. Actual church bell practice follows the liturgies and local custom. See [Paschalis Sollemnitatis §50](https://liturgyoffice.org.uk/Calendar/Seasons/Documents/TriduumPF.shtml) and the [USCCB on the Triduum](https://www.usccb.org/prayer-and-worship/liturgical-year-and-calendar/triduum/questions-and-answers). The app’s change at Easter midnight does not define the liturgical end of the Triduum.

## Proposed GitHub About fields

**Description**

🔔 The Incarnation, thrice daily. Pray the Angelus and Regina Caeli in English or Latin, with guided and full-text reading. Free, installable and available offline.

**Website** [angelus.live](https://angelus.live/)

**Topics**

`angelus` `regina-caeli` `marian-devotion` `daily-prayer` `catholic` `christianity` `catholic-prayers` `prayer` `latin` `liturgical-calendar` `devotional` `prayer-app` `pwa` `offline-first` `installable` `javascript` `vanilla-js` `service-worker` `zero-dependencies` `web-speech-api`

**Preview** Use the [existing golden bell](../social-preview.png). These settings have not been published.

## Before release

Review the new explanatory text, reminder behaviour and reader. If approved, remove the preview notice and switch the clone example to the default branch at release. Confirm installation on a physical device, reopen in airplane mode, check TalkBack and VoiceOver, and verify notification delivery and imported calendar alerts in the target apps.
