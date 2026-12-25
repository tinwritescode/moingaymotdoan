import { addDays } from "./streak";

/** Whether each of the last 30 days, oldest first and ending today, had a đoạn read. */
export function last30Days(readDays: ReadonlyMap<string, number>, today: string): boolean[] {
  return Array.from({ length: 30 }, (_, i) => (readDays.get(addDays(today, i - 29)) ?? 0) > 0);
}

/** `text` cut to fit `maxWidth`, ending in an ellipsis when cut. */
export function fitText(text: string, maxWidth: number, measure: (s: string) => number): string {
  if (measure(text) <= maxWidth) return text;
  const chars = [...text];
  while (chars.length > 0 && measure(`${chars.join("").trimEnd()}…`) > maxWidth) chars.pop();
  return `${chars.join("").trimEnd()}…`;
}
