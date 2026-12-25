import { captureArtifact } from "@solidjs/diagnostics";
import { fireEvent, render } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { createAuthSession } from "@moingaymotdoan/core/auth";
import type { AuthProviderAdapter } from "@moingaymotdoan/core/auth";
import type { ChapterView } from "@moingaymotdoan/core/content";
import { BOOKS } from "@moingaymotdoan/core/content";
import { createHistoryEngine } from "@moingaymotdoan/core/history";
import { createMemoryLocalHistoryStore } from "@moingaymotdoan/core/history";
import { AuthProvider } from "./auth-context";
import { ChapterReader } from "./chapter-reader";
import { HistoryProvider } from "./history-context";
import { AUTO_COMPLETE_MS, ChapterProgressBar } from "./reading-tracker";
import { historyOf, renderStreakAt } from "./streak-fixtures";
import { expectNoSolidWarnings } from "./diagnostics-fixtures";

const [GEN] = BOOKS;
const VIEW: ChapterView = {
  book: GEN,
  number: 1,
  title: "Ban đầu",
  verses: [{ number: 1, text: "Ban đầu Đức Chúa Trời dựng nên trời đất." }],
  sections: [
    {
      heading: "Câu chuyện",
      paragraphs: [[{ kind: "text", text: "Ban đầu Đức Chúa Trời dựng nên trời đất." }]],
    },
  ],
  opinions: [],
  prev: null,
  next: null,
};

vi.mock("lottie-web/build/player/lottie_light", () => ({ default: { loadAnimation: vi.fn() } }));

// jsdom has no modal dialogs; the attribute is what showModal and close change.
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

describe("HistoryProvider + ChapterProgressBar + ChapterVisitRecorder", () => {
  test("hydrates reading controls immediately even while auth is pending, records visit after 500ms, and toggles completion", async () => {
    vi.useFakeTimers();

    // Auth adapter that never settles during this test — proves chapter controls never stall on auth/cloud.
    const pendingAuthAdapter: AuthProviderAdapter = {
      configured: true,
      init: () => new Promise(() => {}),
      signIn: async () => {},
      signUp: async () => {},
      signOut: async () => {},
      getAccessToken: async () => null,
    };

    const session = createAuthSession(pendingAuthAdapter);
    const local = createMemoryLocalHistoryStore();
    const engine = createHistoryEngine({
      local,
      now: () => new Date(2026, 10, 25, 9, 0),
    });

    const { artifact } = await captureArtifact(
      async () => {
        const { getByRole } = render(() => (
          <AuthProvider session={session}>
            <HistoryProvider engine={engine}>
              <ChapterReader view={VIEW} />
            </HistoryProvider>
          </AuthProvider>
        ));
        flush();

        // Progress bar is immediately live even though auth has not resolved.
        const completeBtn = getByRole("button", { name: "Đánh dấu xong" });
        expect(completeBtn.getAttribute("aria-pressed")).toBe("false");

        // After 500ms, ChapterVisitRecorder records the canonical visit into local history.
        await vi.advanceTimersByTimeAsync(500);
        flush();
        expect(local.read().progress).toHaveLength(1);
        expect(local.read().progress[0].itemKey).toBe("sang-the-ky/1");
        expect(local.read().progress[0].completed).toBe(false);

        // Clicking completion toggles through the HistoryEngine interface.
        fireEvent.click(completeBtn);
        flush();
        expect(completeBtn.getAttribute("aria-pressed")).toBe("true");
        expect(local.read().progress[0].completed).toBe(true);
      },
      { scenario: "history-provider-chapter-reader" },
    );
    expectNoSolidWarnings(artifact);
  });
});

