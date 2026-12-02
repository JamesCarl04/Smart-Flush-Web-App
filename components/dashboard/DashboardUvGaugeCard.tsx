'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Gauge,
  Info,
  RefreshCw,
} from 'lucide-react';
import { useUvCycleAnalytics } from '@/hooks/useUvCycleAnalytics';
import {
  UvSpeedometerGauge,
  type UvGaugeStatus,
} from '@/components/analytics/UvSpeedometerGauge';
import { formatUvDuration, toPhtIsoDate } from '@/lib/uv-cycle-analytics';

function formatFriendlyClock(phtTime: string): string {
  const [hhRaw, mmRaw, ssRaw] = phtTime.split(':');
  const hh = Number(hhRaw);
  if (!Number.isFinite(hh) || !mmRaw || !ssRaw) return phtTime;
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hour12}:${mmRaw}:${ssRaw} ${suffix}`;
}

export function DashboardUvGaugeCard() {
  const [todayPht] = useState<string>(() => toPhtIsoDate());

  const {
    data,
    loading,
    refreshing,
    degraded,
    latestCycle,
    justArrivedCycleId,
    liveSweepNonce,
    refreshNow,
  } = useUvCycleAnalytics({
    period: 'day',
    anchorDate: todayPht,
    granularity: 'hour',
    hourFilter: null,
  });

  const todayCount = data?.totals.today ?? 0;
  const todayCompleted = data?.totals.periodCompleted ?? 0;
  const todayInterrupted = data?.totals.periodInterrupted ?? 0;
  const todayDurationSeconds = data?.totals.todayDurationSeconds ?? 0;

  const gaugeStatus: UvGaugeStatus = !latestCycle
    ? 'idle'
    : latestCycle.completed
      ? 'completed'
      : 'interrupted';

  const isJustArrived =
    Boolean(justArrivedCycleId) &&
    Boolean(latestCycle) &&
    latestCycle?.id === justArrivedCycleId;

  const justArrivedLabel =
    isJustArrived && latestCycle
      ? `Just finished · ${latestCycle.duration.toFixed(1)}s`
      : undefined;

  const bottomAccentClass =
    gaugeStatus === 'interrupted'
      ? 'from-amber-500 to-rose-500 dark:from-[#FFD233] dark:to-[#F43F5E]'
      : 'from-sky-500 via-cyan-500 to-emerald-500 dark:from-[#00D4FF] dark:via-[#1FE0FF] dark:to-[#3EE6A0]';

  return (
    <section
      aria-label="Live UV Cleaning Meter"
      className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-[#262840] dark:bg-[#1B1D30]"
    >
      {/* Top Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3 dark:border-[#23253B] sm:px-6">
        <div className="flex items-center gap-2">
          <Gauge
            className="h-4 w-4 text-sky-600 dark:text-[#00D4FF]"
            aria-hidden="true"
          />
          <h2 className="text-xs font-bold tracking-wider uppercase text-slate-900 dark:text-white">
            Live UV Cleaning Meter
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshNow}
            disabled={refreshing}
            aria-label="Refresh live UV meter"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-60 dark:border-[#2E304A] dark:bg-[#141526] dark:text-slate-200 dark:hover:bg-[#25273E]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <Link
            href="/analytics#uv-cleaning-activity"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:bg-[#00D4FF] dark:text-[#141526] dark:hover:bg-[#33DFFF]"
          >
            <span>View Full UV History</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Optional Plain-English Local Backup Notice */}
      {degraded && (
        <div className="flex items-center gap-2 border-b border-amber-200/80 bg-amber-50/90 px-5 py-1.5 text-[11px] text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200 sm:px-6">
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Showing saved backup from this computer while Firebase’s daily limit resets.
          </span>
        </div>
      )}

      {/* Open Unified Ookla Stage */}
      <div className="px-5 py-5 sm:px-6">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          {/* Left: Open Ookla Metrics + Colored-Dot Row + Unit/Status */}
          <div className="flex flex-col justify-between gap-4 md:col-span-7 lg:col-span-8">
            <div className="grid grid-cols-2 gap-6 sm:gap-10">
              {/* Primary Cyan Stat: Today's Cleanings */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/15 text-sky-600 dark:bg-[#00D4FF]/20 dark:text-[#00D4FF]">
                    <ArrowDown className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-white">
                    Today’s Cleanings
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-[#8A8D9E]">
                    runs
                  </span>
                </div>
                {loading && !data ? (
                  <div className="mt-2 h-10 w-16 animate-pulse rounded bg-slate-200 dark:bg-[#2A2C44]" />
                ) : (
                  <p className="mt-1 text-4xl font-light tracking-tight tabular-nums text-slate-900 dark:text-white">
                    {todayCount.toLocaleString()}
                  </p>
                )}
              </div>

              {/* Secondary Purple Stat: Last UV Run */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-violet-500/15 text-violet-600 dark:bg-[#A864FF]/20 dark:text-[#A864FF]">
                    <ArrowUp className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-white">
                    Last UV Run
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-[#8A8D9E]">
                    sec
                  </span>
                </div>
                {loading && !data ? (
                  <div className="mt-2 h-10 w-16 animate-pulse rounded bg-slate-200 dark:bg-[#2A2C44]" />
                ) : (
                  <p className="mt-1 text-4xl font-light tracking-tight tabular-nums text-slate-900 dark:text-white">
                    {latestCycle ? latestCycle.duration.toFixed(1) : '—'}
                  </p>
                )}
              </div>
            </div>

            {/* Inline Colored-Dot Strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-slate-200/70 pt-2.5 text-xs dark:border-[#2A2C44]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 dark:bg-[#3EE6A0]" />
                <span className="text-slate-500 dark:text-[#8A8D9E]">
                  Uninterrupted
                </span>
                <strong className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {todayCompleted}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400 dark:bg-[#FFD233]" />
                <span className="text-slate-500 dark:text-[#8A8D9E]">
                  Interrupted
                </span>
                <strong className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {todayInterrupted}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-violet-500 dark:bg-[#A864FF]" />
                <span className="text-slate-500 dark:text-[#8A8D9E]">
                  Total UV Time
                </span>
                <strong className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatUvDuration(todayDurationSeconds)}
                </strong>
              </span>
            </div>
          </div>

          {/* Right: Compact Open Ookla Horseshoe Gauge */}
          <div className="flex items-center justify-center md:col-span-5 lg:col-span-4">
            <UvSpeedometerGauge
              durationSeconds={latestCycle ? latestCycle.duration : null}
              targetSeconds={5}
              status={gaugeStatus}
              sublabel={
                latestCycle
                  ? `Last run at ${formatFriendlyClock(latestCycle.phtTime)}`
                  : 'Target: 5 seconds'
              }
              sweepNonce={liveSweepNonce}
              justArrived={isJustArrived}
              justArrivedLabel={justArrivedLabel}
              size="compact"
            />
          </div>
        </div>
      </div>

      {/* Signature Ookla Thin Bottom Accent Line */}
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r ${bottomAccentClass}`}
      />
    </section>
  );
}
