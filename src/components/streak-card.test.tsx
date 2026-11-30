import { flush } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";
import { chapterLog, historyOf, renderStreakAt } from "./streak-fixtures";
import { StreakCard } from "./streak-card";

vi.mock("lottie-web/build/player/lottie_light", () => ({ default: { loadAnimation: vi.fn() } }));

const NEXT = { href: "/giang/4", label: "Giăng 4" };
const TODAY = "2026-11-29";
const card = () => <StreakCard next={NEXT} />;

describe("<StreakCard />", () => {
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test("a new reader is invited to light the first candle, from the chapter the card holds", async () => {
    const ui = () => (
      <StreakCard next={NEXT}>
        <a href="/giang/3">Tiếp tục đọc</a>
      </StreakCard>
    );
    const view = renderStreakAt(`${TODAY}T10:00:00`, { progress: [], logs: [] }, ui);
    await view.findByText("Thắp ngọn nến hôm nay");
    expect(view.getByRole("link", { name: "Tiếp tục đọc" }).getAttribute("href")).toBe("/giang/3");
    expect(view.queryByRole("link", { name: "Đọc Giăng 4" })).toBeNull();
  });

  test("from the reminder hour, the countdown and two short psalms", async () => {
    const view = renderStreakAt(`${TODAY}T21:30:00`, historyOf(TODAY, 23, 1), card);
    await view.findByText("Đèn 23 ngày sẽ tắt lúc nửa đêm");
    view.getByText("Còn 2 giờ 30 phút");
    expect(view.getByRole("link", { name: /Thi-thiên 117/u }).getAttribute("href")).toBe("/thi-thien/117");
    view.getByRole("link", { name: /Thi-thiên 23/u });
  });

  test("after a missed day: rekindle, rest or restart, and the record is kept", async () => {
    const view = renderStreakAt(`${TODAY}T08:00:00`, historyOf(TODAY, 23, 2), card);
    await view.findByText("Hôm qua đèn chưa được thắp");
    view.getByText(/Đọc 2 đoạn hôm nay/u);
    view.getByText("Kỷ lục 23 ngày vẫn được lưu dù bạn chọn gì.");
    view.getByRole("button", { name: /Dùng ngày Sa-bát/u }).click();
    flush();
    await view.findByText("Hôm nay: một đoạn để giữ lửa");
  });

  test("restarting drops the streak to zero", async () => {
    const view = renderStreakAt(`${TODAY}T08:00:00`, historyOf(TODAY, 23, 2), card);
    (await view.findByRole("button", { name: "Bắt đầu lại từ ngày 1" })).click();
    flush();
    await view.findByText("Thắp ngọn nến hôm nay");
  });

  test("done today: the next flame and the share buttons", async () => {
    const history = historyOf(TODAY, 6, 0);
    const view = renderStreakAt(`${TODAY}T10:00:00`, history, card);
    await view.findByText("Hôm nay đèn đã được thắp");
    view.getByText("Mốc 7 ngày: Đèn dầu");
    view.getByText("Còn 1 ngày để thắp ngọn lửa mới.");
    view.getByRole("button", { name: "Bài đăng" });
    view.getByRole("button", { name: "Story" });
  });

  test("a milestone day shows its new flame", async () => {
    const history = { progress: [], logs: [...historyOf(TODAY, 6, 1).logs, chapterLog(TODAY)] };
    const view = renderStreakAt(`${TODAY}T10:00:00`, history, card);
    await view.findByText("Mốc mới: Đèn dầu");
  });

  test("the month view counts đoạn each day, back to the month of the first reading", async () => {
    const history = { progress: [], logs: [...historyOf(TODAY, 3, 0).logs, chapterLog(TODAY, "giang/4"), chapterLog("2026-10-30")] };
    const view = renderStreakAt(`${TODAY}T10:00:00`, history, card);
    (await view.findByRole("button", { name: "Tháng" })).click();
    flush();
    await view.findByText("Tháng 11, 2026");
    expect(view.getByRole("status").textContent).toBe("29/11: 2 đoạn");
    expect(view.getByRole("button", { name: "Tháng sau" }).hasAttribute("disabled")).toBe(true);
    view.getByRole("button", { name: "28/11: 1 đoạn" }).click();
    flush();
    expect(view.getByRole("status").textContent).toBe("28/11: 1 đoạn");
    view.getByRole("button", { name: "Tháng trước" }).click();
    flush();
    await view.findByText("Tháng 10, 2026");
    view.getByRole("button", { name: "30/10: 1 đoạn" });
    view.getByRole("button", { name: "29/10: chưa đọc" });
    expect(view.getByRole("button", { name: "Tháng trước" }).hasAttribute("disabled")).toBe(true);
  });

  test("the calendar opens on the view the reader chose last time", async () => {
    const first = renderStreakAt(`${TODAY}T10:00:00`, historyOf(TODAY, 3, 0), card);
    (await first.findByRole("button", { name: "Tháng" })).click();
    flush();
    first.unmount();
    const again = renderStreakAt(`${TODAY}T10:00:00`, historyOf(TODAY, 3, 0), card);
    await again.findByText("Tháng 11, 2026");
  });
});
