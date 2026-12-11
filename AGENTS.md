# AGENTS.md

Single Angular 21 app (no monorepo) for a climbing club website, with SSR. Project name in all CLI targets is `club-escalada-costa-blanca`.

## Commands

- `npm start` — dev server with SSR (`serve-ssr`), http://localhost:4200, hot reload.
- `npm run build` — production browser build only (`ng build`; default configuration is production).
- `npm run build:ssr` then `npm run serve:ssr` — full SSR build; Node/Express server listens on `PORT` or 4000 (`src/server.ts`).
- `npm test` — Karma/Jasmine in Chrome, watch mode.
  - Single spec: `npx ng test --include=src/app/utils/image-utils.spec.ts`
  - One-shot/headless: `npx ng test --watch=false --browsers=ChromeHeadless`
- `npm run optimize-images` — regenerates `src/assets/**/thumbnails/` (sharp, 800px WebP + format-matched). Run after adding images.

There is **no lint step, no CI workflow, and no typecheck script**. The real gate is `ng build` — it runs TypeScript with `strict: true` **and** Angular `strictTemplates`, so a passing build is the typecheck (template errors included). Verify with `ng build` + `ng test`; only one spec exists today, so tests are cheap.

## Docs that lie (trust the code)

- `README.md` says env files are gitignored and to copy `environment.sample.ts`. **Wrong**: the sample file doesn't exist, and `src/app/environments/environment.ts` / `environment.prod.ts` are committed (the `.gitignore` entries for them are commented out).
- Production builds file-replace `environment.ts` → `environment.prod.ts` (`angular.json`); development/serve use `environment.ts`. Both define `scriptUrl`.
- `instructions.md` (Spanish) is the setup guide for the registration form's backend: `InscripcionService` POSTs JSON to a Google Apps Script web app (`environment.scriptUrl`) that appends to a Google Sheet. **The sheet's column order in that script must stay in sync with the form payload.**

## Architecture

- Entry points: `src/main.ts` (browser), `src/main.server.ts` + `src/server.ts` (SSR), `src/app/app.routes.ts` (lazy `loadComponent` routes: `/`, `post/:id`, `inscripcion`).
- **Zoneless** change detection (`provideZonelessChangeDetection` in `app.config.ts`) — don't introduce zone.js/NgZone workarounds; use signals (existing pattern: `signal()` in services/components).
- Standalone components with **inline templates and styles** (SCSS via Angular schematics default). Component style budget is 5KB warn / 10KB error — inline styles count toward it.
- Blog content lives in `src/assets/posts/`: `index.json` holds the metadata (id, dates, title, summary, images, `contentFile`), each post is a sibling `.md` file, and its images live in `src/assets/posts/media/`. `BlogService` renders Markdown with `marked`; the loader is platform-split (`FileBlogPostLoader` on the server, `HttpBlogPostLoader` in the browser) and the rendered result is handed to the client through `TransferState`, so post pages work under SSR without a hydration flash. Only the requested post's Markdown is rendered on article pages.

## SSR gotchas

Anything touching `localStorage`, `navigator`, or `document` must be guarded with `isPlatformBrowser(PLATFORM_ID)` — see `language.service.ts` and `blog.service.ts` for the pattern, or SSR builds fail/hydrate incorrectly. Server routes are declared in `app.routes.server.ts`.

## i18n

All user-facing strings go through ngx-translate. Keys live in `src/assets/i18n/{es,en,ca}.json` — **add the key to all three files**. Fallback and SSR language is `es`; browser language detection only happens client-side.

## Images

Local images are rendered through `getThumbnailPath()` (`src/app/utils/image-utils.ts`), which expects a sibling `thumbnails/` directory produced by `npm run optimize-images`. HTTP URLs and `logo-header.webp` pass through untouched. `handleImageError` falls back to the original. Hero image uses `NgOptimizedImage`. Blog post images under `src/assets/posts/media/` are used directly (no thumbnails).

## Tooling quirks

- **Prettier is a dependency but has no config file.** Running bare `npx prettier --write` with defaults will reformat TS to double quotes; existing style is single quotes, 2-space indent (`.editorconfig`). Match surrounding code rather than formatting wholesale.
- `tsconfig.json` is JSONC (comments/trailing commas) — don't "fix" it.
- No ESLint/Prettier/EditorConfig enforcement beyond `.editorconfig`; follow existing Angular CLI style.

## Git / workflow

History uses conventional commit prefixes (`fix:`, `perf:`, `refactor:`, `test:`) and changes land via PRs against the default branch.
