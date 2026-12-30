import { byId, findKind } from './disciplines.js';
export const starter = () => [
  { kind: 'easy', minutes: 20 },
  { kind: 'jump', minutes: 15 },
];
export const planned = (b) => b.minutes * 60000;
export const sum = (blocks, get = planned) =>
  blocks.reduce((n, b) => n + get(b), 0);
export const actual = (b) => b.spent;
export function clock(ms) {
  const s = Math.ceil(ms / 1000);
  return [Math.floor(s / 60), s % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
}
export function group(blocks) {
  const groups = new Map();
  for (const b of blocks) {
    const key = b.kind || findKind(b.name) || 'custom:' + b.name.toLowerCase();
    const prev = groups.get(key);
    if (prev) {
      prev.spent += b.spent;
      prev.minutes += b.minutes;
    } else groups.set(key, { ...b });
  }
  return [...groups.values()];
}
export function start(blocks, now) {
  return {
    blocks: blocks.map((b) => ({ ...b, spent: 0 })),
    index: 0,
    stamp: now,
    skipped: false,
  };
}
// Every command consumes elapsed wall time first. A throttled tab may cross
// several boundaries in one update. Never assign surplus to a finished block.
export function advance(session, now, action = 'tick') {
  const s = { ...session, blocks: [...session.blocks] };
  if (s.stamp !== null) {
    let delta = Math.max(0, now - s.stamp);
    s.stamp = now;
    while (delta > 0 && s.index < s.blocks.length) {
      const b = s.blocks[s.index];
      const used = Math.min(delta, planned(b) - b.spent);
      s.blocks[s.index] = { ...b, spent: b.spent + used };
      delta -= used;
      if (s.blocks[s.index].spent === planned(b)) s.index++;
      else break;
    }
  }
  if (s.index < s.blocks.length) {
    if (action === 'pause') s.stamp = null;
    if (action === 'resume') s.stamp = now;
    if (action === 'skip' && s.index === session.index) {
      s.index++;
      s.skipped = true;
    }
  }
  if (s.index === s.blocks.length || action === 'end') {
    s.ended = now;
    s.early = s.skipped || s.index < s.blocks.length;
    s.stamp = null;
  }
  return s;
}
export const key = 'pulse-studio-v1';
function validBlocks(blocks) {
  return (
    Array.isArray(blocks) &&
    blocks.every(
      (b) =>
        b &&
        Number.isInteger(b.minutes) &&
        b.minutes > 0 &&
        b.minutes <= 1440 &&
        (b.kind
          ? Object.hasOwn(byId, b.kind)
          : typeof b.name === 'string' && b.name.trim()),
    )
  );
}
function validSession(s) {
  return (
    s &&
    validBlocks(s.blocks) &&
    s.blocks.length > 0 &&
    s.blocks.every(
      (b) => Number.isFinite(b.spent) && b.spent >= 0 && b.spent <= planned(b),
    )
  );
}
export function load() {
  const base = {
    lang: 'en',
    draft: starter(),
    saved: [],
    history: [],
    active: null,
  };
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (!data) return base;
    if (
      !['en', 'ru'].includes(data.lang) ||
      !validBlocks(data.draft) ||
      !data.saved.every(
        (r) =>
          typeof r.name === 'string' &&
          validBlocks(r.blocks) &&
          r.blocks.length,
      ) ||
      !data.history.every((s) => validSession(s) && Number.isFinite(s.ended)) ||
      (data.active &&
        (!validSession(data.active) ||
          !Number.isInteger(data.active.index) ||
          !data.active.blocks[data.active.index]))
    )
      throw Error();
    // A snapshot is a checkpoint, never a license to count time offline.
    if (data.active) {
      data.active.stamp = null;
      data.active.recovered = true;
    }
    return data;
  } catch {
    return { ...base, storageError: true };
  }
}
