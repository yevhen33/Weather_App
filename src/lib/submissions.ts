export type SubmissionKey = 'feedback' | 'ideas';

export const SUBMISSIONS_STORAGE_PREFIX = 'weather-app:submissions:';
export const SUBMISSION_KEYS: readonly SubmissionKey[] = ['feedback', 'ideas'];

/** Submissions contain personal data (names, emails), so keep only a few, briefly. */
export const MAX_SUBMISSIONS_PER_KEY = 20;
export const SUBMISSION_MAX_AGE_DAYS = 30;
const MAX_AGE_MS = SUBMISSION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

export interface StoredSubmission<T> {
  submittedAt: string;
  values: T;
}

function isFresh(entry: unknown, now: Date): entry is StoredSubmission<unknown> {
  if (typeof entry !== 'object' || entry === null || !('submittedAt' in entry)) return false;
  const { submittedAt } = entry;
  if (typeof submittedAt !== 'string') return false;
  const time = Date.parse(submittedAt);
  return !Number.isNaN(time) && now.getTime() - time <= MAX_AGE_MS;
}

export function readSubmissions<T>(key: SubmissionKey, now = new Date()): StoredSubmission<T>[] {
  const raw = localStorage.getItem(SUBMISSIONS_STORAGE_PREFIX + key);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(entry => isFresh(entry, now)) as StoredSubmission<T>[];
  } catch (error) {
    console.warn(`Ignoring corrupted "${key}" submissions in localStorage`, error);
    return [];
  }
}

/**
 * There is no backend, so submissions are kept in localStorage: only the newest
 * MAX_SUBMISSIONS_PER_KEY from the last SUBMISSION_MAX_AGE_DAYS days.
 * Throws if storage is unavailable (private mode, quota) so the form can report it.
 */
export function saveSubmission<T>(key: SubmissionKey, values: T, now = new Date()): void {
  const next: StoredSubmission<T>[] = [
    ...readSubmissions<T>(key, now),
    { submittedAt: now.toISOString(), values }
  ].slice(-MAX_SUBMISSIONS_PER_KEY);
  localStorage.setItem(SUBMISSIONS_STORAGE_PREFIX + key, JSON.stringify(next));
}

export function countSubmissions(now = new Date()): number {
  return SUBMISSION_KEYS.reduce((total, key) => total + readSubmissions(key, now).length, 0);
}

/** Deletes every stored submission. Throws if storage is unavailable. */
export function clearSubmissions(): void {
  for (const key of SUBMISSION_KEYS) {
    localStorage.removeItem(SUBMISSIONS_STORAGE_PREFIX + key);
  }
}
