"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  ActiveRule,
  BoardNode,
  PACE_CONFIGS,
  PASS_CODE,
  PaceId,
  SavedAttempt,
  TARGET_TAG,
  calculateScore,
  createBoardNodes,
  formatTierBadge,
  generateAttemptId,
  getTierForScore,
  pickNextPulseIndex,
  readSavedAttempt,
  writeSavedAttempt,
} from "./polarityEngine";

type ModalView = "intro" | "playing" | "won" | "timeout" | "locked";

interface PolarityReflexModalProps {
  open: boolean;
  onClose: () => void;
  onProceedToEnquiry: () => void;
}

export function PolarityReflexModal({
  open,
  onClose,
  onProceedToEnquiry,
}: PolarityReflexModalProps) {
  const [view, setView] = useState<ModalView>(() =>
    readSavedAttempt() ? "locked" : "intro"
  );
  const [selectedPace, setSelectedPace] = useState<PaceId>("standard");
  const [board] = useState<BoardNode[]>(() => createBoardNodes());
  const [activeNodeIndex, setActiveNodeIndex] = useState<number>(4);
  const [activeRule, setActiveRule] = useState<ActiveRule>("CAPTURE");
  const [remainingMs, setRemainingMs] = useState<number>(
    PACE_CONFIGS.standard.durationMs
  );
  const [hits, setHits] = useState<number>(0);
  const [errors, setErrors] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [maxStreak, setMaxStreak] = useState<number>(0);
  const [feedback, setFeedback] = useState<{
    text: string;
    tone: "neutral" | "hit" | "miss";
  }>({ text: "READY — MATCH PULSE TO RULE", tone: "neutral" });
  const [resultAttempt, setResultAttempt] = useState<SavedAttempt | null>(() =>
    readSavedAttempt()
  );
  const [emailStatus, setEmailStatus] = useState<
    "idle" | "sending" | "sent" | "queued_local"
  >(() => {
    const saved = readSavedAttempt();
    if (!saved) return "idle";
    return saved.emailDispatchStatus === "sent" ? "sent" : "queued_local";
  });

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const intervalRef = useRef<number | null>(null);
  const roundEndedRef = useRef<boolean>(false);
  const dispatchGuardRef = useRef<string | null>(null);

  // Mutable live refs for accurate performance.now() loop without stale closures
  const paceRef = useRef<PaceId>("standard");
  const startPerfRef = useRef<number>(0);
  const penaltyMsRef = useRef<number>(0);
  const nextPulsePerfRef = useRef<number>(0);
  const activeIndexRef = useRef<number>(4);
  const activeRuleRef = useRef<ActiveRule>("CAPTURE");
  const actedThisPulseRef = useRef<boolean>(false);
  const flippedStagesRef = useRef<Set<number>>(new Set());
  const hitsRef = useRef<number>(0);
  const errorsRef = useRef<number>(0);
  const streakRef = useRef<number>(0);
  const maxStreakRef = useRef<number>(0);

  const stopLoop = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const dispatchWinEmail = useCallback(async (attempt: SavedAttempt) => {
    if (attempt.outcome !== "won") return;
    if (dispatchGuardRef.current === attempt.attemptId) return;
    dispatchGuardRef.current = attempt.attemptId;
    setEmailStatus("sending");

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    try {
      const viewport =
        typeof window !== "undefined"
          ? `${window.innerWidth}x${window.innerHeight}`
          : undefined;
      const response = await fetch("/api/priority-win", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptId: attempt.attemptId,
          tier: attempt.tier,
          score: attempt.score,
          pace: attempt.pace,
          hits: attempt.hits,
          targetHits: attempt.targetHits,
          errors: attempt.errors,
          maxStreak: attempt.maxStreak,
          remainingSeconds: Number((attempt.remainingMs / 1000).toFixed(2)),
          timestamp: attempt.timestamp,
          viewport,
        }),
        signal: controller.signal,
      });

      if (response.ok) {
        const data = (await response.json()) as {
          dispatched?: boolean;
          status?: string;
        };
        const finalEmailState = data.dispatched ? "sent" : "queued_local";
        setEmailStatus(finalEmailState);
        const updated: SavedAttempt = {
          ...attempt,
          emailDispatchStatus: finalEmailState,
        };
        writeSavedAttempt(updated);
        setResultAttempt(updated);
      } else {
        setEmailStatus("queued_local");
      }
    } catch {
      // Non-blocking: player still sees their pass immediately
      setEmailStatus("queued_local");
    } finally {
      window.clearTimeout(timeout);
    }
  }, []);

  const concludeRound = useCallback(
    (outcome: "won" | "timeout", finalRemainingMs: number) => {
      if (roundEndedRef.current) return;
      roundEndedRef.current = true;
      stopLoop();

      const config = PACE_CONFIGS[paceRef.current];
      const clampedRemaining = Math.max(0, Math.round(finalRemainingMs));
      const finalHits = hitsRef.current;
      const finalErrors = errorsRef.current;
      const finalMaxStreak = maxStreakRef.current;

      if (outcome === "won") {
        const score = calculateScore({
          remainingMs: clampedRemaining,
          totalMs: config.durationMs,
          maxStreak: finalMaxStreak,
          hits: finalHits,
          errors: finalErrors,
        });
        const tier = getTierForScore(score);
        const attempt: SavedAttempt = {
          attemptId: generateAttemptId(),
          timestamp: new Date().toISOString(),
          pace: config.id,
          outcome: "won",
          tier,
          score,
          hits: finalHits,
          targetHits: config.targetHits,
          errors: finalErrors,
          maxStreak: finalMaxStreak,
          remainingMs: clampedRemaining,
          emailDispatchStatus: "queued_local",
        };
        writeSavedAttempt(attempt);
        setResultAttempt(attempt);
        setRemainingMs(clampedRemaining);
        setView("won");
        void dispatchWinEmail(attempt);
      } else {
        const attempt: SavedAttempt = {
          attemptId: generateAttemptId(),
          timestamp: new Date().toISOString(),
          pace: config.id,
          outcome: "timeout",
          tier: "ATTEMPTED",
          score: 0,
          hits: finalHits,
          targetHits: config.targetHits,
          errors: finalErrors,
          maxStreak: finalMaxStreak,
          remainingMs: 0,
          emailDispatchStatus: "not_applicable",
        };
        writeSavedAttempt(attempt);
        setResultAttempt(attempt);
        setRemainingMs(0);
        setView("timeout");
      }
    },
    [dispatchWinEmail, stopLoop]
  );

  const startRound = useCallback(() => {
    const existing = readSavedAttempt();
    if (existing) {
      setResultAttempt(existing);
      setView("locked");
      return;
    }

    const config = PACE_CONFIGS[selectedPace];
    paceRef.current = selectedPace;
    roundEndedRef.current = false;

    const now = performance.now();
    startPerfRef.current = now;
    penaltyMsRef.current = 0;
    nextPulsePerfRef.current = now + config.pulseIntervalMs;
    flippedStagesRef.current = new Set();

    activeRuleRef.current = "CAPTURE";
    const firstIndex = pickNextPulseIndex(board, null, "CAPTURE");
    activeIndexRef.current = firstIndex;
    actedThisPulseRef.current = false;

    hitsRef.current = 0;
    errorsRef.current = 0;
    streakRef.current = 0;
    maxStreakRef.current = 0;

    setActiveRule("CAPTURE");
    setActiveNodeIndex(firstIndex);
    setRemainingMs(config.durationMs);
    setHits(0);
    setErrors(0);
    setStreak(0);
    setMaxStreak(0);
    setFeedback({
      text: `CAPTURE ${TARGET_TAG} — AVOID DECOYS`,
      tone: "neutral",
    });
    setView("playing");

    stopLoop();
    intervalRef.current = window.setInterval(() => {
      if (roundEndedRef.current) return;
      const currentNow = performance.now();
      const elapsed = currentNow - startPerfRef.current;
      const currentRemaining = Math.max(
        0,
        config.durationMs - elapsed - penaltyMsRef.current
      );

      setRemainingMs(currentRemaining);

      if (currentRemaining <= 0) {
        concludeRound("timeout", 0);
        return;
      }

      // Check scheduled rule flips
      config.flipThresholdsRemainingMs.forEach((threshold, stageIdx) => {
        if (
          currentRemaining <= threshold &&
          !flippedStagesRef.current.has(stageIdx)
        ) {
          flippedStagesRef.current.add(stageIdx);
          const nextRule: ActiveRule =
            activeRuleRef.current === "CAPTURE" ? "SUPPRESS" : "CAPTURE";
          activeRuleRef.current = nextRule;
          setActiveRule(nextRule);
          setFeedback({
            text:
              nextRule === "SUPPRESS"
                ? `RULE FLIP: SUPPRESS DECOYS (SKIP ${TARGET_TAG})`
                : `RULE FLIP: CAPTURE ${TARGET_TAG}`,
            tone: "neutral",
          });
        }
      });

      // Advance pulse on schedule
      if (currentNow >= nextPulsePerfRef.current) {
        const previousNode = board[activeIndexRef.current];
        if (
          previousNode &&
          activeRuleRef.current === "CAPTURE" &&
          previousNode.isTarget &&
          !actedThisPulseRef.current
        ) {
          // Missed a CAPTURE target
          errorsRef.current += 1;
          streakRef.current = 0;
          penaltyMsRef.current += 1000;
          setErrors(errorsRef.current);
          setStreak(0);
          setFeedback({
            text: `MISSED ${TARGET_TAG} — -1.0s PENALTY`,
            tone: "miss",
          });

          const postPenaltyRemaining = Math.max(
            0,
            config.durationMs -
              (currentNow - startPerfRef.current) -
              penaltyMsRef.current
          );
          setRemainingMs(postPenaltyRemaining);
          if (postPenaltyRemaining <= 0) {
            concludeRound("timeout", 0);
            return;
          }
        }

        const nextIdx = pickNextPulseIndex(
          board,
          activeIndexRef.current,
          activeRuleRef.current
        );
        activeIndexRef.current = nextIdx;
        actedThisPulseRef.current = false;
        nextPulsePerfRef.current = currentNow + config.pulseIntervalMs;
        setActiveNodeIndex(nextIdx);
      }
    }, 40);
  }, [board, concludeRound, selectedPace, stopLoop]);

  const handlePlayerAction = useCallback(() => {
    if (view !== "playing" || roundEndedRef.current) return;
    if (actedThisPulseRef.current) return;

    actedThisPulseRef.current = true;
    const currentNode = board[activeIndexRef.current];
    if (!currentNode) return;

    const rule = activeRuleRef.current;
    const isHit =
      rule === "CAPTURE" ? currentNode.isTarget : !currentNode.isTarget;
    const config = PACE_CONFIGS[paceRef.current];

    if (isHit) {
      hitsRef.current += 1;
      streakRef.current += 1;
      if (streakRef.current > maxStreakRef.current) {
        maxStreakRef.current = streakRef.current;
        setMaxStreak(maxStreakRef.current);
      }
      setHits(hitsRef.current);
      setStreak(streakRef.current);
      setFeedback({
        text:
          rule === "CAPTURE"
            ? `TARGET ${TARGET_TAG} CAPTURED! +1 STREAK`
            : `DECOY ${currentNode.tag} SUPPRESSED! +1 STREAK`,
        tone: "hit",
      });

      const now = performance.now();
      const currentRemaining = Math.max(
        0,
        config.durationMs - (now - startPerfRef.current) - penaltyMsRef.current
      );
      if (hitsRef.current >= config.targetHits && currentRemaining > 0) {
        concludeRound("won", currentRemaining);
      }
    } else {
      errorsRef.current += 1;
      streakRef.current = 0;
      penaltyMsRef.current += 1000;
      setErrors(errorsRef.current);
      setStreak(0);
      setFeedback({
        text:
          rule === "CAPTURE"
            ? `WRONG TAG (${currentNode.tag}) — -1.0s PENALTY`
            : `DO NOT TAP ${TARGET_TAG} IN SUPPRESS — -1.0s`,
        tone: "miss",
      });

      const now = performance.now();
      const currentRemaining = Math.max(
        0,
        config.durationMs - (now - startPerfRef.current) - penaltyMsRef.current
      );
      setRemainingMs(currentRemaining);
      if (currentRemaining <= 0) {
        concludeRound("timeout", 0);
      }
    }
  }, [board, concludeRound, view]);

  // Manage body scroll lock and focus on mount/unmount
  useEffect(() => {
    if (!open) {
      stopLoop();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    return () => {
      document.body.style.overflow = previousOverflow;
      stopLoop();
    };
  }, [open, stopLoop]);

  // Keyboard controls: Escape to exit, Space/Enter to act or start
  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        stopLoop();
        onClose();
        return;
      }

      if (view === "playing" && (event.key === " " || event.key === "Enter")) {
        event.preventDefault();
        handlePlayerAction();
        return;
      }

      if (
        view === "intro" &&
        event.key === "Enter" &&
        !(event.target instanceof HTMLButtonElement)
      ) {
        event.preventDefault();
        startRound();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePlayerAction, onClose, open, startRound, stopLoop, view]);

  if (!open) return null;

  const activePaceConfig = PACE_CONFIGS[selectedPace];
  const displayRemainingSec = (remainingMs / 1000).toFixed(2);
  const shownOutcome = resultAttempt;

  return (
    <div
      className="polarity-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="polarity-modal-title"
    >
      <div className="polarity-shell">
        <header className="polarity-topbar">
          <div className="polarity-brand">
            <span className="polarity-spec">
              PRAMANIX VERIFICATION LABS // POLARITY REFLEX
            </span>
            <span className="polarity-mode-pill">LIGHT POLARITY MODE</span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="polarity-exit-btn"
            onClick={() => {
              stopLoop();
              onClose();
            }}
            aria-label="Exit Polarity Reflex and return to dark site"
          >
            <span>EXIT [ ESC ]</span>
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        <main className="polarity-main">
          {view === "intro" && (
            <section className="polarity-card polarity-intro">
              <p className="polarity-eyebrow">
                SPEC ID: PX-PR-01 · ONE ATTEMPT PER SESSION
              </p>
              <h1 id="polarity-modal-title">Polarity Reflex Challenge</h1>
              <div className="polarity-prize-banner">
                <span className="polarity-prize-code">PX-PRIORITY-01</span>
                <div>
                  <strong>Prize: High-Priority List access</strong>
                  <p>Win a priority place in the studio review queue. This is a non-binding puzzle reward, not a paid SLA or a delivery guarantee.</p>
                </div>
              </div>
              <p className="polarity-lead">
                Match your tap or key input to the live Rule (
                <strong>CAPTURE</strong> vs. <strong>SUPPRESS</strong>) and
                Target Tag (<code>{TARGET_TAG}</code>) as the active pulse
                sweeps across the 3×3 node grid before time runs out.
              </p>

              <div
                className="polarity-pace-grid"
                role="radiogroup"
                aria-label="Choose challenge pace"
              >
                {(["standard", "blitz"] as const).map((paceKey) => {
                  const cfg = PACE_CONFIGS[paceKey];
                  const isSelected = selectedPace === paceKey;
                  return (
                    <button
                      key={paceKey}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`polarity-pace-option${isSelected ? " is-selected" : ""}`}
                      onClick={() => setSelectedPace(paceKey)}
                    >
                      <div className="polarity-pace-head">
                        <strong>{cfg.label} Mode</strong>
                        <span>{isSelected ? "SELECTED" : "SELECT"}</span>
                      </div>
                      <ul>
                        <li>
                          Timer: {(cfg.durationMs / 1000).toFixed(1)}s countdown
                        </li>
                        <li>Target: {cfg.targetHits} valid hits</li>
                        <li>Pulse interval: {cfg.pulseIntervalMs}ms</li>
                        <li>
                          Rule flips:{" "}
                          {cfg.flipThresholdsRemainingMs.length === 1
                            ? "Once (10.0s)"
                            : "Twice (10.0s & 5.0s)"}
                        </li>
                      </ul>
                    </button>
                  );
                })}
              </div>

              <div className="polarity-rules-strip">
                <span>
                  <strong>CAPTURE:</strong> Tap when pulsed node is{" "}
                  <code>{TARGET_TAG}</code>
                </span>
                <span>
                  <strong>SUPPRESS:</strong> Tap only on non-matching decoy
                  nodes; skip <code>{TARGET_TAG}</code>
                </span>
              </div>

              <button
                type="button"
                className="polarity-start-btn"
                onClick={startRound}
              >
                Start Round — {activePaceConfig.label} [ ENTER ]
              </button>
              <p className="polarity-lock-note">
                Strict one-attempt session gate enforced via browser storage
                (client-side session lock).
              </p>
            </section>
          )}

          {view === "playing" && (
            <section
              className="polarity-card polarity-game"
              aria-labelledby="polarity-modal-title"
            >
              <h1 id="polarity-modal-title" className="polarity-sr-only">
                Polarity Reflex Active Round
              </h1>
              <div className="polarity-hud">
                <div className="polarity-hud-cell">
                  <span className="polarity-hud-label">TIME LEFT</span>
                  <strong className="polarity-hud-value" aria-live="off">
                    {displayRemainingSec}s
                  </strong>
                </div>
                <div className="polarity-hud-cell">
                  <span className="polarity-hud-label">TARGET TAG</span>
                  <strong className="polarity-hud-value">{TARGET_TAG}</strong>
                </div>
                <div className="polarity-hud-cell">
                  <span className="polarity-hud-label">STREAK</span>
                  <strong className="polarity-hud-value">×{streak}</strong>
                </div>
                <div className="polarity-hud-cell">
                  <span className="polarity-hud-label">HITS</span>
                  <strong className="polarity-hud-value">
                    {hits} / {activePaceConfig.targetHits}
                  </strong>
                </div>
              </div>

              <div
                className={`polarity-rule-banner ${activeRule === "CAPTURE" ? "is-capture" : "is-suppress"}`}
                aria-live="polite"
              >
                <span className="polarity-rule-tag">
                  ACTIVE RULE: [ {activeRule} ]
                </span>
                <span className="polarity-rule-desc">
                  {activeRule === "CAPTURE"
                    ? `Tap when ${TARGET_TAG} pulses`
                    : `Tap ONLY on decoys — skip ${TARGET_TAG}`}
                </span>
              </div>

              <div
                className="polarity-grid"
                role="group"
                aria-label="Polarity Reflex 3 by 3 node board"
              >
                {board.map((node) => {
                  const isPulsed = node.index === activeNodeIndex;
                  return (
                    <button
                      key={node.index}
                      type="button"
                      className={`polarity-node${isPulsed ? " is-pulsed" : ""}`}
                      onClick={handlePlayerAction}
                      aria-label={`Node ${node.tag}${isPulsed ? " (active pulse)" : ""}`}
                    >
                      <span className="polarity-node-tag">{node.tag}</span>
                      <span className="polarity-node-state">
                        {isPulsed ? "ACTIVE PULSE" : "IDLE"}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p
                className={`polarity-feedback is-${feedback.tone}`}
                role="status"
                aria-live="polite"
              >
                {feedback.text}
              </p>

              <button
                type="button"
                className="polarity-action-btn"
                onClick={handlePlayerAction}
              >
                [ SPACE / TAP TO {activeRule} ]
              </button>
            </section>
          )}

          {(view === "won" || view === "timeout" || view === "locked") &&
            shownOutcome && (
              <section className="polarity-card polarity-outcome">
                <p className="polarity-eyebrow">
                  {view === "locked"
                    ? "SESSION ATTEMPT RECORDED"
                    : shownOutcome.outcome === "won"
                      ? "VERIFIED — HIGH-PRIORITY PASS UNLOCKED"
                      : "SESSION TERMINATED — ATTEMPT RECORDED"}
                </p>

                <h1 id="polarity-modal-title">
                  {shownOutcome.outcome === "won"
                    ? "Congrats — you have been selected on the High-Priority List"
                    : "Close run — keep your momentum."}
                </h1>

                {shownOutcome.outcome === "won" ? (
                  <div className="polarity-pass-card">
                    <div className="polarity-pass-header">
                      <span className="polarity-tier-badge">
                        {formatTierBadge(shownOutcome.tier)}
                      </span>
                      <span className="polarity-pass-code">
                        PASS: {PASS_CODE}
                      </span>
                    </div>
                    <div className="polarity-score-row">
                      <div>
                        <span>FINAL SCORE</span>
                        <strong>{shownOutcome.score.toLocaleString()}</strong>
                      </div>
                      <div>
                        <span>PACE</span>
                        <strong>
                          {PACE_CONFIGS[shownOutcome.pace].label}
                        </strong>
                      </div>
                      <div>
                        <span>TIME LEFT</span>
                        <strong>
                          {(shownOutcome.remainingMs / 1000).toFixed(2)}s
                        </strong>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="polarity-timeout-box">
                    <span className="polarity-tier-badge is-attempted">
                      {formatTierBadge("ATTEMPTED")}
                    </span>
                    <p>
                      Close run — reflex timing takes a beat to dial in, and
                      every round sharpens your read. You brought solid focus to
                      the board; catch the next window and you&apos;ll lock it
                      down.
                    </p>
                  </div>
                )}

                <dl className="polarity-stats-grid">
                  <div>
                    <dt>Hits</dt>
                    <dd>
                      {shownOutcome.hits} / {shownOutcome.targetHits}
                    </dd>
                  </div>
                  <div>
                    <dt>Max Streak</dt>
                    <dd>×{shownOutcome.maxStreak}</dd>
                  </div>
                  <div>
                    <dt>Errors</dt>
                    <dd>{shownOutcome.errors}</dd>
                  </div>
                  <div>
                    <dt>Pace</dt>
                    <dd>{PACE_CONFIGS[shownOutcome.pace].label}</dd>
                  </div>
                </dl>

                {shownOutcome.outcome === "won" && (
                  <>
                    <div className="polarity-outcome-actions">
                      <button
                        type="button"
                        className="polarity-start-btn"
                        onClick={() => {
                          stopLoop();
                          onProceedToEnquiry();
                        }}
                      >
                        Proceed to ./start-project.sh / Enquiry ↗
                      </button>
                      <a
                        className="polarity-secondary-btn"
                        href={`mailto:pramanixlabs@gmail.com?subject=${encodeURIComponent(`[${PASS_CODE}] High-Priority List — ${shownOutcome.tier} (${shownOutcome.score})`)}`}
                      >
                        Email pramanixlabs@gmail.com
                      </a>
                    </div>
                    <p className="polarity-dispatch-note" role="status">
                      {emailStatus === "sent"
                        ? "Notification dispatched to pramanixlabs@gmail.com."
                        : "Pass unlocked locally; dispatch queued/logged."}
                    </p>
                    <p className="polarity-disclaimer">
                      Note: {PASS_CODE} is a non-binding puzzle unlock reward and
                      does not constitute a guaranteed SLA or paid service
                      commitment.
                    </p>
                  </>
                )}

                {shownOutcome.outcome === "timeout" && (
                  <div className="polarity-outcome-actions">
                    <button
                      type="button"
                      className="polarity-start-btn"
                      onClick={() => {
                        stopLoop();
                        onClose();
                      }}
                    >
                      Return to Studio
                    </button>
                  </div>
                )}

                {view === "locked" && shownOutcome.outcome === "won" && (
                  <button
                    type="button"
                    className="polarity-return-link"
                    onClick={() => {
                      stopLoop();
                      onClose();
                    }}
                  >
                    Return to Studio
                  </button>
                )}

                <p className="polarity-lock-note">
                  One attempt per browser session (client-side session lock via
                  localStorage/sessionStorage).
                </p>
              </section>
            )}
        </main>
      </div>
    </div>
  );
}
