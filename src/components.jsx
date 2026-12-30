import React, { useRef, useState, useEffect } from 'react';
import {
  Feather,
  TrendingUp,
  Waves,
  Crosshair,
  Target,
  Zap,
  X,
  Clock3,
  Check,
  History,
  ChartNoAxesColumn,
  ChevronRight,
} from 'lucide-react';
import { clock, sum, actual, group } from './session';
import {
  byId,
  catalog,
  categories,
  findKind,
  suggestions,
} from './disciplines.js';

export function IconButton({ label, children, ...props }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className="icon"
      {...props}
    >
      {children}
    </button>
  );
}
export function Badge({ b }) {
  const family = {
    Jumps: 'jump',
    Streams: 'stream',
    Sliders: 'aim',
    'Reading & Rhythm': 'accuracy',
    'osu!mania': 'stream',
    'osu!taiko': 'accuracy',
    'osu!catch': 'easy',
    Basics: 'custom',
  };
  const style = ['easy', 'jump', 'stream', 'aim', 'accuracy'].includes(b.kind)
    ? b.kind
    : family[byId[b.kind]?.category] || 'custom';
  const Icon =
    {
      easy: Feather,
      jump: TrendingUp,
      stream: Waves,
      aim: Crosshair,
      accuracy: Target,
    }[style] || Zap;
  return (
    <span className={'badge ' + style}>
      <Icon />
    </span>
  );
}
export function Block({ b, t, children }) {
  return (
    <>
      <Badge b={b} />
      <b className="grow">{t.label(b)}</b>
      <span className="duration">
        <Clock3 size={16} />
        {b.minutes} {t.min}
      </span>
      {children}
    </>
  );
}
export function Modal({ title, close, t, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector('input')?.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="inside">
        <header>
          <h2 id="modal-title">{title}</h2>
          <IconButton label={t.close} onClick={close}>
            <X />
          </IconButton>
        </header>
        {children}
      </div>
    </dialog>
  );
}
export function Editor({ initial, t, close, onSave }) {
  const [name, setName] = useState(initial ? t.label(initial) : '');
  const [minutes, setMinutes] = useState(initial?.minutes ?? 10);
  const [invalid, setInvalid] = useState(false);
  const kind = findKind(name);
  const [category, setCategory] = useState(
    initial?.kind ? byId[initial.kind].category : 'popular',
  );
  const [search, setSearch] = useState('');
  const matches = suggestions(category, search);
  const input = useRef(null);
  const results = useRef(null);
  function filter(value) {
    setName(value);
    setSearch(value);
    results.current.scrollTop = 0;
  }
  function submit(e) {
    e.preventDefault();
    if (
      !name.trim() ||
      !Number.isInteger(+minutes) ||
      minutes < 1 ||
      minutes > 1440
    )
      return setInvalid(true);
    onSave({ ...(kind ? { kind } : { name: name.trim() }), minutes: +minutes });
  }
  return (
    <form noValidate onSubmit={submit}>
      <label>
        {t.discipline}
        <input
          required
          maxLength="60"
          value={name}
          ref={input}
          onFocus={(e) => e.target.select()}
          autoComplete="off"
          onChange={(e) => filter(e.target.value)}
          placeholder={t.custom}
        />
      </label>
      <div className="category">
        <select
          aria-label={t.category}
          value={search ? 'search' : category}
          onChange={(e) => {
            setCategory(e.target.value);
            if (search) setSearch('');
            results.current.scrollTop = 0;
          }}
        >
          {search && (
            <option disabled value="search">
              {t.suggest} ({matches.length})
            </option>
          )}
          <option value="popular">{t.popular}</option>
          <option value="">
            {t.allKinds} ({catalog.length})
          </option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {name && (
          <IconButton
            label={t.clear}
            onClick={() => {
              filter('');
              input.current.focus();
            }}
          >
            <X />
          </IconButton>
        )}
      </div>
      <div ref={results} className="chips" role="group" aria-label={t.suggest}>
        {matches.map((item) => (
          <button
            type="button"
            className={kind === item.id ? 'selected' : ''}
            aria-pressed={kind === item.id}
            key={item.id}
            onClick={() => {
              setName(item.name);
              setSearch('');
              if (search) {
                setCategory(item.category);
                results.current.scrollTop = 0;
              }
            }}
          >
            {item.name}
          </button>
        ))}
        {!matches.length && <small>{t.own}</small>}
      </div>
      <label>
        {t.duration}
        <input
          type="number"
          min="1"
          max="1440"
          required
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
        />
      </label>
      {invalid && <p role="alert">{t.invalid}</p>}
      <footer>
        <button type="button" onClick={close}>
          {t.cancel}
        </button>
        <button className="primary">{initial ? t.done : t.add}</button>
      </footer>
    </form>
  );
}
export function Dial({ time, label, fraction = 1 }) {
  return (
    <div className="visual">
      <svg className="wave" viewBox="0 0 400 100" aria-hidden="true">
        {Array.from({ length: 81 }, (_, i) => {
          const h =
            (7 +
              Math.sin(i * 1.1) * 6 +
              Math.cos(i * 2.1) * 4 +
              Math.abs(Math.sin(i * 0.31)) * 22) *
            Math.sin((i * Math.PI) / 80) ** 0.5;
          return (
            <path
              key={i}
              d={'M' + i * 5 + ' ' + (50 - h) + 'v' + h * 2}
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="dial">
        <svg viewBox="0 0 220 220" aria-hidden="true">
          <defs>
            <linearGradient id="pink" x1="0" y1="1" x2=".85" y2="0">
              <stop stopColor="#a368ff" />
              <stop offset=".52" stopColor="#ff4fa2" />
              <stop offset="1" stopColor="#ff5269" />
            </linearGradient>
          </defs>
          <circle
            cx="110"
            cy="110"
            r="101"
            stroke="#37313f"
            strokeWidth="9"
            fill="none"
          />
          <circle
            cx="110"
            cy="110"
            r="101"
            stroke="url(#pink)"
            pathLength="1"
            strokeDasharray={fraction + ' 1'}
            transform="rotate(-90 110 110)"
            strokeLinecap="round"
            strokeWidth="9"
            fill="none"
          />
          {Array.from({ length: 60 }, (_, i) => (
            <path
              key={i}
              d={'M110 22v' + (i % 5 ? 4 : 8)}
              transform={'rotate(' + i * 6 + ' 110 110)'}
              stroke={i % 5 ? '#504552' : '#948092'}
              strokeWidth="1.5"
            />
          ))}
        </svg>
        <strong
          style={{
            fontSize:
              time.length > 6 ? '1.75em' : time.length > 5 ? '2.22em' : '2.7em',
          }}
        >
          {time}
        </strong>
        <span>{label}</span>
      </div>
    </div>
  );
}
export function Summary({ s, t }) {
  return (
    <>
      <p className={s.early ? 'early' : 'good'}>
        {s.early ? t.early : t.complete}
      </p>
      <table>
        <thead>
          <tr>
            <th>{t.discipline}</th>
            <th>{t.planned}</th>
            <th>{t.actual}</th>
          </tr>
        </thead>
        <tbody>
          {[...group(s.blocks), null].map((b, i) => (
            <tr key={i}>
              <td>{b ? t.label(b) : t.total}</td>
              <td>{clock(b ? b.minutes * 60000 : sum(s.blocks))}</td>
              <td>
                {clock(
                  Math.floor((b ? b.spent : sum(s.blocks, actual)) / 1000) *
                    1000,
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
export function Records({ page, t, data, view, back }) {
  const history = page === 'history';
  const all = data.history
    .flatMap((h) => h.blocks)
    .concat(data.active?.blocks || []);
  const total = sum(all, actual);
  const totals = group(all).sort((a, b) => b.spent - a.spent);
  const display = (n) => clock(Math.floor(n / 1000) * 1000);
  return (
    <section className="panel records">
      <header>
        <h2>
          {history ? <History /> : <ChartNoAxesColumn />}
          {history ? t.recent : t.all}
        </h2>
      </header>
      {history ? (
        data.history.length ? (
          data.history.map((s, i) => (
            <button className="row history" key={i} onClick={() => view(s)}>
              <span className="grow">
                {new Date(s.ended).toLocaleString(data.lang, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </span>
              <span className={s.early ? 'early' : 'good'}>
                {s.early ? t.early : t.complete}
              </span>
              {display(sum(s.blocks, actual))}
              <ChevronRight />
            </button>
          ))
        ) : (
          <p>{t.noHistory}</p>
        )
      ) : totals.length ? (
        <>
          <p>
            {t.tracked} · {display(total)}
          </p>
          {totals.map((b, i) => (
            <div className="row" key={i}>
              <Badge b={b} />
              <div className="grow">
                {t.label(b)}
                <progress
                  max={total || 1}
                  value={b.spent}
                  aria-label={t.label(b)}
                />
              </div>
              {display(b.spent)}
            </div>
          ))}
        </>
      ) : (
        <p>{t.noStats}</p>
      )}
      <button onClick={back}>{t.back}</button>
    </section>
  );
}
