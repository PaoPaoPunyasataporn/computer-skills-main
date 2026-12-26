import type { Metadata } from 'next';
import CertDashboard from '@/components/CertDashboard';

export const metadata: Metadata = {
  title: 'แดชบอร์ดครู · Teacher Dashboard · Computer Skills',
};

export default function GuidePage() {
  return <CertDashboard />;
}
