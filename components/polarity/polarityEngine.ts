export type PaceId = "standard" | "blitz";
export type ActiveRule = "CAPTURE" | "SUPPRESS";
export type RatingTier = "LEGEND" | "PRO" | "GREAT";
export type AttemptOutcome = "won" | "timeout";

export interface PaceConfig {
  id: PaceId;
  label: string;
  durationMs: number;
  targetHits: number;
  pulseIntervalMs: number;
  flipThresholdsRemainingMs: number[];
  summary: string;
}

export const TARGET_TAG = "0x8C";
export const DECOY_TAGS = ["0x4B", "0x2F", "0x7A", "ROUTE", "SYNC"] as const;
export const PASS_CODE = "PX-PRIORITY-01";
export const STORAGE_KEY = "pramanix_polarity_reflex_attempt_v1";

export const PACE_CONFIGS: Record<PaceId, PaceConfig> = {
  standard: {
    id: "standard",
    label: "Standard",
    durationMs: 20_000,
    targetHits: 7,
    pulseIntervalMs: 850,
    flipThresholdsRemainingMs: [10_000],
    summary: "20.0s timer · 7 hits · 850ms pulse · 1 rule flip (10s)",
  },
  blitz: {
    id: "blitz",
    label: "Blitz",
    durationMs: 15_000,
    targetHits: 8,
    pulseIntervalMs: 680,
    flipThresholdsRemainingMs: [10_000, 5_000],
    summary: "15.0s timer · 8 hits · 680ms pulse · 2 rule flips (10s, 5s)",
  },
};

export interface BoardNode {
  index: number;
  tag: string;
  isTarget: boolean;
}

export interface SavedAttempt {
  attemptId: string;
  timestamp: string;
  pace: PaceId;
  outcome: AttemptOutcome;
  tier: RatingTier | "ATTEMPTED";
  score: number;
  hits: number;
  targetHits: number;
  errors: number;
  maxStreak: number;
  remainingMs: number;
  emailDispatchStatus?: "sent" | "queued_local" | "failed" | "not_applicable";
}

export function calculateScore(params: {
  remainingMs: number;
  totalMs: number;
  maxStreak: number;
  hits: number;
  errors: number;
}): number {
  const { remainingMs, totalMs, maxStreak, hits, errors } = params;
  const rawScore =
    (remainingMs / totalMs) * 1000 +
    maxStreak * 150 +
    hits * 60 -
    errors * 150;
  return Math.max(0, Math.round(rawScore));
}

export function getTierForScore(score: number): RatingTier {
  if (score >= 1350) return "LEGEND";
  if (score >= 900) return "PRO";
  return "GREAT";
}

export function formatTierBadge(tier: RatingTier | "ATTEMPTED"): string {
  return `[ ${tier} ]`;
}

export function createBoardNodes(): BoardNode[] {
  // 9-node 3x3 board: 4 target nodes (0x8C) and 5 distinct decoy tags
  const tags = [
    DECOY_TAGS[0],
    TARGET_TAG,
    DECOY_TAGS[1],
    TARGET_TAG,
    TARGET_TAG,
    DECOY_TAGS[2],
    DECOY_TAGS[3],
    TARGET_TAG,
    DECOY_TAGS[4],
  ];
  return tags.map((tag, index) => ({
    index,
    tag,
    isTarget: tag === TARGET_TAG,
  }));
}

export function pickNextPulseIndex(
  nodes: BoardNode[],
  previousIndex: number | null,
  activeRule: ActiveRule
): number {
  // Keep ~55% of pulses aligned with the active rule's actionable type
  // so players always have fair, reachable opportunities within the timer.
  const wantTarget =
    activeRule === "CAPTURE" ? Math.random() < 0.56 : Math.random() < 0.44;
  const candidates = nodes.filter(
    (node) => node.index !== previousIndex && node.isTarget === wantTarget
  );
  const pool =
    candidates.length > 0
      ? candidates
      : nodes.filter((node) => node.index !== previousIndex);
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return chosen ? chosen.index : 0;
}

export function generateAttemptId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `px-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Client-side single-attempt session lock using both localStorage and sessionStorage.
 * Note: Browser storage is a client-side UX/session lock rather than cryptographic
 * server authentication.
 */
export function readSavedAttempt(): SavedAttempt | null {
  if (typeof window === "undefined") return null;
  try {
    const rawSession = window.sessionStorage.getItem(STORAGE_KEY);
    const rawLocal = window.localStorage.getItem(STORAGE_KEY);
    const raw = rawSession || rawLocal;
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isSavedAttempt(parsed)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function isSavedAttempt(value: unknown): value is SavedAttempt {
  if (!value || typeof value !== "object") return false;
  const attempt = value as Record<string, unknown>;
  const validPace = attempt.pace === "standard" || attempt.pace === "blitz";
  const validOutcome = attempt.outcome === "won" || attempt.outcome === "timeout";
  const validTier =
    attempt.tier === "LEGEND" ||
    attempt.tier === "PRO" ||
    attempt.tier === "GREAT" ||
    attempt.tier === "ATTEMPTED";
  const validDispatchStatus =
    attempt.emailDispatchStatus === undefined ||
    attempt.emailDispatchStatus === "sent" ||
    attempt.emailDispatchStatus === "queued_local" ||
    attempt.emailDispatchStatus === "failed" ||
    attempt.emailDispatchStatus === "not_applicable";
  return (
    typeof attempt.attemptId === "string" &&
    attempt.attemptId.length > 0 &&
    typeof attempt.timestamp === "string" &&
    Number.isFinite(Date.parse(attempt.timestamp)) &&
    validPace &&
    validOutcome &&
    validTier &&
    typeof attempt.score === "number" &&
    Number.isFinite(attempt.score) &&
    typeof attempt.hits === "number" &&
    Number.isSafeInteger(attempt.hits) &&
    typeof attempt.targetHits === "number" &&
    Number.isSafeInteger(attempt.targetHits) &&
    typeof attempt.errors === "number" &&
    Number.isSafeInteger(attempt.errors) &&
    typeof attempt.maxStreak === "number" &&
    Number.isSafeInteger(attempt.maxStreak) &&
    typeof attempt.remainingMs === "number" &&
    Number.isFinite(attempt.remainingMs) &&
    validDispatchStatus &&
    (attempt.outcome !== "won" || attempt.tier !== "ATTEMPTED") &&
    (attempt.outcome !== "timeout" || attempt.tier === "ATTEMPTED")
  );
}

export function writeSavedAttempt(attempt: SavedAttempt): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(attempt);
  try {
    window.sessionStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore restricted storage errors cleanly
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore restricted storage errors cleanly
  }
}
