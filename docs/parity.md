# Web & Mobile Feature Parity Matrix

This document defines the canonical feature contract between the **Web app** (`apps/web`, Solid 2.0 static SSR/PWA) and the **Mobile app** (`apps/mobile`, Expo React Native — Android-first, iOS-ready). Both clients share pure domain logic from `@moingaymotdoan/core` and design tokens from `@moingaymotdoan/tokens`.

> **Domain terminology rule (see [GLOSSARY.md](../GLOSSARY.md) and [ADR 0001](adr/0001-dung-doan-thay-chuong.md)):** Vietnamese UI and commentary always use **đoạn** (never *chương*) to match Bản Truyền Thống.

---

## 1. Mandatory Parity Features

Every feature below MUST exist in both `apps/web` and `apps/mobile`, backed by the same shared modules in `@moingaymotdoan/core` and `@moingaymotdoan/tokens`.

| Feature Area | Shared Source of Truth | Web (`apps/web`) | Mobile (`apps/mobile`) | Parity Requirement |
| :--- | :--- | :--- | :--- | :--- |
| **Bible Canon & Discovery** | `@moingaymotdoan/core/content`, `./reader` | Home page: time greeting, Continue Reading card, 66-book Canon grouped into 8 Protestant divisions, short reading picks | Home & Books screens with identical 66-book order, 8 canon groups, Continue Reading card, and time-of-day greeting | Exact 66 books / 1,189 chapters in VI (Bản Truyền Thống) & EN (Berean Standard Bible) |
| **Chapter Reader (`đoạn`)** | `@moingaymotdoan/core/content`, `./reader` | 5 sections: Story (drop cap), Key Takeaways (accent left rule), folded Deeper Meaning, Notes & Nuances, What Commentators Say (`cao`/`vua`/`thap` confidence badges), Full Scripture Text | Native single-column reader with all 5 sections, expandable folds, confidence badges, full verse text, prev/next cross-book navigation, AI editorial notice | Identical `ChapterView` rendering, inline bold/italic/low-confidence (`thap`) formatting, and cross-book reading order |
| **Inline Scripture Citations (`chỗ dẫn`)** | `@moingaymotdoan/core/content` | Tap `(1:26)` or `(Giăng 1:1)` to expand inline verses below paragraph or open reference popover | Tap citation pill to reveal resolved verses inline or in bottom sheet, with verse copy action | Every parsed `RefPart` renders full resolved verse text without leaving the current đoạn |
| **Reading Progress & Auto-Complete** | `@moingaymotdoan/core/history`, `./reader` | 500ms visit settle (`VISIT_SETTLE_MS`), scroll progress ring, 30s end-of-đoạn auto-complete (`AUTO_COMPLETE_MS`), manual Mark Complete / Undo toggle, `DoneSheet` | Same 500ms visit settle, scroll progress indicator, 30s auto-complete at bottom, manual toggle (never overrides user undo), completion sheet | Canonical storage key (`canonicalBookSlug` VI slug) so VI and EN reads share one history entry |
| **Mood Guides (`Chủ đề cảm xúc`)** | `@moingaymotdoan/core/moods` | 8 groups, 100 moods per locale (VI & EN), diacritic-insensitive search across title/prompt/keywords/books, detail view with intro, passages, prayer, related & prev/next | Full 8-group filter, instant search, mood detail screen linking directly into matching Bible chapters, closing prayer, visit recording | 100% parity on 8 groups, 100 moods/locale, and `matchesMood` / `normalizeSearch` behavior |
| **Worship Resources (`Thờ phượng`)** | `@moingaymotdoan/core/worship` | 4 datasets: Thánh Ca (903 hymns + categories + MP3/beat + sheet links), TVCHH (387 songs), Kinh Thánh Đối Đáp (100 readings), Tín Điều (12 clauses + 3 liturgical items); Program Builder (`Chương trình`) & Slide Presenter | All 4 datasets searchable offline & online, lyrics/responsive reading views, MP3/beat audio playback, Program Builder with reorder/remove, full-screen presenter mode | Identical dataset schemas (`thanh-ca`, `tvchh`, `ktdd`, `tin-dieu`), search matching, and program item persistence |
| **Display Themes (7 Quiet Themes)** | `@moingaymotdoan/tokens/themes` | `system`, `light`, `dark`, `sepia`, `mist`, `lotus`, `white` via CSS custom properties in `app.css` | Same 7 themes resolved via `resolveThemePalette(mode, systemDark)` with matching `statusBarStyle` | Automated hex-for-hex CSS parity test (`packages/tokens/src/tokens.test.ts`) prevents drift across all 11 semantic colors |
| **Reading Typography (6 Fonts × 3 Scales)** | `@moingaymotdoan/tokens/typography` | `Source Serif 4`, `Literata`, `Lora`, `Newsreader`, `Be Vietnam Pro`, `Lexend` + `sm`/`md`/`lg` scales + live preview | Same 6 Vietnamese-complete fonts via `nativeFamily` mappings + `sm`/`md`/`lg` numeric `fontSize`/`lineHeight`/`headingScale` + live preview | All 6 fonts render stacked Vietnamese diacritics cleanly in regular, italic, and semibold |
| **Bilingual Localization (VI ↔ EN)** | `@moingaymotdoan/core/i18n` | `/` (VI) and `/en` (EN) routes with instant language toggle preserving equivalent book/mood screen | In-app VI ↔ EN switcher preserving current book/chapter/mood via shared `translateBookSlug` & `moodSlugFor` | Zero hardcoded UI strings outside `@moingaymotdoan/core/i18n` |
| **Reading History (`Lịch sử đọc`)** | `@moingaymotdoan/core/history` | Progress overview, chronological daily log (`Nhật ký`), delete single log, clear all history, guest-first local storage | Identical progress + daily log screens, single-log delete, clear history, guest-first persistence | Exact `HistorySnapshot` (`progress` + `logs`, `MAX_LOGS = 250`) semantics |
| **Streak, Sabbath Rest & 6 Flames** | `@moingaymotdoan/core/streak` | `computeStreak` (`today` / `done` / `rescue`), 1 Sabbath rest day (`Ngày Sa-bát`) per week, 2-đoạn rekindle, Restart, weekly strip + monthly calendar, 6 flame milestones (1, 7, 30, 100, 200, 365 days) with 24 Lottie JSONs (`lit`, `leo-let`, `tat`, `thap`) | Same streak state machine, Sabbath rest, rekindle, weekly strip, monthly calendar, and all 6 flames / 24 Lottie animations via `lottie-react-native` | Exact streak rules and flame milestones across platforms |
| **Streak Share Cards & Reader Profile** | `@moingaymotdoan/core/streak`, `./profile` | All 11 templates (`paper`, `night`, `moss`, `manuscript`, `dawn`, `editorial`, `postcard`, `celestial`, `terracotta`, `journal`, `monochrome`), curated verses, custom name (≤ 40 chars) & square JPEG avatar (≤ 100 KB base64) | All 11 templates with matching palettes, curated verses, profile editor (name + cropped square JPEG avatar), PNG export & native OS Share Sheet | Shared `SHARE_TEMPLATES`, `card-verses`, `parseProfile`, and `initialOf` |
| **Optional Cloud Sync & Auth** | `@moingaymotdoan/core/auth`, `./history` | WorkOS AuthKit PKCE sign-in/sign-up/sign-out; auto-sync guest history on sign-in; sync streak marks & profile | WorkOS AuthKit PKCE (`moingaymotdoan://auth/callback`); auto-sync guest history on sign-in; offline outbox (`PendingHistoryQueue`) flushes on reconnect | Same Neon `functions/history` API & Bearer JWT contract; zero forced login |
| **Daily Reading Reminders** | `@moingaymotdoan/core/streak` | Configurable reminder hour + sample preview via Web Push (VAPID + Service Worker) | Configurable reminder hour + sample preview via native local notifications (`expo-notifications`) | Same localized copy (`notifyStart`, `notifyAtRisk`, `notifyRescue`) and skip-when-read-today behavior |
| **Legal, Contact & Onboarding** | `@moingaymotdoan/core/i18n` | Privacy, Terms, Contact pages + interactive first-visit tour | Privacy, Terms, Contact screens + first-launch reading guide | Same privacy-first, non-profit, open-source commitments |

