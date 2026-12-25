# Mobile & Monorepo Architecture

Concise contributor and AI-agent guide for the **Mỗi Ngày Một Đoạn** monorepo (`apps/web` + `apps/mobile`). For the full feature contract between Web and Mobile, see [docs/parity.md](parity.md).

---

## 1. Monorepo Layout

```text
moingaymotdoan/
├── apps/
│   ├── web/                 # Solid 2.0 static SSR + PWA site (deploys to apps/web/dist/client)
│   └── mobile/              # Expo React Native app (Android-first, iOS-ready)
├── packages/
│   ├── core/                # @moingaymotdoan/core — 100% pure platform-agnostic TypeScript
│   └── tokens/              # @moingaymotdoan/tokens — 7 Quiet themes, 6 fonts, scales, motion
├── functions/
│   └── history/             # Hono API on Neon Functions (reading history, streak, profile, web push)
├── lib/                     # Node-only build/server utilities (fs content loader, EPUB, worship fs/PPTX)
├── content/                 # Vietnamese chapter notes (66 books, 1,189 .md files)
├── content-en/              # English chapter notes (66 books, 1,189 .md files)
├── data/
│   ├── bible/               # VI Bản Truyền Thống JSON (66 files)
│   ├── bible-en/            # EN Berean Standard Bible JSON (66 files)
│   └── worship/             # thanh-ca.json, tvchh.json, ktdd.json, tin-dieu.json
├── scripts/
│   ├── build-mobile-pack.mjs # Builds offline SQLite packs + manifest.json (Node 24 built-in sqlite)
│   └── ...                  # Content importers, verification scripts, Lottie generator
└── docs/
    ├── parity.md            # Mandatory Web ↔ Mobile feature parity matrix & release checklist
    └── mobile-architecture.md
```

**Dependency direction (strict):**
- `packages/tokens` → zero runtime dependencies.
- `packages/core` → zero runtime platform dependencies (`node:*`, DOM, `localStorage`, `solid-js`, and `react-native` are **forbidden** in `packages/core/src` non-test files).
- `apps/web`, `apps/mobile`, `functions/history`, and `lib/` → consume `@moingaymotdoan/core` and `@moingaymotdoan/tokens`.

---

## 2. `@moingaymotdoan/core`

Shared pure TypeScript domain layer exported via clean subpaths:

| Subpath | Contents |
| :--- | :--- |
| `@moingaymotdoan/core/content` | 66-book canon (`books.ts`), Bible & note parsers (`note.ts`, `refs.ts`), `Toc` / `ChapterView` types, platform-agnostic `createContentClient` |
| `@moingaymotdoan/core/history` | Wire contract (`contract.ts`), storage/remote ports (`ports.ts`), HTTP adapters (`http-adapters.ts`), `createHistoryEngine` with optional `PendingHistoryQueue` offline outbox |
| `@moingaymotdoan/core/auth` | `AuthProviderAdapter` seam, `AuthUser`, session helpers, localized auth/sync error formatting |
| `@moingaymotdoan/core/streak` | `computeStreak` (`today`/`done`/`rescue`), Sabbath rest (`marks.ts`), 6 flame milestones (`flames.ts`), 11 share templates (`share-templates.ts`), `card-verses.ts`, reminder decision engine (`reminders.ts`) |
| `@moingaymotdoan/core/profile` | `ReaderProfile` validation (`MAX_NAME_LENGTH = 40`, `MAX_AVATAR_LENGTH = 100_000` JPEG data URL) |
| `@moingaymotdoan/core/i18n` | VI/EN locales, message tables, route builders, book & mood slug translators, legal/contact strings |
| `@moingaymotdoan/core/moods` | 8 mood groups, 100 moods per locale, `createMoodCatalog`, diacritic-insensitive search |
| `@moingaymotdoan/core/worship` | Worship dataset types, hymn/KTĐĐ search, slide builders, program list state |
| `@moingaymotdoan/core/reader` | Next-chapter resolution, reading time estimation, time-of-day greeting, `VISIT_SETTLE_MS` (500ms), `AUTO_COMPLETE_MS` (30s) |

