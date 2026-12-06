'use client';

import { useId, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Gauge,
  RefreshCw,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  X,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  ArrowDown,
  ArrowUp,
  Info,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUvCycleAnalytics } from '@/hooks/useUvCycleAnalytics';
import {
  UvSpeedometerGauge,
  type UvGaugeStatus,
} from '@/components/analytics/UvSpeedometerGauge';
import {
  formatMonthDayLabel,
  formatShortCalendarDate,
  formatUvDuration,
  toPhtIsoDate,
  type UvCycleSeriesPoint,
  type UvDayGranularity,
  type UvPeriod,
} from '@/lib/uv-cycle-analytics';

const OOKLA_CYAN = '#00C2E8';
const OOKLA_MINT = '#10B981';
const OOKLA_PURPLE = '#A864FF';
const OOKLA_ROSE = '#F43F5E';
const GRID_COLOR = 'rgba(148, 163, 184, 0.14)';

function shiftIsoDate(isoDate: string, period: UvPeriod, delta: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (period === 'day') {
    const dt = new Date(Date.UTC(y, m - 1, d + delta));
    return dt.toISOString().slice(0, 10);
  }
  if (period === 'week') {
    const dt = new Date(Date.UTC(y, m - 1, d + delta * 7));
    return dt.toISOString().slice(0, 10);
  }
  if (period === 'month') {
    const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
    return dt.toISOString().slice(0, 10);
  }
  const dt = new Date(Date.UTC(y + delta, m - 1, 1));
  return dt.toISOString().slice(0, 10);
}

function formatPlainReason(reason: string | null | undefined): string {
  if (!reason) return '';
  return reason.replace(/_/g, ' ');
}

function formatFriendlyClock(phtTime: string): string {
  const [hhRaw, mmRaw, ssRaw] = phtTime.split(':');
  const hh = Number(hhRaw);
  if (!Number.isFinite(hh) || !mmRaw || !ssRaw) return phtTime;
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${hour12}:${mmRaw}:${ssRaw} ${suffix}`;
}

/** Tiny real-data sparkline matching Ookla's mini waves directly beneath Download/Upload numbers. */
function OoklaMiniSparkline({
  values,
  strokeClass,
  fillId,
  gradientColor,
}: {
  values: number[];
  strokeClass: string;
  fillId: string;
  gradientColor: string;
}) {
  const safeValues = values.length >= 2 ? values : [0, ...values, 0];
  const maxVal = Math.max(...safeValues, 1);
  const width = 128;
  const height = 24;
  const stepX = width / Math.max(safeValues.length - 1, 1);

  const points = safeValues.map((v, idx) => {
    const x = idx * stepX;
    const y = height - 3 - (Math.max(0, v) / maxVal) * (height - 6);
    return { x, y };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mt-1.5 h-6 w-32 overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={fillId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={gradientColor} stopOpacity="0.28" />
          <stop offset="100%" stopColor={gradientColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${fillId})`} />
      <path
        d={linePath}
        fill="none"
        className={strokeClass}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface UvTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: UvCycleSeriesPoint;
  }>;
  period: UvPeriod;
  granularity: UvDayGranularity;
}

