const containerId = 'GTM-MBLMJXSR';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export type AnalyticsConsent = 'granted' | 'denied';
export const analyticsConsentKey = 'bgit:analytics-consent:v1';
export const openCookieSettingsEvent = 'bgit:open-cookie-settings';
const consentLifetime = 180 * 24 * 60 * 60 * 1000;

export function readAnalyticsConsent(): AnalyticsConsent | null {
  try {
    const stored = localStorage.getItem(analyticsConsentKey);
    if (!stored) return null;

    const { choice, expires } = JSON.parse(stored);
    if ((choice === 'granted' || choice === 'denied') && Number.isFinite(expires) && expires > Date.now()) {
      return choice;
    }
  } catch {
    // If storage is unavailable, analytics starts disabled on each page load.
  }
  return null;
}

export function saveAnalyticsConsent(choice: AnalyticsConsent) {
  try {
    localStorage.setItem(analyticsConsentKey, JSON.stringify({ choice, expires: Date.now() + consentLifetime }));
  } catch {
    // The choice still applies to the current document.
  }
}

export function updateGoogleConsent(action: 'default' | 'update', analytics: AnalyticsConsent) {
  const gtag: (...args: unknown[]) => void = function () {
    // The Google command queue expects the native arguments object.
    // eslint-disable-next-line prefer-rest-params
    (window.dataLayer ??= []).push(arguments);
  };
  gtag('consent', action, {
    analytics_storage: analytics,
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
}

export function loadTagManager() {
  if (document.getElementById(containerId)) return;

  updateGoogleConsent('default', 'denied');
  updateGoogleConsent('update', 'granted');
  window.dataLayer?.push({ 'gtm.start': Date.now(), event: 'gtm.js' });

  const script = document.createElement('script');
  script.id = containerId;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
  document.head.append(script);
}

export function clearAnalyticsCookies() {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=', 1)[0].trim();
    if (!/^_ga(?:_[\w-]+)?$/.test(name)) continue;

    const expired = `${name}=; Max-Age=0; Path=/`;
    document.cookie = expired;
    document.cookie = `${expired}; Domain=${window.location.hostname}`;
    if (window.location.hostname.endsWith('.bgitcli.com')) {
      document.cookie = `${expired}; Domain=bgitcli.com`;
    }
  }
}

const operatingSystems = { darwin: 'macos', linux: 'linux', windows: 'windows' } as const;

export function downloadEvent(link: HTMLAnchorElement) {
  if (link.origin !== 'https://github.com') return null;

  const release = link.pathname.match(/^\/byterings\/bgit\/releases\/(?:latest\/download|download\/[^/]+)\/([^/]+)$/);
  if (!release) return null;

  const fileName = release[1];
  const asset = fileName.match(/^bgit-(desktop-)?(darwin|linux|windows)-(?:amd64|arm64|universal)(?:-installer)?(?:\.(exe|msi|dmg|deb|AppImage|zip))?$/);
  if (!asset) return null;

  const [, desktop, platform, extension] = asset;
  return {
    event: desktop ? 'desktop_download_click' : 'cli_download_click',
    operating_system: operatingSystems[platform as keyof typeof operatingSystems],
    package_format: extension?.toLowerCase() ?? 'binary',
    file_name: fileName,
    page_path: window.location.pathname,
  };
}
