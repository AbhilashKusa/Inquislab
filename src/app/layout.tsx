import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import SiteNav from '@/components/SiteNav';

const description = 'InquisLab is an AI research lab building technology for industry. Remote roles across India.';

export const metadata: Metadata = {
  metadataBase: new URL('https://www.inquislab.com'),
  title: { default: 'InquisLab | AI Research Lab', template: '%s | InquisLab' },
  description,
  openGraph: {
    type: 'website',
    siteName: 'InquisLab',
    title: 'InquisLab | AI Research Lab',
    description,
    url: 'https://www.inquislab.com',
    images: [{ url: '/og-logo.png', width: 400, height: 400, alt: 'InquisLab' }],
  },
  twitter: { card: 'summary', title: 'InquisLab | AI Research Lab', description, images: ['/og-logo.png'] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <SiteNav />

        <main>{children}</main>

        <footer className="site-footer">
          <div className="footer-inner">
            <div>
              <div>InquisLab © 2026</div>
              <div className="footer-legal">
                Inquis Research Labs Private Limited · CIN U62013TS2026PTC215765 · Hanamkonda, Warangal 506001, Telangana, India
              </div>
            </div>
            <Link href="mailto:careers@inquislab.com">careers@inquislab.com</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