function UvCycleAreaTooltip({
  active,
  payload,
  period,
  granularity,
}: UvTooltipProps) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  const isExactSecond = period === 'day' && granularity === 'second';

  return (
    <div className="min-w-[210px] max-w-[280px] rounded-xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-md dark:border-[#2E304A] dark:bg-[#1D1E30]/95">
      <p className="mb-1.5 border-b border-slate-100 pb-1 text-[11px] font-semibold tracking-wide text-slate-600 dark:border-[#2E304A] dark:text-[#9193A8]">
        {point.tooltipTitle}
      </p>

      {isExactSecond ? (
        <div className="space-y-1 text-xs">
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-[#9193A8]">Run Number</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
              #{point.cumulativeCount ?? point.count}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-[#9193A8]">UV Light Time</span>
            <span className="font-mono font-semibold tabular-nums text-sky-700 dark:text-[#00D4FF]">
              {point.eventDurationSeconds ?? point.avgDurationSeconds}s
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 dark:text-[#9193A8]">Result</span>
            <span
              className={`font-semibold ${
                point.reason
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-[#3EE6A0]'
              }`}
            >
              {point.reason
                ? `Interrupted (${formatPlainReason(point.reason)})`
                : 'Uninterrupted'}
            </span>
          </div>
          {point.deviceId && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-600 dark:text-[#9193A8]">Unit</span>
              <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
                {point.deviceId}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-1 text-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500 dark:bg-[#00D4FF]" />
              <span className="text-slate-600 dark:text-[#9193A8]">Total Runs</span>
            </div>
            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
              {point.count.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 dark:bg-[#3EE6A0]" />
              <span className="text-slate-600 dark:text-[#9193A8]">Uninterrupted</span>
            </div>
            <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-[#3EE6A0]">
              {point.completed.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              <span className="text-slate-600 dark:text-[#9193A8]">Interrupted</span>
            </div>
            <span className="font-mono font-semibold tabular-nums text-rose-600 dark:text-rose-400">
              {point.interrupted.toLocaleString()}
            </span>
          </div>

          {point.count > 0 && (
            <div className="space-y-1 border-t border-slate-100 pt-1 dark:border-[#2E304A]">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-[#9193A8]">Total UV Time</span>
                <span className="font-mono font-semibold tabular-nums text-sky-700 dark:text-[#00D4FF]">
                  {formatUvDuration(point.totalDurationSeconds, {
                    includeRawSeconds: true,
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500 dark:text-[#9193A8]">Average Run</span>
                <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-white">
                  {point.avgDurationSeconds.toFixed(1)}s
                </span>
              </div>
            </div>
          )}

          {point.exactTimes && point.exactTimes.length > 0 && (
            <div className="mt-1.5 border-t border-slate-100 pt-1.5 dark:border-[#2E304A]">
              <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#7D809B]">
                Exact Times
              </p>
              <p className="font-mono text-[11px] leading-relaxed text-slate-700 dark:text-slate-200">
                {point.exactTimes.slice(0, 5).join(', ')}
                {point.count > 5 ? ` (+${point.count - 5} more)` : ''}
              </p>
            </div>
          )}

          {(period === 'week' ||
            period === 'month' ||
            period === 'year' ||
            (period === 'day' && granularity === 'hour' && point.count > 0)) && (
            <p className="pt-1 text-[10px] font-medium text-sky-600 dark:text-[#00D4FF]">
              Click point to look closer
            </p>
          )}
        </div>
      )}
    </div>
  );
}

interface UvCycleAnalyticsCardProps {
  className?: string;
}

export function UvCycleAnalyticsCard({
  className = '',
}: UvCycleAnalyticsCardProps) {
  const chartUid = useId().replace(/:/g, '');
  const { user } = useAuth();
  const [period, setPeriod] = useState<UvPeriod>('day');
  const [anchorDate, setAnchorDate] = useState<string>(() => toPhtIsoDate());
  const [granularity, setGranularity] = useState<UvDayGranularity>('hour');
  const [hourFilter, setHourFilter] = useState<number | null>(null);
  const [showLogs, setShowLogs] = useState(true);
  const [timeSearch, setTimeSearch] = useState('');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportingFormat, setExportingFormat] = useState<'csv' | 'pdf' | null>(
    null,
  );
  const [exportError, setExportError] = useState<string | null>(null);

  const {
    data,
    loading,
    refreshing,
    degraded,
    error,
    isLiveToday,
    todayPht,
    deviceOnline,
    latestCycle,
    justArrivedCycleId,
    liveSweepNonce,
    refreshNow,
  } = useUvCycleAnalytics({
    period,
    anchorDate,
    granularity,
    hourFilter,
  });

  const series = useMemo(() => data?.series ?? [], [data?.series]);
  const hasInterrupted = useMemo(
    () => series.some((pt) => pt.interrupted > 0),
    [series],
  );
  const isExactSecond = period === 'day' && granularity === 'second';

  const countSparkValues = useMemo(
    () => series.slice(-16).map((pt) => pt.count),
    [series],
  );
  const durationSparkValues = useMemo(
    () => series.slice(-16).map((pt) => pt.avgDurationSeconds),
    [series],
  );

  const filteredLogs = useMemo(() => {
    const logs = data?.logs ?? [];
    const q = timeSearch.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (log) =>
        log.phtTime.toLowerCase().includes(q) ||
        log.phtDate.toLowerCase().includes(q) ||
        log.deviceId.toLowerCase().includes(q) ||
        log.id.toLowerCase().includes(q),
    );
  }, [data?.logs, timeSearch]);

  const handlePeriodChange = (nextPeriod: UvPeriod) => {
    setPeriod(nextPeriod);
    if (nextPeriod !== 'day') {
      setHourFilter(null);
    }
  };

  const handleDateChange = (nextDate: string) => {
    if (!nextDate) return;
    setAnchorDate(nextDate);
    setHourFilter(null);
  };

  const handleJumpToday = () => {
    setAnchorDate(todayPht);
    setHourFilter(null);
  };

  const exportFromDate = data?.meta.fromDate ?? anchorDate;
  const exportToDate = data?.meta.toDate ?? anchorDate;
  const reportsPageHref = `/reports?type=uv_cycles&from=${encodeURIComponent(exportFromDate)}&to=${encodeURIComponent(exportToDate)}&granularity=${encodeURIComponent(granularity)}`;

  const handleQuickExport = async (format: 'csv' | 'pdf') => {
    if (!user || typeof user.getIdToken !== 'function') {
      setExportError('Sign in to download UV cleaning reports.');
      return;
    }
    setExportMenuOpen(false);
    setExportingFormat(format);
    setExportError(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: 'uv_cycles',
          from: exportFromDate,
          to: exportToDate,
          format,
          ...(period === 'day' ? { granularity } : {}),
          ...(period === 'day' && hourFilter !== null ? { hour: hourFilter } : {}),
        }),
      });
      if (!res.ok) {
        let message = `Could not download UV report (${res.status})`;
        try {
          const errBody = (await res.json()) as { error?: string };
          if (errBody?.error) message = errBody.error;
        } catch {
          // keep fallback status message
        }
        throw new Error(message);
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      const disposition = res.headers.get('Content-Disposition');
      let filename = `smart-flush-uv-cycles-${exportFromDate}-${exportToDate}.${format}`;
      if (disposition && disposition.includes('filename=')) {
        filename = disposition.split('filename=')[1].replace(/"/g, '');
      }
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setExportError(
        err instanceof Error ? err.message : 'Could not download UV report',
      );
    } finally {
      setExportingFormat(null);
    }
  };

  const handleChartPointClick = (chartState: {
    activeTooltipIndex?: number | string | null;
  }) => {
    const rawIdx = chartState?.activeTooltipIndex;
    const idx = typeof rawIdx === 'number' ? rawIdx : Number(rawIdx);
    if (!Number.isInteger(idx) || idx < 0 || idx >= series.length) return;
    const pt = series[idx];
    if (!pt) return;

    if (period === 'year' && pt.drillDate) {
      setAnchorDate(pt.drillDate);
      setPeriod('month');
      setHourFilter(null);
      return;
    }

    if ((period === 'month' || period === 'week') && pt.drillDate) {
      setAnchorDate(pt.drillDate);
      setPeriod('day');
      setGranularity('hour');
      setHourFilter(null);
      return;
    }

    if (
      period === 'day' &&
      granularity === 'hour' &&
      typeof pt.drillHour === 'number'
    ) {
      setHourFilter(pt.drillHour);
      setGranularity(pt.count > 0 ? 'second' : 'minute');
    }
  };

  const weekRangeSubtext = data?.meta
    ? `${formatMonthDayLabel(data.meta.weekFrom)} – ${formatMonthDayLabel(data.meta.weekTo)}`
    : 'Mon – Sun';

  const isDayMode = period === 'day';
  const periodTotal = data?.totals.periodTotal ?? 0;
  const periodCompleted = data?.totals.periodCompleted ?? 0;
  const periodInterrupted = data?.totals.periodInterrupted ?? 0;
  const avgDuration = data?.totals.avgDurationSeconds ?? null;

  // Authentic Ookla dual-color gauge mode:
  // Cyan->Mint on Day view (Latest UV Run), Purple->Magenta on Week/Month/Year (Average UV Run), Amber->Rose on Stopped Early
  const gaugeDuration: number | null = isDayMode
    ? latestCycle
      ? latestCycle.duration
      : null
    : avgDuration;

  const gaugeStatus: UvGaugeStatus = isDayMode
    ? !latestCycle
      ? 'idle'
      : latestCycle.completed
        ? 'completed'
        : 'interrupted'
    : periodTotal === 0 || avgDuration === null
      ? 'idle'
      : periodInterrupted > 0 && avgDuration < 4.5
        ? 'interrupted'
        : 'average';

  const gaugeStatusLabel = isDayMode
    ? !latestCycle
      ? 'Waiting for Next Flush'
      : latestCycle.completed
        ? 'Uninterrupted'
        : 'Interrupted'
    : periodTotal === 0
      ? 'No Cleanings Yet'
      : 'Average UV Run';

  const gaugeSublabel = isDayMode
    ? latestCycle
      ? `Last run at ${formatFriendlyClock(latestCycle.phtTime)}`
      : 'Target: 5 seconds per flush'
    : periodTotal > 0
      ? `Across ${periodTotal.toLocaleString()} ${periodTotal === 1 ? 'run' : 'runs'}`
      : 'Pick another date to view past runs';

  const isLatestJustArrived =
    Boolean(justArrivedCycleId) &&
    Boolean(latestCycle) &&
    latestCycle?.id === justArrivedCycleId;

  const justArrivedLabel =
    isLatestJustArrived && latestCycle
      ? latestCycle.completed
        ? `Just finished · ${latestCycle.duration.toFixed(1)}s`
        : `Interrupted · ${latestCycle.duration.toFixed(1)}s`
      : undefined;

  const standbyLabel = latestCycle
    ? 'Standby · Ready'
    : 'Waiting for Next Flush';

  const standbySublabel = latestCycle
    ? `Last run: ${latestCycle.duration.toFixed(1)}s ${
        latestCycle.completed
          ? 'Uninterrupted'
          : `Interrupted${latestCycle.reason ? ` (${formatPlainReason(latestCycle.reason)})` : ''}`
      } · ${formatFriendlyClock(latestCycle.phtTime)}`
    : 'Target: 5 seconds per flush';

  const bottomAccentClass =
    gaugeStatus === 'average'
      ? 'from-violet-600 via-purple-500 to-fuchsia-500 dark:from-[#7B3FE4] dark:via-[#A864FF] dark:to-[#D66EFB]'
      : gaugeStatus === 'interrupted'
        ? 'from-amber-500 to-rose-500 dark:from-[#FFD233] dark:to-[#F43F5E]'
        : 'from-sky-500 via-cyan-500 to-emerald-500 dark:from-[#00D4FF] dark:via-[#1FE0FF] dark:to-[#3EE6A0]';

  const hasAnyPlotData = series.length > 0;

  return (
    <section
      id="uv-cleaning-activity"
      aria-label="UV Cleaning Activity"
      className={`overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm dark:border-[#262840] dark:bg-[#141526] ${className}`}
    >
      {/* Top Bar — Clean Ookla Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-[#23253B] sm:px-6">
        <div className="flex items-center gap-2.5">
          <Gauge
            className="h-5 w-5 text-sky-600 dark:text-[#00D4FF]"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-bold tracking-wider uppercase text-slate-900 dark:text-white">
              UV Cleaning Activity
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-[#8A8D9E]">
              Smart toilet UV light monitor · Philippine Time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={refreshNow}
            disabled={refreshing}
            aria-label="Refresh UV cleaning history"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-60 dark:border-[#2E304A] dark:bg-[#1D1E30] dark:text-slate-200 dark:hover:bg-[#25273E]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          {/* Export Shortcut Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setExportMenuOpen((open) => !open)}
              disabled={exportingFormat !== null}
              aria-haspopup="menu"
              aria-expanded={exportMenuOpen}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 disabled:opacity-60 dark:bg-[#2A2C44] dark:text-white dark:hover:bg-[#353856]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {exportingFormat
                  ? `Saving ${exportingFormat.toUpperCase()}...`
                  : 'Export'}
              </span>
              <ChevronDown className="h-3 w-3 opacity-80" aria-hidden="true" />
            </button>

            {exportMenuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-30 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-[#2E304A] dark:bg-[#1D1E30]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleQuickExport('pdf')}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#282A42]"
                >
                  <FileText className="h-3.5 w-3.5 text-rose-500" />
                  <span>Download PDF Report</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => void handleQuickExport('csv')}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#282A42]"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-500" />
                  <span>Download CSV Spreadsheet</span>
                </button>
                <div className="my-1 border-t border-slate-100 dark:border-[#2E304A]" />
                <Link
                  href={reportsPageHref}
                  role="menuitem"
                  onClick={() => setExportMenuOpen(false)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold text-sky-700 hover:bg-sky-50 dark:text-[#00D4FF] dark:hover:bg-[#282A42]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Open in Reports Page</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Optional Plain-English Local Backup Banner when Firebase daily limit is full */}
      {degraded && (
        <div className="flex items-center gap-2 border-b border-amber-200/80 bg-amber-50/90 px-5 py-2 text-xs text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200 sm:px-6">
          <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            Showing saved backup from this computer while Firebase’s daily limit resets. Your full cloud history is safe.
          </span>
        </div>
      )}

      {/* =====================================================================
          HERO STAGE — Authentic Speedtest by Ookla Unified Open Card
          ===================================================================== */}
      <div className="relative bg-slate-50/60 px-5 pb-6 pt-6 dark:bg-[#1B1D30] sm:px-8 sm:pt-7">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Side: Open Slender Hero Numbers + Colored-Dot Strip + Unit/Status Strip */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-7">
            {/* Row 1: Two Big Open Ookla Metrics (Download / Upload style) */}
            <div className="grid grid-cols-2 gap-6 sm:gap-10">
              {/* Primary Cyan Metric: Uninterrupted */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-500/15 text-sky-600 dark:bg-[#00D4FF]/20 dark:text-[#00D4FF]">
                    <ArrowDown className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-white">
                    Uninterrupted
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-[#8A8D9E]">
                    runs
                  </span>
                </div>
                {loading && !data ? (
                  <div className="mt-2 h-11 w-20 animate-pulse rounded bg-slate-200 dark:bg-[#2A2C44]" />
                ) : (
                  <p className="mt-1.5 text-4xl font-light tracking-tight tabular-nums text-slate-900 dark:text-white sm:text-5xl">
                    {periodCompleted.toLocaleString()}
                  </p>
                )}
                <OoklaMiniSparkline
                  values={countSparkValues}
                  strokeClass="stroke-sky-500 dark:stroke-[#00D4FF]"
                  fillId={`ookla-mini-cyan-${chartUid}`}
                  gradientColor={OOKLA_CYAN}
                />
              </div>

              {/* Secondary Purple Metric: Average UV Run */}
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-violet-500/15 text-violet-600 dark:bg-[#A864FF]/20 dark:text-[#A864FF]">
                    <ArrowUp className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-slate-800 dark:text-white">
                    Average UV Run
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-[#8A8D9E]">
                    sec
                  </span>
                </div>
                {loading && !data ? (
                  <div className="mt-2 h-11 w-20 animate-pulse rounded bg-slate-200 dark:bg-[#2A2C44]" />
                ) : (
                  <p className="mt-1.5 text-4xl font-light tracking-tight tabular-nums text-slate-900 dark:text-white sm:text-5xl">
                    {typeof avgDuration === 'number'
                      ? avgDuration.toFixed(1)
                      : '—'}
                  </p>
                )}
                <OoklaMiniSparkline
                  values={durationSparkValues}
                  strokeClass="stroke-violet-500 dark:stroke-[#A864FF]"
                  fillId={`ookla-mini-purple-${chartUid}`}
                  gradientColor={OOKLA_PURPLE}
                />
              </div>
            </div>

            {/* Row 2: Compact Inline Colored-Dot Stats Strip (Ookla Ping/Jitter Row) */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-slate-200/70 py-3 text-xs dark:border-[#2A2C44]">
              <div className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full bg-amber-400 dark:bg-[#FFD233]"
                  aria-hidden="true"
                />
                <span className="text-slate-500 dark:text-[#8A8D9E]">
                  Total Runs
                </span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {periodTotal.toLocaleString()}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full bg-sky-500 dark:bg-[#00D4FF]"
                  aria-hidden="true"
                />
                <span className="text-slate-500 dark:text-[#8A8D9E]">
                  Total UV Time
                </span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatUvDuration(data?.totals.totalDurationSeconds, {
                    includeRawSeconds: true,
                  })}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full bg-violet-500 dark:bg-[#A864FF]"
                  aria-hidden="true"
                />
                <span className="text-slate-500 dark:text-[#8A8D9E]">
                  Interrupted
                </span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  {periodInterrupted.toLocaleString()}
                </span>
              </div>

              <div
                data-testid="uv-relative-effectivity"
                title="Compares the UV light time of interrupted runs against uninterrupted 5-second runs."
                className="inline-flex items-center gap-1.5 text-slate-500 dark:text-[#8A8D9E]"
              >
                <span
                  className="h-2 w-2 rounded-full bg-slate-400 dark:bg-[#6F728E]"
                  aria-hidden="true"
                />
                <span>
                  {typeof data?.totals.relativeEffectivityPercent === 'number'
                    ? `Interrupted Strength: ${data.totals.relativeEffectivityPercent.toFixed(1)}% (${(data.totals.interruptedAvgDurationSeconds ?? 0).toFixed(1)}s of ${(data.totals.completedAvgDurationSeconds ?? 0).toFixed(1)}s)`
                    : periodInterrupted === 0
                      ? 'Interrupted Strength: None interrupted'
                      : 'Interrupted Strength: Not enough data yet'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Side: Open Authentic Ookla 268° Flat-Capped Horseshoe Speedometer */}
          <div className="flex items-center justify-center lg:col-span-5">
            <UvSpeedometerGauge
              durationSeconds={gaugeDuration}
              targetSeconds={5}
              status={gaugeStatus}
              statusLabel={gaugeStatusLabel}
              sublabel={gaugeSublabel}
              autoReturnToZero={isLiveToday}
              standbyLabel={standbyLabel}
              standbySublabel={standbySublabel}
              sweepNonce={liveSweepNonce}
              justArrived={isLatestJustArrived}
              justArrivedLabel={justArrivedLabel}
              size="full"
            />
          </div>
        </div>

        {/* Signature Ookla Thin 2px Accent Line Along Bottom Edge */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-0 bottom-0 h-[2.5px] bg-gradient-to-r ${bottomAccentClass}`}
        />
      </div>

      {/* =====================================================================
          SECTION 2 — UV TIMELINE WAVE + SINGLE CLEAN CONTROLS BAR
          ===================================================================== */}
      <div className="px-5 py-5 sm:px-8">
        {/* Error Notice */}
        {(error || exportError) && (
          <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
              <span>{exportError || error}</span>
            </div>
            {exportError && (
              <button
                type="button"
                onClick={() => setExportError(null)}
                className="rounded px-2 py-0.5 text-[11px] font-semibold hover:bg-rose-100 dark:hover:bg-rose-500/20"
              >
                Dismiss
              </button>
            )}
          </div>
        )}

        {/* Single Clean Controls Row (No Duplicate Period Boxes) */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-bold tracking-widest uppercase text-slate-400 dark:text-[#8A8D9E]">
              Activity Graph
            </span>

            {/* Period Tabs */}
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-[#2A2C44] dark:bg-[#1D1E30]">
              {(
                [
                  { id: 'day', label: 'Day' },
                  { id: 'week', label: 'Week' },
                  { id: 'month', label: 'Month' },
                  { id: 'year', label: 'Year' },
                ] as const
              ).map((tab) => {
                const active = period === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handlePeriodChange(tab.id)}
                    className={`h-7 min-w-[54px] rounded-md px-2.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-[#00D4FF] dark:text-[#141526]'
                        : 'text-slate-600 hover:text-slate-900 dark:text-[#9193A8] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Day-mode Time Grouping */}
            {period === 'day' && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Clock
                  className="h-3.5 w-3.5 text-slate-400 dark:text-[#7D809B]"
                  aria-hidden="true"
                />
                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 dark:border-[#2A2C44] dark:bg-[#1D1E30]">
                  {(
                    [
                      { id: 'hour', label: 'By Hour' },
                      { id: 'minute', label: 'By Minute' },
                      { id: 'second', label: 'Exact Time' },
                    ] as const
                  ).map((g) => {
                    const active = granularity === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGranularity(g.id)}
                        className={`h-6 rounded px-2 text-[11px] font-semibold transition ${
                          active
                            ? 'bg-slate-900 text-white dark:bg-[#A864FF] dark:text-white'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-[#9193A8] dark:hover:bg-[#282A42]'
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>

                <label className="inline-flex items-center">
                  <span className="sr-only">Filter by hour</span>
                  <select
                    value={hourFilter === null ? '' : String(hourFilter)}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHourFilter(val === '' ? null : Number(val));
                    }}
                    className="h-7 rounded-lg border border-slate-200 bg-white px-2 font-mono text-[11px] text-slate-700 focus:border-sky-500 focus:outline-none dark:border-[#2A2C44] dark:bg-[#1D1E30] dark:text-slate-200"
                  >
                    <option value="">All hours</option>
                    {Array.from({ length: 24 }, (_, h) => {
                      const hh = String(h).padStart(2, '0');
                      return (
                        <option key={h} value={String(h)}>
                          {hh}:00–{hh}:59
                        </option>
                      );
                    })}
                  </select>
                </label>

                {hourFilter !== null && (
                  <button
                    type="button"
                    onClick={() => setHourFilter(null)}
                    className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 dark:border-[#2A2C44] dark:bg-[#1D1E30] dark:text-slate-200"
                  >
                    <span>{String(hourFilter).padStart(2, '0')}:00</span>
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Date Picker Cluster */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleDateChange(shiftIsoDate(anchorDate, period, -1))
              }
              aria-label={`Previous ${period}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#2A2C44] dark:bg-[#1D1E30] dark:text-[#9193A8] dark:hover:bg-[#262840]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <label className="relative inline-flex items-center">
              <span className="sr-only">Choose date</span>
              <Calendar
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="date"
                value={anchorDate}
                max={todayPht}
                onChange={(e) => handleDateChange(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 bg-white pl-8 pr-2 font-mono text-xs text-slate-800 focus:border-sky-500 focus:outline-none dark:border-[#2A2C44] dark:bg-[#1D1E30] dark:text-white"
              />
            </label>

            <button
              type="button"
              onClick={() =>
                handleDateChange(shiftIsoDate(anchorDate, period, 1))
              }
              disabled={anchorDate >= todayPht}
              aria-label={`Next ${period}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-[#2A2C44] dark:bg-[#1D1E30] dark:text-[#9193A8] dark:hover:bg-[#262840]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleJumpToday}
              disabled={anchorDate === todayPht}
              className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-[#2A2C44] dark:bg-[#1D1E30] dark:text-slate-200"
            >
              Today
            </button>
          </div>
        </div>

        {/* Full-Width Smooth Ookla Wave Graph */}
        {loading && !data ? (
          <div className="flex h-[240px] w-full items-end rounded-xl bg-slate-100/60 p-5 dark:bg-[#1D1E30]/60">
            <div className="h-full w-full animate-pulse rounded-lg bg-slate-200/70 dark:bg-[#262840]" />
          </div>
        ) : !hasAnyPlotData ? (
          <div className="flex h-[220px] w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center dark:border-[#2A2C44] dark:bg-[#1B1D30]/50">
            <Gauge className="mb-2 h-6 w-6 text-slate-400 dark:text-[#6F728E]" />
            <p className="text-sm font-semibold text-slate-700 dark:text-white">
              No UV Cleanings Yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-[#8A8D9E]">
              No UV light cleanings were recorded for this{' '}
              {period === 'day' && hourFilter !== null
                ? `hour (${String(hourFilter).padStart(2, '0')}:00–${String(hourFilter).padStart(2, '0')}:59)`
                : period}
              .
            </p>
          </div>
        ) : (
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart
                data={series}
                margin={{ top: 12, right: 12, left: 0, bottom: 2 }}
                onClick={handleChartPointClick}
              >
                <defs>
                  <linearGradient
                    id={`ookla-wave-primary-${chartUid}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={isDayMode ? OOKLA_CYAN : OOKLA_PURPLE}
                      stopOpacity={0.34}
                    />
                    <stop
                      offset="100%"
                      stopColor={isDayMode ? OOKLA_MINT : OOKLA_PURPLE}
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                  <linearGradient
                    id={`ookla-wave-interrupted-${chartUid}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={OOKLA_ROSE} stopOpacity={0.28} />
                    <stop
                      offset="100%"
                      stopColor={OOKLA_ROSE}
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke={GRID_COLOR}
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                  minTickGap={20}
                  tick={{ fontSize: 11, fill: '#8A8D9E' }}
                />
                <YAxis
                  width={34}
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11, fill: '#8A8D9E' }}
                />
                <Tooltip
                  content={
                    <UvCycleAreaTooltip
                      period={period}
                      granularity={granularity}
                    />
                  }
                />
                <Area
                  type={isExactSecond ? 'stepAfter' : 'monotone'}
                  dataKey="count"
                  name={
                    isExactSecond
                      ? 'Total UV Runs (Running Count)'
                      : 'UV Cleanings'
                  }
                  stroke={isDayMode ? OOKLA_CYAN : OOKLA_PURPLE}
                  strokeWidth={2.5}
                  fill={`url(#ookla-wave-primary-${chartUid})`}
                  dot={{
                    r: isExactSecond || series.length <= 31 ? 3 : 2,
                    fill: isDayMode ? OOKLA_MINT : OOKLA_PURPLE,
                    stroke: isDayMode ? OOKLA_CYAN : OOKLA_PURPLE,
                    strokeWidth: 1.5,
                  }}
                  activeDot={{
                    r: 6,
                    fill: isDayMode ? OOKLA_CYAN : OOKLA_PURPLE,
                    stroke: '#ffffff',
                    strokeWidth: 2,
                    cursor: 'pointer',
                  }}
                  isAnimationActive={false}
                />
                {hasInterrupted && !isExactSecond && (
                  <Area
                    type="monotone"
                    dataKey="interrupted"
                    name="Interrupted"
                    stroke={OOKLA_ROSE}
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    fill={`url(#ookla-wave-interrupted-${chartUid})`}
                    dot={{ r: 3, fill: OOKLA_ROSE }}
                    activeDot={{
                      r: 5,
                      fill: OOKLA_ROSE,
                      stroke: '#ffffff',
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-[#8A8D9E]">
          <span>
            {period === 'day'
              ? isLiveToday && deviceOnline
                ? 'Updates automatically after every flush.'
                : 'Click an hour point to see exact cleaning times.'
              : `Click any point on the wave to zoom into ${period === 'year' ? 'that month' : 'exact daily times'}.`}
          </span>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-0.5 w-4 rounded ${
                  isDayMode
                    ? 'bg-sky-500 dark:bg-[#00D4FF]'
                    : 'bg-violet-500 dark:bg-[#A864FF]'
                }`}
              />
              <span>UV Cleanings</span>
            </span>
            {hasInterrupted && !isExactSecond && (
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-rose-500" />
                <span>Interrupted</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================================
          SECTION 3 — OPEN 3-COLUMN PERIOD BREAKDOWN (Ookla Responsiveness Style)
          ===================================================================== */}
      <div className="border-t border-slate-100 px-5 py-5 dark:border-[#23253B] sm:px-8">
        <p className="mb-4 text-center text-[11px] font-bold tracking-widest uppercase text-slate-400 dark:text-[#8A8D9E]">
          Period Breakdown
        </p>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {/* Column 1: Today / Selected Day (Yellow) */}
          <button
            type="button"
            onClick={() => handlePeriodChange('day')}
            className={`group flex flex-col items-center rounded-xl py-2.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              period === 'day'
                ? 'bg-slate-100/80 dark:bg-[#1D1E30]'
                : 'hover:bg-slate-50 dark:hover:bg-[#1B1D30]/60'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-[#9193A8]">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400 dark:bg-[#FFD233]" />
              <span>{anchorDate === todayPht ? 'Today' : 'Selected Day'}</span>
            </div>
            <span className="mt-1 text-3xl font-light tabular-nums text-slate-900 dark:text-white sm:text-4xl">
              {typeof data?.totals.selectedDay === 'number'
                ? data.totals.selectedDay.toLocaleString()
                : '—'}
            </span>
            <span className="mt-1 text-[11px] text-slate-500 dark:text-[#8A8D9E]">
              UV Time:{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {formatUvDuration(data?.totals.selectedDayDurationSeconds)}
              </strong>
            </span>
            <span className="text-[11px] text-slate-400 dark:text-[#6F728E]">
              {formatShortCalendarDate(anchorDate)}
            </span>
          </button>

          {/* Column 2: This Week (Cyan) */}
          <button
            type="button"
            onClick={() => handlePeriodChange('week')}
            className={`group flex flex-col items-center rounded-xl py-2.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              period === 'week'
                ? 'bg-slate-100/80 dark:bg-[#1D1E30]'
                : 'hover:bg-slate-50 dark:hover:bg-[#1B1D30]/60'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-[#9193A8]">
              <span className="h-2.5 w-2.5 rounded-full bg-sky-500 dark:bg-[#00D4FF]" />
              <span>{anchorDate === todayPht ? 'This Week' : 'Selected Week'}</span>
            </div>
            <span className="mt-1 text-3xl font-light tabular-nums text-slate-900 dark:text-white sm:text-4xl">
              {typeof data?.totals.thisWeek === 'number'
                ? data.totals.thisWeek.toLocaleString()
                : '—'}
            </span>
            <span className="mt-1 text-[11px] text-slate-500 dark:text-[#8A8D9E]">
              UV Time:{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {formatUvDuration(data?.totals.thisWeekDurationSeconds)}
              </strong>
            </span>
            <span className="text-[11px] text-slate-400 dark:text-[#6F728E]">
              {weekRangeSubtext}
            </span>
          </button>

          {/* Column 3: This Month (Purple) */}
          <button
            type="button"
            onClick={() => handlePeriodChange('month')}
            className={`group flex flex-col items-center rounded-xl py-2.5 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              period === 'month'
                ? 'bg-slate-100/80 dark:bg-[#1D1E30]'
                : 'hover:bg-slate-50 dark:hover:bg-[#1B1D30]/60'
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-[#9193A8]">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-500 dark:bg-[#A864FF]" />
              <span>{anchorDate === todayPht ? 'This Month' : 'Selected Month'}</span>
            </div>
            <span className="mt-1 text-3xl font-light tabular-nums text-slate-900 dark:text-white sm:text-4xl">
              {typeof data?.totals.thisMonth === 'number'
                ? data.totals.thisMonth.toLocaleString()
                : '—'}
            </span>
            <span className="mt-1 text-[11px] text-slate-500 dark:text-[#8A8D9E]">
              UV Time:{' '}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {formatUvDuration(data?.totals.thisMonthDurationSeconds)}
              </strong>
            </span>
            <span className="text-[11px] text-slate-400 dark:text-[#6F728E]">
              {data?.meta.monthLabel ?? anchorDate.slice(0, 7)}
            </span>
          </button>
        </div>

        {/* Centered Bottom Callout — This Year (Matches Ookla's Centered Packet Loss Slot) */}
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => handlePeriodChange('year')}
            className={`inline-flex flex-col items-center rounded-xl px-6 py-2 text-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              period === 'year'
                ? 'bg-slate-100/80 dark:bg-[#1D1E30]'
                : 'hover:bg-slate-50 dark:hover:bg-[#1B1D30]/60'
            }`}
          >
            <span className="text-[11px] font-medium text-slate-500 dark:text-[#8A8D9E]">
              {anchorDate === todayPht ? 'This Year' : 'Selected Year'} (
              {data?.meta.yearLabel ?? anchorDate.slice(0, 4)})
            </span>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className="text-2xl font-light tabular-nums text-slate-900 dark:text-white">
                {typeof data?.totals.thisYear === 'number'
                  ? data.totals.thisYear.toLocaleString()
                  : '—'}
              </span>
              <span className="text-xs text-slate-500 dark:text-[#8A8D9E]">
                runs · {formatUvDuration(data?.totals.thisYearDurationSeconds)} UV time
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* =====================================================================
          SECTION 4 — CLEAN OOKLA RESULTS HISTORY LIST
          ===================================================================== */}
      <div className="border-t border-slate-100 dark:border-[#23253B]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 dark:bg-[#18192B] sm:px-8">
          <button
            type="button"
            onClick={() => setShowLogs((prev) => !prev)}
            className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-slate-700 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-slate-200 dark:hover:text-[#00D4FF]"
          >
            <span>UV Cleaning History</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 dark:bg-[#262840] dark:text-[#9193A8]">
              {data?.totalLogsInScope ?? 0}
            </span>
            {showLogs ? (
              <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            )}
          </button>

          {showLogs && (
            <input
              type="search"
              value={timeSearch}
              onChange={(e) => setTimeSearch(e.target.value)}
              placeholder="Search time, date, or ID..."
              aria-label="Search UV cleaning history by time, date, or ID"
              className="h-8 w-52 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-[#2A2C44] dark:bg-[#141526] dark:text-white dark:placeholder:text-[#6F728E]"
            />
          )}
        </div>

        {showLogs && (
          <div className="max-h-[260px] overflow-auto">
            {filteredLogs.length === 0 ? (
              <p className="px-5 py-6 text-center text-xs text-slate-500 dark:text-[#8A8D9E]">
                No matching UV cleaning records for this view.
              </p>
            ) : (
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 z-10 border-y border-slate-100 bg-slate-50/95 text-[11px] font-semibold uppercase tracking-wider text-slate-500 backdrop-blur-xs dark:border-[#23253B] dark:bg-[#141526]/95 dark:text-[#8A8D9E]">
                  <tr>
                    <th className="px-5 py-2 sm:px-8">Date &amp; Time</th>
                    <th className="px-4 py-2">UV Time</th>
                    <th className="px-4 py-2">Result</th>
                    <th className="px-4 py-2">Unit</th>
                    <th className="px-5 py-2 sm:px-8">Record ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#23253B]">
                  {filteredLogs.map((log) => {
                    const isNewRow = log.id === justArrivedCycleId;
                    return (
                      <tr
                        key={log.id}
                        className={`transition-colors ${
                          isNewRow
                            ? 'bg-sky-50/80 dark:bg-[#00D4FF]/10'
                            : 'hover:bg-slate-50/80 dark:hover:bg-[#1D1E30]/70'
                        }`}
                      >
                        <td className="whitespace-nowrap px-5 py-2.5 sm:px-8">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                              {log.phtTime}
                            </span>
                            {isNewRow && (
                              <span className="rounded-full bg-sky-600 px-1.5 py-0.5 text-[10px] font-semibold text-white dark:bg-[#3EE6A0] dark:text-[#141526]">
                                New
                              </span>
                            )}
                          </div>
                          <div className="font-mono text-[11px] text-slate-400 dark:text-[#6F728E]">
                            {log.phtDate}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-sm font-light tabular-nums text-sky-700 dark:text-[#00D4FF]">
                          {log.duration}s
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5">
                          {log.completed ? (
                            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 dark:text-[#3EE6A0]">
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-[#3EE6A0]"
                                aria-hidden="true"
                              />
                              Uninterrupted
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-400">
                              <span
                                className="h-1.5 w-1.5 rounded-full bg-rose-500"
                                aria-hidden="true"
                              />
                              Interrupted
                              {log.reason
                                ? ` (${formatPlainReason(log.reason)})`
                                : ''}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-slate-600 dark:text-[#9193A8]">
                          {log.deviceId}
                        </td>
                        <td
                          className="whitespace-nowrap px-5 py-2.5 font-mono text-[11px] text-slate-400 dark:text-[#6F728E] sm:px-8"
                          title={log.id}
                        >
                          {log.id.length > 12
                            ? `${log.id.slice(0, 12)}…`
                            : log.id}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
