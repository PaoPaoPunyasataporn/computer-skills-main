'use client';

import { useLanguage } from '@/lib/i18n';

export default function LanguageToggle() {
  const { lang, setLang, t } = useLanguage();

  return (
    <div className="lang-toggle" role="group" aria-label={t.nav.langGroup}>
      <button
        type="button"
        className={`lang-btn${lang === 'en' ? ' active' : ''}`}
        aria-pressed={lang === 'en'}
        onClick={() => setLang('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={`lang-btn${lang === 'th' ? ' active' : ''}`}
        aria-pressed={lang === 'th'}
        onClick={() => setLang('th')}
      >
        ไทย
      </button>
    </div>
  );
}
