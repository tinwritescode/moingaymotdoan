#!/usr/bin/env node
/**
 * Builds standalone offline SQLite content packs for the mobile app (`apps/mobile`).
 * Uses Node 24+ built-ins only (`node:sqlite`, `node:crypto`, `node:fs`, `node:module`) — zero extra native deps.
 *
 * Usage:
 *   node scripts/build-mobile-pack.mjs [--out dist/mobile-pack] [--locales vi,en]
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCHEMA_VERSION = 1;
const REPO_ROOT = resolve(import.meta.dirname, "..");
const VALID_LOCALES = new Set(["vi", "en"]);
const WORSHIP_DATASETS = ["thanh-ca", "tvchh", "ktdd", "tin-dieu"];

const WORKSPACE_PACKAGE_DIRS = new Map([
  ["@moingaymotdoan/core", join(REPO_ROOT, "packages", "core")],
  ["@moingaymotdoan/tokens", join(REPO_ROOT, "packages", "tokens")],
]);

const workspaceExportsCache = new Map();

function resolveWorkspaceSpecifier(specifier) {
  for (const [pkgName, pkgDir] of WORKSPACE_PACKAGE_DIRS) {
    if (specifier !== pkgName && !specifier.startsWith(`${pkgName}/`)) continue;
    if (!existsSync(pkgDir)) return null;

    let pkgExports = workspaceExportsCache.get(pkgName);
    if (pkgExports === undefined) {
      const pkgJsonPath = join(pkgDir, "package.json");
      pkgExports = existsSync(pkgJsonPath) ? JSON.parse(readFileSync(pkgJsonPath, "utf8")).exports ?? {} : {};
      workspaceExportsCache.set(pkgName, pkgExports);
    }

    const subpath = specifier === pkgName ? "." : `./${specifier.slice(pkgName.length + 1)}`;
    const mapped = pkgExports[subpath];
    const target = typeof mapped === "string" ? mapped : mapped?.import ?? mapped?.default;
    if (typeof target === "string") {
      const abs = resolve(pkgDir, target);
      if (existsSync(abs)) return abs;
    }

    const fallbackBase =
      subpath === "." ? join(pkgDir, "src", "index") : join(pkgDir, "src", subpath.slice(2));
    for (const candidate of [`${fallbackBase}.ts`, `${fallbackBase}/index.ts`, `${fallbackBase}.mjs`]) {
      if (existsSync(candidate)) return candidate;
    }
  }
  return null;
}

/**
 * Allows Node 24's built-in TypeScript stripping to follow extensionless TS imports
 * and workspace `@moingaymotdoan/*` specifiers even before workspace linking.
 */
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context);
    } catch (err) {
      const workspaceTarget = resolveWorkspaceSpecifier(specifier);
      if (workspaceTarget) {
        return nextResolve(pathToFileURL(workspaceTarget).href, context);
      }
      if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
        const base = resolve(dirname(fileURLToPath(context.parentURL)), specifier);
        for (const candidate of [`${base}.ts`, `${base}/index.ts`, `${base}.mts`, `${base}.mjs`, `${base}.js`]) {
          if (existsSync(candidate)) {
            return nextResolve(pathToFileURL(candidate).href, context);
          }
        }
      }
      throw err;
    }
  },
});

function parseArgs(argv) {
  let outDir = "dist/mobile-pack";
  let localesRaw = "vi,en";

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/build-mobile-pack.mjs [--out <dir>] [--locales vi,en]");
      process.exit(0);
    } else if (arg === "--out") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --out");
      outDir = value;
    } else if (arg.startsWith("--out=")) {
      outDir = arg.slice("--out=".length);
    } else if (arg === "--locales") {
      const value = argv[++i];
      if (!value) throw new Error("Missing value for --locales");
      localesRaw = value;
    } else if (arg.startsWith("--locales=")) {
      localesRaw = arg.slice("--locales=".length);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  const locales = [...new Set(localesRaw.split(",").map((s) => s.trim()).filter(Boolean))];
  if (locales.length === 0) throw new Error("At least one locale must be provided via --locales");
  for (const locale of locales) {
    if (!VALID_LOCALES.has(locale)) {
      throw new Error(`Unsupported locale "${locale}". Expected one of: ${[...VALID_LOCALES].join(", ")}`);
    }
  }

  return { outDir: resolve(process.cwd(), outDir), locales };
}

async function importFirst(candidates) {
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return import(pathToFileURL(candidate).href);
    }
  }
  throw new Error(`Could not locate required module in any of:\n${candidates.join("\n")}`);
}

