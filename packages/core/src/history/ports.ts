import type { ReaderProfile } from "../profile/profile";
import type { StreakMarks } from "../streak/marks";
import type {
  CompleteMutationResult,
  CompletePayload,
  HistoryKind,
  HistorySnapshot,
  VisitMutationResult,
  VisitPayload,
} from "./types";

/** Client local persistence seam (browser localStorage in prod, in-memory store in tests). */
export type LocalHistoryStore = {
  read(): HistorySnapshot;
  write(snapshot: HistorySnapshot): void;
  clear(): void;
};

/** Optional per-user persistent snapshot cache seam for instant offline cold starts while signed in. */
export type UserHistoryCache = {
  read(userId: string): HistorySnapshot | null;
  write(userId: string, snapshot: HistorySnapshot): void;
  clear(userId: string): void;
};

/** Common ownership and identity metadata attached to every offline outbox entry. */
export type PendingHistoryMutationMeta = {
  /** Stable unique identifier used to remove a settled mutation without clobbering concurrent enqueues. */
  id: string;
  /** Authenticated owner of this mutation; entries whose `userId` does not match the active user are never flushed. */
  userId: string;
  /** ISO timestamp when the mutation was queued. */
  queuedAt: string;
};

/** Offline outbox entry queued when a signed-in remote write fails due to a retryable error. */
export type PendingHistoryMutation =
  | (PendingHistoryMutationMeta & { kind: "visit"; payload: VisitPayload })
  | (PendingHistoryMutationMeta & { kind: "complete"; payload: CompletePayload })
  | (PendingHistoryMutationMeta & { kind: "delete_log"; logId: string });

/**
 * Optional client offline outbox seam for signed-in users (e.g. AsyncStorage/SQLite on mobile,
 * in-memory queue in tests). Supports both synchronous and async storage backends.
 */
export type PendingHistoryQueue = {
  read(): PendingHistoryMutation[] | Promise<PendingHistoryMutation[]>;
  enqueue(mutation: PendingHistoryMutation): void | Promise<void>;
  replace(mutations: PendingHistoryMutation[]): void | Promise<void>;
  clear(): void | Promise<void>;
};

/** Client remote sync seam (HTTP adapter to cloud function in prod, in-memory adapter in tests). */
export type RemoteHistoryAdapter = {
  fetchHistory(): Promise<HistorySnapshot>;
  recordVisit(payload: VisitPayload): Promise<VisitMutationResult>;
  setCompleted(payload: CompletePayload): Promise<CompleteMutationResult>;
  syncGuest(items: VisitPayload[]): Promise<HistorySnapshot>;
  deleteLog(id: string): Promise<void>;
  clearAll(): Promise<void>;
};

/** Client seam for the signed-in user's streak marks (HTTP in prod, in-memory repository in tests). */
export type StreakMarksRemote = {
  fetch(): Promise<StreakMarks | null>;
  /** Merges into the server copy; resolves to the merged marks. */
  merge(marks: StreakMarks): Promise<StreakMarks>;
};

/** Client seam for the signed-in reader's profile (HTTP in prod, in-memory repository in tests). */
export type ProfileRemote = {
  fetch(): Promise<ReaderProfile | null>;
  /** Replaces the stored profile; resolves to it as stored. */
  save(profile: ReaderProfile): Promise<ReaderProfile>;
};

/** Server persistence seam (Postgres adapter in prod, in-memory repository in tests). */
export type HistoryRepository = {
  fetchUserHistory(userId: string): Promise<HistorySnapshot>;
  upsertVisit(userId: string, item: VisitPayload, options: { isSync: boolean }): Promise<VisitMutationResult>;
  setCompleted(
    userId: string,
    input: {
      kind: HistoryKind;
      itemKey: string;
      completed: boolean;
      fallbackVisit: VisitPayload | null;
    },
  ): Promise<CompleteMutationResult | null>;
  syncVisits(userId: string, items: VisitPayload[]): Promise<HistorySnapshot>;
  deleteLog(userId: string, id: string): Promise<boolean>;
  /** Also forgets the user's streak marks. */
  clearUserHistory(userId: string): Promise<void>;
  fetchStreakMarks(userId: string): Promise<StreakMarks | null>;
  /** Merges `marks` into the stored copy (see mergeMarks) and returns the result. */
  mergeStreakMarks(userId: string, marks: StreakMarks): Promise<StreakMarks>;
  fetchProfile(userId: string): Promise<ReaderProfile | null>;
  saveProfile(userId: string, profile: ReaderProfile): Promise<ReaderProfile>;
};

/** Server bearer-token verification seam: returns the authenticated userId or null. */
export type TokenVerifier = (token: string) => Promise<string | null>;

/** Server CORS origin policy seam. */
export type OriginPolicy = (origin: string) => boolean;
