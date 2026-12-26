'use client';

import { useState } from 'react';
import type { BossScore } from '@/components/GameOverlay';
import { GRADE_LEVELS, formatGradeLevel } from '@/lib/grade-levels';
import { useLanguage } from '@/lib/i18n';
import { getProgressMap } from '@/lib/progress';

const CERT_TEMPLATE = '/certificate-template.png';
// Coordinates measured directly off the 2000×1414 px template underlines.
const NAME_X = 1461;
const NAME_Y = 632;
const NAME_MAX_WIDTH = 380;
const DATE_X = 1526;
const DATE_Y = 778;
const DATE_MAX_WIDTH = 340;

export default function CertificateModal({
  score = null,
  onClose,
}: {
  score?: BossScore | null;
  onClose: () => void;
}) {
  const { lang, t } = useLanguage();
  const [name, setName] = useState('');
  const [gradeLevel, setGradeLevel] = useState('');
  const [issued, setIssued] = useState('');
  const [busy, setBusy] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [errKey, setErrKey] = useState<'grade' | 'name' | 'download' | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordFailed, setRecordFailed] = useState(false);

  const scoreText = score ? `${score.correct}/${score.total} (${score.percent}%)` : null;
  const issuedDate = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const previewNameScale = issued ? Math.max(0.52, Math.min(1, 27 / [...issued].length)) : 1;

  const errText =
    errKey === 'grade'
      ? t.cert.errPickGrade
      : errKey === 'name'
        ? t.cert.errTypeName
        : errKey === 'download'
          ? t.cert.errDownloadFailed
          : '';

  async function submit() {
    if (busy) return;
    const clean = name.trim().replace(/\s+/g, ' ').slice(0, 60);
    if (!gradeLevel) {
      setErrKey('grade');
      return;
    }
    if (!clean) {
      setErrKey('name');
      return;
    }
    setBusy(true);
    setErrKey(null);
    setIssued(clean);
    setBusy(false);
    await record(clean);
  }

  // Send the result to the teacher dashboard. The certificate itself still shows if
  // this fails, but the student is told and can retry, so a teacher never silently
  // misses a certified student.
  async function record(clean: string) {
    setRecording(true);
    setRecordFailed(false);
    try {
      const response = await fetch('/api/certify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: clean,
          gradeLevel,
          score: score ? score.percent : null,
          correct: score ? score.correct : null,
          total: score ? score.total : null,
          lessons: Object.fromEntries(Object.entries(getProgressMap()).map(([code, e]) => [code, e.stars])),
        }),
      });
      if (!response.ok) throw new Error('certify failed: ' + response.status);
    } catch (e) {
      console.error('Could not record certification', e);
      setRecordFailed(true);
    } finally {
      setRecording(false);
    }
  }

  async function downloadJpeg() {
    if (!issued || downloading) return;
    setDownloading(true);
    try {
      const image = new Image();
      image.src = CERT_TEMPLATE;
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('template failed to load'));
      });

      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('canvas unavailable');
      ctx.drawImage(image, 0, 0);

      let size = 30;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#2b3350';
      do {
        ctx.font = `700 ${size}px Sarabun, "Noto Sans Thai", sans-serif`;
        if (ctx.measureText(issued).width <= NAME_MAX_WIDTH || size <= 10) break;
        size -= 1;
      } while (size > 10);
      ctx.fillText(issued, NAME_X, NAME_Y, NAME_MAX_WIDTH);

      ctx.font = '600 22px Sarabun, "Noto Sans Thai", sans-serif';
      ctx.fillStyle = '#5b6a86';
      ctx.fillText(issuedDate, DATE_X, DATE_Y, DATE_MAX_WIDTH);

      const href = canvas.toDataURL('image/jpeg', 0.95);
      const link = document.createElement('a');
      const safeName = issued.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'student';
      link.href = href;
      link.download = `certificate-${safeName}.jpg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setDownloaded(true);
    } catch {
      setErrKey('download');
    } finally {
      setDownloading(false);
    }
  }

  if (issued) {
    return (
      <div className="modal-backdrop">
        <style>{`#cert-print-area { background-image: url(${CERT_TEMPLATE}); }`}</style>
        <div style={{ width: 'min(760px, 96vw)', display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
          <div
            id="cert-print-area"
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: '1.414 / 1',
              borderRadius: 'var(--r-md)',
              border: '1px solid var(--border)',
              overflow: 'hidden',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundColor: '#FFFFFF',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: `${(NAME_Y / 1414) * 100}%`,
                left: `${(NAME_X / 2000) * 100}%`,
                width: `${(NAME_MAX_WIDTH / 2000) * 100}%`,
                transform: `translate(-50%, -50%) scaleX(${previewNameScale})`,
                textAlign: 'center',
                pointerEvents: 'none',
              }}
            >
              <span style={{ fontFamily: 'Sarabun, sans-serif', fontWeight: 700, fontSize: 'clamp(8px,1vw,11px)', color: '#2b3350', whiteSpace: 'nowrap' }}>
                {issued}
              </span>
            </div>
            <div
              style={{
                position: 'absolute',
                top: `${(DATE_Y / 1414) * 100}%`,
                left: `${(DATE_X / 2000) * 100}%`,
                width: `${(DATE_MAX_WIDTH / 2000) * 100}%`,
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                pointerEvents: 'none',
              }}
            >
              <span style={{ fontFamily: 'Sarabun, sans-serif', fontWeight: 600, fontSize: 'clamp(7px,1vw,11px)', color: '#5b6a86', whiteSpace: 'nowrap' }}>
                {issuedDate}
              </span>
            </div>
            {scoreText && (
              <div style={{ position: 'absolute', bottom: '4%', left: '6%', fontFamily: 'Sarabun, sans-serif', fontWeight: 600, fontSize: 'clamp(9px,1.3vw,12px)', color: '#9aa3b8', pointerEvents: 'none' }}>
                {t.cert.scoreLabelOnCert} {scoreText}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn-primary"
              disabled={downloading}
              onClick={downloadJpeg}
            >
              {downloading ? t.cert.downloadingBtn : t.cert.downloadBtn}
            </button>
            <button
              type="button"
              className="btn-secondary"
              disabled={!downloaded}
              onClick={onClose}
            >
              {downloaded ? t.cert.doneBtn : t.cert.downloadFirstBtn}
            </button>
          </div>
          {errText && <div style={{ color: 'var(--danger)', fontSize: 14 }}>{errText}</div>}
          {recordFailed && (
            <div role="alert" style={{ color: 'var(--danger)', fontSize: 14, textAlign: 'center' }}>
              {lang === 'th'
                ? 'ยังบันทึกผลให้ครูไม่สำเร็จ ดาวน์โหลดใบประกาศได้ตามปกติ แต่กรุณากดลองใหม่เพื่อให้ครูเห็นชื่อของคุณ'
                : "We couldn't save your result for your teacher yet. You can still download your certificate, but please try again so your teacher sees your name."}{' '}
              <button type="button" className="btn-secondary" disabled={recording} onClick={() => record(issued)}>
                {recording ? '...' : lang === 'th' ? 'ลองใหม่' : 'Try again'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-panel">
        <h2 className="section-h2" style={{ marginBottom: 6 }}>{t.cert.passedHeading}</h2>
        <p className="muted" style={{ fontSize: 14.5, marginBottom: 16 }}>{t.cert.passedSub}</p>

        {scoreText && (
          <div className="surface-tonal" style={{ padding: '10px 14px', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="muted" style={{ fontSize: 13.5 }}>{t.cert.yourScore}</span>
            <strong className="mono" style={{ fontSize: 15, color: 'var(--accent)' }}>{scoreText}</strong>
          </div>
        )}

        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink-secondary)', marginBottom: 8 }}>
          {t.cert.gradeLabel}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
          {GRADE_LEVELS.map((g) => {
            const active = gradeLevel === g;
            return (
              <button
                key={g}
                type="button"
                disabled={busy}
                onClick={() => setGradeLevel(g)}
                aria-pressed={active}
                style={{
                  padding: '8px 6px',
                  borderRadius: 'var(--r-sm)',
                  fontSize: 13,
                  fontWeight: active ? 600 : 500,
                  cursor: busy ? 'not-allowed' : 'pointer',
                  border: active ? '1.5px solid var(--ink)' : '1px solid var(--border-strong)',
                  backgroundColor: active ? 'var(--surface-subtle)' : 'var(--surface)',
                  color: 'var(--ink)',
                }}
              >
                {formatGradeLevel(g, lang)}
              </button>
            );
          })}
        </div>

        <input
          className="input-field"
          placeholder={t.cert.namePlaceholder}
          value={name}
          autoFocus
          disabled={busy}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
        />

        {errText && (
          <div role="alert" style={{ color: 'var(--danger)', fontSize: 13.5, marginTop: 10 }}>
            {errText}
          </div>
        )}

        <button
          type="button"
          className="btn-primary"
          style={{ width: '100%', marginTop: 16, padding: '12px 18px' }}
          disabled={busy || !gradeLevel}
          onClick={submit}
        >
          {busy ? '...' : t.cert.issueBtn}
        </button>
      </div>
    </div>
  );
}
