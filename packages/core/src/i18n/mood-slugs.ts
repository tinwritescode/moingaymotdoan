import type { Locale } from "./locale";

/**
 * Bidirectional 1-to-1 mapping between canonical (Vietnamese) mood group IDs and English IDs.
 */
export const MOOD_GROUP_IDS = [
  ["niem-vui", "joy"],
  ["noi-buon", "sorrow"],
  ["lo-au", "anxiety"],
  ["tuc-gian", "anger-and-forgiveness"],
  ["toi-loi", "temptation-and-repentance"],
  ["thu-thach", "trials"],
  ["gia-dinh", "family-and-love"],
  ["dinh-huong", "life-direction"],
] as const;

/**
 * Bidirectional 1-to-1 mapping between canonical (Vietnamese) mood slugs and English slugs
 * for all 160 mood guides. Kept separate from full mood definitions so client code can
 * switch languages and resolve history links without bundling the full mood catalog.
 */
export const MOOD_SLUG_PAIRS = [
  // Group 1: Joy & Gratitude (20)
  ["vui-mung", "joy"],
  ["biet-on", "gratitude"],
  ["hanh-phuc", "happiness"],
  ["binh-an", "peace"],
  ["hy-vong", "hope"],
  ["tu-tin", "confidence"],
  ["khoi-dau-moi", "new-beginnings"],
  ["hai-long-du-day", "contentment"],
  ["nhe-nhom-sau-bao", "relief-after-the-storm"],
  ["kinh-ngac-truoc-tao-vat", "awe-and-wonder"],
  ["muon-ca-ngoi", "praise-and-worship"],
  ["duoc-chua-yeu", "feeling-loved-by-god"],
  ["tet-ta-on-dau-nam", "lunar-new-year-gratitude"],
  ["mua-giang-sinh-ky-dieu", "christmas-wonder"],
  ["hy-vong-phuc-sinh", "easter-hope"],
  ["don-chao-con-yeu", "welcoming-a-new-child"],
  ["thanh-cong-va-khiem-nhuong", "humility-in-success"],
  ["vui-trong-su-rong-rai", "joy-of-generosity"],
  ["nghi-ngoi-ngay-sa-bat", "sabbath-rest-and-delight"],
  ["chua-nham-loi-cau-nguyen", "answered-prayer"],

  // Group 2: Sorrow, Loss & Loneliness (21)
  ["buon-ba", "sadness"],
  ["co-don", "loneliness"],
  ["mat-nguoi-than", "grief-and-loss"],
  ["tan-vo-that-tinh", "heartbreak"],
  ["tuyet-vong", "despair"],
  ["trong-rong-vo-nghia", "emptiness"],
  ["chan-nan-mat-dong-luc", "discouragement"],
  ["nho-nha-xa-que", "homesickness"],
  ["bi-bo-roi", "feeling-abandoned"],
  ["khong-duoc-yeu-thuong", "feeling-unloved"],
  ["tu-ti-vo-gia-tri", "feeling-worthless"],
  ["that-vong", "disappointment"],
  ["ton-thuong-sau-sac", "deep-hurt"],
  ["khoc-loc-dau-long", "weeping-and-lament"],
  ["tram-cam-mua-toi-tam", "depression-and-dark-seasons"],
  ["hiem-muon-say-thai", "infertility-and-miscarriage"],
  ["tuong-nho-thu-sau-thuong-kho", "good-friday-reflection"],
  ["co-don-giua-dam-dong", "loneliness-in-a-crowd"],
  ["tiec-nuoi-thanh-xuan-va-co-hoi", "regret-and-missed-chances"],
  ["tinh-ban-phai-nhat", "drifting-friendships"],
  ["du-hoc-va-lap-nghiep-xu-nguoi", "living-and-studying-abroad"],

  // Group 3: Anxiety, Fear & Pressure (20)
  ["lo-au-tuong-lai", "anxiety-about-the-future"],
  ["so-hai", "fear"],
  ["cang-thang-qua-tai", "stress-and-overwhelm"],
  ["mat-ngu-dem-khuya", "sleepless-nights"],
  ["hoang-mang-nga-re", "crossroads-and-uncertainty"],
  ["so-that-bai", "fear-of-failure"],
  ["so-bi-tu-choi", "fear-of-rejection"],
  ["so-benh-tat", "fear-of-illness"],
  ["so-cai-chet", "fear-of-death"],
  ["khong-biet-cau-nguyen", "not-knowing-how-to-pray"],
  ["mat-kiem-soat", "feeling-out-of-control"],
  ["cho-doi-moi-mon", "weary-of-waiting"],
  ["ap-luc-thi-cu-va-hoc-tap", "exam-and-academic-pressure"],
  ["so-bo-lo-fomo", "fear-of-missing-out"],
  ["ap-luc-tuoi-tre-va-ky-vong", "quarter-life-and-peer-pressure"],
  ["hoi-chung-ke-mao-danh", "imposter-syndrome"],
  ["lo-au-tin-tuc-va-the-gioi", "anxious-about-the-world"],
  ["ngai-thay-doi-va-chuyen-cho", "fear-of-change-and-transition"],
  ["cang-thang-ve-ngoai-hinh", "body-image-and-insecurity"],
  ["lo-cho-nguoi-than-phuong-xa", "worrying-about-loved-ones"],

  // Group 4: Anger, Conflict & Forgiveness (19)
  ["tuc-gian", "anger"],
  ["cay-dang-oan-han", "bitterness-and-resentment"],
  ["bi-phan-boi", "betrayal"],
  ["bi-vu-khong-hieu-lam", "slander-and-misunderstanding"],
  ["ghen-ti-so-sanh", "envy-and-comparison"],
  ["muon-tra-thu", "desire-for-revenge"],
  ["kho-tha-thu-nguoi-khac", "struggling-to-forgive"],
  ["kho-tha-thu-chinh-minh", "forgiving-yourself"],
  ["cai-va-bat-hoa", "conflict-and-quarreling"],
  ["chiu-bat-cong", "enduring-injustice"],
  ["mat-niem-tin-con-nguoi", "losing-trust-in-people"],
  ["doi-dien-nguoi-kho-tinh", "dealing-with-difficult-people"],
  ["moi-truong-lam-viec-doc-hai", "toxic-workplace"],
  ["ton-thuong-vi-hoi-thanh", "church-hurt"],
  ["so-sanh-tren-mang-xa-hoi", "social-media-comparison"],
  ["bi-chi-trich-va-dam-tieu", "dealing-with-criticism-and-gossip"],
  ["kho-chiu-voi-su-cham-tre", "impatience-and-daily-irritation"],
  ["bat-dong-quan-diem-gay-gat", "sharp-disagreements"],
  ["buong-bo-noi-oan-cu", "releasing-old-grudges"],

  // Group 5: Sin, Temptation & Repentance (18)
  ["mac-cam-toi-loi", "guilt"],
  ["xau-ho-qua-khu", "shame-over-the-past"],
  ["dang-bi-cam-do", "facing-temptation"],
  ["vap-nga-lap-lai", "repeated-stumbling"],
  ["kieu-ngao-tu-man", "pride-and-complacency"],
  ["tham-lam-me-tien", "greed-and-love-of-money"],
  ["ham-muon-xac-thit", "battling-lust"],
  ["noi-doi-thieu-thanh-that", "honesty-after-lying"],
  ["nguoi-lanh-xa-chua", "feeling-distant-from-god"],
  ["muon-bat-dau-lai", "repentance-and-starting-over"],
  ["nghien-dien-thoai-mang-xa-hoi", "phone-and-social-media-addiction"],
  ["thoi-quen-nghien-ngap", "breaking-addiction"],
  ["chu-nghia-hoan-hao", "perfectionism"],
  ["hay-phan-xet-nguoi-khac", "judgmental-spirit"],
  ["chay-theo-hinh-thuc-va-khen-ngoi", "people-pleasing"],
  ["tieu-xai-va-chu-nghia-vat-chat", "materialism-and-overspending"],
  ["bo-be-loi-hua-va-cam-ket", "keeping-commitments"],
  ["thieu-long-biet-on-hay-than-phien", "grumbling-and-complaining"],

  // Group 6: Exhaustion, Illness & Trials (19)
  ["met-moi-kiet-suc", "exhaustion-and-burnout"],
  ["benh-tat-dau-don", "illness-and-pain"],
  ["cham-soc-nguoi-benh", "caring-for-the-sick"],
  ["kho-khan-tai-chinh", "financial-hardship"],
  ["that-nghiep-chong-chenh", "job-loss-and-career-uncertainty"],
  ["that-bai-nang-ne", "after-a-heavy-failure"],
  ["thu-thach-keo-dai", "long-trials"],
  ["chua-im-lang", "when-god-seems-silent"],
  ["nghi-ngo-duc-tin", "doubting-your-faith"],
  ["bi-che-cuoi-vi-duc-tin", "mocked-for-your-faith"],
  ["thien-tai-bien-co", "disaster-and-crisis"],
  ["tuoi-gia-xe-chieu", "growing-older"],
  ["kiet-suc-cong-so", "workplace-burnout"],
  ["dau-don-man-tinh", "chronic-illness-and-pain"],
  ["pha-san-that-bai-kinh-doanh", "business-failure-and-debt"],
  ["kho-han-thuoc-linh", "spiritual-dryness"],
  ["cau-nguyen-chua-duoc-nham", "unanswered-prayer"],
  ["nghi-huu-va-mua-moi", "retirement-and-new-seasons"],
  ["doi-dien-ca-phau-thuat", "facing-surgery-or-diagnosis"],

  // Group 7: Family, Love & Relationships (22)
  ["yeu-thuong-hen-ho", "love-and-dating"],
  ["hon-nhan-vo-chong", "building-a-strong-marriage"],
  ["hon-nhan-ran-nut", "marriage-in-crisis"],
  ["lam-cha-me", "parenting"],
  ["hieu-kinh-cha-me", "honoring-parents"],
  ["lo-cho-con-cai", "worrying-about-your-children"],
  ["tinh-ban-chan-thanh", "true-friendship"],
  ["song-trong-cong-dong", "community-and-church"],
  ["dat-ranh-gioi", "healthy-boundaries"],
  ["doc-than-cho-doi", "singleness-and-waiting"],
  ["lam-nguoi-hoa-giai", "peacemaking"],
  ["an-ui-nguoi-dau-kho", "comforting-others"],
  ["nguoi-than-chua-tin", "unbelieving-family"],
  ["chia-ly-tien-biet", "parting-and-farewell"],
  ["cham-soc-cha-me-gia", "caring-for-aging-parents"],
  ["cang-thang-le-nghi-gia-dinh", "interfaith-family-tensions"],
  ["ly-hon-hon-nhan-do-vo", "divorce-and-broken-marriage"],
  ["chuan-bi-ket-hon", "preparing-for-marriage"],
  ["nuoi-day-con-tuoi-teen", "raising-teenagers"],
  ["hoa-giai-voi-cha-me", "reconciling-with-parents"],
  ["lam-cha-me-don-than", "single-parenting"],
  ["chung-song-voi-anh-chi-em", "sibling-and-extended-family-harmony"],

  // Group 8: Work, Wisdom & Life Direction (21)
  ["can-su-khon-ngoan", "needing-wisdom"],
  ["tim-muc-dich-song", "finding-purpose"],
  ["chan-nan-cong-viec", "work-weariness"],
  ["buoc-ra-vung-an-toan", "stepping-out-in-courage"],
  ["quan-ly-tien-bac", "stewardship-and-generosity"],
  ["lam-lanh-dao", "servant-leadership"],
  ["song-chinh-truc", "living-with-integrity"],
  ["giu-mieng-luoi", "guarding-your-words"],
  ["kien-tri-khong-bo-cuoc", "perseverance"],
  ["hoc-tinh-khiem-nhuong", "learning-humility"],
  ["hoc-long-kien-nhan", "learning-patience"],
  ["thang-su-luoi-bieng", "self-discipline"],
  ["cau-nguyen-sau-sac", "deeper-prayer"],
  ["khat-khao-gan-chua", "hungering-for-god"],
  ["bat-dau-cong-viec-moi", "starting-a-new-job"],
  ["chia-se-duc-tin-diu-dang", "sharing-faith-gently"],
  ["phuc-vu-tham-lang", "serving-without-recognition"],
  ["song-toi-gian-va-tinh-gian", "simplicity-and-slowing-down"],
  ["chon-nghe-va-on-goi", "discerning-career-and-calling"],
  ["quyet-dinh-tai-chinh-lon", "major-financial-decisions"],
  ["truyen-lai-gia-tri-cho-the-he-sau", "mentoring-and-legacy"],
] as const;