---

## 2. Intentional Platform Differences

These differences are deliberate adaptations to each platform's native idioms and capabilities.

| Concern | Web (`apps/web`) | Mobile (`apps/mobile`) | Rationale |
| :--- | :--- | :--- | :--- |
| **Navigation Chrome** | Sticky top header, CSS anchor popovers, native `<dialog>` sheets | Bottom tab bar (Home, Books/Read, Moods, Worship, History/More), native stack transitions, bottom sheets, Android hardware back handling | Matches mobile ergonomics and OS navigation expectations |
| **Offline Content Storage** | Service Worker (`sw.js`) precache + runtime cache of `/data/*.json` | Downloadable SQLite packs (`moingaymotdoan-{vi,en}.db`) with FTS5 full-text search (`chapters_fts`) + online JSON fallback | Native SQLite enables instant full-Bible offline search and zero-latency chapter opens without browser cache eviction |
| **Local State & Outbox** | `localStorage` + immediate rollback on remote failure | `AsyncStorage` / `expo-sqlite` + `expo-secure-store` (tokens) + `PendingHistoryQueue` offline mutation outbox | Mobile readers frequently read offline (commute, church, airplane mode) and sync upon reconnection |
| **Authentication Transport** | `@workos-inc/authkit-js` browser redirect to `/tai-khoan` or `/en/account` | `expo-auth-session` + `expo-web-browser` OAuth2 PKCE returning to `moingaymotdoan://auth/callback` | Native apps cannot rely on browser cookies; PKCE + OS keychain (`SecureStore`) is the standard secure pattern |
| **Daily Reminder Delivery** | Web Push (`PUT/DELETE /push/subscription`, `POST /push/cron` every 15 min via Neon trigger) | On-device scheduled local notifications (`expo-notifications`) | Local notifications work 100% offline with zero push server infrastructure or battery-heavy polling |
| **Share Card Capture** | HTML5 `<canvas>` rendering (`apps/web/src/lib/share-card.ts`) | Native view/SVG capture (`react-native-view-shot`) + `expo-sharing` / media library save | Uses native font shaping and OS share sheets directly |
| **Ebook (EPUB) & PPTX Export** | Static `/ebook/*.epub` downloads + browser PPTX generator (`lib/worship/pptx.ts`) | Opens web EPUB download or native share sheet; worship focuses on native full-screen presenter (PPTX export stays web-first) | Ebook sideloading (Kindle) and church projector PPTX prep are primarily desktop/browser workflows |
| **PWA Install Guide** | `/cai-dat` & `/en/install` pages explaining Add to Home Screen | Omitted (already a native installed app) | Not applicable inside an installed binary |
| **SEO & Metadata** | Prerendered HTML, hoisted `[data-dh]` OG/Twitter tags, `sitemap.xml` | Deep link handling (`moingaymotdoan://` + future Universal/App Links) | Search crawler indexing applies to web URLs |

