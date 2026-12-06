'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  collection,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/hooks/useAuth';
import { useDeviceStatus } from '@/hooks/useDeviceStatus';
import { usePresentationMode } from '@/hooks/usePresentationMode';
import { apiFetch } from '@/lib/api-client';
import {
  buildUvCycleAnalytics,
  normalizeUvCycleDoc,
  phtDateRangeToUtcMs,
  toPhtIsoDate,
  toUvCycleLogEntry,
  type RawUvCycleRecord,
  type UvCycleAnalyticsPayload,
  type UvCycleLogEntry,
  type UvDayGranularity,
  type UvPeriod,
} from '@/lib/uv-cycle-analytics';

const LIVE_TODAY_POLL_MS = 5_000;
const BACKGROUND_PERIOD_POLL_MS = 30_000;
const JUST_ARRIVED_HIGHLIGHT_MS = 8_000;
const LIVE_SNAPSHOT_LIMIT = 200;

export type UvLiveConnectionMode = 'instant' | 'polling' | 'history';

interface UvCycleApiResponse {
  success: boolean;
  error?: string;
  degraded?: boolean;
  data?: UvCycleAnalyticsPayload;
}

function buildPresentationUvRecords(nowMs: number): RawUvCycleRecord[] {
  const records: RawUvCycleRecord[] = [];
  // Deterministic 5-second UV cycle samples spread across recent days so all views work in demo mode
  const dayOffsets = [
    { daysAgo: 0, hours: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18] },
    { daysAgo: 1, hours: [8, 9, 10, 12, 13, 14, 15, 16, 18, 22] },
    { daysAgo: 2, hours: [9, 10, 11, 13, 14, 16, 17] },
    { daysAgo: 4, hours: [8, 11, 12, 15, 16] },
    { daysAgo: 10, hours: [9, 12, 14, 16] },
    { daysAgo: 35, hours: [10, 13, 15] },
  ];

  let seq = 1;
  for (const daySpec of dayOffsets) {
    const baseDate = toPhtIsoDate(nowMs - daySpec.daysAgo * 86_400_000);
    for (const hour of daySpec.hours) {
      const cyclesInHour = (hour % 3) + 1;
      for (let i = 0; i < cyclesInHour; i++) {
        const minute = (i * 17 + hour * 3) % 55;
        const second = (seq * 13) % 58;
        const hh = String(hour).padStart(2, '0');
        const mm = String(minute).padStart(2, '0');
        const ss = String(second).padStart(2, '0');
        const tsMs = Date.parse(`${baseDate}T${hh}:${mm}:${ss}.000+08:00`);
        if (tsMs <= nowMs) {
          const isInterrupted = seq % 29 === 0;
          records.push({
            id: `demo-uv-${String(seq).padStart(3, '0')}`,
            deviceId: 'toilet-01',
            duration: isInterrupted ? 3 : 5,
            completed: !isInterrupted,
            reason: isInterrupted ? 'lid_opened' : null,
            timestampMs: tsMs,
          });
          seq += 1;
        }
      }
    }
  }
  return records;
}

export interface UseUvCycleAnalyticsParams {
  period: UvPeriod;
  anchorDate: string;
  granularity: UvDayGranularity;
  hourFilter: number | null;
}

