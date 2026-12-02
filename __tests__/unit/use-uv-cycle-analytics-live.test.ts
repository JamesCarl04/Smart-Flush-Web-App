/** @jest-environment jsdom */
import { renderHook, act, waitFor } from '@testing-library/react';
import { useUvCycleAnalytics } from '@/hooks/useUvCycleAnalytics';
import { toPhtIsoDate } from '@/lib/uv-cycle-analytics';

const mockApiFetch = jest.fn();
const mockUseDeviceStatus = jest.fn();
const mockOnSnapshot = jest.fn();
const mockUnsubscribe = jest.fn();

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { uid: 'admin-1', email: 'admin@sdca.edu.ph' },
    loading: false,
  }),
}));

jest.mock('@/hooks/usePresentationMode', () => ({
  usePresentationMode: () => false,
}));

jest.mock('@/hooks/useDeviceStatus', () => ({
  useDeviceStatus: () => mockUseDeviceStatus(),
}));

jest.mock('@/lib/api-client', () => ({
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
}));

jest.mock('@/lib/firebase', () => ({
  db: { __mockDb: true },
}));

jest.mock('firebase/firestore', () => ({
  collection: jest.fn(() => ({ __mockCollection: 'uvCycles' })),
  where: jest.fn((...args: unknown[]) => ({ __where: args })),
  orderBy: jest.fn((...args: unknown[]) => ({ __orderBy: args })),
  limitToLast: jest.fn((n: number) => ({ __limitToLast: n })),
  query: jest.fn((...args: unknown[]) => ({ __query: args })),
  Timestamp: {
    fromMillis: jest.fn((ms: number) => ({ toMillis: () => ms })),
  },
  onSnapshot: (...args: unknown[]) => mockOnSnapshot(...args),
}));

function buildSampleApiResponse(todayPht: string) {
  return {
    success: true,
    data: {
      meta: {
        period: 'day',
        anchorDate: todayPht,
        todayPht,
        granularity: 'hour',
        hourFilter: null,
        fromDate: todayPht,
        toDate: todayPht,
        weekFrom: todayPht,
        weekTo: todayPht,
        monthLabel: 'December 2026',
        yearLabel: '2026',
      },
      totals: {
        today: 1,
        selectedDay: 1,
        thisWeek: 1,
        thisMonth: 1,
        thisYear: 1,
        todayDurationSeconds: 5,
        selectedDayDurationSeconds: 5,
        thisWeekDurationSeconds: 5,
        thisMonthDurationSeconds: 5,
        thisYearDurationSeconds: 5,
        periodTotal: 1,
        periodCompleted: 1,
        periodInterrupted: 0,
        avgDurationSeconds: 5,
        totalDurationSeconds: 5,
        completedAvgDurationSeconds: 5,
        interruptedAvgDurationSeconds: null,
        relativeEffectivityPercent: null,
      },
      series: [],
      logs: [
        {
          id: 'uv-initial',
          deviceId: 'toilet-01',
          timestampMs: Date.parse(`${todayPht}T10:00:00.000+08:00`),
          timestampIso: `${todayPht}T10:00:00+08:00`,
          phtDate: todayPht,
          phtTime: '10:00:00',
          hour: 10,
          minute: 0,
          second: 0,
          duration: 5,
          completed: true,
          reason: null,
        },
      ],
      totalLogsInScope: 1,
      latestTimestampMs: Date.parse(`${todayPht}T10:00:00.000+08:00`),
      syncedAtIso: `${todayPht}T10:00:05+08:00`,
    },
  };
}

