import type { JSX } from "@solidjs/web";
import { createMemo, createSignal, For, Match, type ParentProps, Show, Switch } from "solid-js";
import { bookFromAnySlug } from "../../lib/content/books";
import { localDateKey } from "../../lib/history/types";
import { flameFor, isMilestone, nextMilestone } from "../../lib/streak/flames";
import { addMonths, type CalendarDay, type StreakState } from "../../lib/streak/streak";
import { chapterHref } from "../router";
import { ariaState } from "./aria";
import { Flame, type FlameMode } from "./flame";
import { useLocale } from "./locale-context";
import { readStorage, writeStorage } from "./preferences-context";
import { ReminderControls } from "./reminder-controls";
import { ShareStreak } from "./share-streak";
import { useStreak } from "./streak-context";

type NextChapter = { href: string; label: string };

/** Short psalms for a day with only a few minutes; each counts like any đoạn. */
const SHORT_READINGS = [
  { chapter: 117, verses: 2, minutes: 1 },
  { chapter: 23, verses: 6, minutes: 2 },
] as const;

const btn = "inline-flex min-h-11 items-center justify-center rounded-full px-5 font-medium transition-opacity";

/**
 * The streak where the reader starts each day: Today, At risk (from the reminder hour), Rescue, or Done.
 * Its children (the chapter to continue) sit under the day count, so the read button is on the first screen in every state.
 */
export function StreakCard(props: ParentProps<{ next: NextChapter | null }>) {
  const streak = useStreak();
  const { t } = useLocale();

  const view = createMemo(() => {
    const s = streak.state();
    const mode: FlameMode = s.kind === "rescue" ? "out" : streak.atRisk() ? "dim" : s.kind === "done" ? "lit" : s.days > 0 ? "lit" : "out";
    return { s, mode, flame: flameFor(s.days) };
  });

  const rescue = createMemo(() => {
    const s = streak.state();
    return s.kind === "rescue" ? s : null;
  });

  const timeLeft = () => {
    const n = streak.now();
    const left = 24 * 60 - (n.getHours() * 60 + n.getMinutes());
    return t().streak.timeLeft(Math.floor(left / 60), left % 60);
  };

  return (
    <Show when={streak.ready()}>
      <section aria-label={t().streak.regionLabel} class="rounded-3xl border border-rule bg-card p-5 font-sans">
        <div class="flex items-center gap-4">
          <div class="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-mark/70">
            <Flame kind={view().flame.kind} mode={view().mode} class="h-14 w-14" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="flex items-baseline gap-2">
              <strong class="font-display text-4xl leading-none font-semibold text-ink">{view().s.days}</strong>
              <span class="text-sm text-muted">{t().streak.daysLabel(view().s.days)}</span>
            </p>
            <Show when={view().s.record > 0}>
              <p class="mt-1 text-xs text-muted">{t().streak.record(view().s.record)}</p>
            </Show>
          </div>
        </div>

        {props.children}

        <ReadingCalendar />

        <Switch>
          <Match when={rescue()}>{(s) => <Rescue state={s()} next={props.next} />}</Match>
          <Match when={view().s.kind === "done"}>
            <Done days={view().s.days} />
          </Match>
          <Match when={streak.atRisk()}>
            <div class="mt-4 space-y-3">
              <p class="text-[15px] font-medium text-ink">{t().streak.atRiskTitle(view().s.days)}</p>
              <p class="font-display text-2xl font-semibold text-thap">{timeLeft()}</p>
              <ShortReadings />
            </div>
          </Match>
          <Match when={true}>
            <div class="mt-4 space-y-3">
              <p class="text-[15px] font-medium text-ink">
                {view().s.days > 0 ? t().streak.todayTitle : t().streak.startTitle}
              </p>
              <p class="text-sm text-muted">
                {view().s.days > 0 ? t().streak.todayBody(view().s.days) : t().streak.startBody}
              </p>
            </div>
          </Match>
        </Switch>

        <ReminderControls />
      </section>
    </Show>
  );
}

const VIEWS = ["week", "month"] as const;
const CALENDAR_VIEW_STORAGE_KEY = "kt:calendar-view:v1";

/** This week's marks, or a whole month with the đoạn read each day. */
function ReadingCalendar() {
  const { t } = useLocale();
  // The card renders only on the client (after the streak is ready), so storage can be read up front.
  const [view, setView] = createSignal<(typeof VIEWS)[number]>(
    readStorage(CALENDAR_VIEW_STORAGE_KEY) === "month" ? "month" : "week",
  );
  const choose = (v: (typeof VIEWS)[number]) => {
    setView(v);
    writeStorage(CALENDAR_VIEW_STORAGE_KEY, v);
  };
  return (
    <div class="mt-4">
      <div
        role="group"
        aria-label={t().streak.views.label}
        class="ml-auto grid w-fit grid-cols-2 gap-1 rounded-full border border-rule bg-paper/70 p-1 text-xs"
      >
        <For each={VIEWS}>
          {(v) => (
            <button
              type="button"
              aria-pressed={ariaState(view() === v)}
              onClick={() => choose(v)}
              class="inline-flex min-h-8 cursor-pointer items-center justify-center rounded-full px-3 text-muted transition-colors hover:text-ink aria-pressed:bg-accent aria-pressed:font-medium aria-pressed:text-paper"
            >
              {t().streak.views[v]}
            </button>
          )}
        </For>
      </div>
      <Show when={view() === "month"} fallback={<WeekStrip />}>
        <MonthView />
      </Show>
    </div>
  );
}

