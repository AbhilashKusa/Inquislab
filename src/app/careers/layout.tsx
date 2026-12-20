import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { absolute: 'Careers | InquisLab' },
  description: 'Open roles at InquisLab, an AI research lab. Remote across India.',
  openGraph: { title: 'Careers | InquisLab', description: 'Open roles at InquisLab, an AI research lab. Remote across India.', images: ['/og-logo.png'] },
};

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
