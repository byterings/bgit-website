import Link from 'next/link';
import { CookieSettings } from '../components/Analytics';
import { siteConfig } from '../lib/config';
import { createPageMetadata } from '../lib/seo';

export const metadata = createPageMetadata({
  title: 'Privacy Policy | bgit',
  description: 'How ByteRings handles information and analytics choices on the bgit website.',
  path: '/privacy/',
});

const linkStyle = 'text-[var(--accent)] underline underline-offset-4';
const headingStyle = 'mb-3 text-xl font-semibold text-[var(--foreground)]';

export default function PrivacyPage() {
  return (
    <div className="product-shell px-5 pb-20 pt-32 sm:px-8">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className={linkStyle}>Home</Link>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Privacy policy</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">Updated December 6, 2026</p>

        <div className="mt-8 space-y-8 text-base leading-7 text-[var(--muted)]">
          <p>ByteRings operates the bgit website at bgitcli.com. This policy covers use of the website.</p>

          <section>
            <h2 className={headingStyle}>Optional analytics</h2>
            <p>
              If you allow analytics, the website loads Google Tag Manager to run Google analytics tags. We use analytics
              to understand which pages people visit and which bgit CLI and Desktop packages they choose. Download events
              include the selected package&apos;s file name, format, and target operating system. Google&apos;s analytics tags
              may also measure interactions such as scrolling or outbound link clicks and receive browser, device, and
              network information. Google may process this information outside your country.
            </p>
            <p className="mt-3">
              Google Analytics may set first-party cookies such as <code>_ga</code> and <code>_ga_*</code> to distinguish
              visitors and sessions. Their default lifetime is up to two years, subject to browser limits and tag settings.
              See <a className={linkStyle} href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</a>{' '}
              and <a className={linkStyle} href="https://support.google.com/analytics/answer/11397207">Google&apos;s analytics cookie documentation</a>.
            </p>
          </section>

          <section>
            <h2 className={headingStyle}>Your choices and browser storage</h2>
            <p>
              Analytics is optional. You can reject it and still use all website features. Use{' '}
              <CookieSettings className={`${linkStyle} cursor-pointer`} />{' '}
              here or in the site footer to change or withdraw your consent. We keep your choice in this browser for 180 days.
              Withdrawing consent stops future analytics from this browser. The site also uses browser storage to remember
              your theme and cache the public download totals.
            </p>
          </section>

          <section>
            <h2 className={headingStyle}>GitHub and contacting us</h2>
            <p>
              The website requests public download statistics from GitHub, and download links lead to GitHub. GitHub handles
              those requests under <a className={linkStyle} href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">its privacy statement</a>.
              For privacy questions or requests about your data, email ByteRings at{' '}
              <a className={linkStyle} href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>.
            </p>
          </section>
        </div>
      </article>
    </div>
  );
}