**Offline Outbox (`PendingHistoryQueue`):**
When a signed-in mobile reader records a visit, toggles completion, or deletes a log while offline, `createHistoryEngine` appends the mutation to `pendingQueue` instead of rolling back local progress. On `refresh()` or network reconnect, the engine flushes queued mutations in order against `functions/history`.

---

## 3. `@moingaymotdoan/tokens`

Single source of truth for the **Quiet ("Tĩnh Lặng")** visual language:

- **`./themes`**: All 7 themes (`system`, `light`, `dark`, `sepia`, `mist`, `lotus`, `white`), 11 semantic colors (`paper`, `ink`, `muted`, `accent`, `rule`, `card`, `side`, `mark`, `cao`, `vua`, `thap`), `scheme`, `statusBarStyle`, and `resolveThemePalette(mode, systemDark)`.
- **`./typography`**: All 6 Vietnamese-complete reading fonts (`source-serif`, `literata`, `lora`, `newsreader`, `be-vietnam`, `lexend`) with both web `cssFamily` / `stylesheetUrl` and React Native `nativeFamily` (`regular`, `italic`, `semibold`) matching `@expo-google-fonts/*`, plus 3 scales (`sm`, `md`, `lg`) with web classes and numeric RN `fontSize` / `lineHeight` / `headingScale`.
- **`./motion`**: `durMicro` (160ms), `durSurface` (240ms), `durSheet` (340ms), `easeQuietBezier` (`[0.22, 1, 0.36, 1]`), `RADII`, and `SPACING` (`readerMaxWidth: 608`, `touchMin: 44`).

**Drift Prevention:** `packages/tokens/src/tokens.test.ts` reads `apps/web/src/app.css` on every test run and asserts every theme variable, motion variable, and font selector matches `@moingaymotdoan/tokens` verbatim. Always edit both together when intentionally updating palette values.

---

## 4. WorkOS AuthKit PKCE Setup (`moingaymotdoan://auth/callback`)

Mobile uses the same WorkOS AuthKit tenant and Neon History API (`functions/history`) as Web — no backend auth changes are needed.

### WorkOS Dashboard Configuration
1. Open **WorkOS Dashboard → Redirects** and add:
   - `moingaymotdoan://auth/callback` (production Android & iOS builds)
   - `exp://127.0.0.1:8081/--/auth/callback` (optional, for local Expo Go testing only if used; prefer dev client builds with `moingaymotdoan://auth/callback`).
2. Ensure PKCE / public client authentication is enabled for your `WORKOS_CLIENT_ID`.

### Mobile Environment Variables (`apps/mobile/.env`)
```bash
EXPO_PUBLIC_WORKOS_CLIENT_ID=client_...
EXPO_PUBLIC_WORKOS_API_HOSTNAME=        # optional custom Auth domain; blank uses api.workos.com
EXPO_PUBLIC_HISTORY_API_URL=https://<branch>-history.compute.<region>.aws.neon.tech
EXPO_PUBLIC_CONTENT_BASE_URL=https://moingaymotdoan.xyz
EXPO_PUBLIC_OFFLINE_PACK_URL=           # optional hosted manifest.json (GitHub Releases / Cloudflare R2); blank uses automatic per-chapter JSON disk cache
```
Leaving auth/API variables blank keeps the app fully functional in **guest-first offline/local mode**.

### Auth Flow
1. `apps/mobile` implements `AuthProviderAdapter` from `@moingaymotdoan/core/auth` using `expo-auth-session` (PKCE S256) + `expo-web-browser`.
2. Tokens are stored exclusively in `expo-secure-store` (Android Keystore / iOS Keychain), never `AsyncStorage`.
3. Requests to `EXPO_PUBLIC_HISTORY_API_URL` attach `Authorization: Bearer <accessToken>` via `createHttpHistoryAdapter` from `@moingaymotdoan/core/history`.

---

## 5. Local Notifications (Daily Reading Reminders)

Instead of Web Push (VAPID + Service Worker + Neon cron), Mobile uses **on-device local notifications** via `expo-notifications`:

- Reuses reminder copy (`notifyStart`, `notifyAtRisk`, `notifyRescue`) and logic (`sampleReminder`, `decideReminder`) from `@moingaymotdoan/core/streak` and `@moingaymotdoan/core/i18n`.
- Creates an Android notification channel (`reading-reminders`, default importance) and requests `POST_NOTIFICATIONS` on Android 13+ / iOS authorization when the user enables reminders.
- Reschedules the next reminder whenever the user changes their reminder hour, switches locale, or finishes today's đoạn (suppressing today's reminder once `streak.kind === "done"`).
- Works 100% offline with zero push server tokens or background battery drain.

