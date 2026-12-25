# Content Style Guide — Mỗi Ngày Một Đoạn (VI & EN)

Actionable authoring and editorial standards for all **1,189 Vietnamese chapters** (`content/<vi-slug>/NN.md`) and **1,189 English chapters** (`content-en/<en-slug>/NN.md`). Every chapter is parsed and validated at build time by [`lib/content/note.ts`](../lib/content/note.ts) and audited by [`scripts/audit-content.mjs`](../scripts/audit-content.mjs) and [`scripts/verify-en-notes.mjs`](../scripts/verify-en-notes.mjs).

---

## 1. File Structure & Mandatory Heading Order

Each chapter lives at `content/<vi-slug>/NN.md` (VI) and `content-en/<en-slug>/NN.md` (EN). Frontmatter (`--- ... ---`), if present, is ignored by the parser.

### H1 Title (single line, before sections)

- **VI:** `# <Canonical Book Name> <N> — <Tiêu đề>` (e.g., `# Sáng-thế Ký 1 — Chúa dựng nên trời đất`)
- **EN:** `# <Canonical Book Name> <N> — <Title>` (e.g., `# Genesis 1 — God Creates the Heavens and the Earth`; for `PSA`, `# Psalms N — ...` or `# Psalm N — ...` are both accepted)

### Section Headings (exact spelling & exact order)

| # | Key | Vietnamese (`content/`) | English (`content-en/`) | Required |
|---|-----|-------------------------|-------------------------|----------|
| 1 | `story` | `## Câu chuyện` | `## Story` | Yes |
| 2 | `takeaways` | `## Ý chính` | `## Key Takeaways` | Yes |
| 3 | `meaning` | `## Ý nghĩa sâu xa` | `## Deeper Meaning` | Yes |
| 4 | `notes` | `## Lưu ý` | `## Notes & Nuances` | Yes |
| 5 | `opinions` | `## Các nhà giải kinh nói gì` | `## What Commentators Say` | Yes |
| 6 | `reflection` | `## Suy ngẫm & Cầu nguyện` | `## Reflection & Prayer` | Optional in parser; **target 100% in Wave 2** |

### Allowed Inline Markup (strict parser rules)

- **Allowed ONLY:** `**bold**`, `*italic*`, and scripture citation groups `( … )` (plus the single trailing HTML confidence comment on each opinion paragraph).
- **Forbidden:** Markdown bullet lists (`- `, `* `, `+ `), bare numbered lists (`1. `, `2. `), Markdown links (`[text](url)`), raw HTML tags, or unexpected HTML comments (`<!-- ... -->`).
- Every paragraph in sections 2, 3, 4, and 6 is a standalone paragraph separated by a blank line, opening with a **bold lead**.

---

## 2. Canonical Vietnamese Naming & Terminology

Match **Bản Truyền Thống (1926)** (`data/bible/`) and [`data/worship/tin-dieu.json`](../data/worship/tin-dieu.json) consistently across all Vietnamese prose:

- **`Chúa Jêsus`** — Standardize **all** `Giê-xu` and standalone `Jesus` in Vietnamese prose to `Chúa Jêsus` (or `Đức Chúa Jêsus`, `Jêsus Christ`, `Đức Chúa Jêsus Christ`, `Vua Jêsus`, `Hài Nhi Jêsus` where contextually exact).
  - **Exception 1:** Never alter verbatim 1926 Bible quotations inside double quotes.
  - **Exception 2:** Keep English work titles verbatim inside italicized source citations (e.g., `*(The Faith of Jesus Christ, 1983)*`).
- **Divine & theological terms:** `Đức Giê-hô-va`, `Đức Chúa Trời`, `Thánh Linh` / `Đức Thánh Linh`, `Đấng Christ`, `Hội Thánh`, `Kinh Thánh`, `Tin Lành`.
- **Chapter term (`đoạn`):** Use **`đoạn`** (not `chương`) when referring to Bible chapters in Vietnamese prose (per [`GLOSSARY.md`](../GLOSSARY.md)). Reserve `chương` strictly for chapters of external books/commentaries or when explaining what `đoạn` means.
- **Canonical 66 book names:** Always use exact full book names from [`lib/content/books.ts`](../lib/content/books.ts) in every citation—never abbreviations (`(Sáng-thế 9:6)` or `(Matt 5:3)` will fail the build).
  - Common VI full names: `Sáng-thế Ký`, `Xuất Ê-díp-tô Ký`, `Phục-truyền Luật-lệ Ký`, `Công-vụ các Sứ-đồ`, `1 Cô-rinh-tô`, `2 Cô-rinh-tô`, `1 Tê-sa-lô-ni-ca`, `Khải-huyền`.
  - Common EN full names: `Genesis`, `Exodus`, `Deuteronomy`, `Psalms` (or `Psalm`), `Song of Solomon` (or `Song of Songs`), `Acts`, `1 Corinthians`, `Revelation`.

