'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import TopBar from '@/components/TopBar';
import TypewriterHeading from '@/components/TypewriterHeading';
import { speak, voiceReport } from '@/lib/speak';
import { useLanguage } from '@/lib/i18n';
import Speaker from '@/components/Speaker';

// Preserves the exact recorded Thai test string in public/audio/manifest.json
// so scripts/gen-audio-app.mjs --dry remains 100% green.
const TEST_CLIP_TH = 'สวัสดี นี่คือเสียงทดสอบ';

export default function AudioCheck() {
  const { t } = useLanguage();
  const [report, setReport] = useState<{ total: number; thai: string | null; names: string[]; clips: number }>({
    total: 0,
    thai: null,
    names: [],
    clips: 0,
  });
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    const refresh = () => setReport(voiceReport());
    refresh();
    window.speechSynthesis?.addEventListener('voiceschanged', refresh);
    return () => window.speechSynthesis?.removeEventListener('voiceschanged', refresh);
  }, []);

  function line(s: string) {
    setLog((l) => [`${new Date().toLocaleTimeString()} · ${s}`, ...l].slice(0, 12));
  }

  function rawTest(text: string, langCode: string) {
    if (!('speechSynthesis' in window)) {
      line('speechSynthesis API not supported in this browser.');
      return;
    }
    const sp = window.speechSynthesis;
    sp.cancel();
    setTimeout(() => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = langCode;
      u.onstart = () => line(`started (${langCode})`);
      u.onend = () => line(`finished (${langCode})`);
      u.onerror = (e) => line(`error (${langCode}): ${e.error}`);
      sp.speak(u);
      line(`requested "${text.slice(0, 24)}" as ${langCode}`);
    }, 60);
  }

  const ok = report.clips > 0 || report.thai !== null;

  return (
    <div className="page-shell">
      <TopBar />

      <main className="container">
        <div style={{ marginBottom: 24 }}>
          <Link className="btn-secondary" href="/">
            {t.audioCheck.backHome}
          </Link>
        </div>

        <header style={{ paddingBottom: 28, borderBottom: '2px dashed rgba(24, 24, 27, 0.25)', marginBottom: 32 }}>
          <div><span className="eyebrow">{t.audioCheck.eyebrow}</span></div>
          <TypewriterHeading text={t.audioCheck.title} style={{ marginBottom: 8 }} />
          <p className="lead">{t.audioCheck.lead}</p>
        </header>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <section className="surface-card">
            <div style={{ fontWeight: 600, fontSize: 16, color: ok ? 'var(--accent)' : 'var(--danger)' }}>
              {report.clips > 0 ? t.audioCheck.clipsOk : t.audioCheck.clipsMissing}
            </div>
            <div className="muted" style={{ fontSize: 14.5, lineHeight: 1.8, marginTop: 12 }}>
              {t.audioCheck.recordedCount} <strong className="mono">{report.clips}</strong> {t.audioCheck.phrasesUnit}<br />
              {t.audioCheck.systemVoicesCount} <strong className="mono">{report.total}</strong><br />
              {t.audioCheck.thaiVoiceLabel} <strong className="mono">{report.thai ?? t.audioCheck.noneInstalled}</strong>
            </div>

            {!ok && report.total > 0 && (
              <div className="surface-tonal" style={{ marginTop: 16, padding: 14, fontSize: 13.5 }}>
                <div>{t.audioCheck.winHint1}</div>
                <div className="muted" style={{ marginTop: 4 }}>{t.audioCheck.winHint2}</div>
              </div>
            )}
          </section>

          <section className="surface-card">
            <h2 className="item-h3" style={{ marginBottom: 16 }}>{t.audioCheck.testHeading}</h2>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => speak(TEST_CLIP_TH)}
              >
                {t.audioCheck.btnAppClip}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => rawTest(TEST_CLIP_TH, 'th-TH')}
              >
                {t.audioCheck.btnRawTh}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => rawTest('Hello, this is an audio check.', 'en-US')}
              >
                {t.audioCheck.btnRawEn}
              </button>
              <span className="muted" style={{ fontSize: 14, marginLeft: 4 }}>
                {t.audioCheck.sampleSpeakerLabel}
              </span>
              <Speaker say={TEST_CLIP_TH} />
            </div>

            <div className="surface-tonal mono" style={{ marginTop: 16, padding: 14, minHeight: 64, fontSize: 12.5, lineHeight: 1.75 }}>
              {log.length === 0
                ? <span className="subtle">{t.audioCheck.notTestedYet}</span>
                : log.map((l, i) => <div key={i}>{l}</div>)}
            </div>
          </section>

          <details className="surface-card">
            <summary style={{ fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>
              {t.audioCheck.allVoicesSummary(report.total)}
            </summary>
            <div className="mono muted" style={{ fontSize: 12.5, lineHeight: 1.85, marginTop: 12 }}>
              {report.names.length === 0
                ? t.audioCheck.noneFound
                : report.names.map((n, i) => <div key={i}>{n}</div>)}
            </div>
          </details>
        </div>
      </main>
    </div>
  );
}
