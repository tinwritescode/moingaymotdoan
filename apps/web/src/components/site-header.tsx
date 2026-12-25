import { Show, type ParentProps } from "solid-js";
import { accountHref, homeHref, moodsHref, settingsHref } from "../router";
import { useAuth } from "./auth-context";
import { BookPicker } from "./book-picker";
import { useLocale } from "./locale-context";
import { useProfile } from "./profile-context";
import { initialOf } from "@moingaymotdoan/core/profile";

type HeaderSection = "cam-xuc" | "lich-su" | "tho-phuong" | "tai-khoan" | "tuy-chinh";

/**
 * Minimal quiet top bar: the app icon and the domain as wordmark (+ "Kinh Thánh" from sm up) on the left;
 * Books picker, mood search (desktop), settings, and account on the right.
 */
export function SiteHeader(props: ParentProps<{ book?: string; section?: HeaderSection }>) {
  const { locale, t } = useLocale();
  const { user, initialized } = useAuth();
  const { profile } = useProfile();

  return (
    <header class="kt-header sticky top-0 z-20 border-b border-rule/70 bg-paper/88 backdrop-blur-md">
      <div class="mx-auto flex w-full max-w-[40rem] items-center justify-between gap-2 px-4 py-3 font-sans sm:gap-3 sm:px-5">
        <a
          href={homeHref(locale())}
          aria-label={t().seo.siteName}
          class="kt-brand inline-flex shrink-0 items-center gap-2 text-[15px] font-medium tracking-tight text-ink sm:gap-2.5"
        >
          {/* The app icon (public/favicon.svg) drawn inline: the worker serves no /favicon.svg offline. */}
          <svg viewBox="0 0 64 64" aria-hidden="true" class="h-6 w-6 shrink-0 sm:h-7 sm:w-7">
            <rect width="64" height="64" rx="15" fill="#4d7059" />
            <path
              d="M30 20.5C24.6 17 17.8 16.5 12.2 18C10.9 18.4 10 19.5 10 20.8V42.2C10 43.7 11.4 44.8 12.9 44.4C18.2 42.9 24.6 43.5 30 47.2Z"
              fill="#fbfaf6"
            />
            <path
              d="M34 20.5C39.4 17 46.2 16.5 51.8 18C53.1 18.4 54 19.5 54 20.8V42.2C54 43.7 52.6 44.8 51.1 44.4C45.8 42.9 39.4 43.5 34 47.2Z"
              fill="#eceae0"
            />
            <path d="M40.5 17.2H47V35.2L43.75 32.1L40.5 35.2Z" fill="#d4a443" />
          </svg>
          <span aria-hidden="true">
            moingay<span class="text-accent">mot</span>doan<span class="hidden font-normal text-muted sm:inline">.xyz</span>
          </span>
          <span aria-hidden="true" class="hidden h-4 w-px bg-rule sm:block" />
          <span aria-hidden="true" class="hidden text-[13px] font-normal text-muted sm:inline">
            {t().header.brand}
          </span>
        </a>

        <div class="flex items-center gap-1.5 sm:gap-2">
          <BookPicker current={props.book} />

          <a
            href={moodsHref(locale())}
            aria-label={t().header.searchByMood}
            aria-current={props.section === "cam-xuc" ? "page" : undefined}
            class={[
              "hidden h-10 w-10 items-center justify-center rounded-full border transition-colors sm:inline-flex",
              props.section === "cam-xuc"
                ? "border-accent bg-side text-accent"
                : "border-rule bg-card text-muted hover:border-accent hover:text-ink",
            ]}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              aria-hidden="true"
              class="h-[17px] w-[17px]"
            >
              <circle cx="11" cy="11" r="6" />
              <path d="m20 20-4.5-4.5" />
            </svg>
          </a>

          <a
            href={settingsHref(locale())}
            aria-label={t().header.settingsLabel}
            title={t().header.settingsLabel}
            aria-current={props.section === "tuy-chinh" ? "page" : undefined}
            class={[
              "inline-flex h-9 w-9 items-center justify-center rounded-full border transition-[color,border-color,transform] duration-150 ease-[var(--ease-quiet)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:active:scale-100 sm:h-10 sm:w-10",
              props.section === "tuy-chinh"
                ? "border-accent bg-side text-accent"
                : "border-rule bg-card text-muted hover:border-accent hover:text-ink",
            ]}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              class="h-[17px] w-[17px]"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
          </a>

          <a
            href={accountHref(locale())}
            aria-label={initialized() && user() ? t().header.accountLabel(user()!.name) : t().header.signInLabel}
            aria-current={props.section === "tai-khoan" ? "page" : undefined}
            class={[
              "inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border text-sm font-medium transition-colors sm:h-10 sm:w-10",
              props.section === "tai-khoan"
                ? "border-accent bg-accent text-paper"
                : initialized() && user()
                  ? "border-accent/30 bg-side text-accent hover:border-accent"
                  : "border-rule bg-card text-muted hover:border-accent hover:text-ink",
            ]}
          >
            <Show
              when={initialized() && user()}
              fallback={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  aria-hidden="true"
                  class="h-[17px] w-[17px]"
                >
                  <circle cx="12" cy="9" r="3.5" />
                  <path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5" />
                </svg>
              }
            >
              {(u) => {
                const shown = () => profile() ?? { name: u().name, avatar: u().avatarUrl };
                return (
                  <Show when={shown().avatar} fallback={<span>{initialOf(shown().name)}</span>}>
                    {(url) => <img src={url()} alt={shown().name} class="h-full w-full object-cover" />}
                  </Show>
                );
              }}
            </Show>
          </a>
        </div>
      </div>
      <Show when={props.children}>
        <div class="mx-auto flex w-full max-w-[40rem] flex-wrap items-center gap-2 border-t border-rule/60 px-5 py-2 font-sans">
          {props.children}
        </div>
      </Show>
    </header>
  );
}
