import { cleanEvent } from '@/lib/analytics';

const send = (path: string) =>
  cleanEvent({ type: 'pageview', url: `https://www.inquislab.com${path}` })?.url.replace('https://www.inquislab.com', '');

describe('cleanEvent', () => {
  it('skips admin pages only', () => {
    expect(send('/admin')).toBeUndefined();
    expect(send('/admin/jobs')).toBeUndefined();
    expect(send('/administrator')).toBe('/administrator');
  });

  it('puts the link source in the path', () => {
    expect(send('/careers/engineer-build?src=LinkedIn')).toBe('/from/linkedin/careers/engineer-build');
    expect(send('/?src=naukri')).toBe('/from/naukri');
  });

  it('drops bad sources, other query text and hashes', () => {
    expect(send('/careers?src=a/b')).toBe('/careers');
    expect(send('/careers?email=x@y.z#apply')).toBe('/careers');
  });
});