const groupViToEn = new Map<string, string>(MOOD_GROUP_IDS);
const groupEnToVi = new Map<string, string>(MOOD_GROUP_IDS.map(([vi, en]) => [en, vi]));

const slugViToEn = new Map<string, string>(MOOD_SLUG_PAIRS);
const slugEnToVi = new Map<string, string>(MOOD_SLUG_PAIRS.map(([vi, en]) => [en, vi]));

/** Returns the canonical (Vietnamese) mood ID from either a VI or EN slug. */
export function canonicalMoodId(slug: string): string | undefined {
  if (slugViToEn.has(slug)) return slug;
  return slugEnToVi.get(slug);
}

/** Translates a mood slug (from either locale) into the target locale's slug. */
export function moodSlugFor(slugOrCanonicalId: string, locale: Locale): string | undefined {
  const canonical = canonicalMoodId(slugOrCanonicalId);
  if (!canonical) return undefined;
  return locale === "en" ? slugViToEn.get(canonical) : canonical;
}

/** Returns the canonical (Vietnamese) mood group ID from either a VI or EN group ID. */
export function canonicalMoodGroupId(id: string): string | undefined {
  if (groupViToEn.has(id)) return id;
  return groupEnToVi.get(id);
}

/** Translates a mood group ID (from either locale) into the target locale's group ID. */
export function moodGroupIdFor(idOrCanonical: string, locale: Locale): string | undefined {
  const canonical = canonicalMoodGroupId(idOrCanonical);
  if (!canonical) return undefined;
  return locale === "en" ? groupViToEn.get(canonical) : canonical;
}
