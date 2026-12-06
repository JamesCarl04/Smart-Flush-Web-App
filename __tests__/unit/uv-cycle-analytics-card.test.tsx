/** @jest-environment jsdom */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { UvCycleAnalyticsCard } from '@/components/analytics/UvCycleAnalyticsCard';

const mockApiFetch = jest.fn();
const mockUseDeviceStatus = jest.fn();
const mockOnSnapshot = jest.fn();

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

jest.mock('recharts', () => {
  const MockContainer = ({ children }: { children: React.ReactNode }) => (
    <div data-testid="recharts-responsive-container">{children}</div>
  );
  const MockAreaChart = ({ children }: { children: React.ReactNode }) => (
    <svg data-testid="uv-area-chart">{children}</svg>
  );
  const MockArea = ({ name }: { name?: string }) => (
    <g data-testid="uv-area-series">{name}</g>
  );
  return {
    ResponsiveContainer: MockContainer,
    AreaChart: MockAreaChart,
    Area: MockArea,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
  };
});

describe('UvCycleAnalyticsCard (Authentic Ookla Layout)', () => {
  const sampleApiResponse = {
    success: true,
    data: {
      meta: {
        period: 'day',
        anchorDate: '2026-11-19',
        todayPht: '2026-11-19',
        granularity: 'hour',
        hourFilter: null,
        fromDate: '2026-11-19',
        toDate: '2026-11-19',
        weekFrom: '2026-11-16',
        weekTo: '2026-11-22',
        monthLabel: 'November 2026',
        yearLabel: '2026',
      },
      totals: {
        today: 37,
        selectedDay: 37,
        thisWeek: 61,
        thisMonth: 61,
        thisYear: 61,
        todayDurationSeconds: 185,
        selectedDayDurationSeconds: 185,
        thisWeekDurationSeconds: 305,
        thisMonthDurationSeconds: 305,
        thisYearDurationSeconds: 305,
        periodTotal: 37,
        periodCompleted: 37,
        periodInterrupted: 0,
        avgDurationSeconds: 5,
        totalDurationSeconds: 185,
        completedAvgDurationSeconds: 5,
        interruptedAvgDurationSeconds: null,
        relativeEffectivityPercent: null,
      },
      series: [
        {
          key: '2026-11-19T18',
          label: '18:00',
          tooltipTitle: 'Nov 19, 2026 · 18:00–18:59 PHT',
          count: 3,
          completed: 3,
          interrupted: 0,
          avgDurationSeconds: 5,
          totalDurationSeconds: 15,
          exactTimes: ['18:38:50', '18:40:30', '18:59:10'],
          drillDate: '2026-11-19',
          drillHour: 18,
        },
      ],
      logs: [
        {
          id: 'wwsevPnILqWMTMn4tiMp',
          deviceId: 'toilet-01',
          timestampMs: 1795085950303,
          timestampIso: '2026-11-19T18:59:10+08:00',
          phtDate: '2026-11-19',
          phtTime: '18:59:10',
          hour: 18,
          minute: 59,
          second: 10,
          duration: 5,
          completed: true,
          reason: null,
        },
      ],
      totalLogsInScope: 37,
      latestTimestampMs: 1795085950303,
      syncedAtIso: '2026-11-19T22:50:00+08:00',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockApiFetch.mockResolvedValue(sampleApiResponse);
    mockUseDeviceStatus.mockReturnValue({
      connected: false,
      status: 'offline',
      lastSeen: null,
      staleMs: null,
      reason: 'Offline',
      loading: false,
    });
    mockOnSnapshot.mockImplementation(() => jest.fn());
  });

  it('renders the unified Ookla hero stage, horseshoe speedometer, smooth wave graph, open 3-column breakdown, and history list', async () => {
    render(<UvCycleAnalyticsCard />);

    await waitFor(() => {
      expect(screen.getByTestId('uv-area-chart')).toBeInTheDocument();
    });

    expect(screen.getByText('UV Cleaning Activity')).toBeInTheDocument();
    expect(screen.getByTestId('uv-speedometer-gauge')).toBeInTheDocument();
    // On Today view (idle between flushes), the speedometer rests at 0.0 Standby with persistent Last run summary
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'standby',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('0.0');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Standby · Ready',
    );
    expect(screen.getByTestId('uv-gauge-sublabel')).toHaveTextContent(
      'Last run: 5.0s Uninterrupted · 6:59:10 PM',
    );
    expect(screen.queryByTestId('uv-live-mode-badge')).not.toBeInTheDocument();

    // No biased success-rate donut or technical jargon
    expect(screen.queryByText(/SUCCESS RATE/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Relative Effectivity/i)).not.toBeInTheDocument();

    expect(screen.getAllByText('37').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('61').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByText('3m 5s (185s)')).toBeInTheDocument();
    expect(screen.getByTestId('uv-relative-effectivity')).toHaveTextContent(
      /Interrupted Strength:\s*None interrupted/i,
    );

    expect(screen.getByText('Period Breakdown')).toBeInTheDocument();
    expect(screen.getByText('UV Cleaning History')).toBeInTheDocument();
    expect(screen.getByText('18:59:10')).toBeInTheDocument();
    expect(screen.getByText('toilet-01')).toBeInTheDocument();
  });

  it('re-fetches with matching query params when switching to Exact Time and Week/Month/Year tabs', async () => {
    render(<UvCycleAnalyticsCard />);

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalled();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Exact Time' }));
    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        expect.stringContaining('granularity=second'),
        expect.anything(),
        expect.anything(),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Week' }));
    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        expect.stringContaining('period=week'),
        expect.anything(),
        expect.anything(),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Month' }));
    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        expect.stringContaining('period=month'),
        expect.anything(),
        expect.anything(),
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Year' }));
    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        expect.stringContaining('period=year'),
        expect.anything(),
        expect.anything(),
      );
    });
  });

  it('keeps the gauge static (non-standby) on past Day dates and on Week/Month/Year average views', async () => {
    render(<UvCycleAnalyticsCard />);

    await waitFor(() => {
      expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
        'data-phase',
        'standby',
      );
    });

    // Navigate to Previous day -> historical static readout (5.0 Uninterrupted)
    fireEvent.click(screen.getByRole('button', { name: 'Previous day' }));
    await waitFor(() => {
      expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
        'data-phase',
        'static',
      );
    });
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('5.0');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Uninterrupted',
    );

    // Switch to Week -> static Average UV Run
    fireEvent.click(screen.getByRole('button', { name: 'Week' }));
    await waitFor(() => {
      expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
        'Average UV Run',
      );
    });
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'static',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('5.0');
  });
});
