'use client';

import Link from 'next/link';
import type { DragEvent } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import TopBar from '@/components/TopBar';
import TypewriterHeading from '@/components/TypewriterHeading';
import {
  pickTyping,
  pickDragItems,
  pickScamQuiz,
  mulberry32,
  DRAGDROP_ITEMS,
  RECYCLE_BIN,
  FILESORT_FOLDERS,
  FILESORT_ITEMS,
  DESKTOP_ICONS,
  CONTEXT_TASKS,
  type TypingPhrase,
  type DragItem,
  type ScamQ,
  type DesktopIcon,
  type ContextTask,
} from '@/lib/compete-content';
import {
  getContextTaskText,
  getDesktopIconLabel,
  getDragItemLabel,
  getFolderLabel,
  getRecycleBinLabel,
  getScamPrompt,
  getTypingText,
} from '@/lib/compete-i18n';
import type { Mode, Player, RoomState, TypingLevel } from '@/lib/compete-store';
import { translateServerError, useLanguage, type CopyDict, type Locale } from '@/lib/i18n';
import Speaker from '@/components/Speaker';

type View = 'home' | 'lobby' | 'race' | 'done';

const AVATARS = ['🐣', '🐨', '🦊', '🐼', '🐸', '🦁', '🐙', '🦄', '🐝', '🐧', '🦉', '🐢'];
const MODE_KEYS: Mode[] = ['typing', 'dragdrop', 'filesort', 'scamquiz'];

export default function CompeteApp() {
  const { lang, t } = useLanguage();

  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('🐣');
  const [mode, setMode] = useState<Mode>('typing');
  const [level, setLevel] = useState<TypingLevel>(2);
  const [joinCode, setJoinCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorRaw, setErrorRaw] = useState('');

  const [code, setCode] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [state, setState] = useState<RoomState | null>(null);

  const [score, setScore] = useState(0);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const scoreRef = useRef(0);
  const progRef = useRef(0);
  const doneRef = useRef(false);
  useEffect(() => { scoreRef.current = score; }, [score]);
  useEffect(() => { progRef.current = progress; }, [progress]);
  useEffect(() => { doneRef.current = done; }, [done]);

  const stateRef = useRef<RoomState | null>(null);
  useEffect(() => { stateRef.current = state; }, [state]);

  const post = useCallback(async (body: Record<string, unknown>) => {
    const r = await fetch('/api/compete', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const j = await r.json().catch(() => ({ ok: false, error: 'network' }));
    if (!j.ok) throw new Error(j.error || 'เกิดข้อผิดพลาด');
    return j as { ok: true } & RoomState & { code?: string; playerId?: string };
  }, []);

  useEffect(() => {
    if (!code || !playerId) return;
    let alive = true;

    async function tick() {
      try {
        const lobby = stateRef.current?.room.status === 'lobby';
        const j = await post({
          action: 'progress',
          code,
          playerId,
          score: lobby ? 0 : scoreRef.current,
          progress: lobby ? 0 : progRef.current,
          done: lobby ? false : doneRef.current,
        });
        if (!alive) return;
        if (j.room.status === 'lobby') {
          setScore(0);
          setProgress(0);
          setDone(false);
        }
        setState({ room: j.room, players: j.players });
      } catch {
        /* transient polling miss */
      }
    }

    tick();
    const iv = setInterval(tick, 1000);
    return () => {
      alive = false;
      clearInterval(iv);
    };
  }, [code, playerId, post]);

  const view: View = !code || !state
    ? 'home'
    : state.room.status === 'running'
      ? 'race'
      : state.room.status === 'done'
        ? 'done'
        : 'lobby';

  useEffect(() => {
    if (!code || !playerId) return;
    const bye = () => {
      try {
        navigator.sendBeacon?.(
          '/api/compete',
          new Blob([JSON.stringify({ action: 'leave', code, playerId })], { type: 'application/json' }),
        );
      } catch {
        /* ignore */
      }
    };
    window.addEventListener('pagehide', bye);
    return () => window.removeEventListener('pagehide', bye);
  }, [code, playerId]);

  function resetRace() {
    setScore(0);
    setProgress(0);
    setDone(false);
  }

  async function act(fn: () => Promise<void>) {
    setBusy(true);
    setErrorRaw('');
    try {
      await fn();
    } catch (e) {
      setErrorRaw(e instanceof Error ? e.message : 'เกิดข้อผิดพลาด');
    } finally {
      setBusy(false);
    }
  }

  const createRoom = () => act(async () => {
    if (!name.trim()) throw new Error('__NAME__');
    const j = await post({ action: 'create', name, avatar, mode, level });
    resetRace();
    setCode(j.code!);
    setPlayerId(j.playerId!);
    setState({ room: j.room, players: j.players });
  });

  const joinRoom = () => act(async () => {
    if (!name.trim()) throw new Error('__NAME__');
    const c = joinCode.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length !== 4) throw new Error('__CODE__');
    const j = await post({ action: 'join', code: c, name, avatar });
    resetRace();
    setCode(j.code!);
    setPlayerId(j.playerId!);
    setState({ room: j.room, players: j.players });
  });

  const startRace = () => act(async () => {
    resetRace();
    const j = await post({ action: 'start', code, playerId });
    setState({ room: j.room, players: j.players });
  });

  const rematch = () => act(async () => {
    resetRace();
    const j = await post({ action: 'rematch', code, playerId });
    setState({ room: j.room, players: j.players });
  });

  const quit = () => act(async () => {
    await post({ action: 'leave', code, playerId });
    setCode('');
    setPlayerId('');
    setState(null);
    resetRace();
  });

  const me = state?.players.find((p) => p.id === playerId) ?? null;
  const iAmHost = !!me?.isHost;

  const displayError =
    errorRaw === '__NAME__'
      ? t.compete.errEnterName
      : errorRaw === '__CODE__'
        ? t.compete.errCodeLength
        : errorRaw
          ? translateServerError(errorRaw, lang)
          : '';

  return (
    <div className="page-shell">
      <TopBar />

      <main className="container">
        <div style={{ marginBottom: 24 }}>
          <Link className="btn-secondary" href="/">
            {t.compete.backHome}
          </Link>
        </div>

        <header className="cmp-header">
          <div style={{ flex: 1, minWidth: 240 }}>
            <div><span className="eyebrow">{t.compete.eyebrow}</span></div>
            <TypewriterHeading text={t.compete.title} style={{ marginBottom: 8 }} />
            <p className="lead">{t.compete.sub}</p>
          </div>
          {code && (
            <div className="cmp-roombox">
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 12, fontWeight: 700, color: 'var(--ink-secondary)' }}>{t.compete.roomCodeLabel}</span>
              <strong className="mono cmp-roombox-code">{code}</strong>
            </div>
          )}
        </header>

        {displayError && (
          <div role="alert" className="cmp-alert">
            {displayError}
          </div>
        )}

        <div key={view} className="ed-section-enter">
          {view === 'home' && (
            <HomeView
              t={t}
              name={name}
              setName={setName}
              avatar={avatar}
              setAvatar={setAvatar}
              mode={mode}
              setMode={setMode}
              level={level}
              setLevel={setLevel}
              joinCode={joinCode}
              setJoinCode={setJoinCode}
              busy={busy}
              onCreate={createRoom}
              onJoin={joinRoom}
            />
          )}

          {view === 'lobby' && state && (
            <LobbyView
              t={t}
              state={state}
              code={code}
              meId={playerId}
              iAmHost={iAmHost}
              busy={busy}
              onStart={startRace}
              onQuit={quit}
            />
          )}

          {view === 'race' && state && (
            <RaceView
              lang={lang}
              t={t}
              state={state}
              meId={playerId}
              score={score}
              setScore={setScore}
              setProgress={setProgress}
              done={done}
              setDone={setDone}
            />
          )}

          {view === 'done' && state && (
            <ResultsView
              t={t}
              state={state}
              meId={playerId}
              iAmHost={iAmHost}
              busy={busy}
              onRematch={rematch}
              onQuit={quit}
            />
          )}
        </div>
      </main>

      <style>{CSS}</style>
    </div>
  );
}

