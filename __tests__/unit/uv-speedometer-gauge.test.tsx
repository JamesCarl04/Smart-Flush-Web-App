/** @jest-environment jsdom */
import React from 'react';
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { UvSpeedometerGauge } from '@/components/analytics/UvSpeedometerGauge';

function createManualRafController() {
  let nowMs = 1_000;
  let nextId = 1;
  const callbacks = new Map<number, FrameRequestCallback>();

  const perfSpy = jest
    .spyOn(performance, 'now')
    .mockImplementation(() => nowMs);
  const rafSpy = jest
    .spyOn(window, 'requestAnimationFrame')
    .mockImplementation((cb: FrameRequestCallback) => {
      const id = nextId++;
      callbacks.set(id, cb);
      return id;
    });
  const cafSpy = jest
    .spyOn(window, 'cancelAnimationFrame')
    .mockImplementation((id: number) => {
      callbacks.delete(id);
    });

  return {
    advanceFrame(deltaMs: number) {
      nowMs += deltaMs;
      const queued = Array.from(callbacks.entries());
      callbacks.clear();
      for (const [, cb] of queued) {
        cb(nowMs);
      }
    },
    pendingCount() {
      return callbacks.size;
    },
    restore() {
      perfSpy.mockRestore();
      rafSpy.mockRestore();
      cafSpy.mockRestore();
    },
  };
}

describe('UvSpeedometerGauge (Authentic Ookla Style)', () => {
  it('renders an honest idle state when no UV cleanings exist yet', () => {
    render(
      <UvSpeedometerGauge
        durationSeconds={null}
        status="idle"
        sublabel="Target: 5 seconds per flush"
      />,
    );

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-status',
      'idle',
    );
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'static',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('0.0');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Waiting for Next Flush',
    );
    expect(screen.getByText('Target: 5 seconds per flush')).toBeInTheDocument();
    expect(screen.getByText('5s')).toBeInTheDocument();
  });

  it('renders full cleaning cyan-mint state with arrival highlight pill', () => {
    render(
      <UvSpeedometerGauge
        durationSeconds={5}
        status="completed"
        sublabel="Last run at 6:59:10 PM"
        justArrived={true}
        justArrivedLabel="Just finished · 5.0s"
      />,
    );

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-status',
      'completed',
    );
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'static',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('5.0');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Uninterrupted',
    );
    expect(screen.getByTestId('uv-just-arrived-badge')).toHaveTextContent(
      'Just finished · 5.0s',
    );
  });

  it('renders purple average-run mode for multi-day periods', () => {
    render(
      <UvSpeedometerGauge
        durationSeconds={4.8}
        status="average"
        sublabel="Across 61 runs"
      />,
    );

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-status',
      'average',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('4.8');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Average UV Run',
    );
  });

  it('renders stopped-early state for interrupted cycles', () => {
    render(
      <UvSpeedometerGauge
        durationSeconds={3}
        status="interrupted"
        size="compact"
      />,
    );

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-status',
      'interrupted',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('3.0');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Interrupted',
    );
  });
});

