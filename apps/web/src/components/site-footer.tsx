import { For } from "solid-js";
import { contactHref, ebookHref, installHref, privacyHref, REPO_URL, termsHref } from "@moingaymotdoan/core/i18n";
import { LanguageSwitcher } from "./language-switcher";
import { useLocale } from "./locale-context";

const ROW_LINK = "inline-flex min-h-11 items-center transition-colors hover:text-accent";

/** Quiet footer shared across all pages: site links in one row, language switch + translation invite, then the Scripture source and GitHub as a small credit. */
export function SiteFooter() {
  const { locale, t } = useLocale();
  const links = () => [
    { href: ebookHref(locale()), label: t().footer.downloadEbook },
    { href: installHref(locale()), label: t().footer.install },
    { href: contactHref(locale()), label: t().footer.contact },
    { href: privacyHref(locale()), label: t().footer.privacy },
    { href: termsHref(locale()), label: t().footer.terms },
  ];
  return (
    <footer class="kt-footer border-t border-rule pb-24">
      <div class="mx-auto max-w-[40rem] px-5 pt-5 pb-6 text-center font-sans text-xs text-muted">
        <div class="flex flex-wrap justify-center gap-x-5 text-[13px] text-ink">
          <For each={links()}>
            {(link) => (
              <a href={link.href} class={ROW_LINK}>
                {link.label}
              </a>
            )}
          </For>
        </div>
        <div class="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <LanguageSwitcher />
          <a href={t().footer.contributeLanguageUrl} class={ROW_LINK}>
            {t().footer.contributeLanguage}
          </a>
        </div>
        <p class="mx-auto mt-3 max-w-[34rem] text-[11px] leading-relaxed">
          {t().footer.scripturePrefix}{" "}
          <a href={t().bibleSourceUrl} class="underline underline-offset-2 hover:text-accent">
            {t().footer.sourceWord}
          </a>
          .<br />
          {t().footer.openSourcePrefix}{" "}
          <a href={REPO_URL} class="underline underline-offset-2 hover:text-accent">
            {t().footer.openSourceLink}
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
