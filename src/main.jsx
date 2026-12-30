import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/nunito-sans';
import {
  PanelsTopLeft,
  History,
  ChartNoAxesColumn,
  Globe,
  ChevronDown,
  Layers,
  Timer,
  Plus,
  Play,
  Pause,
  SkipForward,
  Square,
  Save,
  FolderOpen,
  GripVertical,
  Pencil,
  Trash2,
  Database,
  AudioLines,
  ArrowUp,
  ArrowDown,
  Check,
} from 'lucide-react';
import { labels } from './labels';
import {
  starter,
  advance,
  load,
  start,
  clock,
  sum,
  key,
  planned,
  actual,
  group,
} from './session';
import {
  Block,
  IconButton,
  Modal,
  Editor,
  Dial,
  Summary,
  Records,
} from './components';
import './style.css';

function App() {
  const [data, render] = useState(load);
  const current = useRef(data);
  const [page, setPage] = useState('studio');
  const [modal, show] = useState(null);
  const [notice, notify] = useState('');
  const [conflict, setConflict] = useState(false);
  const blocked = useRef(false);
  const player = useRef(null);
  const { lang, draft, saved, active: s } = data;
  useEffect(() => {
    if (
      s &&
      page === 'studio' &&
      window.matchMedia('(max-width:850px)').matches
    )
      player.current?.scrollIntoView({ block: 'start' });
  }, [!!s, page]);
  const [drag, setDrag] = useState(null);
  const destination = useRef(null);
  const t = labels(lang);
  const close = () => show(null);
  const back = () => setPage('studio');
  // Commit the session and its history entry as a single snapshot. The ref
  // keeps button clicks and timer callbacks on the same up-to-date state.
  function commit(patch, persist = true) {
    if (blocked.current) return;
    const next = { ...current.current, ...patch };
    if (persist && !next.storageError) {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        next.storageError = true;
      }
    }
    current.current = next;
    render(next);
  }
  function run(action = 'tick') {
    const prev = current.current.active;
    if (!prev || blocked.current) return;
    const next = advance(prev, Date.now(), action);
    if (action === 'resume') delete next.recovered;
    if (next.ended) {
      commit({ active: null, history: [next, ...current.current.history] });
      back();
      show({ type: 'summary', s: next });
    } else {
      const checkpoint =
        action !== 'tick' ||
        prev.index !== next.index ||
        Math.floor(prev.stamp / 1000) !== Math.floor(next.stamp / 1000);
      commit({ active: next }, checkpoint);
    }
  }
  useEffect(() => {
    const tick = () => {
      if (current.current.active?.stamp != null) run();
    };
    const checkpoint = () => {
      if (current.current.active?.stamp != null) run('checkpoint');
    };
    const changed = (e) => {
      if (e.key === key && e.newValue !== localStorage.getItem(key)) return;
      if (e.key === key || e.key === null) {
        blocked.current = true;
        setConflict(true);
        close();
      }
    };
    const id = setInterval(tick, 250);
    document.addEventListener('visibilitychange', checkpoint);
    window.addEventListener('pagehide', checkpoint);
    window.addEventListener('storage', changed);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', checkpoint);
      window.removeEventListener('pagehide', checkpoint);
      window.removeEventListener('storage', changed);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.title + ' ' + t.accent + ' · Pulse';
  }, [lang]);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => notify(''), 2300);
      return () => clearTimeout(id);
    }
  }, [notice]);
  function ask(title, message, action) {
    show({ type: 'confirm', title, message, action });
  }
  function replace(blocks) {
    commit({ draft: blocks });
    close();
  }
  function move(i, j) {
    if (j < 0 || j >= draft.length || i === j) return;
    const blocks = [...draft];
    blocks.splice(j, 0, ...blocks.splice(i, 1));
    replace(blocks);
  }
  function save(e) {
    e.preventDefault();
    const name = e.target.elements.routine.value.trim();
    if (!name) return;
    const store = () => {
      commit({
        saved: [
          { name, blocks: draft },
          ...saved.filter((r) => r.name !== name),
        ],
      });
      close();
      notify(t.saveOk);
    };
    if (saved.some((r) => r.name === name)) ask(t.save, t.overwrite, store);
    else store();
  }
  const block = s?.blocks[s.index];
  const paused = s?.stamp === null;
  const done = s ? sum(s.blocks.slice(0, s.index)) + block.spent : 0;
  const pct = s ? Math.floor((done / sum(s.blocks)) * 100) : 0;
  const edit = (i) =>
    show({ type: 'edit', title: i == null ? t.add : t.edit, i });
  const view = (session) => show({ type: 'summary', s: session });
  const nav = [
    ['studio', PanelsTopLeft],
    ['history', History],
    ['stats', ChartNoAxesColumn],
  ];
  return (
    <>
      <div role="banner" className="top" inert={conflict || undefined}>
        <div className="wrap bar">
          <div className="brand">
            <img
              src={import.meta.env.BASE_URL + 'pulse.svg'}
              width="36"
              alt=""
            />
            Pulse
          </div>
          <nav>
            {nav.map(([k, I]) => (
              <button
                key={k}
                aria-current={page === k ? 'page' : undefined}
                onClick={() => setPage(k)}
              >
                <I />
                {t[k]}
                {s && k === 'studio' && <i />}
              </button>
            ))}
          </nav>
          <div className="language">
            <Globe />
            {lang.toUpperCase()}
            <ChevronDown size={15} />
            <select
              aria-label={t.language}
              value={lang}
              onChange={(e) => commit({ lang: e.target.value })}
            >
              <option value="en">English</option>
              <option value="ru">Русский</option>
            </select>
          </div>
        </div>
      </div>
      {conflict && (
        <div className="wrap">
          <p role="alert">{t.conflict}</p>
        </div>
      )}
      <main className="wrap" inert={conflict || undefined}>
        {data.storageError && <p role="alert">{t.error}</p>}
        <div className="hero">
          <div className="tag">
            <AudioLines />
            {t.tag}
          </div>
          <h1>
            {t.title} <em>{t.accent}</em>
          </h1>
          <div>{t.intro}</div>
        </div>
        {page !== 'studio' ? (
          <Records {...{ page, t, data, back, view }} />
        ) : (
          <div className={'layout ' + (s ? 'playing' : '')}>
            <section className="panel builder">
              {s ? (
                <>
                  <header>
                    <h2>
                      <Layers />
                      {t.progress}
                    </h2>
                    <b>{pct}%</b>
                  </header>
                  <progress
                    value={done}
                    max={sum(s.blocks)}
                    aria-label={t.progress}
                  />
                  <p>
                    {t.block} {s.index + 1} / {s.blocks.length} · {t.left}{' '}
                    {clock(sum(s.blocks) - done)}
                  </p>
                  <h3>{t.next}</h3>
                  {s.blocks.slice(s.index + 1).map((b, i) => (
                    <div className="row" key={i}>
                      <Block b={b} t={t} />
                    </div>
                  ))}
                  {s.index === s.blocks.length - 1 && <p>{t.last}</p>}
                  <div className="live">
                    <h3>
                      {t.tracked}
                      <span>
                        {clock(Math.floor(sum(s.blocks, actual) / 1000) * 1000)}
                      </span>
                    </h3>
                    {group(s.blocks.slice(0, s.index + 1)).map((b, i) => (
                      <div key={i}>
                        {t.label(b)}
                        <span>{clock(Math.floor(b.spent / 1000) * 1000)}</span>
                      </div>
                    ))}
                  </div>
                  {s.recovered && <p role="status">{t.recovered}</p>}
                </>
              ) : (
                <>
                  <header>
                    <h2>
                      <Layers />
                      {t.builder}
                    </h2>
                    <span className="count">{t.count(draft.length)}</span>
                    <button
                      className="plain"
                      disabled={!draft.length}
                      onClick={() => ask(t.clear, t.clearQ, () => replace([]))}
                    >
                      {t.clear}
                    </button>
                  </header>
                  {!draft.length && (
                    <div className="empty">
                      {t.empty}
                      <button
                        className="plain"
                        onClick={() => replace(starter())}
                      >
                        {t.example}
                      </button>
                    </div>
                  )}
                  {draft.map((b, i) => (
                    <div
                      key={i}
                      data-index={i}
                      className={'row practice ' + (drag === i ? 'drag' : '')}
                    >
                      <IconButton
                        label={t.move + ' · ' + t.label(b)}
                        className="icon grip"
                        disabled={draft.length < 2}
                        onPointerDown={(e) => {
                          e.currentTarget.setPointerCapture(e.pointerId);
                          destination.current = i;
                          setDrag(i);
                        }}
                        onPointerMove={(e) => {
                          if (!e.currentTarget.hasPointerCapture(e.pointerId))
                            return;
                          const row = document
                            .elementFromPoint(e.clientX, e.clientY)
                            ?.closest('[data-index]');
                          if (row) {
                            destination.current = +row.dataset.index;
                            setDrag(destination.current);
                          }
                        }}
                        onPointerCancel={() => setDrag(null)}
                        onPointerUp={(e) => {
                          setDrag(null);
                          if (destination.current !== i) {
                            move(i, destination.current);
                            e.currentTarget.blur();
                          }
                        }}
                        onClick={(e) => {
                          if (!e.detail || destination.current === i)
                            show({ type: 'move', i, title: t.move });
                        }}
                        onKeyDown={(e) => {
                          if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
                            e.preventDefault();
                            const j = i + (e.key === 'ArrowUp' ? -1 : 1);
                            move(i, j);
                            document.querySelectorAll('.grip')[j]?.focus();
                          }
                        }}
                      >
                        <GripVertical />
                      </IconButton>
                      <Block b={b} t={t}>
                        <div className="tools">
                          <IconButton
                            label={t.edit + ' · ' + t.label(b)}
                            onClick={() => edit(i)}
                          >
                            <Pencil />
                          </IconButton>
                          <IconButton
                            label={t.remove + ' · ' + t.label(b)}
                            onClick={() =>
                              replace(draft.filter((_, j) => j !== i))
                            }
                          >
                            <Trash2 />
                          </IconButton>
                        </div>
                      </Block>
                    </div>
                  ))}
                  <button className="add" onClick={() => edit(null)}>
                    <Plus />
                    {t.add}
                  </button>
                  <div className="actions">
                    <button
                      disabled={!draft.length}
                      onClick={() => show({ type: 'save', title: t.save })}
                    >
                      <Save />
                      {t.save}
                    </button>
                    <button
                      className="plain"
                      onClick={() => show({ type: 'saved', title: t.saved })}
                    >
                      <FolderOpen />
                      {t.saved}
                    </button>
                  </div>
                </>
              )}
            </section>
            <section className="panel overview" ref={player}>
              <header>
                <h2>
                  <Timer />
                  {s ? (paused ? t.paused : t.active) : t.overview}
                </h2>
              </header>
              {s && <h3 aria-live="polite">{t.label(block)}</h3>}
              <Dial
                time={clock(s ? planned(block) - block.spent : sum(draft))}
                fraction={
                  s ? 1 - block.spent / planned(block) : draft.length ? 1 : 0
                }
                label={s ? t.remaining : t.total}
              />
              {s ? (
                <>
                  <button
                    className="primary"
                    onClick={() => run(paused ? 'resume' : 'pause')}
                  >
                    {paused ? <Play /> : <Pause />}
                    {paused ? t.resume : t.pause}
                  </button>
                  <div className="controls">
                    <button
                      onClick={() =>
                        s.index === s.blocks.length - 1
                          ? ask(t.skip, t.endQ, () => run('skip'))
                          : run('skip')
                      }
                    >
                      <SkipForward />
                      {t.skip}
                    </button>
                    <button
                      onClick={() => ask(t.end, t.endQ, () => run('end'))}
                    >
                      <Square />
                      {t.end}
                    </button>
                  </div>
                </>
              ) : (
                <button
                  className="primary"
                  disabled={!draft.length}
                  onClick={() => commit({ active: start(draft, Date.now()) })}
                >
                  <Play fill="currentColor" />
                  {t.start}
                </button>
              )}
            </section>
          </div>
        )}
        {!conflict && !data.storageError && (
          <div className="local">
            <Database />
            {t.local}
          </div>
        )}
      </main>
      {notice && (
        <div role="status" className="toast">
          <Check />
          {notice}
        </div>
      )}
      {modal && (
        <Modal
          key={modal.type}
          title={modal.title || t.summary}
          {...{ close, t }}
        >
          {modal.type === 'edit' && (
            <Editor
              {...{ t, close }}
              initial={draft[modal.i]}
              onSave={(b) =>
                replace(
                  modal.i == null
                    ? [...draft, b]
                    : draft.map((v, j) => (j === modal.i ? b : v)),
                )
              }
            />
          )}
          {modal.type === 'move' && (
            <footer>
              <button
                disabled={!modal.i}
                onClick={() => move(modal.i, modal.i - 1)}
              >
                <ArrowUp />
                {t.up}
              </button>
              <button
                disabled={modal.i === draft.length - 1}
                onClick={() => move(modal.i, modal.i + 1)}
              >
                <ArrowDown />
                {t.down}
              </button>
            </footer>
          )}
          {modal.type === 'confirm' && (
            <>
              <p>{modal.message}</p>
              <footer>
                <button onClick={close}>{t.cancel}</button>
                <button
                  className="primary"
                  onClick={() => {
                    close();
                    modal.action();
                  }}
                >
                  {modal.title}
                </button>
              </footer>
            </>
          )}
          {modal.type === 'save' && (
            <form onSubmit={save}>
              <label>
                {t.name}
                <input
                  required
                  pattern=".*\S.*"
                  maxLength="60"
                  placeholder={t.placeholder}
                  name="routine"
                />
              </label>
              <footer>
                <button type="button" onClick={close}>
                  {t.cancel}
                </button>
                <button className="primary">{t.save}</button>
              </footer>
            </form>
          )}
          {modal.type === 'saved' && (
            <>
              {!saved.length && <p>{t.noSaves}</p>}
              {saved.map((r, i) => (
                <div className="row" key={i}>
                  <div className="grow">
                    {r.name}
                    <small>
                      {t.count(r.blocks.length)} · {clock(sum(r.blocks))}
                    </small>
                  </div>
                  <button
                    onClick={() =>
                      draft.length
                        ? ask(t.load, t.replace, () => replace(r.blocks))
                        : replace(r.blocks)
                    }
                  >
                    {t.load}
                  </button>
                  <IconButton
                    label={t.remove + ' ' + r.name}
                    onClick={() =>
                      ask(t.remove, r.name + '?', () =>
                        commit({ saved: saved.filter((_, j) => i !== j) }),
                      )
                    }
                  >
                    <Trash2 />
                  </IconButton>
                </div>
              ))}
            </>
          )}
          {modal.type === 'summary' && (
            <>
              <Summary t={t} s={modal.s} />
              <footer>
                <button className="primary" onClick={close}>
                  {t.close}
                </button>
              </footer>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById('root')).render(<App />);
