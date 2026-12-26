import type { Metadata } from 'next';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';
import { LanguageProvider } from '@/lib/i18n';
import NavMotion from '@/components/NavMotion';

export const metadata: Metadata = {
  title: 'ทักษะคอมพิวเตอร์ · DigComp 3.0',
  description: 'บทเรียนคอมพิวเตอร์เชิงโต้ตอบภาษาไทยและอังกฤษ · Interactive Digital Literacy (DigComp 3.0)',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Scrapbook type: Permanent Marker (headings), Caveat Brush (buttons/nav), Gochi Hand (notes),
            Special Elite (labels), Nunito + Noto Sans Thai Looped (body), Mali (Thai headings and labels); JetBrains Mono for codes, Sarabun for the certificate canvas. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat+Brush&family=Gochi+Hand&family=JetBrains+Mono:wght@500;700&family=Mali:wght@400;500;600;700&family=Noto+Sans+Thai+Looped:wght@400;500;700&family=Nunito:wght@400;500;700;800&family=Permanent+Marker&family=Sarabun:wght@600;700&family=Special+Elite&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <NavMotion />
        <LanguageProvider>
          {children}
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  );
}
