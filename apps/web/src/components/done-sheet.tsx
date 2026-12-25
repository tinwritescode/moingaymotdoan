import { Show } from "solid-js";
import type { ChapterView } from "@moingaymotdoan/core/content";
import { flameFor } from "@moingaymotdoan/core/streak";
import { chapterHref } from "../router";
import { Flame } from "./flame";
import { useLocale } from "./locale-context";
import { SheetDialog } from "./sheet-dialog";
import { Done } from "./streak-card";
import { useStreak } from "./streak-context";

/** Opens over the chapter on the day's first completed đoạn: the flame igniting, the streak, the next flame, share, then on to the next đoạn. */
export function DoneSheet(props: { open: boolean; onClose: () => void; next: ChapterView["next"] }) {
  const streak = useStreak();
  const { locale, t } = useLocale();
  const days = () => streak.state().days;

  return (
    <SheetDialog open={props.open} onClose={props.onClose} ariaLabel={t().streak.sheetLabel} contentClass="p-6">
      {(close) => (
        <>
          <div class="flex flex-col items-center text-center">
            <Flame kind={flameFor(days()).kind} mode="ignite" class="h-24 w-24" />
            <p class="mt-2 flex items-baseline gap-2">
              <strong class="font-display text-5xl leading-none font-semibold">{days()}</strong>
              <span class="text-sm text-muted">{t().streak.daysLabel(days())}</span>
            </p>
            <p class="mt-2 text-sm text-muted">{t().streak.doneBody(days())}</p>
          </div>
          <Done days={days()} />
          <div class="mt-5">
            <Show when={props.next}>
              {(next) => (
                <a
                  href={chapterHref({ slug: next().book.slug, number: next().number, locale: locale() })}
                  onClick={close}
                  autofocus
                  class="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent px-5 font-medium text-paper transition-opacity hover:opacity-90"
                >
                  {t().streak.sheetNext(next().book.name, next().number)}
                </a>
              )}
            </Show>
            {/* The dialog focuses the first autofocus element: the next đoạn, else this; not the share buttons above. */}
            <button
              type="button"
              onClick={close}
              autofocus
              class={[
                "inline-flex w-full cursor-pointer items-center justify-center rounded-full",
                props.next
                  ? "mt-1 min-h-11 text-sm text-muted hover:text-ink"
                  : "min-h-12 bg-accent px-5 font-medium text-paper transition-opacity hover:opacity-90",
              ]}
            >
              {t().streak.sheetStay}
            </button>
          </div>
        </>
      )}
    </SheetDialog>
  );
}
