'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/lib/i18n';
import LanguageToggle from './LanguageToggle';

export default function TopBar({ rightSlot }: { rightSlot?: React.ReactNode }) {
  const pathname = usePathname() ?? '/';
  const { t } = useLanguage();

  const onDigital = pathname === '/' || pathname.startsWith('/area');
  const onAi = pathname.startsWith('/ai');
  const onCompete = pathname.startsWith('/compete');
  const onGuide = pathname.startsWith('/guide');

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M8 20h8M12 16v4" />
            </svg>
          </span>
          <span className="brand-name">{t.siteName}</span>
          <span className="brand-tag">{t.siteTag}</span>
        </Link>

        <div className="topbar-right">
          <nav className="topnav" aria-label="Primary">
            <Link href="/" className={`topnav-link${onDigital ? ' active' : ''}`} aria-current={onDigital ? 'page' : undefined}>
              {t.nav.digital}
            </Link>
            <Link href="/ai" className={`topnav-link${onAi ? ' active' : ''}`} aria-current={onAi ? 'page' : undefined}>
              {t.nav.ai}
            </Link>
            <Link href="/compete" className={`topnav-link${onCompete ? ' active' : ''}`} aria-current={onCompete ? 'page' : undefined}>
              {t.nav.compete}
            </Link>
            <Link href="/guide" className={`topnav-link${onGuide ? ' active' : ''}`} aria-current={onGuide ? 'page' : undefined}>
              {t.nav.guide}
            </Link>
          </nav>

          <div className="topbar-actions">
            {rightSlot}
            <LanguageToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