---

## 6. Offline SQLite Content Pack

`scripts/build-mobile-pack.mjs` builds pre-indexed SQLite databases directly from `content/`, `content-en/`, `data/bible/`, `data/bible-en/`, `data/worship/`, and the shared mood catalog using **Node 24 built-in `node:sqlite`** (zero extra native dependencies).

### Build Command
```bash
node scripts/build-mobile-pack.mjs --out dist/mobile-pack --locales vi,en
```

### Output Artifacts
- `moingaymotdoan-vi.db` — 66 books, 1,189 VI chapters, 100 VI moods, 4 worship datasets
- `moingaymotdoan-en.db` — 66 books, 1,189 EN chapters, 100 EN moods, 4 worship datasets
- `manifest.json` — `schemaVersion: 1`, `generatedAt`, and per-locale `{ file, bytes, sha256, books, chapters, moods, worshipDatasets, worshipItems }`

### SQLite Tables & FTS5 Search
- `meta` (`key`, `value`) — schema version, locale, build timestamp, counts
- `toc_books` — ordered 66-book TOC (`chapters_json` matches `TocBook["chapters"]`)
- `chapters` — `view_json` (exact `ChapterView` shape) + `verses_text` + `notes_text`
- `chapters_fts` — external-content FTS5 virtual table (`tokenize='unicode61 remove_diacritics 2'`) for instant diacritic-tolerant Vietnamese & English full-text search
- `mood_index` & `moods` — serialized `MoodIndex` & `MoodView` rows
- `worship` — serialized `thanh-ca`, `tvchh`, `ktdd`, `tin-dieu` datasets

**Publishing & Mobile Read Strategy:**
1. The static Vercel web build (`apps/web/dist/client`) does **not** ship multi-MB `.db` files; upload the generated `dist/mobile-pack/` files (`manifest.json`, `moingaymotdoan-vi.db`, `moingaymotdoan-en.db`) to a static file host such as **GitHub Releases** or **Cloudflare R2**.
2. Set `EXPO_PUBLIC_OFFLINE_PACK_URL` in `apps/mobile/.env` (or EAS build env) to the hosted `manifest.json` URL. When left blank (default), the app stays 100% functional using automatic per-chapter JSON disk caching (`expo-file-system`) for every opened chapter, mood, and worship dataset without issuing any 404 pack requests.
3. When an offline SQLite pack is installed, the mobile content client opens it via `expo-sqlite` first (instant zero-network reads + FTS5 full-text search) and falls back transparently to `createContentClient` + disk cache otherwise.

---

## 7. Development & Build Commands

### Workspace Checks (Run From Repo Root)
```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build                                              # Web SSR + static prerender -> apps/web/dist/client
node scripts/build-mobile-pack.mjs --out dist/mobile-pack
```

### Mobile Local Development
```bash
pnpm --filter @moingaymotdoan/mobile start              # Start Metro bundler
pnpm --filter @moingaymotdoan/mobile android            # Run on Android emulator / USB device
pnpm --filter @moingaymotdoan/mobile ios                # Run on iOS Simulator (macOS + Xcode)
```

### Android APK / AAB Builds (Android-First)
```bash
# Cloud build via EAS (installable APK for QA/sideloading)
cd apps/mobile && npx eas-cli build --platform android --profile preview

# Cloud build via EAS (Play Store AAB)
cd apps/mobile && npx eas-cli build --platform android --profile production

# Local native Android APK build (requires JDK 17 + Android SDK)
cd apps/mobile && npx expo prebuild --platform android && cd android && ./gradlew assembleRelease
```

### iOS Builds (iOS-Ready)
```bash
# Cloud build via EAS (TestFlight / App Store)
cd apps/mobile && npx eas-cli build --platform ios --profile preview
cd apps/mobile && npx eas-cli build --platform ios --profile production

# Local iOS native project generation (requires macOS + Xcode + CocoaPods)
cd apps/mobile && npx expo prebuild --platform ios
```
