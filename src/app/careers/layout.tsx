import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Careers',
  description: 'Open roles at InquisLab, an AI research lab. Remote across India.',
  openGraph: { title: 'Careers | InquisLab', description: 'Open roles at InquisLab, an AI research lab. Remote across India.' },
};

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