export function useUvCycleAnalytics({
  period,
  anchorDate,
  granularity,
  hourFilter,
}: UseUvCycleAnalyticsParams) {
  const { user } = useAuth();
  const presentationMode = usePresentationMode();
  const {
    connected: deviceOnline,
    lastSeen: deviceLastSeen,
    loading: deviceStatusLoading,
  } = useDeviceStatus();

  const [data, setData] = useState<UvCycleAnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [degraded, setDegraded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isTabVisible, setIsTabVisible] = useState<boolean>(() =>
    typeof document === 'undefined' ? true : document.visibilityState !== 'hidden',
  );
  const [liveStreamActive, setLiveStreamActive] = useState(false);
  const [streamUnavailable, setStreamUnavailable] = useState(false);
  const [latestLiveCycle, setLatestLiveCycle] = useState<UvCycleLogEntry | null>(
    null,
  );
  const [justArrivedCycleId, setJustArrivedCycleId] = useState<string | null>(
    null,
  );
  const [liveSweepNonce, setLiveSweepNonce] = useState(0);

  const latestTimestampMsRef = useRef<number | null>(null);
  const hasLoadedOnceRef = useRef(false);
  const inFlightRef = useRef(false);
  const highlightTimerRef = useRef<number | null>(null);
  const userRef = useRef(user);
  const userUid = user?.uid ?? null;

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  const todayPht = toPhtIsoDate();
  const isLiveToday = period === 'day' && anchorDate === todayPht;

  const triggerLiveArrivalHighlight = useCallback((entry: UvCycleLogEntry) => {
    setLatestLiveCycle(entry);
    setJustArrivedCycleId(entry.id);
    setLiveSweepNonce((n) => n + 1);

    if (highlightTimerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(highlightTimerRef.current);
    }
    if (typeof window !== 'undefined') {
      highlightTimerRef.current = window.setTimeout(() => {
        setJustArrivedCycleId((current) =>
          current === entry.id ? null : current,
        );
        highlightTimerRef.current = null;
      }, JUST_ARRIVED_HIGHLIGHT_MS);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  // Track browser tab visibility so instant listeners pause when the tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleVisibilityChange = () => {
      setIsTabVisible(document.visibilityState !== 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const fetchUvAnalytics = useCallback(
    async (
      options: {
        showInitialLoader?: boolean;
        useSince?: boolean;
        forceRefresh?: boolean;
      } = {},
    ) => {
      if (presentationMode) {
        const nowMs = Date.now();
        const demoPayload = buildUvCycleAnalytics({
          records: buildPresentationUvRecords(nowMs),
          period,
          anchorDate,
          granularity,
          hourFilter,
          nowMs,
        });
        latestTimestampMsRef.current = demoPayload.latestTimestampMs;
        hasLoadedOnceRef.current = true;
        setData(demoPayload);
        setDegraded(false);
        setError(null);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const activeUser = userRef.current;
      if (!userUid || !activeUser) {
        setLoading(false);
        return;
      }

      if (inFlightRef.current && !options.forceRefresh) {
        return;
      }

      inFlightRef.current = true;
      if (options.showInitialLoader) {
        setLoading(true);
      } else if (options.forceRefresh) {
        setRefreshing(true);
      }
      setError(null);

      try {
        const params = new URLSearchParams({
          period,
          date: anchorDate,
          granularity,
        });
        if (period === 'day' && hourFilter !== null) {
          params.set('hour', String(hourFilter));
        }
        if (options.useSince && latestTimestampMsRef.current !== null) {
          params.set('since', String(latestTimestampMsRef.current));
        }
        if (options.forceRefresh) {
          params.set('refresh', '1');
        }

        const res = await apiFetch<UvCycleApiResponse>(
          `/api/analytics/uv-cycles?${params.toString()}`,
          activeUser,
          { cache: 'no-store' },
        );

        if (!res?.success || !res.data) {
          throw new Error(res?.error || 'Failed to load UV cleaning history');
        }

        const previousLatestMs = latestTimestampMsRef.current;
        const incomingLatestMs = res.data.latestTimestampMs;
        const newestEntry = res.data.logs[0] ?? null;

        // If polling picked up a brand-new cycle while viewing Today, trigger the live needle sweep
        if (
          hasLoadedOnceRef.current &&
          isLiveToday &&
          options.useSince &&
          newestEntry &&
          incomingLatestMs !== null &&
          (previousLatestMs === null || incomingLatestMs > previousLatestMs)
        ) {
          triggerLiveArrivalHighlight(newestEntry);
        }

        latestTimestampMsRef.current = incomingLatestMs;
        hasLoadedOnceRef.current = true;
        setData(res.data);
        setDegraded(Boolean(res.degraded));
      } catch (err: unknown) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Failed to load UV cleaning history';
        setError(msg);
      } finally {
        inFlightRef.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      anchorDate,
      granularity,
      hourFilter,
      isLiveToday,
      period,
      presentationMode,
      triggerLiveArrivalHighlight,
      userUid,
    ],
  );

  const fetchUvAnalyticsRef = useRef(fetchUvAnalytics);
  useEffect(() => {
    fetchUvAnalyticsRef.current = fetchUvAnalytics;
  }, [fetchUvAnalytics]);

  // Initial load whenever period/date/granularity/hour changes
  useEffect(() => {
    void fetchUvAnalytics({ showInitialLoader: true, useSince: false });
  }, [fetchUvAnalytics]);

  // Online-gated instant Firestore live connection (Today + ESP32 Online + Visible Tab)
  useEffect(() => {
    const shouldAttachInstantStream =
      !presentationMode &&
      Boolean(userUid) &&
      isLiveToday &&
      deviceOnline &&
      isTabVisible &&
      !streamUnavailable;

    if (!shouldAttachInstantStream) {
      return;
    }

    let unsubscribe: (() => void) | null = null;
    let initialSnapshotHandled = false;
    let lastSnapshotCycleKey: string | null = null;

    try {
      const { startMs } = phtDateRangeToUtcMs(todayPht, todayPht);
      const liveQuery = query(
        collection(db, 'uvCycles'),
        where('timestamp', '>=', Timestamp.fromMillis(startMs)),
        orderBy('timestamp', 'asc'),
        limitToLast(LIVE_SNAPSHOT_LIMIT),
      );

      unsubscribe = onSnapshot(
        liveQuery,
        (snapshot) => {
          setLiveStreamActive(true);

          let newestRecord: RawUvCycleRecord | null = null;
          for (const docSnap of snapshot.docs) {
            const raw = docSnap.data() as Record<string, unknown>;
            const normalized = normalizeUvCycleDoc(raw, docSnap.id);
            if (
              normalized &&
              (!newestRecord ||
                normalized.timestampMs >= newestRecord.timestampMs)
            ) {
              newestRecord = normalized;
            }
          }

          if (!newestRecord) {
            initialSnapshotHandled = true;
            return;
          }

          const cycleKey = `${newestRecord.id}:${newestRecord.timestampMs}`;
          const entry = toUvCycleLogEntry(newestRecord);

          if (!initialSnapshotHandled) {
            initialSnapshotHandled = true;
            lastSnapshotCycleKey = cycleKey;
            setLatestLiveCycle(entry);
            if (
              latestTimestampMsRef.current !== null &&
              newestRecord.timestampMs > latestTimestampMsRef.current
            ) {
              void fetchUvAnalyticsRef.current({
                showInitialLoader: false,
                useSince: true,
                forceRefresh: true,
              });
            }
            return;
          }

          if (cycleKey !== lastSnapshotCycleKey) {
            lastSnapshotCycleKey = cycleKey;
            latestTimestampMsRef.current = Math.max(
              latestTimestampMsRef.current ?? 0,
              newestRecord.timestampMs,
            );
            triggerLiveArrivalHighlight(entry);
            void fetchUvAnalyticsRef.current({
              showInitialLoader: false,
              useSince: true,
              forceRefresh: true,
            });
          }
        },
        (snapshotError) => {
          console.warn(
            '[useUvCycleAnalytics] Instant live stream unavailable, falling back to 5s refresh:',
            snapshotError?.message ?? snapshotError,
          );
          setLiveStreamActive(false);
          setStreamUnavailable(true);
        },
      );
    } catch (err) {
      console.warn(
        '[useUvCycleAnalytics] Failed to start instant live stream, falling back to 5s refresh:',
        err,
      );
      setLiveStreamActive(false);
      setStreamUnavailable(true);
    }

    return () => {
      setLiveStreamActive(false);
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [
    deviceOnline,
    isLiveToday,
    isTabVisible,
    presentationMode,
    streamUnavailable,
    todayPht,
    triggerLiveArrivalHighlight,
    userUid,
  ]);

  // Background polling: disabled while instant live stream is active to save database reads
  useEffect(() => {
    if (presentationMode || liveStreamActive) {
      return;
    }

    const pollMs =
      deviceOnline && isLiveToday
        ? LIVE_TODAY_POLL_MS
        : BACKGROUND_PERIOD_POLL_MS;
    const intervalId = window.setInterval(() => {
      if (
        typeof document !== 'undefined' &&
        document.visibilityState === 'hidden'
      ) {
        return;
      }
      void fetchUvAnalytics({ showInitialLoader: false, useSince: true });
    }, pollMs);

    return () => window.clearInterval(intervalId);
  }, [
    deviceOnline,
    fetchUvAnalytics,
    isLiveToday,
    liveStreamActive,
    presentationMode,
  ]);

  const refreshNow = useCallback(() => {
    void fetchUvAnalytics({
      showInitialLoader: false,
      useSince: true,
      forceRefresh: true,
    });
  }, [fetchUvAnalytics]);

  const liveMode: UvLiveConnectionMode =
    deviceOnline && isLiveToday
      ? liveStreamActive
        ? 'instant'
        : 'polling'
      : 'history';

  const latestFromData = data?.logs[0] ?? null;
  const latestCycle: UvCycleLogEntry | null =
    isLiveToday &&
    latestLiveCycle &&
    (!latestFromData ||
      latestLiveCycle.timestampMs >= latestFromData.timestampMs)
      ? latestLiveCycle
      : latestFromData;

  return {
    data,
    loading,
    refreshing,
    degraded,
    error,
    isLiveToday,
    todayPht,
    deviceOnline,
    deviceLastSeen,
    deviceStatusLoading,
    liveMode,
    latestCycle,
    justArrivedCycleId,
    liveSweepNonce,
    refreshNow,
  };
}
