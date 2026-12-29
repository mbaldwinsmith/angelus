let current;
export function stop() {
  if (!current) return;
  current = null;
  speechSynthesis.cancel();
}
export function narrate(text, latin, done) {
  const voice = speechSynthesis
    .getVoices()
    .find((v) => v.localService && (latin ? /^la(-|$)/i : /^en(-|$)/i).test(v.lang));
  if (!voice) return false;
  const item = new SpeechSynthesisUtterance(text);
  current = item;
  item.voice = voice;
  item.lang = voice.lang;
  item.rate = latin ? 0.8 : 0.88;
  item.onend = item.onerror = (e) => {
    if (current !== item) return;
    current = null;
    done(e.type === 'error');
  };
  speechSynthesis.speak(item);
  return true;
}
