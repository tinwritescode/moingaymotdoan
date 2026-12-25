// Audits Vietnamese (content/) and English (content-en/) chapter notes against STYLE_GUIDE.md targets.
//
// Usage:
//   node scripts/audit-content.mjs --book thi-thien
//   node scripts/audit-content.mjs --book sang-the-ky --book xuat-e-dip-to-ky
//   node scripts/audit-content.mjs --all
//   node scripts/audit-content.mjs --all --json
//   node scripts/audit-content.mjs --book thi-thien --details
//   node scripts/audit-content.mjs --book thi-thien --strict   # exits 1 if any zero-target metric > 0
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const CONTENT_VI = join(ROOT, "content");
const CONTENT_EN = join(ROOT, "content-en");
const BIBLE_VI = join(ROOT, "data", "bible");
const BIBLE_EN = join(ROOT, "data", "bible-en");

// Parse canonical 66-book table from packages/core/src/content/books.ts (pure Node ESM, zero bundler needed).
const booksSrc = readFileSync(join(ROOT, "packages", "core", "src", "content", "books.ts"), "utf8");
const slugify = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[\s-]+/g, "-");

const BOOKS = [...booksSrc.matchAll(/\["([^"]+)",\s*"([^"]+)",\s*"([^"]+)"\]/g)].map(([, code, viName, enName]) => ({
  code,
  viName,
  viSlug: slugify(viName),
  enName,
  enSlug: slugify(enName),
}));

const byViSlug = new Map(BOOKS.map((b) => [b.viSlug, b]));
const byEnSlug = new Map(BOOKS.map((b) => [b.enSlug, b]));
const byViName = new Map(BOOKS.map((b) => [b.viName, b]));
const byEnName = new Map(BOOKS.map((b) => [b.enName, b]));
byEnName.set("Psalm", BOOKS.find((b) => b.code === "PSA"));
byEnName.set("Song of Songs", BOOKS.find((b) => b.code === "SOL"));

const bibleVi = new Map();
const bibleEn = new Map();
for (const b of BOOKS) {
  bibleVi.set(b.code, JSON.parse(readFileSync(join(BIBLE_VI, `${b.code}.json`), "utf8")).chapters);
  bibleEn.set(b.code, JSON.parse(readFileSync(join(BIBLE_EN, `${b.code}.json`), "utf8")).chapters);
}

const PART_VI = /^(?:(?:so)\s+)?(?:(.+?)\s+)?(\d+):(\d+)(?:\s*[–-]\s*(\d+))?$/u;
const PART_EN = /^(?:(?:cf\.|see|compare)\s+)?(?:(.+?)\s+)?(\d+):(\d+)(?:\s*[–-]\s*(\d+))?$/iu;
const GLOSS_VI = /(?:nghĩa là|có nghĩa là|mang nghĩa|dịch là|dịch nghĩa là|gọi là|đặt tên là)\s*$/iu;
const GLOSS_EN = /(?:meaning|means|literally|translated(?:\s+as)?|rendered(?:\s+as)?|named|called)\s*$/iu;

const OPINION_VI =
  /<!--\s*tin-cay:\s*(cao|vua|thap)\s*\|\s*doi-chieu:\s*(roi|chua)\s*\|\s*ly-do:\s*(.+?)\s*-->\s*$/u;
const OPINION_EN =
  /<!--\s*confidence:\s*(high|medium|low)\s*\|\s*verified:\s*(yes|no)\s*\|\s*reason:\s*(.+?)\s*-->\s*$/u;

const ADJACENT_QUOTE_RE = /"([^"\n]+)"[\s.,;:!?—–-]*\(([^)\n]*\d+:\d+[^)\n]*)\)/g;