---

## 3. Voice, Tone & Prose Craft (VI & EN)

### Vietnamese (`content/`)

- **Audience:** Thoughtful general readers (college-educated non-specialists) who want to understand Scripture clearly without needing seminary training.
- **Voice:** Warm, clear, vivid everyday Vietnamese—like Huỳnh Lý's classic translation of *Không gia đình* (*Sans Famille*). Short, natural sentences; concrete imagery; conversational warmth without slang or pulpit clichés.
- **Clarity:** Avoid dense academic jargon. When a theological or historical term is genuinely needed, explain it immediately in plain words.

### English (`content-en/`)

- **Voice:** Natural, idiomatic, crisp everyday English that reads as if natively written—**zero translationese** (no stiff Vietnamese calques, repetitive discourse markers, or awkward passive voice).
- **Parity:** Preserve the exact theological substance, structure, and richness of the Vietnamese note (including section parity across all 6 sections), while crafting English sentences that breathe naturally.
- **Clean text:** Zero leaked Vietnamese diacritics outside accepted foreign/scholarly names and terms checked by `scripts/verify-en-notes.mjs`.

---

## 4. Verbatim Scripture Quotes & Citations

- **Exact wording rule:** Every double-quoted scripture phrase immediately adjacent to `(ch:v)` **MUST** match the exact wording of:
  - **VI:** Bản Truyền Thống 1926 (`data/bible/<CODE>.json`)
  - **EN:** Berean Standard Bible / BSB (`data/bible-en/<CODE>.json`) — **never** back-translate quotes from Vietnamese or substitute ESV/NIV/KJV phrasing!
- **Ellipses:** Use `…` when omitting words in the middle of a verbatim quote so each segment matches the Bible text verbatim.
- **Non-scripture quotes & glosses:** For Hebrew/Greek name meanings (e.g., *two camps*, *son of the right hand*), figurative metaphors, or paraphrases, use `*italics*` or paraphrase naturally—do **not** place non-verbatim double quotes directly adjacent to `(ch:v)`.
- **Citation syntax:**
  - Same book: `(1:26)`, `(1:3–13)`.
  - Cross-book: `(Giăng 1:1)`, `(Thi-thiên 33:20; 121:1–2)`, `(1:2; so Phục-truyền Luật-lệ Ký 32:11–12)` (VI) / `(1:2; cf. Deuteronomy 32:11–12)` (EN).
  - Verify exact text before quoting:
    ```bash
    node scripts/doan.mjs thi-thien 23
    node scripts/doan.mjs --en psalms 23
    node scripts/doan.mjs --en cau "John 1:1; Hebrews 4:16"
    ```

---

## 5. Theological Neutrality & Historic Evangelical Foundation

