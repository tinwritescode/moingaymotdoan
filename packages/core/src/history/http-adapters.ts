import { parseProfile } from "../profile/profile";
import { parseMarks, type StreakMarks } from "../streak/marks";
import type { ProfileRemote, RemoteHistoryAdapter, StreakMarksRemote } from "./ports";
import type { CompleteMutationResult, HistorySnapshot, VisitMutationResult } from "./types";

export type HttpHistoryAdapterOptions = {
  baseUrl: string;
  getAccessToken: (forceRefresh?: boolean) => Promise<string | null>;
  fetchImpl?: typeof fetch;
};

/** Typed HTTP status error preserving `status` alongside the canonical `"HTTP <status>"` message. */
export class HttpStatusError extends Error {
  readonly status: number;

  constructor(status: number, message = `HTTP ${status}`) {
    super(message);
    this.name = "HttpStatusError";
    this.status = status;
  }
}

/** Authorized JSON requests to the history API, retrying once with a fresh token on 401. */
function createAuthorizedRequest(options: HttpHistoryAdapterOptions) {
  const base = options.baseUrl.trim().replace(/\/+$/u, "");
  const fetchFn = options.fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));

  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const exec = async (forceRefresh: boolean) => {
      // Let retryable network/429/5xx errors thrown by getAccessToken propagate so the engine can queue them offline.
      const token = await options.getAccessToken(forceRefresh);
      if (!token) throw new Error("Session expired");
      const headers = new Headers(init.headers);
      headers.set("Authorization", `Bearer ${token}`);
      if (init.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }
      return fetchFn(`${base}${path}`, { ...init, headers });
    };

    let res = await exec(false);
    if (res.status === 401) {
      res = await exec(true);
    }
    if (!res.ok) {
      throw new HttpStatusError(res.status);
    }
    return (await res.json()) as T;
  }

  return request;
}

/** HTTP implementation of the RemoteHistoryAdapter seam with automatic 401 token-refresh retry. */
export function createHttpHistoryAdapter(options: HttpHistoryAdapterOptions): RemoteHistoryAdapter {
  const request = createAuthorizedRequest(options);
  return {
    fetchHistory: () => request<HistorySnapshot>("/history"),
    recordVisit: (payload) =>
      request<VisitMutationResult>("/history/visit", {
        method: "POST",
        body: JSON.stringify(payload),
      }),
    setCompleted: (payload) =>
      request<CompleteMutationResult>("/history/complete", {
        method: "PATCH",
        body: JSON.stringify(payload),
      }),
    syncGuest: (items) =>
      items.length === 0
        ? request<HistorySnapshot>("/history")
        : request<HistorySnapshot>("/history/sync", {
            method: "POST",
            body: JSON.stringify({ items }),
          }),
    async deleteLog(id) {
      await request(`/history/log/${encodeURIComponent(id)}`, { method: "DELETE" });
    },
    async clearAll() {
      await request("/history", { method: "DELETE" });
    },
  };
}

function marksFromResponse(body: { marks?: unknown }): StreakMarks | null {
  return body.marks === null ? null : parseMarks(body.marks);
}

/** HTTP implementation of the StreakMarksRemote seam; answers are parsed, never trusted. */
export function createHttpStreakMarksRemote(options: HttpHistoryAdapterOptions): StreakMarksRemote {
  const request = createAuthorizedRequest(options);
  return {
    fetch: async () => marksFromResponse(await request<{ marks?: unknown }>("/history/streak")),
    async merge(marks) {
      const merged = marksFromResponse(
        await request<{ marks?: unknown }>("/history/streak", { method: "PUT", body: JSON.stringify(marks) }),
      );
      if (!merged) throw new Error("Invalid streak marks from server");
      return merged;
    },
  };
}

/** HTTP implementation of the ProfileRemote seam; a malformed answer reads as no profile and fails a save. */
export function createHttpProfileRemote(options: HttpHistoryAdapterOptions): ProfileRemote {
  const request = createAuthorizedRequest(options);
  return {
    fetch: async () => parseProfile((await request<{ profile?: unknown }>("/history/profile")).profile),
    async save(profile) {
      const saved = parseProfile(
        (await request<{ profile?: unknown }>("/history/profile", { method: "PUT", body: JSON.stringify(profile) }))
          .profile,
      );
      if (!saved) throw new Error("Invalid profile from server");
      return saved;
    },
  };
}
