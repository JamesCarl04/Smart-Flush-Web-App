'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';

export type UvGaugeStatus = 'completed' | 'average' | 'interrupted' | 'idle';
export type UvGaugePhase =
  | 'static'
  | 'standby'
  | 'sweeping'
  | 'holding'
  | 'returning';

export interface UvSpeedometerGaugeProps {
  /** Measured UV light duration in seconds (null when no runs recorded yet). */
  durationSeconds: number | null;
  /** Target full UV cleaning duration in seconds (default 5s). */
  targetSeconds?: number;
  /** Outcome / mode controlling Ookla's cyan-mint, purple-magenta, or amber-rose arc. */
  status: UvGaugeStatus;
  /** Short plain-English unit/outcome text under the number, e.g. "Uninterrupted" or "Average UV Run". */
  statusLabel?: string;
  /** Optional subtle caption below status, e.g. "Last run at 6:59:10 PM". */
  sublabel?: string;
  /** When true (Live Today), rests at 0.0 in standby and runs 0 -> duration -> hold -> 0 on each new cycle. */
  autoReturnToZero?: boolean;
  /** Label shown while resting at 0.0 in standby (default: "Standby · Ready"). */
  standbyLabel?: string;
  /** Persistent last-run caption shown below standby label, e.g. "Last run: 5.0s Uninterrupted · 9:21:43 AM". */
  standbySublabel?: string;
  /** Max duration in ms to climb from 0 to targetSeconds (proportional for shorter runs; default 3000ms). */
  rampUpDurationMs?: number;
  /** Duration in ms to hold at the verified peak before unwinding back to 0 (default 3000ms). */
  resultHoldDurationMs?: number;
  /** Duration in ms to glide smoothly back from peak to 0.0 (default 1200ms). */
  returnDurationMs?: number;
  /** Incremented whenever a brand-new live cycle lands to trigger a smooth 0 -> value ( -> 0 ) cycle. */
  sweepNonce?: number;
  /** Highlights the dial when a live cycle just finished. */
  justArrived?: boolean;
  /** Optional short badge shown when a run just arrived, e.g. "Just finished · 5.0s". */
  justArrivedLabel?: string;
  /** 'full' for Analytics centerpiece; 'compact' for main Dashboard card. */
  size?: 'full' | 'compact';
  className?: string;
}

// Authentic Ookla ~268° open-bottom horseshoe arc (7:30 o'clock -> 4:30 o'clock)
const START_ANGLE_DEG = 136;
const SWEEP_SPAN_DEG = 268;
const STATIC_SWEEP_DURATION_MS = 950;
const DEFAULT_RAMP_UP_MS = 3_000;
const MIN_RAMP_UP_MS = 1_200;
const DEFAULT_RESULT_HOLD_MS = 3_000;
const DEFAULT_RETURN_ZERO_MS = 1_200;

