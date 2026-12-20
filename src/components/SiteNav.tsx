'use client';
import Link from 'next/link';

export default function SiteNav() {
  return (
    <nav className="site-nav">
      <div className="nav-inner" style={{ justifyContent: 'space-between' }}>
        <Link href="/" className="logo" aria-label="InquisLab home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-horizontal-bone.svg" alt="InquisLab" width={97} height={22} />
        </Link>
        <div className="nav-links">
          <Link href="/careers">Careers</Link>
        </div>
      </div>
    </nav>
  );
}
