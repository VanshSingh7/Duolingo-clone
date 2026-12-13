const LANG_MAP: Record<string, string> = {
  es: "es-ES",
  fr: "fr-FR",
  en: "en-US",
};

export function resolveBcp47(lang?: string | null): string {
  if (!lang) return "en-US";
  const short = lang.toLowerCase().split("-")[0];
  return LANG_MAP[short] ?? lang;
}

export function findVoiceForLang(
  lang?: string | null
): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const target = resolveBcp47(lang).toLowerCase();
  const short = target.split("-")[0];
  return (
    voices.find((v) => v.lang.toLowerCase() === target) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(`${short}-`)) ??
    voices.find((v) => v.lang.toLowerCase() === short) ??
    null
  );
}

export function hasTtsSupport(lang?: string | null): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) {
    // Voices load asynchronously in some browsers; assume available until loaded
    return true;
  }
  return findVoiceForLang(lang) !== null;
}

export function speakText(
  text: string,
  lang?: string | null,
  rate = 0.95
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  const clean = text.trim();
  if (!clean) return false;

  const voice = findVoiceForLang(lang);
  if (window.speechSynthesis.getVoices().length > 0 && !voice) {
    return false;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = resolveBcp47(lang);
  utterance.rate = rate;
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
  return true;
}