describe('useUvCycleAnalytics online-gated instant live stream', () => {
  const todayPht = toPhtIsoDate();

  beforeEach(() => {
    jest.clearAllMocks();
    mockApiFetch.mockResolvedValue(buildSampleApiResponse(todayPht));
    mockOnSnapshot.mockImplementation(() => mockUnsubscribe);
  });

  it('does NOT attach onSnapshot when the ESP32 smart toilet is offline', async () => {
    mockUseDeviceStatus.mockReturnValue({
      connected: false,
      status: 'offline',
      lastSeen: null,
      staleMs: null,
      reason: 'Offline',
      loading: false,
    });

    const { result } = renderHook(() =>
      useUvCycleAnalytics({
        period: 'day',
        anchorDate: todayPht,
        granularity: 'hour',
        hourFilter: null,
      }),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockOnSnapshot).not.toHaveBeenCalled();
    expect(result.current.deviceOnline).toBe(false);
    expect(result.current.liveMode).toBe('history');
  });

  it('does NOT attach onSnapshot when viewing Week even if the ESP32 is online', async () => {
    mockUseDeviceStatus.mockReturnValue({
      connected: true,
      status: 'online',
      lastSeen: Date.now(),
      staleMs: 0,
      reason: 'Online',
      loading: false,
    });

    const { result } = renderHook(() =>
      useUvCycleAnalytics({
        period: 'week',
        anchorDate: todayPht,
        granularity: 'hour',
        hourFilter: null,
      }),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(mockOnSnapshot).not.toHaveBeenCalled();
    expect(result.current.liveMode).toBe('history');
  });

  it('attaches onSnapshot when ESP32 is online on Today and sweeps immediately when a new cycle lands', async () => {
    mockUseDeviceStatus.mockReturnValue({
      connected: true,
      status: 'online',
      lastSeen: Date.now(),
      staleMs: 0,
      reason: 'Online',
      loading: false,
    });

    let onNextCb: ((snap: { docs: Array<{ id: string; data: () => Record<string, unknown> }> }) => void) | null = null;
    mockOnSnapshot.mockImplementation((_q: unknown, onNext: typeof onNextCb) => {
      onNextCb = onNext;
      return mockUnsubscribe;
    });

    const { result, unmount } = renderHook(() =>
      useUvCycleAnalytics({
        period: 'day',
        anchorDate: todayPht,
        granularity: 'hour',
        hourFilter: null,
      }),
    );

    await waitFor(() => {
      expect(mockOnSnapshot).toHaveBeenCalledTimes(1);
    });

    const initialTs = Date.parse(`${todayPht}T10:00:00.000+08:00`);
    const newTs = Date.parse(`${todayPht}T10:05:12.000+08:00`);

    // Initial snapshot activates instant mode without flashing "Just finished"
    act(() => {
      onNextCb?.({
        docs: [
          {
            id: 'uv-initial',
            data: () => ({
              id: 'uv-initial',
              deviceId: 'toilet-01',
              duration: 5,
              completed: true,
              reason: null,
              timestamp: { toMillis: () => initialTs },
            }),
          },
        ],
      });
    });

    expect(result.current.liveMode).toBe('instant');
    expect(result.current.justArrivedCycleId).toBeNull();
    expect(result.current.liveSweepNonce).toBe(0);

    // Subsequent snapshot simulates a brand-new real smart flush UV event
    act(() => {
      onNextCb?.({
        docs: [
          {
            id: 'uv-initial',
            data: () => ({
              id: 'uv-initial',
              deviceId: 'toilet-01',
              duration: 5,
              completed: true,
              reason: null,
              timestamp: { toMillis: () => initialTs },
            }),
          },
          {
            id: 'uv-live-2',
            data: () => ({
              id: 'uv-live-2',
              deviceId: 'toilet-01',
              duration: 5,
              completed: true,
              reason: null,
              timestamp: { toMillis: () => newTs },
            }),
          },
        ],
      });
    });

    expect(result.current.latestCycle?.id).toBe('uv-live-2');
    expect(result.current.justArrivedCycleId).toBe('uv-live-2');
    expect(result.current.liveSweepNonce).toBe(1);

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        expect.stringContaining('refresh=1'),
        expect.anything(),
        { cache: 'no-store' },
      );
    });

    unmount();
    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
  });

  it('falls back cleanly to 5-second polling mode when onSnapshot returns permission-denied', async () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    mockUseDeviceStatus.mockReturnValue({
      connected: true,
      status: 'online',
      lastSeen: Date.now(),
      staleMs: 0,
      reason: 'Online',
      loading: false,
    });

    mockOnSnapshot.mockImplementation(
      (_q: unknown, _onNext: unknown, onError: (err: Error) => void) => {
        onError(new Error('Missing or insufficient permissions.'));
        return mockUnsubscribe;
      },
    );

    const { result } = renderHook(() =>
      useUvCycleAnalytics({
        period: 'day',
        anchorDate: todayPht,
        granularity: 'hour',
        hourFilter: null,
      }),
    );

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.liveMode).toBe('polling');
    expect(result.current.error).toBeNull();
    warnSpy.mockRestore();
  });
});
