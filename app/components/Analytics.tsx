'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  analyticsConsentKey,
  clearAnalyticsCookies,
  downloadEvent,
  loadTagManager,
  openCookieSettingsEvent,
  readAnalyticsConsent,
  saveAnalyticsConsent,
  updateGoogleConsent,
  type AnalyticsConsent,
} from '../lib/analytics';

const choiceStyle = 'rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-semibold transition hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]';

export function CookieSettings({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={(event) => window.dispatchEvent(new CustomEvent(openCookieSettingsEvent, { detail: event.currentTarget }))}
    >
      Cookie settings
    </button>
  );
}

function stopAnalytics() {
  updateGoogleConsent('update', 'denied');
  clearAnalyticsCookies();
  // A fresh document removes listeners installed by the container and its tags.
  window.location.reload();
}

export default function Analytics() {
  const pathname = usePathname();
  const [consent, setConsent] = useState<AnalyticsConsent | null>(null);
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const stored = readAnalyticsConsent();
      setConsent(stored);
      setOpen((alreadyOpen) => alreadyOpen || !stored);
    });
    function showSettings(event: Event) {
      trigger.current = (event as CustomEvent<HTMLButtonElement>).detail;
      setOpen(true);
      requestAnimationFrame(() => heading.current?.focus());
    }
    window.addEventListener(openCookieSettingsEvent, showSettings);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(openCookieSettingsEvent, showSettings);
    };
  }, []);

  useEffect(() => {
    if (consent !== 'granted' || !pathname || lastPath.current === pathname) return;
    loadTagManager();
    window.dataLayer?.push({
      event: 'bgit_page_view',
      page_path: pathname,
      page_location: `${window.location.origin}${pathname}`,
    });
    lastPath.current = pathname;
  }, [consent, pathname]);

  useEffect(() => {
    if (consent !== 'granted') return;

    function trackDownload(event: MouseEvent) {
      if (event.type === 'auxclick' && event.button !== 1) return;
      if (!(event.target instanceof Element)) return;

      const link = event.target.closest('a[href]');
      if (!(link instanceof HTMLAnchorElement)) return;

      const data = downloadEvent(link);
      if (data) window.dataLayer?.push(data);
    }

    function syncConsent(event: StorageEvent) {
      if ((event.key === analyticsConsentKey || event.key === null) && readAnalyticsConsent() !== 'granted') {
        stopAnalytics();
      }
    }

    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted && readAnalyticsConsent() !== 'granted') stopAnalytics();
    }

    document.addEventListener('click', trackDownload, true);
    document.addEventListener('auxclick', trackDownload, true);
    window.addEventListener('storage', syncConsent);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('click', trackDownload, true);
      document.removeEventListener('auxclick', trackDownload, true);
      window.removeEventListener('storage', syncConsent);
      window.removeEventListener('pageshow', onPageShow);
    };
  }, [consent]);

  function closeSettings() {
    setOpen(false);
    trigger.current?.focus();
    trigger.current = null;
  }

  function choose(choice: AnalyticsConsent) {
    saveAnalyticsConsent(choice);
    if (choice === 'denied' && consent === 'granted') {
      stopAnalytics();
      return;
    }
    setConsent(choice);
    closeSettings();
  }

  if (!open) return null;

  return (
    <section
      aria-labelledby="cookie-settings-heading"
      onKeyDown={(event) => { if (event.key === 'Escape' && consent) closeSettings(); }}
      className="fixed inset-x-4 bottom-4 z-[60] max-h-[calc(100dvh-2rem)] overflow-auto rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-5 text-[var(--foreground)] shadow-xl sm:right-auto sm:max-w-md"
    >
      <h2 id="cookie-settings-heading" ref={heading} tabIndex={-1} className="font-semibold">Analytics cookies</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
        With your permission, we use Google to measure page visits and download clicks.
        You can change your choice anytime in Cookie settings.{' '}
        <Link href="/privacy/" className="text-[var(--accent)] underline underline-offset-2">Privacy policy</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={choiceStyle} onClick={() => choose('denied')}>Reject analytics</button>
        <button type="button" className={choiceStyle} onClick={() => choose('granted')}>Allow analytics</button>
        {consent && <button type="button" className="px-2 text-sm underline underline-offset-2" onClick={closeSettings}>Close</button>}
      </div>
    </section>
  );
}
