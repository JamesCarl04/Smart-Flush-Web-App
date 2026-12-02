import type { User } from 'firebase/auth';
import { apiFetch } from '@/lib/api-client';

function createMockUser(uid: string): User {
  return {
    uid,
    getIdToken: jest.fn().mockResolvedValue('mock-token'),
  } as unknown as User;
}

function setNodeEnv(value: string): void {
  (process.env as Record<string, string | undefined>)['NODE_ENV'] = value;
}

describe('apiFetch caching and coalescing', () => {
  const originalEnv = process.env.NODE_ENV ?? 'test';
  const originalFetch = global.fetch;

  beforeEach(() => {
    setNodeEnv('production');
  });

  afterEach(() => {
    setNodeEnv(originalEnv);
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('reuses cached GET responses within TTL when cache option is not no-store', async () => {
    const mockFetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, count: 1 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, count: 2 }),
      });
    global.fetch = mockFetch as unknown as typeof fetch;

    const user = createMockUser('user-default-cache');
    const first = await apiFetch<{ success: boolean; count: number }>(
      '/api/devices',
      user,
    );
    const second = await apiFetch<{ success: boolean; count: number }>(
      '/api/devices',
      user,
    );

    expect(first.count).toBe(1);
    expect(second.count).toBe(1);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('bypasses the 8s GET cache when cache: no-store is passed', async () => {
    const mockFetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, count: 1 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, count: 2 }),
      });
    global.fetch = mockFetch as unknown as typeof fetch;

    const user = createMockUser('user-no-store');
    const path = '/api/analytics/uv-cycles?period=day&date=2026-12-02&since=1000';

    const first = await apiFetch<{ success: boolean; count: number }>(
      path,
      user,
      { cache: 'no-store' },
    );
    const second = await apiFetch<{ success: boolean; count: number }>(
      path,
      user,
      { cache: 'no-store' },
    );

    expect(first.count).toBe(1);
    expect(second.count).toBe(2);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('still coalesces simultaneous in-flight identical GET requests under cache: no-store', async () => {
    let resolveResponse!: (value: unknown) => void;
    const pendingResponse = new Promise((resolve) => {
      resolveResponse = resolve;
    });

    const mockFetch = jest.fn().mockReturnValue(pendingResponse);
    global.fetch = mockFetch as unknown as typeof fetch;

    const user = createMockUser('user-inflight');
    const path = '/api/analytics/uv-cycles?period=day&date=2026-12-02';

    const p1 = apiFetch<{ success: boolean; count: number }>(path, user, {
      cache: 'no-store',
    });
    const p2 = apiFetch<{ success: boolean; count: number }>(path, user, {
      cache: 'no-store',
    });

    resolveResponse({
      ok: true,
      status: 200,
      json: async () => ({ success: true, count: 42 }),
    });

    const [r1, r2] = await Promise.all([p1, p2]);
    expect(r1.count).toBe(42);
    expect(r2.count).toBe(42);
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('invalidates any previously cached GET response when a no-store request runs', async () => {
    const mockFetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, count: 1 }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ success: true, count: 2 }),
      });
    global.fetch = mockFetch as unknown as typeof fetch;

    const user = createMockUser('user-invalidate');
    const path = '/api/analytics/uv-cycles?period=day&date=2026-12-02';

    const cached = await apiFetch<{ success: boolean; count: number }>(
      path,
      user,
    );
    const fresh = await apiFetch<{ success: boolean; count: number }>(
      path,
      user,
      { cache: 'no-store' },
    );

    expect(cached.count).toBe(1);
    expect(fresh.count).toBe(2);
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});