function loadWorshipDatasets() {
  const worshipDir = join(REPO_ROOT, "data", "worship");
  return WORSHIP_DATASETS.map((dataset) => {
    const file = join(worshipDir, `${dataset}.json`);
    const raw = readFileSync(file, "utf8");
    const parsed = JSON.parse(raw);
    let itemCount = 0;
    if (dataset === "thanh-ca" || dataset === "tvchh") {
      itemCount = Array.isArray(parsed.songs) ? parsed.songs.length : 0;
    } else if (dataset === "ktdd") {
      itemCount = Array.isArray(parsed.readings) ? parsed.readings.length : 0;
    } else if (dataset === "tin-dieu") {
      const clauses = Array.isArray(parsed.creed?.clauses) ? parsed.creed.clauses.length : 0;
      const prayers = parsed.liturgy && typeof parsed.liturgy === "object" ? Object.keys(parsed.liturgy).length : 0;
      itemCount = clauses + prayers;
    }
    return { dataset, itemCount, dataJson: JSON.stringify(parsed) };
  });
}

function extractChapterNotesText(view, plainText) {
  const chunks = [];
  for (const section of view.sections) {
    chunks.push(section.heading);
    for (const paragraph of section.paragraphs) {
      chunks.push(plainText(paragraph));
    }
  }
  for (const opinion of view.opinions) {
    chunks.push(plainText(opinion.body));
    if (opinion.reason) chunks.push(opinion.reason);
  }
  return chunks.filter(Boolean).join("\n");
}

function initSchema(db) {
  db.exec(`
    PRAGMA journal_mode = DELETE;
    PRAGMA synchronous = OFF;
    PRAGMA page_size = 4096;

    CREATE TABLE meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE toc_books (
      book_order INTEGER PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      chapter_count INTEGER NOT NULL,
      chapters_json TEXT NOT NULL
    );

    CREATE TABLE chapters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_code TEXT NOT NULL,
      book_slug TEXT NOT NULL,
      book_name TEXT NOT NULL,
      book_order INTEGER NOT NULL,
      chapter_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      verses_text TEXT NOT NULL,
      notes_text TEXT NOT NULL,
      view_json TEXT NOT NULL,
      UNIQUE(book_slug, chapter_number),
      UNIQUE(book_code, chapter_number)
    );

    CREATE INDEX idx_chapters_book_order ON chapters(book_order, chapter_number);

    CREATE VIRTUAL TABLE chapters_fts USING fts5(
      book_name,
      book_slug UNINDEXED,
      chapter_number UNINDEXED,
      title,
      verses_text,
      notes_text,
      content='chapters',
      content_rowid='id',
      tokenize='unicode61 remove_diacritics 2'
    );

    CREATE TABLE mood_index (
      locale TEXT PRIMARY KEY,
      index_json TEXT NOT NULL
    );

    CREATE TABLE moods (
      mood_order INTEGER PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      group_id TEXT NOT NULL,
      title TEXT NOT NULL,
      prompt TEXT NOT NULL,
      keywords_text TEXT NOT NULL,
      view_json TEXT NOT NULL
    );

    CREATE INDEX idx_moods_group ON moods(group_id, mood_order);

    CREATE TABLE worship (
      dataset TEXT PRIMARY KEY,
      item_count INTEGER NOT NULL,
      data_json TEXT NOT NULL
    );
  `);
}