// ───────────────────────────── home setup ─────────────────────────────

function HomeView(p: {
  t: CopyDict;
  name: string;
  setName: (v: string) => void;
  avatar: string;
  setAvatar: (v: string) => void;
  mode: Mode;
  setMode: (v: Mode) => void;
  level: TypingLevel;
  setLevel: (v: TypingLevel) => void;
  joinCode: string;
  setJoinCode: (v: string) => void;
  busy: boolean;
  onCreate: () => void;
  onJoin: () => void;
}) {
  const { t } = p;

  return (
    <div className="cmp-setup-split">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        <section className="surface-card">
          <h2 className="item-h3" style={{ marginBottom: 16 }}>{t.compete.step1Title}</h2>
          <label className="cmp-label" htmlFor="cmp-nickname">{t.compete.nameLabel}</label>
          <input
            id="cmp-nickname"
            className="input-field"
            placeholder={t.compete.namePlaceholder}
            value={p.name}
            maxLength={16}
            onChange={(e) => p.setName(e.target.value)}
          />

          <div className="cmp-label" style={{ marginTop: 16 }}>{t.compete.avatarLabel}</div>
          <div className="cmp-avatars">
            {AVATARS.map((a) => (
              <button
                key={a}
                type="button"
                className={`cmp-av${a === p.avatar ? ' on' : ''}`}
                onClick={() => p.setAvatar(a)}
                title={t.compete.selectAvatarTitle(a)}
                aria-pressed={a === p.avatar}
              >
                {a}
              </button>
            ))}
          </div>
        </section>

        <section className="surface-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
            <h2 className="item-h3">{t.compete.step2Title}</h2>
          </div>
          <div>
            {MODE_KEYS.map((m) => {
              const info = t.compete.modes[m];
              const active = m === p.mode;
              return (
                <button
                  key={m}
                  type="button"
                  className={`cmp-mode-row${active ? ' on' : ''}`}
                  onClick={() => p.setMode(m)}
                  aria-pressed={active}
                >
                  <span className={`cmp-radio${active ? ' on' : ''}`} aria-hidden="true" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--ink)' }}>{info.title}</div>
                    <div className="muted" style={{ fontSize: 14, marginTop: 2 }}>{info.desc}</div>
                    <div className="subtle" style={{ fontSize: 12.5, marginTop: 4 }}>{info.how}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {p.mode === 'typing' && (
          <section className="surface-card">
            <h2 className="item-h3" style={{ marginBottom: 16 }}>{t.compete.difficultyTitle}</h2>
            <div className="cmp-levels">
              {([0, 1, 2, 3] as TypingLevel[]).map((lv) => {
                const lvInfo = t.compete.levels[lv];
                const active = lv === p.level;
                return (
                  <button
                    key={lv}
                    type="button"
                    className={`cmp-level${active ? ' on' : ''}`}
                    onClick={() => p.setLevel(lv)}
                    aria-pressed={active}
                  >
                    <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--ink)' }}>{lvInfo.label}</span>
                    <span className="subtle" style={{ fontSize: 12 }}>{lvInfo.desc}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <section className="surface-card">
          <h2 className="item-h3" style={{ marginBottom: 16 }}>{t.compete.step3Title}</h2>

          <div>
            <p className="muted" style={{ fontSize: 14, marginBottom: 12 }}>{t.compete.createLabel}</p>
            <button
              type="button"
              className="btn-primary"
              disabled={p.busy}
              onClick={p.onCreate}
              style={{ width: '100%', padding: '12px 18px' }}
            >
              {t.compete.createBtn}
            </button>
          </div>

          <div className="cmp-divider">
            <span>{t.compete.orDivider}</span>
          </div>

          <div className="surface-tonal" style={{ padding: 16 }}>
            <p className="muted" style={{ fontSize: 14, marginBottom: 12 }}>{t.compete.joinLabel}</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input-field mono cmp-code-input"
                placeholder="ABCD"
                aria-label={t.compete.roomCodeLabel}
                value={p.joinCode}
                maxLength={4}
                onChange={(e) => p.setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                onKeyDown={(e) => { if (e.key === 'Enter') p.onJoin(); }}
              />
              <button
                type="button"
                className="btn-secondary"
                disabled={p.busy}
                onClick={p.onJoin}
                style={{ flex: 1 }}
              >
                {t.compete.joinBtn} →
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// ───────────────────────────── lobby ─────────────────────────────

function LobbyView(p: {
  t: CopyDict;
  state: RoomState;
  code: string;
  meId: string;
  iAmHost: boolean;
  busy: boolean;
  onStart: () => void;
  onQuit: () => void;
}) {
  const { t } = p;
  const info = t.compete.modes[p.state.room.mode];

  return (
    <div className="cmp-setup-split">
      <section className="surface-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="eyebrow" style={{ marginBottom: 0 }}>{t.compete.roomCodeLabel}</div>
        <div className="mono cmp-code-big">{p.code}</div>
        <p className="muted" style={{ fontSize: 14 }}>{t.compete.lobbyShareLabel}</p>
        <div style={{ paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 4 }}>{info.title}</div>
          <p className="subtle" style={{ fontSize: 13.5 }}>{info.how}</p>
        </div>
      </section>

      <section className="surface-card">
        <h2 className="item-h3" style={{ marginBottom: 16 }}>
          {t.compete.playersHeading(p.state.players.length)}
        </h2>

        <div className="cmp-players">
          {p.state.players.map((pl, idx) => (
            <div key={pl.id} className={`cmp-player${pl.id === p.meId ? ' me' : ''}`}>
              <span className="mono subtle" style={{ width: 24, fontSize: 12 }}>{String(idx + 1).padStart(2, '0')}</span>
              <span style={{ fontSize: 22 }}>{pl.avatar}</span>
              <span style={{ flex: 1, fontWeight: 500, fontSize: 15 }}>{pl.name}</span>
              {pl.isHost && <span className="tag">{t.compete.hostBadge}</span>}
              {pl.id === p.meId && <span className="tag tag-accent">{t.compete.youBadge}</span>}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          {p.iAmHost ? (
            <button
              type="button"
              className="btn-primary"
              disabled={p.busy || p.state.players.length < 2}
              onClick={p.onStart}
            >
              {t.compete.startRaceBtn} →
            </button>
          ) : (
            <span className="muted" style={{ fontSize: 14 }}>{t.compete.waitForHost}</span>
          )}
          {p.iAmHost && p.state.players.length < 2 && (
            <span className="subtle" style={{ fontSize: 13.5 }}>{t.compete.needMorePlayers}</span>
          )}
          <button type="button" className="btn-secondary" onClick={p.onQuit} style={{ marginLeft: 'auto' }}>
            {t.compete.leaveRoomBtn}
          </button>
        </div>
      </section>
    </div>
  );
}

// ───────────────────────────── race ─────────────────────────────

function RaceView(p: {
  lang: Locale;
  t: CopyDict;
  state: RoomState;
  meId: string;
  score: number;
  setScore: (fn: (s: number) => number) => void;
  setProgress: (v: number) => void;
  done: boolean;
  setDone: (v: boolean) => void;
}) {
  const { room } = p.state;
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    const startedAt = room.startedAt ?? Date.now();
    const iv = setInterval(() => {
      const left = 3 - Math.floor((Date.now() - startedAt) / 1000);
      setCountdown(left > 0 ? left : 0);
      if (left <= 0) clearInterval(iv);
    }, 100);
    return () => clearInterval(iv);
  }, [room.startedAt]);

  const live = countdown <= 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <LiveBoard t={p.t} state={p.state} meId={p.meId} />

      {!live && (
        <div className="surface-card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div className="mono" style={{ fontSize: 56, fontWeight: 600, lineHeight: 1 }}>{countdown}</div>
          <div className="muted" style={{ fontSize: 15, marginTop: 12 }}>{p.t.compete.getReady}</div>
        </div>
      )}

      {live && !p.done && room.mode === 'typing' && (
        <TypingRace
          lang={p.lang}
          t={p.t}
          seed={room.seed}
          rounds={room.rounds}
          level={room.level ?? 2}
          setScore={p.setScore}
          setProgress={p.setProgress}
          onDone={() => p.setDone(true)}
        />
      )}
      {live && !p.done && room.mode === 'dragdrop' && (
        <DragDropRace
          lang={p.lang}
          t={p.t}
          seed={room.seed}
          rounds={room.rounds}
          setScore={p.setScore}
          setProgress={p.setProgress}
          onDone={() => p.setDone(true)}
        />
      )}
      {live && !p.done && room.mode === 'filesort' && (
        <FileSortRace
          lang={p.lang}
          t={p.t}
          seed={room.seed}
          rounds={room.rounds}
          setScore={p.setScore}
          setProgress={p.setProgress}
          onDone={() => p.setDone(true)}
        />
      )}
      {live && !p.done && room.mode === 'scamquiz' && (
        <ScamQuizRace
          lang={p.lang}
          t={p.t}
          seed={room.seed}
          rounds={room.rounds}
          setScore={p.setScore}
          setProgress={p.setProgress}
          onDone={() => p.setDone(true)}
        />
      )}

      {live && p.done && (
        <div className="surface-card" style={{ textAlign: 'center', padding: '40px 24px' }}>
          <h3 className="section-h2" style={{ marginBottom: 8 }}>{p.t.compete.finishedTitle}</h3>
          <p className="muted">{p.t.compete.finishedSub(p.score)}</p>
        </div>
      )}
    </div>
  );
}

function LiveBoard({ t, state, meId }: { t: CopyDict; state: RoomState; meId: string }) {
  const sorted = [...state.players].sort((a, b) => (b.score - a.score) || (b.progress - a.progress));
  return (
    <section className="surface-card">
      <div className="eyebrow" style={{ marginBottom: 12 }}>{t.compete.liveBoardTitle}</div>
      <div className="cmp-bars">
        {sorted.map((pl: Player, i) => (
          <div key={pl.id} className={`cmp-bar-row${pl.id === meId ? ' me' : ''}`}>
            <span className="mono subtle" style={{ width: 24, fontSize: 12 }}>{String(i + 1).padStart(2, '0')}</span>
            <span style={{ fontSize: 18 }}>{pl.avatar}</span>
            <span className="cmp-bar-name">
              {pl.name}{pl.id === meId ? t.compete.youSuffix : ''}
            </span>
            <div className="cmp-bar-track">
              <div className="cmp-bar-fill" style={{ width: `${Math.max(2, pl.progress)}%` }} />
            </div>
            <span className="mono cmp-bar-score">
              {pl.score}{pl.finishedAt ? ' ✓' : ''}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── typing ──
function TypingRace(p: {
  lang: Locale;
  t: CopyDict;
  seed: number;
  rounds: number;
  level: TypingLevel;
  setScore: (fn: (s: number) => number) => void;
  setProgress: (v: number) => void;
  onDone: () => void;
}) {
  const phrases = useMemo<TypingPhrase[]>(() => pickTyping(p.seed, p.rounds, p.level), [p.seed, p.rounds, p.level]);
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const advancingRef = useRef(false);

  useEffect(() => { inputRef.current?.focus(); }, [idx]);

  const currentPhrase = phrases[idx];
  const target = currentPhrase ? getTypingText(currentPhrase, p.lang) : '';

  useEffect(() => {
    if (!target || typed !== target || advancingRef.current) return;

    advancingRef.current = true;
    const timer = window.setTimeout(() => {
      const next = idx + 1;
      p.setScore((s) => s + 1);
      p.setProgress(Math.round((next / phrases.length) * 100));
      setTyped('');
      if (next >= phrases.length) p.onDone();
      else setIdx(next);
      advancingRef.current = false;
    }, 0);

    return () => {
      window.clearTimeout(timer);
      advancingRef.current = false;
    };
  }, [idx, p, phrases.length, target, typed]);

  const chars = [...target].map((ch, i) => {
    const c = [...typed][i];
    const cls = c === undefined ? '' : c === ch ? ' ok' : ' bad';
    return <span key={i} className={`cmp-ch${cls}`}>{ch}</span>;
  });

  return (
    <section className="surface-card">
      <div className="eyebrow">{p.t.compete.typingRound(idx + 1, phrases.length)}</div>
      <div className="cmp-phrase">{chars}</div>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          ref={inputRef}
          className="input-field"
          style={{ flex: 1, minWidth: 240, fontSize: 18, padding: '12px 16px' }}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onPaste={(e) => e.preventDefault()}
          placeholder={p.t.compete.typingPlaceholder}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
        />
        <Speaker say={target} />
      </div>
      <p className="subtle" style={{ fontSize: 13, marginTop: 12 }}>{p.t.compete.typingHint}</p>
    </section>
  );
}

// ── drag & drop sprint ──
function DragDropRace(p: {
  lang: Locale;
  t: CopyDict;
  seed: number;
  rounds: number;
  setScore: (fn: (s: number) => number) => void;
  setProgress: (v: number) => void;
  onDone: () => void;
}) {
  const quarter = Math.max(1, Math.round(p.rounds / 4));
  const [round, setRound] = useState(0);
  const phase: 'click' | 'dclick' | 'drag' | 'ctxmen' =
    round < quarter ? 'click' : round < quarter * 2 ? 'dclick' : round < quarter * 3 ? 'drag' : 'ctxmen';

  const dragItems = useMemo<DragItem[]>(() => pickDragItems(DRAGDROP_ITEMS, p.seed, quarter), [p.seed, quarter]);
  const icons = useMemo<DesktopIcon[]>(() => pickSeededGeneric(DESKTOP_ICONS, p.seed + 1, quarter), [p.seed, quarter]);
  const ctxTasks = useMemo<ContextTask[]>(() => pickSeededGeneric(CONTEXT_TASKS, p.seed + 2, quarter), [p.seed, quarter]);

  function advance(scored = true) {
    const next = round + 1;
    if (scored) p.setScore((s) => s + 1);
    p.setProgress(Math.round((next / p.rounds) * 100));
    if (next >= p.rounds) {
      p.onDone();
      return;
    }
    setRound(next);
  }

  const phaseLabel =
    phase === 'click'
      ? p.t.compete.phaseClick
      : phase === 'dclick'
        ? p.t.compete.phaseDclick
        : phase === 'drag'
          ? p.t.compete.phaseDrag
          : p.t.compete.phaseCtx;

  return (
    <section className="surface-card">
      <div className="eyebrow">{p.t.compete.dragRound(round + 1, p.rounds, phaseLabel)}</div>
      {phase === 'click' && (
        <ShrinkTarget
          key={round}
          t={p.t}
          seed={p.seed}
          round={round}
          onHit={() => advance(true)}
          onMiss={() => advance(false)}
        />
      )}
      {phase === 'dclick' && (
        <DoubleClickIcon
          key={round}
          lang={p.lang}
          t={p.t}
          icon={icons[round - quarter]}
          onOpen={advance}
        />
      )}
      {phase === 'drag' && (
        <DragToBin
          key={round}
          lang={p.lang}
          t={p.t}
          item={dragItems[round - quarter * 2]}
          onDrop={advance}
        />
      )}
      {phase === 'ctxmen' && (
        <ContextMenuTask
          key={round}
          lang={p.lang}
          t={p.t}
          task={ctxTasks[round - quarter * 3]}
          seed={p.seed + round}
          onPick={advance}
        />
      )}
    </section>
  );
}

function ShrinkTarget(p: { t: CopyDict; seed: number; round: number; onHit: () => void; onMiss: () => void }) {
  const rnd = useMemo(() => mulberry32((p.seed + p.round * 9973) >>> 0), [p.seed, p.round]);
  const x = useMemo(() => 12 + rnd() * 76, [rnd]);
  const y = useMemo(() => 16 + rnd() * 68, [rnd]);
  const duration = useMemo(() => 1400 + Math.floor(rnd() * 1000), [rnd]);
  const [shrunk, setShrunk] = useState(false);
  const missTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resolvedRef = useRef(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShrunk(true));
    missTimer.current = setTimeout(() => {
      if (resolvedRef.current) return;
      resolvedRef.current = true;
      p.onMiss();
    }, duration + 60);
    return () => {
      cancelAnimationFrame(raf);
      if (missTimer.current) clearTimeout(missTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration]);

  function click() {
    if (resolvedRef.current) return;
    resolvedRef.current = true;
    if (missTimer.current) clearTimeout(missTimer.current);
    p.onHit();
  }

  return (
    <div>
      <div className="cmp-shrink-area">
        <button
          type="button"
          className="cmp-shrink-target"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: shrunk ? 8 : 76,
            height: shrunk ? 8 : 76,
            transitionDuration: `${duration}ms`,
          }}
          onClick={click}
          aria-label={p.t.compete.targetAria}
        />
      </div>
      <p className="subtle" style={{ fontSize: 13, marginTop: 12 }}>{p.t.compete.shrinkHint}</p>
    </div>
  );
}

function DragToBin(p: { lang: Locale; t: CopyDict; item: DragItem | undefined; onDrop: () => void }) {
  const [over, setOver] = useState(false);
  const [dropped, setDropped] = useState(false);
  if (!p.item) return null;

  const itemLabel = getDragItemLabel(p.item, p.lang);
  const binLabel = getRecycleBinLabel(RECYCLE_BIN, p.lang);

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    if (dropped) return;
    setDropped(true);
    p.onDrop();
  }

  return (
    <div>
      <div className="cmp-drag-area">
        <div
          className="cmp-drag-item"
          draggable
          onDragStart={(e) => e.dataTransfer.setData('text/plain', p.item!.id)}
        >
          <span style={{ fontSize: 32 }}>{p.item.icon}</span>
          <span className="mono" style={{ fontSize: 13 }}>{itemLabel}</span>
        </div>
        <div
          className={`cmp-drag-zone${over ? ' over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={handleDrop}
        >
          <span style={{ fontSize: 28 }}>{RECYCLE_BIN.icon}</span>
          <span style={{ fontSize: 13, fontWeight: 500 }}>{binLabel}</span>
        </div>
      </div>
      <p className="subtle" style={{ fontSize: 13 }}>{p.t.compete.dragBinHint}</p>
    </div>
  );
}

function pickSeededGeneric<T>(bank: readonly T[], seed: number, n: number): T[] {
  const pool = bank.slice();
  const count = Math.max(0, Math.min(Math.floor(n), pool.length));
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(rnd() * (pool.length - i));
    const tmp = pool[i];
    pool[i] = pool[j];
    pool[j] = tmp;
  }
  if (n <= pool.length) return pool.slice(0, count);
  const out: T[] = [];
  while (out.length < n) out.push(...pool);
  return out.slice(0, n);
}

function DoubleClickIcon(p: { lang: Locale; t: CopyDict; icon: DesktopIcon | undefined; onOpen: () => void }) {
  const [opened, setOpened] = useState(false);
  const clickCount = useRef(0);
  const clickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  if (!p.icon) return null;

  const label = getDesktopIconLabel(p.icon, p.lang);

  function handleClick() {
    if (opened) return;
    clickCount.current += 1;
    if (clickTimer.current) clearTimeout(clickTimer.current);
    if (clickCount.current >= 2) {
      setOpened(true);
      setTimeout(() => p.onOpen(), 250);
    } else {
      clickTimer.current = setTimeout(() => { clickCount.current = 0; }, 420);
    }
  }

  return (
    <div className="cmp-dclick-area">
      <button
        type="button"
        className={`cmp-desktop-icon${opened ? ' opened' : ''}`}
        onClick={handleClick}
        aria-label={label}
      >
        <span style={{ fontSize: 38 }}>{p.icon.icon}</span>
        <span style={{ fontSize: 13, fontWeight: 500 }}>{label}</span>
      </button>
      <p className="subtle" style={{ fontSize: 13 }}>
        {opened ? p.t.compete.dclickOpened : p.t.compete.dclickHint(label)}
      </p>
    </div>
  );
}

function ContextMenuTask(p: {
  lang: Locale;
  t: CopyDict;
  task: ContextTask | undefined;
  seed: number;
  onPick: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [pickedSlot, setPickedSlot] = useState<number | null>(null);

  // Shuffle option slot indices (0 = target action, 1..N = decoys) deterministically
  // so toggling language mid-round dynamically updates labels without breaking validation.
  const slotOrder = useMemo(() => {
    if (!p.task) return [];
    const indices = [0, ...p.task.decoys.map((_, i) => i + 1)];
    const rnd = mulberry32(p.seed);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    return indices;
  }, [p.seed, p.task]);

  if (!p.task) return null;

  const localized = getContextTaskText(p.task, p.lang);
  const allLabels = [localized.action, ...localized.decoys];

  function choose(slot: number) {
    if (pickedSlot !== null) return;
    setPickedSlot(slot);
    setMenuOpen(false);
    if (slot === 0) setTimeout(() => p.onPick(), 350);
    else setTimeout(() => setPickedSlot(null), 1100);
  }

  return (
    <div className="cmp-ctxmen-area">
      <div style={{ fontSize: 14, fontWeight: 500 }}>
        {p.t.compete.ctxGoal(localized.action)}
      </div>
      <button
        type="button"
        className="cmp-drag-item"
        style={{ cursor: 'context-menu' }}
        onContextMenu={(e) => { e.preventDefault(); if (pickedSlot === null) setMenuOpen(true); }}
        onClick={(e) => { e.preventDefault(); if (pickedSlot === null) setMenuOpen((v) => !v); }}
      >
        <span style={{ fontSize: 34 }}>{p.task.fileIcon}</span>
        <span className="mono" style={{ fontSize: 13 }}>{localized.fileLabel}</span>
      </button>

      {menuOpen && (
        <div className="cmp-ctxmenu">
          {slotOrder.map((slot) => (
            <button
              key={slot}
              type="button"
              className="cmp-ctxmenu-item"
              onClick={() => choose(slot)}
            >
              {allLabels[slot]}
            </button>
          ))}
        </div>
      )}

      {pickedSlot !== null ? (
        <p style={{ fontSize: 13.5, fontWeight: 500, color: pickedSlot === 0 ? 'var(--accent)' : 'var(--danger)' }}>
          {pickedSlot === 0 ? p.t.compete.ctxCorrect : p.t.compete.ctxWrong(allLabels[pickedSlot] ?? '')}
        </p>
      ) : (
        <p className="subtle" style={{ fontSize: 13 }}>{p.t.compete.ctxHint}</p>
      )}
    </div>
  );
}

// ── file sorting ──
function FileSortRace(p: {
  lang: Locale;
  t: CopyDict;
  seed: number;
  rounds: number;
  setScore: (fn: (s: number) => number) => void;
  setProgress: (v: number) => void;
  onDone: () => void;
}) {
  const items = useMemo<DragItem[]>(() => pickDragItems(FILESORT_ITEMS, p.seed, p.rounds), [p.seed, p.rounds]);
  const [round, setRound] = useState(0);
  const [wrongFlash, setWrongFlash] = useState(false);
  const item = items[round];
  if (!item) return null;

  const itemLabel = getDragItemLabel(item, p.lang);

  function handleDrop(e: DragEvent, folderId: string) {
    e.preventDefault();
    if (folderId === item.folder) {
      const next = round + 1;
      p.setScore((s) => s + 1);
      p.setProgress(Math.round((next / p.rounds) * 100));
      if (next >= p.rounds) {
        p.onDone();
        return;
      }
      setRound(next);
    } else {
      setWrongFlash(true);
      setTimeout(() => setWrongFlash(false), 300);
    }
  }

  return (
    <section className="surface-card">
      <div className="eyebrow">{p.t.compete.filesortRound(round + 1, p.rounds)}</div>
      <div className="cmp-drag-area">
        <div
          className={`cmp-drag-item${wrongFlash ? ' bad' : ''}`}
          draggable
          onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
        >
          <span style={{ fontSize: 34 }}>{item.icon}</span>
          <span className="mono" style={{ fontSize: 13 }}>{itemLabel}</span>
        </div>

        <div className="cmp-folders">
          {FILESORT_FOLDERS.map((f) => (
            <div
              key={f.id}
              className="cmp-folder"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(e, f.id)}
            >
              <span style={{ fontSize: 26 }}>{f.icon}</span>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{getFolderLabel(f, p.lang)}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="subtle" style={{ fontSize: 13 }}>{p.t.compete.filesortHint}</p>
    </section>
  );
}

// ── real vs. scam speed quiz ──
const SCAM_BUZZ_MS = 10_000;

function ScamQuizRace(p: {
  lang: Locale;
  t: CopyDict;
  seed: number;
  rounds: number;
  setScore: (fn: (s: number) => number) => void;
  setProgress: (v: number) => void;
  onDone: () => void;
}) {
  const pool = useMemo<ScamQ[]>(() => pickScamQuiz(p.seed, Math.max(p.rounds * 2, p.rounds)), [p.seed, p.rounds]);
  const [attempt, setAttempt] = useState(0);
  const [position, setPosition] = useState(0);
  const [picked, setPicked] = useState<ScamQ['category'] | null>(null);

  const q = pool[attempt % pool.length];
  if (!q) return null;

  const localized = getScamPrompt(q, p.lang);

  function choose(cat: ScamQ['category'] | null) {
    if (picked !== null) return;
    setPicked(cat ?? ('__timeout__' as ScamQ['category']));
    const right = cat === q.category;
    const nextPos = right ? position + 1 : Math.max(0, position - 1);
    if (right) p.setScore((s) => s + 1);
    p.setProgress(Math.round((nextPos / p.rounds) * 100));
    setTimeout(() => {
      if (nextPos >= p.rounds) {
        p.onDone();
        return;
      }
      setPosition(nextPos);
      setAttempt((a) => a + 1);
      setPicked(null);
    }, right ? 900 : 1600);
  }

  const cats: { key: ScamQ['category']; label: string }[] = [
    { key: 'safe', label: p.t.compete.scamSafe },
    { key: 'scam', label: p.t.compete.scamScam },
    { key: 'dangerous', label: p.t.compete.scamDanger },
  ];

  const kindTag = q.kind.toUpperCase();

  return (
    <section className="surface-card">
      <div className="eyebrow">{p.t.compete.scamRound(position, p.rounds, attempt + 1)}</div>
      <BuzzTimer key={attempt} active={picked === null} onTimeout={() => choose(null)} />

      <div className="cmp-q">
        <span className="tag">{kindTag}</span>
        <p style={{ flex: 1, fontSize: 17, fontWeight: 500, lineHeight: 1.55 }}>{localized.text}</p>
        <Speaker say={localized.text} />
      </div>

      <div className="cmp-scam-opts">
        {cats.map((c) => {
          const stateCls =
            picked === null
              ? ''
              : c.key === q.category
                ? ' correct'
                : c.key === picked
                  ? ' wrong'
                  : '';
          return (
            <button
              key={c.key}
              type="button"
              className={`cmp-scam-opt${stateCls}`}
              onClick={() => choose(c.key)}
              disabled={picked !== null}
            >
              <span>{c.label}</span>
              <Speaker say={c.label} size="sm" />
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className={`cmp-why${picked === q.category ? ' ok' : ' bad'}`}>
          <span style={{ flex: 1 }}>
            <strong>{picked === q.category ? p.t.compete.scamRightPrefix : p.t.compete.scamWrongPrefix}</strong>
            {localized.why}
          </span>
          <Speaker say={localized.why} size="sm" />
        </div>
      )}
    </section>
  );
}

function BuzzTimer(p: { active: boolean; onTimeout: () => void }) {
  const [msLeft, setMsLeft] = useState(SCAM_BUZZ_MS);
  const startRef = useRef<number | null>(null);
  const firedRef = useRef(false);

  useEffect(() => {
    if (!p.active) return;
    startRef.current = Date.now();
    const iv = setInterval(() => {
      const left = SCAM_BUZZ_MS - (Date.now() - (startRef.current ?? Date.now()));
      setMsLeft(Math.max(0, left));
      if (left <= 0 && !firedRef.current) {
        firedRef.current = true;
        clearInterval(iv);
        p.onTimeout();
      }
    }, 100);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.active]);

  const pct = Math.round((msLeft / SCAM_BUZZ_MS) * 100);
  return (
    <div className="cmp-buzz-bar">
      <div className="cmp-buzz-fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

// ───────────────────────────── results ─────────────────────────────

function ResultsView(p: {
  t: CopyDict;
  state: RoomState;
  meId: string;
  iAmHost: boolean;
  busy: boolean;
  onRematch: () => void;
  onQuit: () => void;
}) {
  const { t } = p;
  const sorted = [...p.state.players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.finishedAt && b.finishedAt) return a.finishedAt - b.finishedAt;
    if (a.finishedAt) return -1;
    if (b.finishedAt) return 1;
    return b.progress - a.progress;
  });
  const myPos = sorted.findIndex((x) => x.id === p.meId) + 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section className="surface-card">
        <div className="eyebrow">{t.compete.standingsTitle}</div>
        <h2 className="section-h2" style={{ marginBottom: 4 }}>
          {myPos === 1 ? t.compete.winHeading : t.compete.rankHeading(myPos, sorted.length)}
        </h2>
        <p className="muted" style={{ fontSize: 15 }}>{t.compete.resultsSub}</p>
      </section>

      <section className="surface-card" style={{ padding: 0, overflow: 'hidden' }}>
        {sorted.map((pl, i) => (
          <div
            key={pl.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '16px 24px',
              borderBottom: i === sorted.length - 1 ? 'none' : '1px solid var(--border)',
              backgroundColor: pl.id === p.meId ? 'var(--accent-soft)' : 'var(--surface)',
            }}
          >
            <span className="mono" style={{ width: 28, fontWeight: 600, fontSize: 14 }}>
              #{i + 1}
            </span>
            <span style={{ fontSize: 22 }}>{pl.avatar}</span>
            <span style={{ flex: 1, fontWeight: 500 }}>
              {pl.name}{pl.id === p.meId ? t.compete.youSuffix : ''}
            </span>
            <span className="mono" style={{ fontWeight: 600, color: 'var(--ink)' }}>
              {t.compete.pointsUnit(pl.score)}
            </span>
          </div>
        ))}
      </section>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        {p.iAmHost ? (
          <button type="button" className="btn-primary" disabled={p.busy} onClick={p.onRematch}>
            {t.compete.rematchBtn}
          </button>
        ) : (
          <span className="muted" style={{ fontSize: 14 }}>{t.compete.waitRematch}</span>
        )}
        <button type="button" className="btn-secondary" onClick={p.onQuit}>
          {t.compete.leaveRoomBtn}
        </button>
      </div>
    </div>
  );
}

const CSS = `
.cmp-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
  padding-bottom: 28px;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--border);
}

.cmp-roombox {
  background: var(--pop-yellow);
  border: 2px solid var(--ink);
  border-radius: var(--r-md);
  box-shadow: var(--shadow-md);
  padding: 12px 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.cmp-roombox-code {
  font-size: 26px;
  letter-spacing: 0.14em;
  color: var(--ink);
}

.cmp-alert {
  background: var(--danger-soft);
  border: 2px solid var(--ink);
  box-shadow: var(--shadow-sm);
  color: var(--ink);
  border-radius: var(--r-sm);
  padding: 12px 16px;
  margin-bottom: 24px;
  font-size: 14px;
  font-weight: 600;
}

.cmp-setup-split {
  display: grid;
  grid-template-columns: 7fr 5fr;
  gap: 24px;
  align-items: start;
}

.cmp-label {
  display: block;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  margin-bottom: 8px;
}

.cmp-avatars {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.cmp-av {
  width: 44px;
  height: 44px;
  border-radius: var(--r-sm);
  border: 2px solid var(--ink);
  background: var(--surface);
  font-size: 22px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 2px 2px 0 rgba(24, 24, 27, 0.2);
  transition: transform var(--press) var(--ease-out), background-color 120ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .cmp-av:hover {
    background: var(--pop-yellow-soft);
    transform: translate(-1px, -1px);
  }
}

.cmp-av:active {
  transform: scale(0.94);
}

.cmp-av.on {
  background: var(--pop-yellow);
  box-shadow: var(--shadow-sm);
}

.cmp-mode-row {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 18px 24px;
  border: none;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
  text-align: left;
  cursor: pointer;
  transition: background-color 0.12s ease;
}

.cmp-mode-row:last-child {
  border-bottom: none;
}

.cmp-mode-row:hover {
  background: var(--pop-yellow-soft);
}

.cmp-mode-row.on {
  background: var(--pop-sky-soft);
}

.cmp-radio {
  width: 18px;
  height: 18px;
  margin-top: 3px;
  border-radius: 50%;
  border: 2px solid var(--ink);
  background: var(--surface);
  flex-shrink: 0;
  position: relative;
}

.cmp-radio.on::after {
  content: '';
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--ink);
}

.cmp-levels {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.cmp-level {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 12px;
  border: 2px solid var(--ink);
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: 2px 2px 0 var(--ink);
  cursor: pointer;
  text-align: left;
}

.cmp-level:hover {
  background: var(--pop-yellow-soft);
}

.cmp-level.on {
  background: var(--pop-mint-soft);
}

.cmp-divider {
  margin: 20px 0;
  border-top: 2px dashed rgba(24, 24, 27, 0.25);
  padding-top: 16px;
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-secondary);
}

.cmp-code-input {
  width: 112px;
  text-align: center;
  letter-spacing: 0.2em;
  font-size: 18px;
  font-weight: 700;
  text-transform: uppercase;
}

.cmp-code-big {
  font-size: 48px;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--ink);
  line-height: 1.1;
  text-shadow: 3px 3px 0 var(--pop-yellow);
}

.cmp-players {
  display: flex;
  flex-direction: column;
  border: 2px solid var(--ink);
  border-radius: var(--r-sm);
  overflow: hidden;
}

.cmp-player {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.cmp-player:last-child {
  border-bottom: none;
}

.cmp-player.me {
  background: var(--pop-mint-soft);
}

.cmp-bars {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.cmp-bar-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cmp-bar-row.me .cmp-bar-name {
  font-weight: 700;
}

.cmp-bar-name {
  width: 120px;
  font-family: var(--font-display);
  font-size: 15px;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cmp-bar-track {
  flex: 1;
  height: 14px;
  background: var(--surface-subtle);
  border: 2px solid var(--ink);
  border-radius: 6px;
  overflow: hidden;
}

.cmp-bar-fill {
  height: 100%;
  background: var(--pop-mint);
  border-right: 2px solid var(--ink);
  transition: width 0.3s ease;
}

.cmp-bar-score {
  width: 56px;
  text-align: right;
  font-size: 14px;
  font-weight: 700;
}

.cmp-phrase {
  font-size: 22px;
  font-weight: 600;
  line-height: 1.6;
  color: var(--ink-tertiary);
  background: var(--pop-yellow-soft);
  border: 2px solid var(--ink);
  border-radius: var(--r-sm);
  padding: 20px;
  margin: 12px 0 16px;
  word-break: break-word;
}

.cmp-ch.ok {
  color: var(--ink);
}

.cmp-ch.bad {
  color: var(--danger);
  background: var(--danger-soft);
}

.cmp-shrink-area {
  position: relative;
  height: 260px;
  margin-top: 12px;
  background: var(--pop-sky-soft);
  border: 2px solid var(--ink);
  border-radius: var(--r-md);
  overflow: hidden;
}

.cmp-shrink-target {
  position: absolute;
  border-radius: 50%;
  background: var(--pop-coral);
  border: 2.5px solid var(--ink);
  box-shadow: 3px 3px 0 var(--ink);
  cursor: pointer;
  transform: translate(-50%, -50%);
  transition-property: width, height;
  transition-timing-function: linear;
  padding: 0;
}

.cmp-drag-area {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 20px;
  flex-wrap: wrap;
  padding: 24px 0;
}

.cmp-drag-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 22px;
  border: 2px solid var(--ink);
  border-radius: var(--r-md);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  cursor: grab;
  user-select: none;
}

.cmp-drag-item.bad {
  background: var(--danger-soft);
}

.cmp-drag-zone,
.cmp-folder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 24px;
  border: 2px dashed var(--ink);
  border-radius: var(--r-md);
  background: var(--pop-yellow-soft);
  min-width: 112px;
}

.cmp-drag-zone.over,
.cmp-folder:hover {
  background: var(--pop-mint-soft);
  border-style: solid;
}

.cmp-folders {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
}

.cmp-dclick-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 32px 0;
}

.cmp-desktop-icon {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 20px 28px;
  border: 2px solid var(--ink);
  border-radius: var(--r-md);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  user-select: none;
}

.cmp-desktop-icon.opened {
  background: var(--pop-mint-soft);
}

.cmp-ctxmen-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 20px 0;
}

.cmp-ctxmenu {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 2px solid var(--ink);
  border-radius: var(--r-sm);
  box-shadow: var(--shadow-md);
  overflow: hidden;
  min-width: 190px;
}

.cmp-ctxmenu-item {
  padding: 10px 16px;
  text-align: left;
  background: var(--surface);
  border: none;
  border-bottom: 1.5px solid var(--ink);
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  cursor: pointer;
}

.cmp-ctxmenu-item:last-child {
  border-bottom: none;
}

.cmp-ctxmenu-item:hover {
  background: var(--pop-yellow-soft);
}

.cmp-buzz-bar {
  height: 10px;
  background: var(--surface-subtle);
  border: 2px solid var(--ink);
  border-radius: 6px;
  overflow: hidden;
  margin: 12px 0 20px;
}

.cmp-buzz-fill {
  height: 100%;
  background: var(--pop-coral);
  transition: width 0.1s linear;
}

.cmp-q {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 20px;
}

.cmp-scam-opts {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.cmp-scam-opt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 14px 16px;
  border: 2px solid var(--ink);
  border-radius: var(--r-sm);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  font-family: var(--font-display);
  font-size: 16px;
  font-weight: 700;
  color: var(--ink);
  transition: transform var(--press) var(--ease-out), box-shadow var(--press) var(--ease-out), background-color 120ms ease;
}

@media (hover: hover) and (pointer: fine) {
  .cmp-scam-opt:hover:not(:disabled) {
    background: var(--pop-yellow-soft);
    transform: translate(-1px, -1px);
    box-shadow: var(--shadow-sm-hover);
  }
}

.cmp-scam-opt:active:not(:disabled) {
  transform: translate(2px, 2px);
  box-shadow: 0 0 0 var(--ink);
}

.cmp-scam-opt.correct {
  background: var(--pop-mint);
}

.cmp-scam-opt.wrong {
  background: var(--danger-soft);
}

.cmp-why {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding: 12px 16px;
  border-radius: var(--r-sm);
  font-size: 14.5px;
  font-weight: 500;
  border: 2px solid var(--ink);
  box-shadow: var(--shadow-sm);
}

.cmp-why.ok {
  background: var(--pop-mint-soft);
}

.cmp-why.bad {
  background: var(--danger-soft);
}

@media (max-width: 820px) {
  .cmp-setup-split {
    grid-template-columns: 1fr;
  }

  .cmp-scam-opts {
    grid-template-columns: 1fr;
  }
}
`;
