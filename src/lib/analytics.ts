import type { BeforeSendEvent } from '@vercel/analytics/next';

/**
 * Skips /admin. Turns ?src=linkedin on a shared link into a /from/linkedin/... path,
 * so the free analytics plan can count visits per source. Drops all other query text.
 */
export function cleanEvent(event: BeforeSendEvent): BeforeSendEvent | null {
  const url = new URL(event.url);
  if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return null;

  const src = url.searchParams.get('src')?.toLowerCase();
  if (src && /^[a-z0-9-]{1,30}$/.test(src)) {
    url.pathname = `/from/${src}${url.pathname === '/' ? '' : url.pathname}`;
  }
  url.search = '';
  url.hash = '';
  return { ...event, url: url.toString() };
}