interface CycleAnimationState {
  nonce: number;
  autoReturn: boolean;
  targetVal: number;
  phase: 'sweeping' | 'holding' | 'returning' | 'done';
  value: number;
}

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number,
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArcPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
): string {
  const clampedEnd = Math.max(startDeg + 0.01, endDeg);
  const start = polarToCartesian(cx, cy, radius, startDeg);
  const end = polarToCartesian(cx, cy, radius, clampedEnd);
  const largeArcFlag = clampedEnd - startDeg > 180 ? 1 : 0;
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

function resolveScaleMax(
  durationSeconds: number | null,
  targetSeconds: number,
): number {
  const baseTarget = Math.max(5, Math.ceil(targetSeconds));
  const value = durationSeconds ?? 0;
  if (value <= baseTarget) return baseTarget;
  if (value <= 10) return 10;
  if (value <= 15) return 15;
  if (value <= 30) return 30;
  return Math.ceil(value / 5) * 5;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function resolveProportionalRampMs(
  targetVal: number,
  targetSeconds: number,
  rampUpDurationMs: number,
): number {
  const safeMax = Math.max(100, rampUpDurationMs);
  const safeMin = Math.min(MIN_RAMP_UP_MS, safeMax);
  const safeTarget = Math.max(1, targetSeconds);
  const scaled = (targetVal / safeTarget) * safeMax;
  return Math.round(Math.min(safeMax, Math.max(safeMin, scaled)));
}

export function UvSpeedometerGauge({
  durationSeconds,
  targetSeconds = 5,
  status,
  statusLabel,
  sublabel,
  autoReturnToZero = false,
  standbyLabel,
  standbySublabel,
  rampUpDurationMs = DEFAULT_RAMP_UP_MS,
  resultHoldDurationMs = DEFAULT_RESULT_HOLD_MS,
  returnDurationMs = DEFAULT_RETURN_ZERO_MS,
  sweepNonce = 0,
  justArrived = false,
  justArrivedLabel,
  size = 'full',
  className = '',
}: UvSpeedometerGaugeProps) {
  const uid = useId().replace(/:/g, '');
  const numericValue =
    typeof durationSeconds === 'number' &&
    Number.isFinite(durationSeconds) &&
    durationSeconds >= 0
      ? durationSeconds
      : null;

  const [cycleAnim, setCycleAnim] = useState<CycleAnimationState | null>(null);
  const lastSweepNonceRef = useRef(sweepNonce);

  useEffect(() => {
    const targetVal = numericValue ?? 0;
    const hasNewCycle =
      sweepNonce > lastSweepNonceRef.current && numericValue !== null;
    lastSweepNonceRef.current = sweepNonce;

    if (!hasNewCycle || typeof window === 'undefined') {
      return;
    }

    const activeNonce = sweepNonce;
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canAnimateFrames =
      !prefersReducedMotion &&
      typeof window.requestAnimationFrame === 'function';

    let cancelled = false;
    let finished = false;
    let rafId = 0;
    let initTimerId: number | null = null;
    let holdTimerId: number | null = null;

    const clearScheduledWork = () => {
      cancelled = true;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (initTimerId !== null) {
        window.clearTimeout(initTimerId);
        initTimerId = null;
      }
      if (holdTimerId !== null) {
        window.clearTimeout(holdTimerId);
        holdTimerId = null;
      }
      if (!finished) {
        setCycleAnim((prev) =>
          prev && prev.nonce === activeNonce
            ? {
                ...prev,
                phase: 'done',
                value: autoReturnToZero ? 0 : targetVal,
              }
            : prev,
        );
      }
    };

    const startReturnToZero = () => {
      if (cancelled) return;
      const safeReturnMs = Math.max(100, returnDurationMs);

      if (!canAnimateFrames || targetVal <= 0) {
        finished = true;
        setCycleAnim({
          nonce: activeNonce,
          autoReturn: autoReturnToZero,
          targetVal,
          phase: 'done',
          value: 0,
        });
        return;
      }

      const returnStartedAt = performance.now();
      const stepReturn = (now: number) => {
        if (cancelled) return;
        const elapsed = now - returnStartedAt;
        const progress = Math.min(1, elapsed / safeReturnMs);
        const eased = easeInOutCubic(progress);
        if (progress < 1) {
          setCycleAnim({
            nonce: activeNonce,
            autoReturn: autoReturnToZero,
            targetVal,
            phase: 'returning',
            value: Math.max(0, targetVal * (1 - eased)),
          });
          rafId = window.requestAnimationFrame(stepReturn);
        } else {
          finished = true;
          setCycleAnim({
            nonce: activeNonce,
            autoReturn: autoReturnToZero,
            targetVal,
            phase: 'done',
            value: 0,
          });
        }
      };

      setCycleAnim({
        nonce: activeNonce,
        autoReturn: autoReturnToZero,
        targetVal,
        phase: 'returning',
        value: targetVal,
      });
      rafId = window.requestAnimationFrame(stepReturn);
    };

    const enterHoldPhase = () => {
      if (cancelled) return;
      if (!autoReturnToZero) {
        finished = true;
        setCycleAnim({
          nonce: activeNonce,
          autoReturn: false,
          targetVal,
          phase: 'done',
          value: targetVal,
        });
        return;
      }

      setCycleAnim({
        nonce: activeNonce,
        autoReturn: true,
        targetVal,
        phase: 'holding',
        value: targetVal,
      });
      holdTimerId = window.setTimeout(
        startReturnToZero,
        Math.max(0, resultHoldDurationMs),
      );
    };

    if (!canAnimateFrames || targetVal <= 0) {
      if (!autoReturnToZero) {
        return;
      }
      initTimerId = window.setTimeout(() => {
        initTimerId = null;
        enterHoldPhase();
      }, 0);
      return clearScheduledWork;
    }

    const activeRampMs = autoReturnToZero
      ? resolveProportionalRampMs(targetVal, targetSeconds, rampUpDurationMs)
      : STATIC_SWEEP_DURATION_MS;
    const sweepStartedAt = performance.now();

    const stepSweep = (now: number) => {
      if (cancelled) return;
      const elapsed = now - sweepStartedAt;
      const progress = Math.min(1, elapsed / activeRampMs);
      const eased = easeOutCubic(progress);
      if (progress < 1) {
        setCycleAnim({
          nonce: activeNonce,
          autoReturn: autoReturnToZero,
          targetVal,
          phase: 'sweeping',
          value: targetVal * eased,
        });
        rafId = window.requestAnimationFrame(stepSweep);
      } else {
        enterHoldPhase();
      }
    };

    rafId = window.requestAnimationFrame(stepSweep);
    return clearScheduledWork;
  }, [
    autoReturnToZero,
    numericValue,
    rampUpDurationMs,
    resultHoldDurationMs,
    returnDurationMs,
    sweepNonce,
    targetSeconds,
  ]);

  const activeAnim =
    cycleAnim !== null &&
    cycleAnim.nonce === sweepNonce &&
    cycleAnim.autoReturn === autoReturnToZero &&
    cycleAnim.targetVal === (numericValue ?? 0)
      ? cycleAnim
      : null;

  const phase: UvGaugePhase = autoReturnToZero
    ? activeAnim && activeAnim.phase !== 'done'
      ? activeAnim.phase
      : 'standby'
    : activeAnim && activeAnim.phase === 'sweeping'
      ? 'sweeping'
      : 'static';

  const isStandby = phase === 'standby';

  const animatedValue = isStandby
    ? 0
    : activeAnim && activeAnim.phase !== 'done'
      ? activeAnim.value
      : (numericValue ?? 0);

  const effectiveStatus: UvGaugeStatus = isStandby ? 'idle' : status;

  const scaleMax = useMemo(
    () => resolveScaleMax(numericValue, targetSeconds),
    [numericValue, targetSeconds],
  );

  const clampedValue = Math.max(0, Math.min(scaleMax, animatedValue));
  const ratio = scaleMax > 0 ? clampedValue / scaleMax : 0;
  const activeAngle = START_ANGLE_DEG + ratio * SWEEP_SPAN_DEG;

  const cx = 140;
  const cy = 128;
  const radius = 98;
  const isCompact = size === 'compact';
  const strokeWidth = isCompact ? 15 : 18;

  const trackPath = useMemo(
    () =>
      describeArcPath(
        cx,
        cy,
        radius,
        START_ANGLE_DEG,
        START_ANGLE_DEG + SWEEP_SPAN_DEG,
      ),
    [],
  );

  const activePath =
    !isStandby && numericValue !== null && ratio > 0.002
      ? describeArcPath(cx, cy, radius, START_ANGLE_DEG, activeAngle)
      : null;

  // Clean inside scale stops (e.g., 0, 1, 2, 3, 4, 5) matching Ookla's uncluttered inner dial numerals
  const scaleStops = useMemo(() => {
    const count = 5;
    return Array.from({ length: count + 1 }, (_, i) => {
      const fraction = i / count;
      return {
        value: Math.round(fraction * scaleMax * 10) / 10,
        angle: START_ANGLE_DEG + fraction * SWEEP_SPAN_DEG,
      };
    });
  }, [scaleMax]);

  // Ookla's iconic floating tapered light-beam needle (no center bolt dot!)
  const needleOuterRadius = radius - strokeWidth / 2 - 8;
  const needleInnerRadius = 18;
  const needleTipLeft = polarToCartesian(
    cx,
    cy,
    needleOuterRadius,
    activeAngle - 1.6,
  );
  const needleTipRight = polarToCartesian(
    cx,
    cy,
    needleOuterRadius,
    activeAngle + 1.6,
  );
  const needleBaseLeft = polarToCartesian(
    cx,
    cy,
    needleInnerRadius,
    activeAngle - 14,
  );
  const needleBaseRight = polarToCartesian(
    cx,
    cy,
    needleInnerRadius,
    activeAngle + 14,
  );
  const needleGradStart = polarToCartesian(
    cx,
    cy,
    needleInnerRadius,
    activeAngle,
  );
  const needleGradEnd = polarToCartesian(
    cx,
    cy,
    needleOuterRadius,
    activeAngle,
  );

  // Subtle trailing glow wedge behind the leading needle edge (Ookla signature touch)
  const trailSpan = Math.min(28, ratio * SWEEP_SPAN_DEG);
  const trailStartAngle = activeAngle - trailSpan;
  const trailOuterStart = polarToCartesian(
    cx,
    cy,
    radius - strokeWidth / 2 - 2,
    trailStartAngle,
  );
  const trailOuterEnd = polarToCartesian(
    cx,
    cy,
    radius - strokeWidth / 2 - 2,
    activeAngle,
  );
  const trailPath =
    !isStandby && numericValue !== null && trailSpan > 2
      ? `M ${cx} ${cy} L ${trailOuterStart.x.toFixed(2)} ${trailOuterStart.y.toFixed(2)} A ${radius - strokeWidth / 2 - 2} ${radius - strokeWidth / 2 - 2} 0 0 1 ${trailOuterEnd.x.toFixed(2)} ${trailOuterEnd.y.toFixed(2)} Z`
      : null;

  const statusMeta =
    effectiveStatus === 'completed'
      ? {
          defaultLabel: 'Uninterrupted',
          dotBg: 'bg-sky-500 dark:bg-[#00D4FF]',
          textColor: 'text-sky-700 dark:text-[#3EE6A0]',
          themeVars:
            '[--ookla-arc-start:#0284c7] [--ookla-arc-mid:#00b4d8] [--ookla-arc-end:#10b981] dark:[--ookla-arc-start:#00d4ff] dark:[--ookla-arc-mid:#1fe0ff] dark:[--ookla-arc-end:#3ee6a0] [--ookla-needle:#0f172a] dark:[--ookla-needle:#ffffff] [--ookla-trail:#06b6d4] dark:[--ookla-trail:#00d4ff]',
        }
      : effectiveStatus === 'average'
        ? {
            defaultLabel: 'Average UV Run',
            dotBg: 'bg-violet-600 dark:bg-[#A864FF]',
            textColor: 'text-violet-700 dark:text-[#D66EFB]',
            themeVars:
              '[--ookla-arc-start:#6d28d9] [--ookla-arc-mid:#9333ea] [--ookla-arc-end:#c026d3] dark:[--ookla-arc-start:#7b3fe4] dark:[--ookla-arc-mid:#a864ff] dark:[--ookla-arc-end:#d66efb] [--ookla-needle:#0f172a] dark:[--ookla-needle:#ffffff] [--ookla-trail:#9333ea] dark:[--ookla-trail:#bf71ff]',
          }
        : effectiveStatus === 'interrupted'
          ? {
              defaultLabel: 'Interrupted',
              dotBg: 'bg-amber-500 dark:bg-[#FFD233]',
              textColor: 'text-amber-700 dark:text-[#FFD233]',
              themeVars:
                '[--ookla-arc-start:#d97706] [--ookla-arc-mid:#f59e0b] [--ookla-arc-end:#e11d48] dark:[--ookla-arc-start:#ffd233] dark:[--ookla-arc-mid:#f59e0b] dark:[--ookla-arc-end:#f43f5e] [--ookla-needle:#0f172a] dark:[--ookla-needle:#ffffff] [--ookla-trail:#f59e0b] dark:[--ookla-trail:#ffd233]',
            }
          : {
              defaultLabel: 'Waiting for Next Flush',
              dotBg: 'bg-slate-400 dark:bg-slate-500',
              textColor: 'text-slate-500 dark:text-[#9193A8]',
              themeVars:
                '[--ookla-arc-start:#94a3b8] [--ookla-arc-mid:#94a3b8] [--ookla-arc-end:#64748b] dark:[--ookla-arc-start:#3b3e5c] dark:[--ookla-arc-mid:#4b4f73] dark:[--ookla-arc-end:#64688f] [--ookla-needle:#64748b] dark:[--ookla-needle:#9193a8] [--ookla-trail:#94a3b8] dark:[--ookla-trail:#4b4f73]',
            };

  const resolvedStatusLabel = isStandby
    ? (standbyLabel ??
      (numericValue !== null ? 'Standby · Ready' : 'Waiting for Next Flush'))
    : (statusLabel ?? statusMeta.defaultLabel);
  const resolvedSublabel = isStandby ? (standbySublabel ?? sublabel) : sublabel;
  const formattedSeconds =
    !isStandby && numericValue !== null ? clampedValue.toFixed(1) : '0.0';

  const showArrivalBadge =
    justArrived &&
    (!autoReturnToZero || phase === 'sweeping' || phase === 'holding');

  const arrivalPillClasses =
    effectiveStatus === 'interrupted'
      ? 'bg-amber-500/15 text-amber-700 dark:bg-[#FFD233]/15 dark:text-[#FFD233]'
      : 'bg-sky-500/10 text-sky-700 dark:bg-[#00D4FF]/15 dark:text-[#3EE6A0]';
  const arrivalDotClasses =
    effectiveStatus === 'interrupted'
      ? 'bg-amber-600 dark:bg-[#FFD233]'
      : 'bg-sky-600 dark:bg-[#3EE6A0]';

  const ariaSummary = isStandby
    ? numericValue !== null
      ? `UV Light Meter: ${resolvedStatusLabel} at 0.0 seconds.${resolvedSublabel ? ` ${resolvedSublabel}` : ''}`
      : `UV Light Meter: ${resolvedStatusLabel}`
    : numericValue !== null
      ? `UV Light Time: ${numericValue.toFixed(1)} seconds out of ${targetSeconds} second target, ${resolvedStatusLabel}`
      : 'UV Light Time: Waiting for next flush';

  return (
    <div
      data-testid="uv-speedometer-gauge"
      data-status={effectiveStatus}
      data-phase={phase}
      role="img"
      aria-label={ariaSummary}
      className={`relative flex flex-col items-center justify-center ${statusMeta.themeVars} ${className}`}
    >
      {/* Optional Live Arrival Pill (reserve vertical space in auto-return mode so dial never jumps) */}
      {(showArrivalBadge || autoReturnToZero) && (
        <div className="mb-1 flex min-h-[22px] items-center justify-center">
          {showArrivalBadge && (
            <span
              data-testid="uv-just-arrived-badge"
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${arrivalPillClasses}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${arrivalDotClasses}`}
                aria-hidden="true"
              />
              {justArrivedLabel || 'Just finished'}
            </span>
          )}
        </div>
      )}

      {/* Open Ookla 268° Flat-Capped Horseshoe Speedometer */}
      <div
        className={`relative flex items-center justify-center ${
          isCompact ? 'w-[190px]' : 'w-full max-w-[264px]'
        }`}
      >
        <svg
          viewBox="0 0 280 236"
          className="h-auto w-full overflow-visible select-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id={`ookla-arc-${uid}`}
              x1="10%"
              y1="90%"
              x2="90%"
              y2="10%"
            >
              <stop offset="0%" style={{ stopColor: 'var(--ookla-arc-start)' }} />
              <stop offset="55%" style={{ stopColor: 'var(--ookla-arc-mid)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--ookla-arc-end)' }} />
            </linearGradient>

            <linearGradient
              id={`ookla-needle-${uid}`}
              x1={needleGradStart.x}
              y1={needleGradStart.y}
              x2={needleGradEnd.x}
              y2={needleGradEnd.y}
              gradientUnits="userSpaceOnUse"
            >
              <stop
                offset="0%"
                style={{ stopColor: 'var(--ookla-needle)', stopOpacity: 0 }}
              />
              <stop
                offset="35%"
                style={{ stopColor: 'var(--ookla-needle)', stopOpacity: 0.4 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: 'var(--ookla-needle)', stopOpacity: 0.96 }}
              />
            </linearGradient>

            <radialGradient
              id={`ookla-trail-${uid}`}
              cx="50%"
              cy="50%"
              r="50%"
            >
              <stop
                offset="20%"
                style={{ stopColor: 'var(--ookla-trail)', stopOpacity: 0 }}
              />
              <stop
                offset="100%"
                style={{ stopColor: 'var(--ookla-trail)', stopOpacity: 0.16 }}
              />
            </radialGradient>

            <filter
              id={`ookla-glow-${uid}`}
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Inactive Horseshoe Track (Flat-Capped like Real Ookla) */}
          <path
            d={trackPath}
            fill="none"
            className="stroke-slate-200 dark:stroke-[#23253B]"
            strokeWidth={strokeWidth}
            strokeLinecap="butt"
          />

          {/* Soft Translucent Sweep Trail Behind Needle */}
          {trailPath && (
            <path d={trailPath} fill={`url(#ookla-trail-${uid})`} />
          )}

          {/* Active Luminous Flat-Capped Horseshoe Sweep */}
          {activePath && (
            <path
              d={activePath}
              fill="none"
              stroke={`url(#ookla-arc-${uid})`}
              strokeWidth={strokeWidth}
              strokeLinecap="butt"
              filter={`url(#ookla-glow-${uid})`}
            />
          )}

          {/* Clean Inside Scale Numerals (No Busy Tick Sticks) */}
          {scaleStops.map((stop, idx) => {
            const labelPos = polarToCartesian(
              cx,
              cy,
              radius - strokeWidth / 2 - 17,
              stop.angle,
            );
            const reached =
              !isStandby &&
              numericValue !== null &&
              clampedValue + 0.05 >= stop.value;

            return (
              <text
                key={idx}
                x={labelPos.x}
                y={labelPos.y + 4}
                textAnchor="middle"
                className={`font-sans font-medium ${
                  isCompact ? 'text-[10px]' : 'text-[11px]'
                } ${
                  reached
                    ? 'fill-slate-800 dark:fill-white'
                    : 'fill-slate-400 dark:fill-[#6F728E]'
                }`}
              >
                {stop.value}
                {idx === scaleStops.length - 1 ? 's' : ''}
              </text>
            );
          })}

          {/* Floating Tapered Light-Beam Needle (Fades to Open Center — No Bolt) */}
          <polygon
            points={`${needleBaseLeft.x.toFixed(2)},${needleBaseLeft.y.toFixed(2)} ${needleTipLeft.x.toFixed(2)},${needleTipLeft.y.toFixed(2)} ${needleTipRight.x.toFixed(2)},${needleTipRight.y.toFixed(2)} ${needleBaseRight.x.toFixed(2)},${needleBaseRight.y.toFixed(2)}`}
            fill={`url(#ookla-needle-${uid})`}
          />
        </svg>

        {/* Slender Ookla Numeric Readout in Open Bottom Gap */}
        <div
          className={`pointer-events-none absolute inset-x-0 flex flex-col items-center text-center ${
            isCompact ? 'bottom-1' : 'bottom-1.5'
          }`}
        >
          <span
            data-testid="uv-gauge-value"
            className={`font-light tracking-tight tabular-nums text-slate-900 dark:text-white ${
              isCompact ? 'text-3xl leading-none' : 'text-[42px] leading-none'
            }`}
          >
            {formattedSeconds}
          </span>
          <div className="mt-1 flex items-center gap-1.5">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${statusMeta.dotBg}`}
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-slate-500 dark:text-[#9193A8]">
              sec
            </span>
          </div>
        </div>
      </div>

      {/* Clean Outcome Label + Optional Sublabel */}
      <div className="mt-1 flex flex-col items-center text-center">
        <span
          data-testid="uv-gauge-status"
          className={`text-xs font-semibold ${statusMeta.textColor}`}
        >
          {resolvedStatusLabel}
        </span>
        {resolvedSublabel && (
          <p
            data-testid="uv-gauge-sublabel"
            className={`mt-0.5 text-[11px] ${
              isStandby && status === 'interrupted'
                ? 'font-medium text-amber-700 dark:text-amber-300'
                : 'text-slate-500 dark:text-[#8A8D9E]'
            }`}
          >
            {resolvedSublabel}
          </p>
        )}
      </div>
    </div>
  );
}
