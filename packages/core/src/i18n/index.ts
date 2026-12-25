export {
  communityContactChannels,
  CONTACT_EMAIL,
  CONTACT_FACEBOOK,
  CONTACT_INSTAGRAM,
  CONTACT_ZALO,
  CONTACT_ZALO_DISPLAY,
  DIRECT_CONTACT_CHANNELS,
  type ContactChannel,
  type ContactChannelId,
  type ContactIcon,
} from "./contact";
export { LEGAL, type LegalDoc, type LegalKind, type LegalSection } from "./legal";
export { DEFAULT_LOCALE, isLocale, LOCALES, localeFromPath, type Locale } from "./locale";
export { MESSAGES, messagesFor, REPO_URL, type InstallPlatformId, type Messages, type QuickMoodShortcut } from "./messages";
export {
  canonicalMoodGroupId,
  canonicalMoodId,
  MOOD_GROUP_IDS,
  MOOD_SLUG_PAIRS,
  moodGroupIdFor,
  moodSlugFor,
} from "./mood-slugs";
export {
  accountHref,
  alternatePath,
  chapterHref,
  contactHref,
  ebookFileHref,
  ebookHref,
  historyHref,
  homeHref,
  installHref,
  moodHref,
  moodsHref,
  privacyHref,
  settingsHref,
  termsHref,
  worshipHref,
} from "./routes";

import type { Locale } from "./locale";
import { messagesFor } from "./messages";

/** Thông báo nguồn biên soạn hiện nhất quán trên trang chủ, từng đoạn, trang cảm xúc và ebook. */
export const AI_NOTICE = messagesFor("vi").aiNotice;

export function aiNotice(locale: Locale = "vi"): string {
  return messagesFor(locale).aiNotice;
}
