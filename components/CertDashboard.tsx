'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import TopBar from '@/components/TopBar';
import TypewriterHeading from '@/components/TypewriterHeading';
import { formatGradeLevel } from '@/lib/grade-levels';
import { translateServerError, useLanguage, type Locale } from '@/lib/i18n';
import { ALL_GAME_CODES, FINAL_BOSS } from '@/lib/content';
import type { Certification as Cert } from '@/lib/cert-db';

const num = (n: number | null) => (n == null ? '' : String(n));

function fmt(ts: string, lang: Locale): string {
  try {
    return new Date(ts).toLocaleString(lang === 'en' ? 'en-GB' : 'th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return ts;
  }
}

export default function CertDashboard() {
  const { lang, t } = useLanguage();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [certs, setCerts] = useState<Cert[]>([]);
  const [password, setPassword] = useState('');
  const [errKey, setErrKey] = useState<'load' | 'network' | 'bad_resp' | 'signin' | string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const r = await fetch('/api/admin/certifications');
      if (r.status === 401) {
        setAuthed(false);
        setBusy(false);
        return;
      }
      const d = await r.json();
      if (d.ok) {
        setAuthed(true);
        setErrKey(null);
        setCerts(d.certifications || []);
      } else {
        setErrKey('load');
      }
    } catch {
      setErrKey('network');
    }
    setBusy(false);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  const [q, setQ] = useState('');
  const [grade, setGrade] = useState('all');
  const [sort, setSort] = useState<'newest' | 'name'>('newest');

  const gradeCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of certs) {
      const g = c.grade_level ?? '—';
      m.set(g, (m.get(g) || 0) + 1);
    }
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'th'));
  }, [certs]);

  const repeatedNames = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of certs) {
      const k = c.name.trim().toLowerCase();
      m.set(k, (m.get(k) || 0) + 1);
    }
    return new Set([...m.entries()].filter(([, n]) => n > 1).map(([k]) => k));
  }, [certs]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const rows = certs.filter(
      (c) =>
        (grade === 'all' || (c.grade_level ?? '—') === grade) &&
        (!needle || c.name.toLowerCase().includes(needle)),
    );
    return sort === 'name'
      ? [...rows].sort((a, b) => a.name.localeCompare(b.name, lang === 'en' ? 'en' : 'th'))
      : rows;
  }, [certs, q, grade, sort, lang]);

  function downloadCsv() {
    const cell = (v: string) => '"' + (/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""') + '"';
    const lines = [t.admin.csvHeaders.map(cell).join(',')];
    shown.forEach((c, i) =>
      lines.push(
        [
          String(i + 1),
          c.name,
          formatGradeLevel(c.grade_level, lang),
          num(c.score),
          fmt(c.created_at, lang),
        ]
          .map(cell)
          .join(','),
      ),
    );
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${t.admin.csvFilenamePrefix}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function signIn() {
    setErrKey(null);
    setBusy(true);
    try {
      const r = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const d = await r.json().catch(() => ({ ok: false, error: '__BAD_RESP__' }));
      if (!d.ok) {
        setErrKey(d.error === '__BAD_RESP__' ? 'bad_resp' : d.error || 'signin');
        setBusy(false);
        return;
      }
      setPassword('');
      setAuthed(true);
      setBusy(false);
      void load();
    } catch {
      setErrKey('network');
      setBusy(false);
    }
  }

  async function signOut() {
    await fetch('/api/logout', { method: 'POST' });
    setAuthed(false);
    setCerts([]);
  }

  const errText =
    errKey === 'load'
      ? t.admin.errLoad
      : errKey === 'network'
        ? t.admin.errNetwork
        : errKey === 'bad_resp'
          ? t.admin.errBadResponse
          : errKey === 'signin'
            ? t.admin.errSignIn
            : errKey
              ? translateServerError(errKey, lang)
              : '';

  if (authed === null) {
    return (
      <div className="page-shell">
        <TopBar />
        <main className="container">
          <div className="surface-card" style={{ textAlign: 'center', padding: 48 }}>
            {errText ? (
              <div>
                <p style={{ color: 'var(--danger)', marginBottom: 16 }}>{errText}</p>
                <button type="button" className="btn-secondary" onClick={() => void load()}>
                  {t.admin.retryBtn}
                </button>
              </div>
            ) : (
              <span className="muted">{t.admin.loading}</span>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="page-shell">
        <TopBar />
        <main className="container">
          <div style={{ maxWidth: 420, margin: '24px auto 0' }}>
            <div className="surface-card">
              <div className="eyebrow">{t.admin.eyebrow}</div>
              <h1 className="section-h2" style={{ marginBottom: 8 }}>{t.admin.loginTitle}</h1>
              <p className="muted" style={{ fontSize: 14.5, marginBottom: 20 }}>
                {t.admin.loginDesc}
              </p>

              <label
                htmlFor="admin-pw"
                style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--ink-secondary)', marginBottom: 6 }}
              >
                {t.admin.passwordLabel}
              </label>
              <input
                id="admin-pw"
                className="input-field"
                type="password"
                placeholder={t.admin.passwordPlaceholder}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && signIn()}
              />
              {errText && (
                <div role="alert" style={{ color: 'var(--danger)', fontSize: 13.5, marginTop: 10 }}>
                  {errText}
                </div>
              )}
              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%', marginTop: 16, padding: '11px 18px' }}
                disabled={busy}
                onClick={signIn}
              >
                {busy ? '...' : t.admin.signInBtn}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
              <Link className="btn-text" href="/">{t.admin.backHome}</Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <TopBar
        rightSlot={
          <button
            type="button"
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: 13 }}
            onClick={signOut}
          >
            {t.admin.signOutBtn}
          </button>
        }
      />

      <main className="container">
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
          <div>
            <div><span className="eyebrow">{t.admin.eyebrow}</span></div>
            <TypewriterHeading text={t.admin.heading} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="mono subtle" style={{ fontSize: 13, marginRight: 4 }}>
              {shown.length === certs.length
                ? t.admin.countAll(certs.length)
                : t.admin.countFiltered(shown.length, certs.length)}
            </span>
            <button type="button" className="btn-secondary" disabled={busy} onClick={load}>
              {busy ? '...' : t.admin.refreshBtn}
            </button>
            <button type="button" className="btn-primary" disabled={shown.length === 0} onClick={downloadCsv}>
              {t.admin.csvBtn}
            </button>
          </div>
        </div>

        {certs.length > 0 && (
          <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              className="input-field"
              style={{ flex: '1 1 240px', width: 'auto' }}
              type="search"
              placeholder={t.admin.searchPlaceholder}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <select
              className="input-field"
              style={{ width: 'auto', minWidth: 180 }}
              value={sort}
              onChange={(e) => setSort(e.target.value as 'newest' | 'name')}
              aria-label={t.admin.sortAria}
            >
              <option value="newest">{t.admin.sortNewest}</option>
              <option value="name">{t.admin.sortName}</option>
            </select>
          </div>
        )}

        {gradeCounts.length > 1 && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
            {(
              [
                ['all', t.admin.allGrades(certs.length)] as const,
                ...gradeCounts.map(([g, n]) => [g, `${formatGradeLevel(g, lang)} (${n})`] as const),
              ]
            ).map(([g, label]) => {
              const active = grade === g;
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGrade(g)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--r-sm)',
                    border: active ? '1px solid var(--ink)' : '1px solid var(--border-strong)',
                    backgroundColor: active ? 'var(--ink)' : 'var(--surface)',
                    color: active ? '#FFFFFF' : 'var(--ink)',
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        <div className="data-table-wrap">
          {certs.length === 0 ? (
            <div className="muted" style={{ padding: 32, textAlign: 'center', fontSize: 15 }}>
              {t.admin.emptyAll}
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: 60 }}>{t.admin.colNum}</th>
                  <th>{t.admin.colName}</th>
                  <th style={{ width: 140 }}>{t.admin.colGrade}</th>
                  <th style={{ width: 130 }}>{t.admin.colScore}</th>
                  <th style={{ width: 220 }}>{t.admin.colDate}</th>
                </tr>
              </thead>
              <tbody>
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={5} className="muted" style={{ padding: 28, textAlign: 'center' }}>
                      {t.admin.emptySearch}
                    </td>
                  </tr>
                )}
                {shown.map((c, i) => (
                  <tr key={c.id}>
                    <td className="mono subtle">{i + 1}</td>
                    <td style={{ fontWeight: 500 }}>
                      {c.name}
                      {repeatedNames.has(c.name.trim().toLowerCase()) && (
                        <span
                          title={t.admin.dupTitle}
                          className="tag"
                          style={{ marginLeft: 8 }}
                        >
                          {t.admin.dupBadge}
                        </span>
                      )}
                    </td>
                    <td className="muted">{formatGradeLevel(c.grade_level, lang)}</td>
                    <td className="mono" style={{ fontWeight: 600, color: 'var(--accent)' }}>
                      {c.score == null ? '—' : `${c.score}%`}
                    </td>
                    <td className="mono subtle" style={{ fontSize: 13 }}>{fmt(c.created_at, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  );
}
