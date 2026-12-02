/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { UvSpeedometerGauge } from '@/components/analytics/UvSpeedometerGauge';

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
