// Speech helper for the React side of the app (competition prompts, the boss
// fight's "leave the test?" dialog, and diagnostics).
//
// Primary path: play pre-recorded clips from public/audio/manifest.json.
// For Thai strings with no clip, stay silent (with a console warning) rather than
// reading Thai words in a broken English accent on classroom machines without a Thai voice.
// For English strings without a pre-recorded clip, speak cleanly via browser speechSynthesis (en-US).

function cleanText(s: string): string {
  return s
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{1F1E6}-\u{1F1FF}\u200d\u20e3\u2122\u2139\u2194-\u21AA]/gu, '')
    .replace(/[“”‘’`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

let manifest: Record<string, string> | null = null;
let loading: Promise<void> | null = null;
let current: HTMLAudioElement | null = null;

function loadManifest(): Promise<void> {
  if (manifest || typeof window === 'undefined') return Promise.resolve();
  loading ??= fetch('/audio/manifest.json')
    .then((r) => (r.ok ? r.json() : {}))
    .then((m) => { manifest = m; })
    .catch(() => { manifest = {}; });
  return loading;
}

if (typeof window !== 'undefined') void loadManifest();

function stop() {
  if (current) {
    try { current.pause(); } catch { /* ignore */ }
    current = null;
  }
  try { window.speechSynthesis?.cancel(); } catch { /* ignore */ }
}

function missingClip(text: string) {
  console.warn('[speak] no recording for:', text);
}

function speakEnglishBrowser(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const sp = window.speechSynthesis;
  setTimeout(() => {
    try {
      const u = new SpeechSynthesisUtterance(text);
      const vs = sp.getVoices();
      const enVoice = vs.find((v) => v.lang?.toLowerCase().startsWith('en'));
      if (enVoice) u.voice = enVoice;
      u.lang = enVoice?.lang || 'en-US';
      u.rate = 0.95;
      sp.speak(u);
      if (sp.paused) sp.resume();
    } catch {
      /* ignore */
    }
  }, 60);
}

export function speak(text: string) {
  if (typeof window === 'undefined' || !text) return;
  const key = cleanText(text);
  if (!key) return;

  stop();
  void loadManifest().then(() => {
    const src = manifest?.[key];
    if (src) {
      try {
        const a = new Audio(src);
        current = a;
        a.play().catch(() => missingClip(key));
        return;
      } catch {
        /* fall through */
      }
    }
    if (!/[\u0E00-\u0E7F]/.test(key)) {
      speakEnglishBrowser(key);
      return;
    }
    missingClip(key);
  });
}

// Used by the /audio-check diagnostics page.
export function voiceReport(): { total: number; thai: string | null; names: string[]; clips: number } {
  const clips = manifest ? Object.keys(manifest).length : 0;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { total: 0, thai: null, names: [], clips };
  }
  const vs = window.speechSynthesis.getVoices();
  const th = vs.find((v) => v.lang?.toLowerCase().startsWith('th')) ?? vs.find((v) => /thai/i.test(v.name));
  return {
    total: vs.length,
    thai: th ? `${th.name} (${th.lang})` : null,
    names: vs.map((v) => `${v.name} — ${v.lang}`),
    clips,
  };
}