/** Normalizes text for verbatim Bible comparison: strips punctuation/smart quotes, collapses spaces, keeps in-word apostrophes. */
function normVerse(s) {
  return s
    .normalize("NFC")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}']/gu, " ")
    .replace(/(?<!\p{L})'|'(?!\p{L})/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripFrontmatter(raw) {
  return raw.replace(/\r\n/g, "\n").replace(/^---\n[\s\S]*?\n---\n/, "");
}

function splitSections(body) {
  const parts = body.split(/^## /m).slice(1);
  const map = new Map();
  for (const part of parts) {
    const nl = part.indexOf("\n");
    const heading = (nl >= 0 ? part.slice(0, nl) : part).trim();
    const content = nl >= 0 ? part.slice(nl + 1) : "";
    const paragraphs = content
      .split(/\n\s*\n/)
      .map((p) => p.replace(/\s*\n\s*/g, " ").trim())
      .filter(Boolean);
    map.set(heading, paragraphs);
  }
  return map;
}

function wordCount(body) {
  const cleaned = body.replace(/<!--[\s\S]*?-->/g, " ").trim();
  return cleaned ? cleaned.split(/\s+/u).length : 0;
}

function checkQuotes({ body, book, chapterNum, locale }) {
  const byName = locale === "en" ? byEnName : byViName;
  const bible = locale === "en" ? bibleEn : bibleVi;
  const partRe = locale === "en" ? PART_EN : PART_VI;
  const glossRe = locale === "en" ? GLOSS_EN : GLOSS_VI;
  const curChText = normVerse((bible.get(book.code)[chapterNum - 1] ?? []).join(" "));
  const cleanBody = body.replace(/<!--[\s\S]*?-->/g, "").replace(/[“”]/g, '"');

  let checked = 0;
  const mismatches = [];

  for (const m of cleanBody.matchAll(ADJACENT_QUOTE_RE)) {
    const prefix = cleanBody.slice(Math.max(0, m.index - 32), m.index);
    if (glossRe.test(prefix)) continue;

    const quote = m[1];
    const refInner = m[2];
    let cur = book;
    let citesCurrentChapter = false;
    const citedTexts = [];

    for (const raw of refInner.split(";")) {
      const pm = partRe.exec(raw.trim());
      if (!pm) continue;
      const [, name, c, v, end] = pm;
      const target = name === undefined ? cur : byName.get(name);
      if (!target) continue;
      cur = target;
      const cNum = Number(c);
      if (target.code === book.code && cNum === chapterNum) citesCurrentChapter = true;
      const ch = bible.get(target.code)[cNum - 1] ?? [];
      const from = Number(v);
      const to = end ? Number(end) : from;
      citedTexts.push(ch.slice(from - 1, to).join(" "));
    }

    if (citedTexts.length === 0) continue;
    checked++;

    const citedNorm = normVerse(citedTexts.join(" "));
    const pieces = quote
      .split(/…|\.\.\./)
      .map((p) => normVerse(p))
      .filter(Boolean);
    if (pieces.length === 0) continue;

    const inCited = pieces.every((p) => citedNorm.includes(p));
    // If all citations in (...) are cross-references to other chapters/books, allow matching the current chapter.
    const inCurrent = !citesCurrentChapter && pieces.every((p) => curChText.includes(p));
    if (!inCited && !inCurrent) {
      mismatches.push({
        quote,
        ref: refInner,
        actual: citedTexts.join(" ").slice(0, 140),
      });
    }
  }

  return { checked, mismatches };
}

function countViNamingDrift(body) {
  // Remove HTML comments first.
  const noComments = body.replace(/<!--[\s\S]*?-->/g, "");
  // 1926 Bible uses Jêsus (1,176x); count all Giê-xu in VI prose.
  const gieXu = [...noComments.matchAll(/Giê-xu/giu)].length;
  // Exclude italicized English book/article titles like *(The Faith of Jesus Christ, 1983)* or *Jesus of Nazareth*
  // without eating across **bold** markers.
  const noItalicTitles = noComments
    .replace(/\*\([^*\n]+\)\*/g, "")
    .replace(/(?<!\*)\*(?!\*)[^*\n]+(?<!\*)\*(?!\*)/g, "");
  const bareJesus = [...noItalicTitles.matchAll(/\bJesus\b/g)].length;
  return { gieXu, bareJesus };
}

function createLocaleBucket() {
  return {
    chapters: 0,
    inlineThap: 0,
    inlineThapFiles: [],
    opinionsTotal: 0,
    opinionsLow: 0,
    opinionsLowFiles: [],
    opinionsVerified: 0,
    viGieXu: 0,
    viBareJesus: 0,
    viNamingFiles: [],
    quotesChecked: 0,
    quoteMismatches: 0,
    quoteMismatchSamples: [],
    reflectionPresent: 0,
    reflectionWellFormed: 0,
    wordCounts: [],
    shortest: null,
    longest: null,
    commentators: new Map(),
  };
}

function mergeBucket(target, src) {
  target.chapters += src.chapters;
  target.inlineThap += src.inlineThap;
  target.inlineThapFiles.push(...src.inlineThapFiles);
  target.opinionsTotal += src.opinionsTotal;
  target.opinionsLow += src.opinionsLow;
  target.opinionsLowFiles.push(...src.opinionsLowFiles);
  target.opinionsVerified += src.opinionsVerified;
  target.viGieXu += src.viGieXu;
  target.viBareJesus += src.viBareJesus;
  target.viNamingFiles.push(...src.viNamingFiles);
  target.quotesChecked += src.quotesChecked;
  target.quoteMismatches += src.quoteMismatches;
  target.quoteMismatchSamples.push(...src.quoteMismatchSamples);
  target.reflectionPresent += src.reflectionPresent;
  target.reflectionWellFormed += src.reflectionWellFormed;
  target.wordCounts.push(...src.wordCounts);
  if (src.shortest && (!target.shortest || src.shortest.words < target.shortest.words)) target.shortest = src.shortest;
  if (src.longest && (!target.longest || src.longest.words > target.longest.words)) target.longest = src.longest;
  for (const [name, count] of src.commentators) {
    target.commentators.set(name, (target.commentators.get(name) ?? 0) + count);
  }
}

function auditBookLocale(book, locale) {
  const bucket = createLocaleBucket();
  const slug = locale === "en" ? book.enSlug : book.viSlug;
  const dir = join(locale === "en" ? CONTENT_EN : CONTENT_VI, slug);
  if (!existsSync(dir)) return bucket;

  const files = readdirSync(dir)
    .filter((f) => /^\d+\.md$/.test(f))
    .sort((a, b) => Number(a.replace(".md", "")) - Number(b.replace(".md", "")));

  const thapRe = locale === "en" ? /<!--\s*low:/g : /<!--\s*thap:/g;
  const opHeading = locale === "en" ? "What Commentators Say" : "Các nhà giải kinh nói gì";
  const reflHeading = locale === "en" ? "Reflection & Prayer" : "Suy ngẫm & Cầu nguyện";
  const opRe = locale === "en" ? OPINION_EN : OPINION_VI;
  const prayerPrefix = locale === "en" ? /^\*\*Prayer:\*\*/u : /^\*\*Cầu nguyện:\*\*/u;

  for (const file of files) {
    const chNum = Number(file.replace(".md", ""));
    const rel = `${slug}/${file}`;
    const raw = readFileSync(join(dir, file), "utf8");
    const body = stripFrontmatter(raw);
    const sections = splitSections(body);
    bucket.chapters++;

    // 1. Inline <!-- thap: / <!-- low:
    const thapCount = [...body.matchAll(thapRe)].length;
    if (thapCount > 0) {
      bucket.inlineThap += thapCount;
      bucket.inlineThapFiles.push(`${rel} (${thapCount})`);
    }

    // 2 & 3 & 8. Opinions: low confidence, verified, commentator diversity
    const opParas = sections.get(opHeading) ?? [];
    for (const p of opParas) {
      const m = opRe.exec(p);
      if (m) {
        bucket.opinionsTotal++;
        const [, rawLevel, rawVerified] = m;
        if (rawLevel === "thap" || rawLevel === "low") {
          bucket.opinionsLow++;
          const authorMatch = /^\*\*([^*]+)\*\*/.exec(p);
          bucket.opinionsLowFiles.push(`${rel} (${authorMatch?.[1]?.trim() ?? "unknown"})`);
        }
        if (rawVerified === "roi" || rawVerified === "yes") {
          bucket.opinionsVerified++;
        }
      }
      const authorMatch = /^\*\*([^*]+)\*\*/.exec(p);
      if (authorMatch) {
        const name = authorMatch[1].trim();
        bucket.commentators.set(name, (bucket.commentators.get(name) ?? 0) + 1);
      }
    }

    // 4. VI naming drift
    if (locale === "vi") {
      const { gieXu, bareJesus } = countViNamingDrift(body);
      bucket.viGieXu += gieXu;
      bucket.viBareJesus += bareJesus;
      if (gieXu > 0 || bareJesus > 0) {
        bucket.viNamingFiles.push(`${rel} (Giê-xu:${gieXu}${bareJesus ? `, Jesus:${bareJesus}` : ""})`);
      }
    }

    // 5. Verbatim quotes immediately adjacent to (ch:v)
    const { checked, mismatches } = checkQuotes({ body, book, chapterNum: chNum, locale });
    bucket.quotesChecked += checked;
    bucket.quoteMismatches += mismatches.length;
    for (const mm of mismatches) {
      bucket.quoteMismatchSamples.push({ file: rel, ...mm });
    }

    // 6. Optional 6th section presence & structure
    const reflParas = sections.get(reflHeading);
    if (reflParas && reflParas.length > 0) {
      bucket.reflectionPresent++;
      const hasPrayer = reflParas.some((p) => prayerPrefix.test(p));
      const questionCount = reflParas.filter((p) => !prayerPrefix.test(p) && p.startsWith("**")).length;
      if (hasPrayer && questionCount >= 2) bucket.reflectionWellFormed++;
    }

    // 7. Chapter word length
    const words = wordCount(body);
    bucket.wordCounts.push(words);
    if (!bucket.shortest || words < bucket.shortest.words) bucket.shortest = { file: rel, words };
    if (!bucket.longest || words > bucket.longest.words) bucket.longest = { file: rel, words };
  }

  return bucket;
}

function summarizeBucket(b) {
  const sorted = [...b.wordCounts].sort((a, c) => a - c);
  const sum = sorted.reduce((acc, n) => acc + n, 0);
  const avg = sorted.length ? Math.round(sum / sorted.length) : 0;
  const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
  const topCommentators = [...b.commentators.entries()]
    .sort((a, c) => c[1] - a[1])
    .slice(0, 10)
    .map(([name, count]) => ({
      name,
      count,
      pct: b.opinionsTotal ? Number(((100 * count) / b.opinionsTotal).toFixed(1)) : 0,
    }));
  const henry = b.commentators.get("Matthew Henry") ?? 0;
  const calvin = b.commentators.get("John Calvin") ?? 0;
  const henryCalvinPct = b.opinionsTotal ? Number(((100 * (henry + calvin)) / b.opinionsTotal).toFixed(1)) : 0;

  return {
    chapters: b.chapters,
    inlineUncertainty: b.inlineThap,
    opinionsTotal: b.opinionsTotal,
    opinionsLow: b.opinionsLow,
    opinionsVerified: b.opinionsVerified,
    opinionsVerifiedPct: b.opinionsTotal ? Number(((100 * b.opinionsVerified) / b.opinionsTotal).toFixed(1)) : 0,
    viGieXu: b.viGieXu,
    viBareJesus: b.viBareJesus,
    quotesChecked: b.quotesChecked,
    quoteMismatches: b.quoteMismatches,
    reflectionPresent: b.reflectionPresent,
    reflectionWellFormed: b.reflectionWellFormed,
    reflectionPct: b.chapters ? Number(((100 * b.reflectionPresent) / b.chapters).toFixed(1)) : 0,
    words: {
      min: sorted[0] ?? 0,
      avg,
      median,
      max: sorted[sorted.length - 1] ?? 0,
      shortest: b.shortest,
      longest: b.longest,
    },
    commentators: {
      unique: b.commentators.size,
      avgPerChapter: b.chapters ? Number((b.opinionsTotal / b.chapters).toFixed(2)) : 0,
      henryCalvinCount: henry + calvin,
      henryCalvinPct,
      top: topCommentators,
    },
  };
}

function pctStr(n, total) {
  return total ? `${((100 * n) / total).toFixed(1)}%` : "0.0%";
}

function printLocaleReport(label, bucket, showDetails) {
  const s = summarizeBucket(bucket);
  const isVi = label === "VI";
  const thapTag = isVi ? "<!-- thap:" : "<!-- low:";
  const lowTag = isVi ? "tin-cay: thap" : "confidence: low";
  const verTag = isVi ? "doi-chieu: roi" : "verified: yes";
  const reflTag = isVi ? "## Suy ngẫm & Cầu nguyện" : "## Reflection & Prayer";

  console.log(`\n[${label}] ${s.chapters} chapter(s)`);
  console.log(`  Inline ${thapTag.padEnd(11)} : ${s.inlineUncertainty}  (target: 0)`);
  console.log(`  Low ${lowTag.padEnd(15)} : ${s.opinionsLow} / ${s.opinionsTotal}  (target: 0)`);
  console.log(`  Verified ${verTag.padEnd(14)} : ${s.opinionsVerified} / ${s.opinionsTotal} (${pctStr(s.opinionsVerified, s.opinionsTotal)})`);
  if (isVi) {
    console.log(
      `  VI naming drift       : Giê-xu=${s.viGieXu}, standalone Jesus=${s.viBareJesus}  (target: 0)`,
    );
  }
  console.log(
    `  Quote mismatches      : ${s.quoteMismatches} / ${s.quotesChecked} adjacent quotes  (target: 0)`,
  );
  console.log(
    `  ${reflTag} : ${s.reflectionPresent} / ${s.chapters} (${pctStr(s.reflectionPresent, s.chapters)})` +
      (s.reflectionPresent > 0 ? ` [well-formed: ${s.reflectionWellFormed}/${s.reflectionPresent}]` : ""),
  );
  console.log(
    `  Chapter length (words): avg=${s.words.avg}, median=${s.words.median}, min=${s.words.min}${s.words.shortest ? ` (${s.words.shortest.file})` : ""}, max=${s.words.max}${s.words.longest ? ` (${s.words.longest.file})` : ""}`,
  );
  console.log(
    `  Commentator diversity : ${s.commentators.unique} unique across ${s.opinionsTotal} opinions (${s.commentators.avgPerChapter}/ch); Henry+Calvin=${s.commentators.henryCalvinCount} (${s.commentators.henryCalvinPct}%)`,
  );
  if (s.commentators.top.length > 0) {
    const topStr = s.commentators.top
      .slice(0, 6)
      .map((c) => `${c.name} ${c.count} (${c.pct}%)`)
      .join(", ");
    console.log(`  Top commentators      : ${topStr}`);
  }

  if (showDetails) {
    if (bucket.inlineThapFiles.length > 0) {
      console.log(`  -> Inline ${thapTag} files: ${bucket.inlineThapFiles.slice(0, 15).join(", ")}`);
    }
    if (bucket.opinionsLowFiles.length > 0) {
      console.log(
        `  -> Low-confidence opinions (${bucket.opinionsLowFiles.length}): ${bucket.opinionsLowFiles.slice(0, 15).join(", ")}${bucket.opinionsLowFiles.length > 15 ? ` ... (+${bucket.opinionsLowFiles.length - 15})` : ""}`,
      );
    }
    if (isVi && bucket.viNamingFiles.length > 0) {
      console.log(
        `  -> VI naming drift files (${bucket.viNamingFiles.length}): ${bucket.viNamingFiles.slice(0, 12).join(", ")}${bucket.viNamingFiles.length > 12 ? ` ... (+${bucket.viNamingFiles.length - 12})` : ""}`,
      );
    }
    if (bucket.quoteMismatchSamples.length > 0) {
      console.log(`  -> Quote mismatch samples (showing up to 10 of ${bucket.quoteMismatchSamples.length}):`);
      for (const mm of bucket.quoteMismatchSamples.slice(0, 10)) {
        console.log(`     - ${mm.file}: "${mm.quote}" (${mm.ref})`);
        console.log(`       actual: ${mm.actual}`);
      }
    }
  }
}

// --- CLI parsing ---
const argv = process.argv.slice(2);
const wantAll = argv.includes("--all");
const wantJson = argv.includes("--json");
const wantDetails = argv.includes("--details");
const wantStrict = argv.includes("--strict");

const bookArgs = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--book" && argv[i + 1]) {
    bookArgs.push(...argv[++i].split(",").map((s) => s.trim()).filter(Boolean));
  } else if (argv[i].startsWith("--book=")) {
    bookArgs.push(...argv[i].slice("--book=".length).split(",").map((s) => s.trim()).filter(Boolean));
  }
}

