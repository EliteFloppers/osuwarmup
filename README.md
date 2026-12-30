# Pulse — Warmup Studio

[Open Pulse](https://pulse-osuwarmup.pages.dev/)

A bilingual osu! practice timer. React, Vite and plain CSS, with local Nunito Sans fonts, Lucide icons and an original AI-generated header illustration. No API keys or backend.

## Run locally

Use Node.js 22.12+ or a current Node LTS with npm. Open a terminal in the folder containing package.json.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Use the language menu at the top right for English or Русский.

- `npm test` runs the timing and recovery tests.
- `npm run build` creates a static production build in dist.
- `npm run preview` serves that build locally.

## Hosting

The standard `dist` build works as a static website. Cloudflare Pages is deployed separately from GitHub Pages. For small-file uploads, run `node scripts/package-pages.js` after building into `dist` and use the resulting `dist-small` folder with Pages Direct Upload. Use a fresh output folder for each build. The optional Pages Worker only reassembles static assets. It does not receive practice data. The standard build needs no Worker.

## Discipline library

The 71 presets include practice basics and patterns from the community tags in the [osu! Similar catalog](https://github.com/EliteFloppers/osusimmilar) dated 2026-02-24. The list is curated across osu!, osu!mania, osu!taiko and osu!catch. It excludes non-training metadata like custom skins and collabs. This is a local list, with no live requests to osu! or the extension.

Open Add block, browse categories or type part of an English name or Russian keyword. Select a matching chip to use its English name, or save your own text as a custom discipline. Built-in names stay in English when you switch languages.

## Practice

Start with Easy Mode (20 minutes) and Jump Practice (15 minutes), or clear the draft. Add whole-minute blocks (1–1440 minutes each). Drag a grip, tap it for move buttons, or focus it and use the up and down arrows. Draft changes are automatic. Save routine creates a named copy.

The dial shows minutes and seconds. Progress includes skipped sections, while practice totals count only running time. Pausing excludes time until resume. The timer continues in a background tab, including when a confirmation is open. A session with any skipped block is marked ended early. Click a history row to inspect its summary.

Practice data, named routines, language and the current session live in this browser's localStorage for this exact origin. Changing host, port or browser creates a separate store. Clearing site data removes it. Use one active tab. If another tab writes to the same store the stale view is disabled until reloaded.

Timestamp differences handle delayed callbacks. A running session checkpoints about once per second and on visibility changes and page exit. Reload restores it paused at the last checkpoint, so an abrupt shutdown may lose the last unsaved interval. The app cannot detect whether osu! is running. Pause before putting the device to sleep. Clock changes can affect elapsed time.

## По-русски

Установи Node.js, открой папку проекта в терминале, выполни `npm ci`, затем `npm run dev`. Открой адрес из терминала и выбери **Русский** в меню EN. Черновик сохраняется автоматически. Чтобы сохранить несколько вариантов, используй «Сохранить план». В меню «Добавить блок» выбери категорию или введи запрос, например «стримы», и нажми на нужную дисциплину. Встроенные названия остаются на английском. После перезагрузки сессия восстановится на паузе. Данные доступны в том же браузере по тому же адресу.