---

## 3. API & Offline Contracts

### 3.1 Cloud History & Sync API (`functions/history/app.ts`)

Both Web and Mobile talk to the exact same Hono service on Neon Functions with `Authorization: Bearer <workos-jwt>`:

| Method & Path | Auth | Purpose | Used By |
| :--- | :--- | :--- | :--- |
| `GET /health` | Public | Liveness check (`{ ok: true }`) | Ops / CI |
| `GET /history` | Bearer JWT | Fetch `HistorySnapshot` (`{ progress, logs }`) | Web & Mobile |
| `POST /history/visit` | Bearer JWT | Record chapter or mood visit (`VisitPayload`) | Web & Mobile |
| `PATCH /history/complete` | Bearer JWT | Toggle completion (`CompletePayload`) | Web & Mobile |
| `POST /history/sync` | Bearer JWT | Batch-merge guest history (`{ items: VisitPayload[] }`, max 200) | Web & Mobile |
| `GET /history/streak` | Bearer JWT | Fetch `{ marks: StreakMarks }` (rest days + restart date) | Web & Mobile |
| `PUT /history/streak` | Bearer JWT | Merge `{ marks: StreakMarks }` | Web & Mobile |
| `GET /history/profile` | Bearer JWT | Fetch `{ profile: ReaderProfile \| null }` | Web & Mobile |
| `PUT /history/profile` | Bearer JWT | Save `{ profile: ReaderProfile }` | Web & Mobile |
| `DELETE /history/log/:id` | Bearer JWT | Delete one daily reading log row (numeric id) | Web & Mobile |
| `DELETE /history` | Bearer JWT | Clear all history for the signed-in user | Web & Mobile |
| `PUT /push/subscription` | Endpoint URL | Register/update Web Push reminder subscription | Web only |
| `DELETE /push/subscription` | Endpoint URL | Remove Web Push reminder subscription | Web only |
| `POST /push/cron` | Neon Trigger | Scheduled 15-min Web Push dispatch | Neon Cron only |

### 3.2 Static Content JSON Contract

Prerendered by `apps/web` (`scripts/prerender.mjs`) and consumed by both Web (`fetch`) and Mobile (`createContentClient` fallback):

