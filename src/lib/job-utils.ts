// Job utilities - not a server action file

export interface Job {
  id: string;
  team: string;
  title: string;
  location: string;
  type: string;
  tags: string[];
  summary: string;
  sections: { title: string; bullets: string[] }[];
  applyEmail: string;
  applySubject: string;
  applyBody: string;
}

export function getPassword(): string {
  return process.env.ADMIN_PASSWORD || '';
}

export function validatePassword(password: string | null) {
  const current = getPassword();
  if (!current) throw new Error('ADMIN_PASSWORD environment variable is not set.');
  if (password !== current) throw new Error('Invalid controller password.');
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Simple lockout: after 5 wrong passwords, refuse all attempts for 15 minutes.
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;
let failCount = 0;
let lockedUntil = 0;

export function isValidPassword(password: string | null): boolean {
  const current = getPassword();
  if (!current) return false;
  const now = Date.now();
  if (now < lockedUntil) return false;
  if (password && safeEqual(password, current)) {
    failCount = 0;
    return true;
  }
  failCount += 1;
  if (failCount >= MAX_FAILS) {
    lockedUntil = now + LOCK_MS;
    failCount = 0;
  }
  return false;
}

export function buildJobFromForm(formData: FormData): Omit<Job, 'applyEmail' | 'applySubject' | 'applyBody'> & {
  applyEmail: string;
  applySubject: string;
  applyBody: string;
} {
  const title = formData.get('title')?.toString() || 'New Role';
  return {
    id: formData.get('id')?.toString() || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    team: formData.get('team')?.toString() || 'Team 01 · Research & Engineering',
    title,
    location: formData.get('location')?.toString() || 'Remote · India',
    type: formData.get('type')?.toString() || 'Full-time',
    tags: [formData.get('tag')?.toString().trim() || 'Work with founders'],
    summary: formData.get('summary')?.toString() || '',
    sections: Array.from({ length: 4 }).map((_, i) => ({
      title: formData.get(`secTitle${i + 1}`)?.toString() || '',
      bullets: formData.get(`secBullets${i + 1}`)?.toString().split('\n').map(b => b.trim()).filter(Boolean) || []
    })).filter(s => s.title && s.bullets.length > 0),
    applyEmail: 'careers@inquislab.com',
    applySubject: `${title} — Application`,
    applyBody: `Please share:

1. Technical links you're proud of (GitHub, personal website, or a deployed project).
2. A concise explanation of the most ambiguous technical problem you've recently solved.
3. Why you are interested in InquisLab.

No cover letters required.`
  };
}
