import { NextResponse } from "next/server";

interface PriorityWinPayload {
  attemptId: string;
  tier: "LEGEND" | "PRO" | "GREAT";
  score: number;
  pace: "standard" | "blitz";
  hits: number;
  targetHits: number;
  errors: number;
  maxStreak: number;
  remainingSeconds: number;
  timestamp: string;
  viewport?: string;
}

const MAX_TRACKED_IDS = 500;
const dispatchedAttemptIds = new Set<string>();

function rememberAttemptId(attemptId: string): boolean {
  if (dispatchedAttemptIds.has(attemptId)) {
    return false;
  }
  if (dispatchedAttemptIds.size >= MAX_TRACKED_IDS) {
    const oldest = dispatchedAttemptIds.values().next().value;
    if (oldest) dispatchedAttemptIds.delete(oldest);
  }
  dispatchedAttemptIds.add(attemptId);
  return true;
}

function isValidPayload(body: unknown): body is PriorityWinPayload {
  if (!body || typeof body !== "object") return false;
  const data = body as Record<string, unknown>;
  return (
    typeof data.attemptId === "string" &&
    data.attemptId.length > 0 &&
    data.attemptId.length <= 128 &&
    (data.tier === "LEGEND" || data.tier === "PRO" || data.tier === "GREAT") &&
    typeof data.score === "number" &&
    Number.isFinite(data.score) &&
    (data.pace === "standard" || data.pace === "blitz") &&
    typeof data.hits === "number" &&
    typeof data.targetHits === "number" &&
    typeof data.errors === "number" &&
    typeof data.maxStreak === "number" &&
    typeof data.remainingSeconds === "number" &&
    typeof data.timestamp === "string"
  );
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, status: "invalid_json" },
      { status: 400 }
    );
  }

  if (!isValidPayload(body)) {
    return NextResponse.json(
      { ok: false, status: "invalid_payload" },
      { status: 400 }
    );
  }

  if (!rememberAttemptId(body.attemptId)) {
    return NextResponse.json({
      ok: true,
      dispatched: false,
      status: "duplicate_ignored",
    });
  }

  const toEmail = process.env.PRIORITY_WIN_TO_EMAIL || "pramanixlabs@gmail.com";
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.PRIORITY_WIN_FROM_EMAIL ||
    "Pramanix Labs <onboarding@resend.dev>";
  const webhookUrl = process.env.PRIORITY_WIN_WEBHOOK_URL;

  const subject = `[PX-PRIORITY-01] ${body.tier} (${body.score}) — High-Priority Puzzle Win`;
  const textBody = [
    "Event: High-Priority Puzzle Win (PX-PRIORITY-01)",
    `Rating Tier: ${body.tier}`,
    `Final Score: ${body.score}`,
    `Pace: ${body.pace}`,
    `Hits: ${body.hits} / ${body.targetHits}`,
    `Errors: ${body.errors}`,
    `Max Streak: ${body.maxStreak}`,
    `Remaining Seconds: ${body.remainingSeconds.toFixed(2)}s`,
    `ISO Timestamp: ${body.timestamp}`,
    `Attempt ID: ${body.attemptId}`,
    body.viewport ? `Viewport: ${body.viewport}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  if (resendApiKey) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject,
          text: textBody,
        }),
        signal: controller.signal,
      });

      if (response.ok) {
        return NextResponse.json({
          ok: true,
          dispatched: true,
          status: "sent",
        });
      }

      console.warn(
        `[priority-win] Resend returned ${response.status}; falling back to local log.`
      );
    } catch (error) {
      console.warn("[priority-win] Resend dispatch failed:", error);
    } finally {
      clearTimeout(timeout);
    }
  }

  if (webhookUrl) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "PX-PRIORITY-01",
          to: toEmail,
          subject,
          payload: body,
        }),
        signal: controller.signal,
      });

      if (response.ok) {
        return NextResponse.json({
          ok: true,
          dispatched: true,
          status: "sent",
        });
      }

      console.warn(
        `[priority-win] Webhook returned ${response.status}; falling back to local log.`
      );
    } catch (error) {
      console.warn("[priority-win] Webhook dispatch failed:", error);
    } finally {
      clearTimeout(timeout);
    }
  }

  console.info(`[priority-win] Queued locally for ${toEmail}:\n${textBody}`);
  return NextResponse.json({
    ok: true,
    dispatched: false,
    status: "queued_local",
  });
}
