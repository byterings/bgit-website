'use client';

import { useEffect, useState } from 'react';
import { siteConfig } from '../lib/config';

type DownloadTotals = { cli: number; desktop: number };
type CachedTotals = { totals: DownloadTotals; fetchedAt: number };
type DisplayState = { totals: DownloadTotals | null; status: 'loading' | 'ready' | 'unavailable' };

const refreshInterval = 60 * 60 * 1000;
const cacheKey = `bgit:download-totals:${siteConfig.downloadStatsUrl}`;
const formatCount = new Intl.NumberFormat('en-US');
const counters = [
  { key: 'cli', label: 'BGIT CLI Downloads' },
  { key: 'desktop', label: 'BGIT Desktop Downloads' },
] as const;

function isDownloadCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function parseTotals(data: unknown): DownloadTotals | null {
  if (!data || typeof data !== 'object') return null;

  const { cli, desktop } = data as Record<string, unknown>;
  if (!isDownloadCount(cli) || !isDownloadCount(desktop)) return null;

  return { cli, desktop };
}

function readCache(): CachedTotals | null {
  try {
    const stored = localStorage.getItem(cacheKey);
    if (!stored) return null;

    const { totals: data, fetchedAt } = JSON.parse(stored);
    const totals = parseTotals(data);
    if (totals && Number.isSafeInteger(fetchedAt) && fetchedAt > 0 && fetchedAt <= Date.now()) {
      return { totals, fetchedAt };
    }
  } catch {
    // The cache can be corrupt or unavailable in this browser.
  }
  return null;
}

export default function DownloadCounters() {
  const [state, setState] = useState<DisplayState>({ totals: null, status: 'loading' });

  useEffect(() => {
    let disposed = false;
    let request: AbortController | undefined;
    let timer: number;
    let cached: CachedTotals | null = null;

    async function refresh() {
      cached = readCache() ?? cached;
      const remaining = cached ? cached.fetchedAt + refreshInterval - Date.now() : 0;
      if (cached && remaining > 0) {
        setState({ totals: cached.totals, status: 'ready' });
        timer = window.setTimeout(refresh, remaining);
        return;
      }

      if (cached) setState({ totals: cached.totals, status: 'loading' });

      const controller = new AbortController();
      request = controller;
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      try {
        const response = await fetch(siteConfig.downloadStatsUrl, {
          credentials: 'omit',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Download statistics request failed');

        const data: unknown = await response.json();
        if (!data || typeof data !== 'object') throw new Error('Invalid download statistics');

        const { cli_downloads, desktop_downloads } = data as Record<string, unknown>;
        const totals = parseTotals({ cli: cli_downloads, desktop: desktop_downloads });
        if (!totals) throw new Error('Invalid download statistics');
        if (disposed) return;

        cached = { totals, fetchedAt: Date.now() };
        try {
          localStorage.setItem(cacheKey, JSON.stringify(cached));
        } catch {
          // The counters can still update when storage is disabled.
        }
        setState({ totals, status: 'ready' });
      } catch {
        if (disposed) return;
        setState({ totals: cached?.totals ?? null, status: 'unavailable' });
      } finally {
        window.clearTimeout(timeout);
        request = undefined;
      }

      timer = window.setTimeout(refresh, refreshInterval);
    }

    timer = window.setTimeout(refresh, 0);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      request?.abort();
    };
  }, []);

  const { totals, status } = state;

  return (
    <div role="status" aria-atomic="true" className="mb-8">
      <dl className="grid gap-3 sm:grid-cols-2">
        {counters.map(({ key, label }) => (
          <div key={key} className="quick-install-surface rounded-xl px-4 py-4 sm:px-5">
            <dt className="text-sm font-semibold text-[var(--foreground)]">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums text-[var(--accent)]">
              {totals ? formatCount.format(totals[key]) : <span aria-hidden="true">—</span>}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 min-h-4 text-xs text-[var(--muted)]">
        {!totals && status === 'loading' && 'Loading download totals…'}
        {status === 'unavailable' && (totals ? 'Showing the last available download totals.' : 'Download totals are temporarily unavailable.')}
      </p>
    </div>
  );
}