const dayOf = (d: CalendarDay) => Number(d.date.slice(8));

/** One month at a time, from the month of the first đoạn to this one; each read day shaded by its đoạn count. */
function MonthView() {
  const streak = useStreak();
  const { t } = useLocale();
  const today = () => localDateKey(streak.now());
  const [shown, setShown] = createSignal<string | null>(null);
  const [picked, setPicked] = createSignal<string | null>(null);
  const month = () => shown() ?? today().slice(0, 7);
  const grid = createMemo(() => streak.month(month()));
  const detail = (d: CalendarDay) =>
    t().streak.dayDetail(dayOf(d), Number(d.date.slice(5, 7)), d.reads > 0 ? t().home.chaptersCount(d.reads) : t().streak.marks[d.mark]);
  const pickedDay = () => grid().days.find((d) => d.date === (picked() ?? today()));
  const go = (n: number) => {
    setShown(addMonths(month(), n));
    setPicked(null);
  };
  const nav =
    "grid h-11 w-11 cursor-pointer place-items-center rounded-full text-xl text-ink transition-colors hover:bg-side disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div class="mt-2">
      <div class="flex items-center justify-between">
        <button type="button" aria-label={t().streak.prevMonth} disabled={month() <= streak.firstMonth()} onClick={() => go(-1)} class={nav}>
          <span aria-hidden="true">‹</span>
        </button>
        <p class="text-sm font-semibold text-ink">{t().streak.monthTitle(Number(month().slice(5)), Number(month().slice(0, 4)))}</p>
        <button type="button" aria-label={t().streak.nextMonth} disabled={month() >= today().slice(0, 7)} onClick={() => go(1)} class={nav}>
          <span aria-hidden="true">›</span>
        </button>
      </div>
      <div class="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
        <For each={t().streak.weekdays}>
          {(w) => (
            <span aria-hidden="true" class="pb-1 text-[11px] text-muted">
              {w}
            </span>
          )}
        </For>
        <For each={grid().days}>
          {(d, i) => (
            <button
              type="button"
              aria-label={detail(d)}
              aria-pressed={ariaState(d.date === pickedDay()?.date)}
              onClick={() => setPicked(d.date)}
              style={{ "grid-column-start": i() === 0 ? grid().lead + 1 : undefined }}
              class={[
                "grid aspect-square cursor-pointer place-items-center rounded-xl tabular-nums transition-colors aria-pressed:outline-2 aria-pressed:outline-offset-1 aria-pressed:outline-ink",
                d.reads === 1 && "bg-accent/35 text-ink",
                d.reads === 2 && "bg-accent/65 text-ink",
                d.reads >= 3 && "bg-accent font-semibold text-paper",
                (d.mark === "rest" || d.mark === "rekindled") && "text-ink ring-1 ring-accent/60 ring-inset",
                d.mark === "missed" && "text-muted",
                d.mark === "today" && "border-2 border-dashed border-accent text-ink",
                d.mark === "future" && "text-muted/50",
              ]}
            >
              {dayOf(d)}
            </button>
          )}
        </For>
      </div>
      <div class="mt-3 flex items-center justify-between gap-3 text-xs">
        <p role="status" class="text-ink">
          <Show when={pickedDay()}>{(d) => <>{detail(d())}</>}</Show>
        </p>
        <p aria-hidden="true" class="flex shrink-0 items-center gap-2 text-muted">
          <span class="h-3 w-3 rounded bg-accent/35" />1
          <span class="h-3 w-3 rounded bg-accent/65" />2
          <span class="h-3 w-3 rounded bg-accent" />3+
        </p>
      </div>
    </div>
  );
}

function WeekStrip() {
  const streak = useStreak();
  const { t } = useLocale();
  return (
    <ol class="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] text-muted">
      <For each={streak.week()}>
        {(d, i) => (
          <li class="flex flex-col items-center gap-1" title={t().streak.marks[d.mark]}>
            <span aria-hidden="true">{t().streak.weekdays[i()]}</span>
            <span
              aria-label={`${t().streak.weekdays[i()]}: ${t().streak.marks[d.mark]}`}
              class={[
                "block h-3.5 w-3.5 rounded-full",
                d.mark === "read" && "bg-accent",
                (d.mark === "rest" || d.mark === "rekindled") && "bg-accent/45",
                d.mark === "missed" && "bg-rule",
                d.mark === "today" && "border-2 border-dashed border-accent",
                d.mark === "future" && "border border-rule",
              ]}
            />
          </li>
        )}
      </For>
    </ol>
  );
}