describe("done sheet", () => {
  const TODAY = "2026-11-29";

  test("the day's first completed đoạn opens the sheet with the streak and a new milestone", async () => {
    const view = renderStreakAt(`${TODAY}T10:00:00`, historyOf(TODAY, 6, 1), () => <ChapterProgressBar view={VIEW} />);
    const dialog = view.getByRole("dialog", { hidden: true });
    expect(dialog.hasAttribute("open")).toBe(false);

    fireEvent.click(await view.findByRole("button", { name: "Đánh dấu xong" }));
    flush();
    expect(dialog.hasAttribute("open")).toBe(true);
    await view.findByText("Mốc mới: Đèn dầu");
    view.getByText("7 ngày liền đọc Lời Chúa. Mai đọc tiếp nhé.");

    fireEvent.click(view.getByRole("button", { name: "Ở lại đoạn này" }));
    flush();
    expect(dialog.hasAttribute("open")).toBe(false);
  });

  test("the sheet's main button leads to the next đoạn", async () => {
    const [, EXO] = BOOKS;
    const next = { ...VIEW, next: { book: EXO, number: 1, title: "Ra khỏi Ai Cập" } };
    const view = renderStreakAt(`${TODAY}T10:00:00`, historyOf(TODAY, 6, 1), () => <ChapterProgressBar view={next} />);
    fireEvent.click(await view.findByRole("button", { name: "Đánh dấu xong" }));
    flush();

    const link = view.getByRole("link", { name: `Đọc tiếp ${EXO.name} 1` });
    expect(link.getAttribute("href")).toBe(`/${EXO.slug}/1`);
    view.getByRole("button", { name: "Ở lại đoạn này" });
  });

  test("clicking outside on the backdrop closes the done sheet", async () => {
    const view = renderStreakAt(`${TODAY}T10:00:00`, historyOf(TODAY, 6, 1), () => <ChapterProgressBar view={VIEW} />);
    fireEvent.click(await view.findByRole("button", { name: "Đánh dấu xong" }));
    flush();
    const dialog = view.getByRole("dialog", { name: "Đọc xong hôm nay" });
    expect(dialog.hasAttribute("open")).toBe(true);

    fireEvent.pointerDown(dialog);
    fireEvent.click(dialog);
    flush();
    expect(dialog.hasAttribute("open")).toBe(false);
  });

  test("a later completion the same day opens nothing", async () => {
    const at = `${TODAY}T08:00:00.000Z`;
    const history = {
      logs: historyOf(TODAY, 1, 0).logs,
      progress: [
        {
          kind: "chapter" as const,
          itemKey: "giang/3",
          bookSlug: "giang",
          chapter: 3,
          title: "",
          subtitle: "Giăng 3",
          firstReadAt: at,
          lastReadAt: at,
          readCount: 1,
          completed: true,
          completedAt: at,
        },
      ],
    };
    const view = renderStreakAt(`${TODAY}T10:00:00`, history, () => <ChapterProgressBar view={VIEW} />);
    fireEvent.click(await view.findByRole("button", { name: "Đánh dấu xong" }));
    flush();
    expect(view.getByRole("dialog", { hidden: true }).hasAttribute("open")).toBe(false);
  });
});

describe("auto-complete at the end of the đoạn", () => {
  const renderBar = () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 29, 9, 0));
    const local = createMemoryLocalHistoryStore();
    const engine = createHistoryEngine({ local });
    const view = render(() => (
      <HistoryProvider engine={engine}>
        <ChapterProgressBar view={VIEW} />
      </HistoryProvider>
    ));
    flush();
    return { view, local, dialog: view.getByRole("dialog", { hidden: true }) };
  };
  const endAt = (top: number) =>
    vi.spyOn(HTMLSpanElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, top, 0, 1));
  const completedNow = (local: ReturnType<typeof createMemoryLocalHistoryStore>) =>
    local.read().progress.some((p) => p.itemKey === "sang-the-ky/1" && p.completed);

  afterEach(() => vi.restoreAllMocks());

  test("a reader who reaches the end and stays marks the đoạn done without a tap, and the day's sheet opens", async () => {
    endAt(100);
    const { view, local, dialog } = renderBar();

    await vi.advanceTimersByTimeAsync(AUTO_COMPLETE_MS - 1);
    flush();
    expect(completedNow(local)).toBe(false);

    await vi.advanceTimersByTimeAsync(1);
    flush();
    expect(completedNow(local)).toBe(true);
    expect(view.getByRole("button", { name: "✓ Đã đọc xong" }).getAttribute("aria-pressed")).toBe("true");
    expect(dialog.hasAttribute("open")).toBe(true);
  });

  test("it waits for the reader to scroll to the end", async () => {
    const rect = endAt(5000);
    const { local } = renderBar();
    await vi.advanceTimersByTimeAsync(AUTO_COMPLETE_MS);
    flush();
    expect(completedNow(local)).toBe(false);

    rect.mockReturnValue(new DOMRect(0, 400, 0, 1));
    window.dispatchEvent(new Event("scroll"));
    flush();
    await vi.advanceTimersByTimeAsync(0);
    expect(completedNow(local)).toBe(true);
  });

  test("an undo stays undone for the rest of the visit", async () => {
    endAt(100);
    const { view, local } = renderBar();
    await vi.advanceTimersByTimeAsync(AUTO_COMPLETE_MS);
    flush();
    fireEvent.click(view.getByRole("button", { name: "Ở lại đoạn này" }));
    fireEvent.click(view.getByRole("button", { name: "✓ Đã đọc xong" }));
    flush();
    expect(completedNow(local)).toBe(false);

    window.dispatchEvent(new Event("scroll"));
    await vi.advanceTimersByTimeAsync(AUTO_COMPLETE_MS);
    flush();
    expect(completedNow(local)).toBe(false);
    view.getByRole("button", { name: "Đánh dấu xong" });
  });
});