- **Core anchor:** Historic orthodox evangelical Christianity—the Triune God, the full deity and humanity of Jesus Christ, the inspiration and authority of Scripture, salvation by grace through faith, the bodily resurrection, and Christ's promised return.
- **Fair multi-view presentation:** On topics where faithful evangelical and historic Christian scholars genuinely disagree, summarize the primary views fairly, charitably, and concisely—without dogmatism, caricature, or polemics:
  1. **Creation days & origins** (24-hour literal days, day-age, literary framework / cosmic temple)
  2. **Election, predestination & human freedom** (Reformed/Calvinist, Arminian/Wesleyan, corporate/Christocentric views)
  3. **Spiritual gifts** (continuationist and cessationist perspectives)
  4. **Baptism** (believer's baptism and covenant/infant baptism)
  5. **Women's roles in home and church** (complementarian and egalitarian readings)
  6. **Millennium & Revelation** (premillennial, amillennial, postmillennial; futurist, preterist, historicist, idealist approaches)
  7. **Old Testament law & Christian ethics** (moral/civil/ceremonial distinctions, New Covenant fulfillment, continuity/discontinuity)
- **Zero extremism:** No prosperity gospel, speculative end-times date-setting, hyper-charismatic excesses, conspiracy claims, anti-Jewish caricatures, partisan politics, or uncharitable attacks on Catholic, Orthodox, or fellow Protestant believers.

---

## 6. Original-Language Notes & Archaic 1926 Wording

- **Use sparingly and accurately:** Cite Hebrew, Aramaic, or Greek words only when they meaningfully illuminate the passage. Provide standard transliteration and **context-driven meaning**.
- **Avoid etymological / root fallacies:** Word meaning comes from usage in context, not modern English cognates or splitting compound roots:
  - Do **not** claim Greek *dynamis* means "dynamite" (anachronism).
  - Do **not** claim *ekklēsia* means "called-out ones" merely from *ek* + *kaleō* (in 1st-century usage it meant an assembly/gathering).
  - Do **not** force an artificial rigid contrast between *agapē* and *phileō* where context uses them interchangeably (e.g., John 21).
  - Explain key covenant terms accurately in context (e.g., Hebrew *hesed* = steadfast covenant love/loyalty; *shalom* = wholeness/flourishing peace).
- **Clarifying archaic 1926 Vietnamese:** Keep exact 1926 wording inside verbatim quotes, and add a brief plain-Vietnamese gloss when archaic words may confuse modern readers (e.g., `nhơn` = bởi/vì, `sanh` = sinh, `đương` = đang, `khá` = hãy/nên, `phàm` = hết thảy/bất cứ ai, `lòng dạ` = tấm lòng/cảm xúc sâu xa, `hầu việc` = phục vụ, `của lễ thiêu` = lễ vật đốt trọn trên bàn thờ).

---

## 7. Commentator Verification Policy & Diversity

### Mandatory Cleanup Targets

1. **Remove all inline uncertainty markers (`<!-- thap: ... -->` / `<!-- low: ... -->`):** Verify the historical/exegetical claim against a solid source and remove the wrapper, or revise/drop the unverified speculation. **Target: 0 across all 1,189 VI + 1,189 EN chapters.**
2. **Eliminate all low-confidence opinions (`tin-cay: thap` / `confidence: low`):** Replace or properly verify all 91 baseline low-confidence entries. **Target: 0 across VI and EN.**

### Strict Verification Integrity (NON-NEGOTIABLE)

- **ONLY** mark `doi-chieu: roi` (VI) / `verified: yes` (EN) when you have **actually verified** the commentator's point against a real primary or public-domain source (e.g., CCEL, Spurgeon Gems, verified classic commentary or published book) with an accurate work title and chapter/section/sermon reference.
- **NEVER fabricate verification:** Do not invent sermon numbers, chapter numbers, page numbers, or quotes, and never flip `doi-chieu: chua` → `roi` from memory alone.
- When citing a well-known, accurate scholarly thesis without direct primary-text verification, keep `tin-cay: cao` (or `vua`) with `doi-chieu: chua` (`confidence: high|medium | verified: no`) and an honest `ly-do` / `reason`.

### Opinion Paragraph Format

Every paragraph in `## Các nhà giải kinh nói gì` / `## What Commentators Say` must:
1. Open with `**Author Name**` (bold) and summarize their view in our own words (no verbatim copy-paste).
2. Cite the real work in italics: `*(Work Title, section/year)*`.
3. End with the metadata comment:
   - VI: `<!-- tin-cay: cao|vua | doi-chieu: roi|chua | ly-do: giải thích ngắn gọn nguồn/mức tin cậy -->`
   - EN: `<!-- confidence: high|medium | verified: yes|no | reason: brief justification of source/confidence -->`

### Commentator Diversity

Matthew Henry (~16.5%) and John Calvin (~15.9%) currently make up **32.4%** of all baseline opinions. Aim for **3–5 distinct voices per chapter** spanning multiple eras and traditions rather than defaulting to Henry + Calvin:

- **Patristic & Medieval:** Augustine, John Chrysostom, Athanasius, Irenaeus, Gregory of Nazianzus, Gregory of Nyssa, Ephrem the Syrian, Ambrose, Jerome, Bede, Thomas Aquinas.
- **Reformation, Puritan & Classical:** Martin Luther, Richard Sibbes, John Owen, Jonathan Edwards, John Wesley, Charles Spurgeon, J. C. Ryle, Alexander Maclaren, C. H. Mackintosh.
- **Modern Evangelical & Biblical Scholarship:** Dietrich Bonhoeffer, C. S. Lewis, John Stott, F. F. Bruce, Derek Kidner, Alec Motyer, Gordon Fee, Bruce Waltke, D. A. Carson, Leon Morris, Douglas Moo, Tremper Longman III, Christopher J. H. Wright, N. T. Wright, Richard Bauckham, Craig Keener, Kenneth Bailey, Tim Keller, Karen Jobes, Lynn Cohick, Sandra Richter, Esau McCaulley, Fleming Rutledge.
- **Historical & Jewish Background (where helpful):** Josephus, Philo, Mishnah/Talmud, Rashi, Nahum Sarna, Robert Alter, Jon Levenson, Amy-Jill Levine.

---

## 8. New 6th Section: Reflection & Prayer

Placed **strictly after** `## Các nhà giải kinh nói gì` / `## What Commentators Say`.

### Exact Structure (Important for Parser & UI)

Use **3 standalone paragraphs** separated by blank lines—**never** use `- `, `* `, or bare `1. ` Markdown list syntax (which `verify-en-notes.mjs` rejects). Start each question with bold text (`**1. ...?**` or `**...?**`) and start the prayer with `**Cầu nguyện:**` (VI) / `**Prayer:**` (EN):

- **Vietnamese (`## Suy ngẫm & Cầu nguyện`):**
  1. **Paragraph 1 — Personal reflection question:** Bold question/numbered prompt + 1–2 concise guiding sentences grounded in the chapter.
  2. **Paragraph 2 — Application / small-group question:** Bold question/numbered prompt inviting concrete response or group discussion.
  3. **Paragraph 3 — Short prayer (2–3 sentences):** Starts with `**Cầu nguyện:**` — warm, honest, directly shaped by the passage.

- **English (`## Reflection & Prayer`):**
  1. **Paragraph 1 — Personal reflection question:** Bold question/numbered prompt + 1–2 concise guiding sentences grounded in the chapter.
  2. **Paragraph 2 — Application / small-group question:** Bold question/numbered prompt inviting concrete response or group discussion.
  3. **Paragraph 3 — Short prayer (2–3 sentences):** Starts with `**Prayer:**` — warm, honest, directly shaped by the passage.

Any `(ch:v)` scripture citations inside Reflection & Prayer are automatically parsed and validated, so follow Section 4's exact citation rules.

### Copy-Ready Examples

```markdown
## Suy ngẫm & Cầu nguyện

**1. Trong cuộc sống hiện tại, đâu là vùng "vô hình và trống không" mà bạn cần mời Chúa bước vào?** Hãy nghĩ đến một nỗi lo, một thói quen hay một mối quan hệ đang rối ren, và đặt nó trước Đấng đã dùng lời Ngài đem trật tự vào cõi hỗn mang (1:2–3).

**2. Nếu mỗi người quanh bạn đều mang hình ảnh của Đức Chúa Trời (1:27), tuần này bạn có thể đối xử khác đi với ai?** Trong gia đình, nơi làm việc hay nhóm nhỏ, đâu là một hành động cụ thể thể hiện sự tôn trọng và chăm sóc xứng đáng với giá trị Chúa ban cho họ?

**Cầu nguyện:** Lạy Đức Chúa Trời là Đấng Tạo Hóa nhân từ, cảm ơn Ngài vì thế giới tốt lành Ngài dựng nên và vì Ngài đã tạo dựng con theo hình ảnh Ngài. Xin Lời và Thánh Linh Ngài soi sáng những góc tối trong lòng con hôm nay, và dạy con biết yêu thương, tôn trọng mọi người con gặp. Con cầu nguyện nhân danh Chúa Jêsus, A-men.
```

```markdown
## Reflection & Prayer

**1. Where in your life right now does something feel "formless and void," waiting for God's ordering word?** Bring one tangled habit, fear, or decision before the Creator who speaks light into darkness and calls life out of chaos (1:2–3).

**2. If every person you meet bears God's own image (1:27), how might that reshape one relationship this week?** Consider someone at home, at work, or in your small group whom you can honor and care for more intentionally.

**Prayer:** Gracious Creator, thank You for the good world You made and for crafting each of us in Your image. Shine Your light into the unsettled places of my heart today, and teach me to honor every person I meet as one made by You. In Jesus' name, Amen.
```

---

## 9. Verification Checklist (Run After Editing Every Book)

```bash
# 1. Audit quality metrics (inline thap/low, low-confidence, naming, quotes, 6th section, diversity)
node scripts/audit-content.mjs --book <vi-slug>

# 2. Verify EN structure, inline syntax, refs, VI/EN parity & zero VI character leaks
node scripts/verify-en-notes.mjs <en-slug>

# 3. Validate full TypeScript parser across all VI + EN notes
COREPACK_ENABLE_DOWNLOAD_PROMPT=0 pnpm vitest run lib/content
```
