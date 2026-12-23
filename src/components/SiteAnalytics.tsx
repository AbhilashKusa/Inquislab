'use client';

import { Analytics } from '@vercel/analytics/next';
import { cleanEvent } from '@/lib/analytics';

export default function SiteAnalytics() {
  return <Analytics beforeSend={cleanEvent} />;
}
