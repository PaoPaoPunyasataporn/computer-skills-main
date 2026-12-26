import type { Metadata } from 'next';
import CompeteApp from '@/components/CompeteApp';

export const metadata: Metadata = {
  title: 'สนามแข่งขัน · Classroom Race · Computer Skills',
  description: 'แข่งพิมพ์ดีด คลิกเมาส์ และตอบสถานการณ์กับเพื่อนแบบสด ๆ · Live classroom digital skills race',
};

// Live races between students. Nothing here is stored beyond the race itself.
export default function ComputePage() {
  return <CompeteApp />;
}