- `/data/toc.json`, `/data/en/toc.json` → `Toc` (`{ books: TocBook[] }`)
- `/data/{bookSlug}/{chapter}.json`, `/data/en/{bookSlug}/{chapter}.json` → `ChapterView`
- `/data/cam-xuc.json`, `/data/en/moods.json` → `MoodIndex`
- `/data/cam-xuc/{slug}.json`, `/data/en/moods/{slug}.json` → `MoodView`
- `/data/worship/{thanh-ca,tvchh,ktdd,tin-dieu}.json` → `ThanhCaDataset` | `TvchhDataset` | `KtddDataset` | `TinDieuDataset`

### 3.3 Offline SQLite Pack Contract (`schemaVersion: 1`)

Generated by `node scripts/build-mobile-pack.mjs --out <dir> --locales vi,en`:

- `manifest.json`: `{ schemaVersion: 1, generatedAt, packs: { [locale]: { locale, file, bytes, sha256, books, chapters, moods, worshipDatasets, worshipItems } } }`
- `moingaymotdoan-vi.db` & `moingaymotdoan-en.db`:
  - `meta(key, value)` — `schemaVersion`, `locale`, `generatedAt`, counts
  - `toc_books(book_order, code, slug, name, chapter_count, chapters_json)`
  - `chapters(id, book_code, book_slug, book_name, book_order, chapter_number, title, verses_text, notes_text, view_json)`
  - `chapters_fts` — external-content FTS5 virtual table (`tokenize='unicode61 remove_diacritics 2'`) over `book_name`, `title`, `verses_text`, `notes_text`
  - `mood_index(locale, index_json)`
  - `moods(mood_order, slug, group_id, title, prompt, keywords_text, view_json)`
  - `worship(dataset, item_count, data_json)` — all 4 worship datasets

### 3.4 Contract Drift Guards

- `packages/core`: `contract-compat.test.ts` pins wire JSON shapes for `/history/*`, `Toc`, `ChapterView`, `MoodIndex`, `MoodView`, `StreakMarks`, and `ReaderProfile`.
- `packages/tokens`: `tokens.test.ts` parses `apps/web/src/app.css` and asserts every semantic color, motion token, and reading font selector matches `@moingaymotdoan/tokens` verbatim.

---

## 4. Release Checklist (Android-First, iOS-Ready)

### Shared Gate (Required Before Any Web or Mobile Release)
- [ ] `pnpm typecheck` passes across all workspace packages and apps (`0` errors)
- [ ] `pnpm lint` passes with `0` errors
- [ ] `pnpm test` passes (`packages/core`, `packages/tokens` CSS parity, `apps/web`, `functions/history`, `apps/mobile`)
- [ ] `pnpm build` completes Solid SSR + static prerender into `apps/web/dist/client`
- [ ] `node scripts/build-mobile-pack.mjs --out dist/mobile-pack` builds VI (1,189 chapters, 100 moods, 4 worship datasets) and EN (1,189 chapters, 100 moods, 4 worship datasets) with valid `manifest.json` SHA-256 hashes

### Android-First Release Gate
- [ ] Signed preview APK / Play Store AAB builds cleanly via EAS (`eas build --platform android`) or Gradle (`assembleRelease` / `bundleRelease`)
- [ ] Android 13+ (API 33+) runtime `POST_NOTIFICATIONS` permission prompt works cleanly and falls back gracefully when denied
- [ ] WorkOS PKCE login/signup completes via Custom Tabs and returns cleanly to `moingaymotdoan://auth/callback`
- [ ] Airplane-mode test: read any đoạn, search via FTS5 (`chapters_fts`), browse 100 moods & 4 worship datasets, mark chapters complete, then reconnect and verify offline outbox flushes to `/history/*`
- [ ] All 7 Quiet themes update navigation bar & status bar icon contrast cleanly; all 6 Vietnamese fonts render stacked diacritics without clipping
- [ ] All 6 flame tiers (24 Lottie animations) and 11 share-card templates render and export crisp PNGs via Android Share Sheet
- [ ] Android hardware/gesture back button navigates predictably across tabs, reader, modals, and worship presenter

### iOS-Ready Gate
- [ ] Expo config (`app.config.ts`) defines valid `ios.bundleIdentifier`, `scheme: "moingaymotdoan"`, and `supportsTablet`
- [ ] Safe Area insets respected on notched / Dynamic Island devices and home indicator bar
- [ ] `expo-notifications` permission prompt & scheduled daily reminder fire accurately in local timezone
- [ ] System Dark/Light appearance (`system` theme) updates live when toggled in iOS Control Center
- [ ] WorkOS PKCE via `ASWebAuthenticationSession` (`expo-web-browser`) signs in and stores tokens in Keychain (`expo-secure-store`)
- [ ] App Store privacy manifest declares zero ad SDKs and zero cross-app tracking (guest-first local data, optional cloud sync)