if (!wantAll && bookArgs.length === 0) {
  console.error("Usage: node scripts/audit-content.mjs --book <vi-slug> [--details] [--json] [--strict] | --all");
  process.exit(1);
}

const selectedBooks = [];
if (wantAll) {
  selectedBooks.push(...BOOKS);
} else {
  for (const slug of bookArgs) {
    const book = byViSlug.get(slug) ?? byEnSlug.get(slug);
    if (!book) {
      console.error(`Unknown book slug: "${slug}" (expected canonical VI slug like "thi-thien" or EN slug like "psalms")`);
      process.exit(1);
    }
    if (!selectedBooks.includes(book)) selectedBooks.push(book);
  }
}

const globalVi = createLocaleBucket();
const globalEn = createLocaleBucket();
const perBook = [];

for (const book of selectedBooks) {
  const vi = auditBookLocale(book, "vi");
  const en = auditBookLocale(book, "en");
  mergeBucket(globalVi, vi);
  mergeBucket(globalEn, en);
  perBook.push({ book, vi, en });
}

if (wantJson) {
  const payload = {
    scope: wantAll ? "all" : selectedBooks.map((b) => b.viSlug),
    global: {
      vi: summarizeBucket(globalVi),
      en: summarizeBucket(globalEn),
    },
    books: perBook.map(({ book, vi, en }) => ({
      code: book.code,
      viSlug: book.viSlug,
      viName: book.viName,
      enSlug: book.enSlug,
      enName: book.enName,
      vi: summarizeBucket(vi),
      en: summarizeBucket(en),
    })),
  };
  console.log(JSON.stringify(payload, null, 2));
} else {
  const multiBook = perBook.length > 1;
  if (multiBook) {
    console.log(
      "Book".padEnd(26) +
        "Ch".padStart(4) +
        " | VI: thap low ver%   drift qMis refl" +
        " | EN: lowM lowO ver%   qMis refl",
    );
    console.log("-".repeat(104));
    for (const { book, vi, en } of perBook) {
      const sv = summarizeBucket(vi);
      const se = summarizeBucket(en);
      const drift = sv.viGieXu + sv.viBareJesus;
      console.log(
        `${book.viSlug}`.padEnd(26) +
          `${sv.chapters}`.padStart(4) +
          ` | ${String(sv.inlineUncertainty).padStart(4)} ${String(sv.opinionsLow).padStart(3)} ${`${sv.opinionsVerifiedPct.toFixed(0)}%`.padStart(4)} ${String(drift).padStart(7)} ${String(sv.quoteMismatches).padStart(4)} ${`${sv.reflectionPresent}/${sv.chapters}`.padStart(6)}` +
          ` | ${String(se.inlineUncertainty).padStart(4)} ${String(se.opinionsLow).padStart(4)} ${`${se.opinionsVerifiedPct.toFixed(0)}%`.padStart(4)} ${String(se.quoteMismatches).padStart(6)} ${`${se.reflectionPresent}/${se.chapters}`.padStart(6)}`,
      );
    }
    console.log("\n=== GLOBAL SUMMARY ===");
  } else {
    const { book } = perBook[0];
    console.log(`=== AUDIT: ${book.viName} (${book.viSlug}) / ${book.enName} (${book.enSlug}) ===`);
  }

  const showDetails = wantDetails || !multiBook;
  printLocaleReport("VI", globalVi, showDetails);
  printLocaleReport("EN", globalEn, showDetails);
}

if (wantStrict) {
  const zeroTargetViolations =
    globalVi.inlineThap +
    globalEn.inlineThap +
    globalVi.opinionsLow +
    globalEn.opinionsLow +
    globalVi.viGieXu +
    globalVi.viBareJesus +
    globalVi.quoteMismatches +
    globalEn.quoteMismatches;
  if (zeroTargetViolations > 0) process.exit(1);
}