function NextLink(props: { next: NextChapter | null }): JSX.Element {
  const { t } = useLocale();
  return (
    <Show when={props.next}>
      {(n) => (
        <a href={n().href} class={[btn, "w-full bg-accent text-paper hover:opacity-90"]}>
          {t().streak.readNext(n().label)}
        </a>
      )}
    </Show>
  );
}

function ShortReadings() {
  const { locale, t } = useLocale();
  const psalms = () => bookFromAnySlug("thi-thien", locale());
  return (
    <Show when={psalms()}>
      {(book) => (
        <div class="rounded-2xl border border-accent/60 p-4">
          <p class="text-xs font-semibold tracking-wide text-accent uppercase">{t().streak.shortTitle}</p>
          <p class="mt-0.5 text-sm text-ink">{t().streak.shortBody}</p>
          <div class="mt-3 grid grid-cols-2 gap-2">
            <For each={SHORT_READINGS}>
              {(r) => (
                <a
                  href={chapterHref({ slug: book().slug, number: r.chapter, locale: locale() })}
                  class="flex min-h-11 flex-col rounded-xl bg-side px-3 py-2 text-ink transition-colors hover:bg-accent hover:text-paper"
                >
                  <span class="font-display text-base font-semibold">{`${book().name} ${r.chapter}`}</span>
                  <span class="text-xs opacity-80">{t().streak.shortMeta(r.verses, r.minutes)}</span>
                </a>
              )}
            </For>
          </div>
        </div>
      )}
    </Show>
  );
}

type RescueState = Extract<StreakState, { kind: "rescue" }>;

function Rescue(props: { state: RescueState; next: NextChapter | null }) {
  const streak = useStreak();
  const { t } = useLocale();
  return (
    <div class="mt-4 space-y-3">
      <div>
        <p class="font-display text-xl font-semibold text-ink">{t().streak.rescueTitle}</p>
        <p class="mt-1 text-sm text-muted">{t().streak.rescueBody(props.state.days)}</p>
      </div>
      <div class="space-y-3 rounded-2xl border-2 border-accent p-4">
        <p class="flex items-center justify-between gap-2">
          <span class="text-base font-semibold text-ink">{t().streak.rekindleTitle}</span>
          <span class="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-paper">{t().streak.recommended}</span>
        </p>
        <p class="text-sm text-muted">{t().streak.rekindleBody(props.state.needed, props.state.days)}</p>
        <NextLink next={props.next} />
        <ShortReadings />
      </div>
      <Show when={props.state.restAvailable}>
        <button
          type="button"
          onClick={() => streak.rest()}
          class="block w-full cursor-pointer rounded-2xl border border-rule p-4 text-left transition-colors hover:border-accent"
        >
          <span class="block text-base font-semibold text-ink">{t().streak.restTitle}</span>
          <span class="mt-1 block text-sm text-muted">{t().streak.restBody(props.state.days)}</span>
        </button>
      </Show>
      <p class="text-center text-xs text-muted">{t().streak.recordKept(props.state.record)}</p>
      <button
        type="button"
        onClick={() => streak.restart()}
        class="mx-auto flex min-h-11 cursor-pointer items-center text-sm text-muted underline underline-offset-4 hover:text-ink"
      >
        {t().streak.restartBtn}
      </button>
    </div>
  );
}

/** Done today: the next flame's progress and the share button. Also the body of the done sheet. */
export function Done(props: { days: number }) {
  const { locale, t } = useLocale();
  const next = () => nextMilestone(props.days);
  return (
    <div class="mt-4 space-y-3">
      <p class="text-[15px] font-medium text-ink">{t().streak.doneTitle}</p>
      <Show when={isMilestone(props.days)}>
        <p class="inline-block rounded-full bg-accent px-3 py-1 text-sm font-medium text-paper">
          {t().streak.milestoneBadge(flameFor(props.days).name[locale()])}
        </p>
      </Show>
      <Show when={next()} fallback={<p class="text-sm text-muted">{t().streak.allFlames}</p>}>
        {(n) => (
          <div class="flex items-center gap-3 rounded-2xl border border-rule p-3">
            <div class="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-rule/70">
              <Flame kind={n().flame.kind} mode="out" class="h-9 w-9" />
            </div>
            <div class="min-w-0 flex-1 space-y-1.5">
              <p class="flex justify-between gap-2 text-sm">
                <span class="font-medium text-ink">{t().streak.nextMilestone(n().flame.at, n().flame.name[locale()])}</span>
                <span class="text-muted">{`${props.days} / ${n().flame.at}`}</span>
              </p>
              <div class="h-2 overflow-hidden rounded-full bg-rule">
                <div
                  class="h-2 origin-left animate-bar-grow rounded-full bg-accent transition-[width] duration-500 ease-[var(--ease-quiet)] motion-reduce:animate-none motion-reduce:transition-none"
                  style={{ width: `${Math.round((props.days / n().flame.at) * 100)}%` }}
                />
              </div>
              <p class="text-xs text-muted">{t().streak.daysLeft(n().left)}</p>
            </div>
          </div>
        )}
      </Show>
      <ShareStreak days={props.days} />
    </div>
  );
}
