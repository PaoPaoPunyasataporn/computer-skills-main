'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/i18n';

// Wipes lesson session progress in this browser so the next student on a shared
// classroom computer starts clean. Deliberately keeps cs_lang intact.
const SESSION_KEYS = ['cs_progress', 'cs_daily'];
const LEGACY_LOCAL_KEYS = ['cs_progress', 'cs_daily', 'cs_compete_me', 'cs_student', 'dlfMute'];

export default function ClearComputer() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  function clearAll() {
    try { SESSION_KEYS.forEach((k) => sessionStorage.removeItem(k)); } catch { /* ignore */ }
    try { LEGACY_LOCAL_KEYS.forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
    window.location.reload();
  }

  return (
    <>
      <button
        type="button"
        className="footer-link"
        style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
        onClick={() => setOpen(true)}
      >
        {t.clear.triggerBtn}
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="clr-title"
          className="modal-backdrop"
          onClick={() => setOpen(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <h2 id="clr-title" className="section-h2" style={{ marginBottom: 16 }}>
              {t.clear.title}
            </h2>

            <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
              {t.clear.willDeleteHeading}
            </p>
            <ul className="muted" style={{ margin: '0 0 16px 18px', padding: 0, fontSize: 14, lineHeight: 1.6 }}>
              <li>{t.clear.willDelete1}</li>
              <li>{t.clear.willDelete2}</li>
              <li>{t.clear.willDelete3}</li>
            </ul>

            <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 6 }}>
              {t.clear.keepHeading}
            </p>
            <ul className="muted" style={{ margin: '0 0 16px 18px', padding: 0, fontSize: 14, lineHeight: 1.6 }}>
              <li>{t.clear.keep1}</li>
            </ul>

            <p className="subtle" style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 24 }}>
              {t.clear.note}
            </p>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <button type="button" className="btn-secondary" onClick={() => setOpen(false)}>
                {t.clear.cancelBtn}
              </button>
              <button type="button" className="btn-danger" onClick={clearAll}>
                {t.clear.confirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