describe('UvSpeedometerGauge (0 -> target -> hold -> 0 auto-return lifecycle)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('starts in Standby at 0.0 with persistent last-run sublabel and completes standby -> sweeping -> holding -> returning -> standby', () => {
    const raf = createManualRafController();

    const { rerender } = render(
      <UvSpeedometerGauge
        durationSeconds={5}
        targetSeconds={5}
        status="completed"
        statusLabel="Uninterrupted"
        sublabel="Last run at 9:21:43 AM"
        autoReturnToZero={true}
        standbyLabel="Standby · Ready"
        standbySublabel="Last run: 5.0s Uninterrupted · 9:21:43 AM"
        sweepNonce={0}
      />,
    );

    // 1. Initial standby state at 0.0
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'standby',
    );
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-status',
      'idle',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('0.0');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Standby · Ready',
    );
    expect(screen.getByTestId('uv-gauge-sublabel')).toHaveTextContent(
      'Last run: 5.0s Uninterrupted · 9:21:43 AM',
    );
    expect(
      screen.queryByTestId('uv-just-arrived-badge'),
    ).not.toBeInTheDocument();

    // 2. New live cycle lands -> sweeping 0 -> 5 over 3000ms
    rerender(
      <UvSpeedometerGauge
        durationSeconds={5}
        targetSeconds={5}
        status="completed"
        statusLabel="Uninterrupted"
        sublabel="Last run at 9:25:10 AM"
        autoReturnToZero={true}
        standbyLabel="Standby · Ready"
        standbySublabel="Last run: 5.0s Uninterrupted · 9:25:10 AM"
        sweepNonce={1}
        justArrived={true}
        justArrivedLabel="Just finished · 5.0s"
      />,
    );

    act(() => {
      raf.advanceFrame(1_500);
    });

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'sweeping',
    );
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-status',
      'completed',
    );
    const midSweepVal = Number(
      screen.getByTestId('uv-gauge-value').textContent,
    );
    expect(midSweepVal).toBeGreaterThan(0);
    expect(midSweepVal).toBeLessThan(5);
    expect(screen.getByTestId('uv-just-arrived-badge')).toHaveTextContent(
      'Just finished · 5.0s',
    );

    // 3. Ramp finishes -> holding at 5.0
    act(() => {
      raf.advanceFrame(1_600);
    });

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'holding',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('5.0');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Uninterrupted',
    );
    expect(screen.getByTestId('uv-just-arrived-badge')).toBeInTheDocument();

    // 4. Hold expires (3000ms) -> returning 5.0 -> 0.0 over 1200ms
    act(() => {
      jest.advanceTimersByTime(3_000);
    });

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'returning',
    );
    expect(
      screen.queryByTestId('uv-just-arrived-badge'),
    ).not.toBeInTheDocument();

    act(() => {
      raf.advanceFrame(600);
    });

    const midReturnVal = Number(
      screen.getByTestId('uv-gauge-value').textContent,
    );
    expect(midReturnVal).toBeGreaterThan(0);
    expect(midReturnVal).toBeLessThan(5);

    // 5. Return finishes -> back to standby at 0.0 with updated Last run caption
    act(() => {
      raf.advanceFrame(700);
    });

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'standby',
    );
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-status',
      'idle',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('0.0');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Standby · Ready',
    );
    expect(screen.getByTestId('uv-gauge-sublabel')).toHaveTextContent(
      'Last run: 5.0s Uninterrupted · 9:25:10 AM',
    );

    raf.restore();
  });

  it('stops at actual duration (2.4s) in amber-rose for interrupted cycles and returns to 0.0', () => {
    const raf = createManualRafController();

    const { rerender } = render(
      <UvSpeedometerGauge
        durationSeconds={null}
        targetSeconds={5}
        status="idle"
        autoReturnToZero={true}
        standbyLabel="Waiting for Next Flush"
        standbySublabel="Target: 5 seconds per flush"
        sweepNonce={0}
      />,
    );

    rerender(
      <UvSpeedometerGauge
        durationSeconds={2.4}
        targetSeconds={5}
        status="interrupted"
        statusLabel="Interrupted"
        sublabel="Last run at 10:02:15 AM"
        autoReturnToZero={true}
        standbyLabel="Standby · Ready"
        standbySublabel="Last run: 2.4s Interrupted (lid opened) · 10:02:15 AM"
        sweepNonce={1}
        justArrived={true}
        justArrivedLabel="Interrupted · 2.4s"
      />,
    );

    // Proportional ramp for 2.4/5 * 3000ms = 1440ms
    act(() => {
      raf.advanceFrame(700);
    });

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'sweeping',
    );
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-status',
      'interrupted',
    );
    expect(
      Number(screen.getByTestId('uv-gauge-value').textContent),
    ).toBeLessThanOrEqual(2.4);

    act(() => {
      raf.advanceFrame(800);
    });

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'holding',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('2.4');
    expect(screen.getByTestId('uv-gauge-status')).toHaveTextContent(
      'Interrupted',
    );
    expect(screen.getByTestId('uv-just-arrived-badge')).toHaveTextContent(
      'Interrupted · 2.4s',
    );

    act(() => {
      jest.advanceTimersByTime(3_000);
    });
    act(() => {
      raf.advanceFrame(1_300);
    });

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'standby',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('0.0');
    expect(screen.getByTestId('uv-gauge-sublabel')).toHaveTextContent(
      'Last run: 2.4s Interrupted (lid opened) · 10:02:15 AM',
    );

    raf.restore();
  });

  it('cleanly cancels prior hold timer when a back-to-back cycle arrives', () => {
    const raf = createManualRafController();

    const { rerender } = render(
      <UvSpeedometerGauge
        durationSeconds={5}
        status="completed"
        autoReturnToZero={true}
        sweepNonce={0}
      />,
    );

    // Cycle 1 arrives and reaches hold
    rerender(
      <UvSpeedometerGauge
        durationSeconds={5}
        status="completed"
        autoReturnToZero={true}
        sweepNonce={1}
      />,
    );
    act(() => {
      raf.advanceFrame(3_100);
    });
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'holding',
    );

    // 2000ms into Cycle 1's 3000ms hold, Cycle 2 (3.0s interrupted) arrives
    act(() => {
      jest.advanceTimersByTime(2_000);
    });
    rerender(
      <UvSpeedometerGauge
        durationSeconds={3}
        status="interrupted"
        autoReturnToZero={true}
        sweepNonce={2}
      />,
    );

    // Advance 1500ms: if Cycle 1's timer hadn't been cleared, it would have forced a premature return
    act(() => {
      jest.advanceTimersByTime(1_500);
      raf.advanceFrame(1_900);
    });

    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'holding',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('3.0');
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-status',
      'interrupted',
    );

    raf.restore();
  });

  it('respects prefers-reduced-motion by stepping directly to hold then standby without rAF frames', () => {
    const originalMatchMedia = window.matchMedia;
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: jest.fn().mockReturnValue({ matches: true }),
    });

    const { rerender } = render(
      <UvSpeedometerGauge
        durationSeconds={5}
        status="completed"
        autoReturnToZero={true}
        standbyLabel="Standby · Ready"
        sweepNonce={0}
      />,
    );

    rerender(
      <UvSpeedometerGauge
        durationSeconds={5}
        status="completed"
        autoReturnToZero={true}
        standbyLabel="Standby · Ready"
        sweepNonce={1}
      />,
    );

    act(() => {
      jest.advanceTimersByTime(0);
    });
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'holding',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('5.0');

    act(() => {
      jest.advanceTimersByTime(3_000);
    });
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'standby',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('0.0');

    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: originalMatchMedia,
    });
  });

  it('resets cleanly to standby if switched away to static mode mid-sweep and back to autoReturnToZero', () => {
    const raf = createManualRafController();

    const { rerender } = render(
      <UvSpeedometerGauge
        durationSeconds={5}
        status="completed"
        autoReturnToZero={true}
        standbyLabel="Standby · Ready"
        sweepNonce={0}
      />,
    );

    // Trigger sweep on Today
    rerender(
      <UvSpeedometerGauge
        durationSeconds={5}
        status="completed"
        autoReturnToZero={true}
        standbyLabel="Standby · Ready"
        sweepNonce={1}
      />,
    );
    act(() => {
      raf.advanceFrame(1_200);
    });
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'sweeping',
    );

    // Switch to Week (static average mode)
    rerender(
      <UvSpeedometerGauge
        durationSeconds={4.8}
        status="average"
        autoReturnToZero={false}
        sweepNonce={1}
      />,
    );
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'static',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('4.8');

    // Switch back to Today -> must cleanly rest in standby at 0.0, NOT frozen mid-sweep
    rerender(
      <UvSpeedometerGauge
        durationSeconds={5}
        status="completed"
        autoReturnToZero={true}
        standbyLabel="Standby · Ready"
        sweepNonce={1}
      />,
    );
    expect(screen.getByTestId('uv-speedometer-gauge')).toHaveAttribute(
      'data-phase',
      'standby',
    );
    expect(screen.getByTestId('uv-gauge-value')).toHaveTextContent('0.0');

    raf.restore();
  });
});