function sha256File(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function buildLocalePack({ locale, outDir, generatedAt, createContent, createMoodCatalog, plainText, worship }) {
  const contentDir = join(REPO_ROOT, locale === "en" ? "content-en" : "content");
  const bibleDir = join(REPO_ROOT, "data", locale === "en" ? "bible-en" : "bible");

  const content = createContent({ contentDir, bibleDir, locale });
  const toc = content.toc();
  const moodCatalog = createMoodCatalog({ content, locale });
  const moodIndex = moodCatalog.index();

  const fileName = `moingaymotdoan-${locale}.db`;
  const finalPath = join(outDir, fileName);
  const tmpPath = `${finalPath}.tmp`;

  for (const stale of [tmpPath, `${tmpPath}-wal`, `${tmpPath}-shm`, finalPath, `${finalPath}-wal`, `${finalPath}-shm`]) {
    rmSync(stale, { force: true });
  }

  const db = new DatabaseSync(tmpPath);
  let chapterCount = 0;
  let moodCount = 0;
  const worshipItems = worship.reduce((sum, w) => sum + w.itemCount, 0);

  try {
    initSchema(db);

    const insertMeta = db.prepare("INSERT INTO meta (key, value) VALUES (?, ?)");
    const insertTocBook = db.prepare(
      "INSERT INTO toc_books (book_order, code, slug, name, chapter_count, chapters_json) VALUES (?, ?, ?, ?, ?, ?)",
    );
    const insertChapter = db.prepare(
      "INSERT INTO chapters (book_code, book_slug, book_name, book_order, chapter_number, title, verses_text, notes_text, view_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    const insertMoodIndex = db.prepare("INSERT INTO mood_index (locale, index_json) VALUES (?, ?)");
    const insertMood = db.prepare(
      "INSERT INTO moods (mood_order, slug, group_id, title, prompt, keywords_text, view_json) VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    const insertWorship = db.prepare("INSERT INTO worship (dataset, item_count, data_json) VALUES (?, ?, ?)");

    db.exec("BEGIN IMMEDIATE");
    try {
      for (const entry of toc) {
        insertTocBook.run(
          entry.book.order,
          entry.book.code,
          entry.book.slug,
          entry.book.name,
          entry.chapters.length,
          JSON.stringify(entry.chapters),
        );

        for (const ch of entry.chapters) {
          const view = content.chapter({ slug: entry.book.slug, number: ch.number });
          if (!view) {
            throw new Error(`Missing chapter view for ${locale}:${entry.book.slug}/${ch.number}`);
          }
          const versesText = view.verses.map((v) => v.text).join("\n");
          const notesText = extractChapterNotesText(view, plainText);
          insertChapter.run(
            view.book.code,
            view.book.slug,
            view.book.name,
            view.book.order,
            view.number,
            view.title,
            versesText,
            notesText,
            JSON.stringify(view),
          );
          chapterCount++;
        }
      }

      insertMoodIndex.run(locale, JSON.stringify(moodIndex));
      for (let i = 0; i < moodIndex.moods.length; i++) {
        const summary = moodIndex.moods[i];
        const view = moodCatalog.mood(summary.slug);
        if (!view) {
          throw new Error(`Missing mood view for ${locale}:${summary.slug}`);
        }
        insertMood.run(
          i + 1,
          view.slug,
          view.group.id,
          view.title,
          view.prompt,
          view.keywords.join(" "),
          JSON.stringify(view),
        );
        moodCount++;
      }

      for (const ds of worship) {
        insertWorship.run(ds.dataset, ds.itemCount, ds.dataJson);
      }

      const metaEntries = [
        ["schemaVersion", String(SCHEMA_VERSION)],
        ["locale", locale],
        ["generatedAt", generatedAt],
        ["bookCount", String(toc.length)],
        ["chapterCount", String(chapterCount)],
        ["moodCount", String(moodCount)],
        ["worshipDatasets", String(worship.length)],
        ["worshipItems", String(worshipItems)],
      ];
      for (const [k, v] of metaEntries) {
        insertMeta.run(k, v);
      }

      db.exec("INSERT INTO chapters_fts(chapters_fts) VALUES ('rebuild')");
      db.exec("COMMIT");
    } catch (err) {
      db.exec("ROLLBACK");
      throw err;
    }

    db.exec("PRAGMA optimize;");
    db.exec("VACUUM;");
  } finally {
    db.close();
  }

  renameSync(tmpPath, finalPath);
  const bytes = statSync(finalPath).size;
  const sha256 = sha256File(finalPath);

  return {
    locale,
    file: fileName,
    bytes,
    sha256,
    books: toc.length,
    chapters: chapterCount,
    moods: moodCount,
    worshipDatasets: worship.length,
    worshipItems,
  };
}

async function main() {
  const { outDir, locales } = parseArgs(process.argv.slice(2));
  mkdirSync(outDir, { recursive: true });

  const [{ createContent }, { createMoodCatalog }, { plainText }] = await Promise.all([
    importFirst([join(REPO_ROOT, "lib", "content", "index.ts")]),
    importFirst([
      join(REPO_ROOT, "packages", "core", "src", "moods", "index.ts"),
      join(REPO_ROOT, "lib", "moods", "index.ts"),
    ]),
    importFirst([
      join(REPO_ROOT, "packages", "core", "src", "content", "note.ts"),
      join(REPO_ROOT, "lib", "content", "note.ts"),
    ]),
  ]);

  const worship = loadWorshipDatasets();
  const generatedAt = new Date().toISOString();
  const packs = {};

  for (const locale of locales) {
    const start = Date.now();
    const info = buildLocalePack({
      locale,
      outDir,
      generatedAt,
      createContent,
      createMoodCatalog,
      plainText,
      worship,
    });
    packs[locale] = info;
    const elapsedMs = Date.now() - start;
    const mb = (info.bytes / (1024 * 1024)).toFixed(2);
    console.log(
      `[mobile-pack] ${info.file}: ${info.books} books, ${info.chapters} chapters, ${info.moods} moods, ${info.worshipDatasets} worship datasets (${info.worshipItems} items) — ${mb} MB in ${elapsedMs}ms`,
    );
  }

  const manifest = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt,
    packs,
  };
  const manifestPath = join(outDir, "manifest.json");
  writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
  console.log(`[mobile-pack] Wrote ${manifestPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
