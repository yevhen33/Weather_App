export type SubmissionKey = 'feedback' | 'ideas';

export const SUBMISSIONS_STORAGE_PREFIX = 'weather-app:submissions:';

export interface StoredSubmission<T> {
  submittedAt: string;
  values: T;
}

export function readSubmissions<T>(key: SubmissionKey): StoredSubmission<T>[] {
  const raw = localStorage.getItem(SUBMISSIONS_STORAGE_PREFIX + key);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredSubmission<T>[]) : [];
  } catch (error) {
    console.warn(`Ignoring corrupted "${key}" submissions in localStorage`, error);
    return [];
  }
}

/**
 * There is no backend, so submissions are kept in localStorage.
 * Throws if storage is unavailable (private mode, quota) so the form can report it.
 */
export function saveSubmission<T>(key: SubmissionKey, values: T): void {
  const next: StoredSubmission<T>[] = [
    ...readSubmissions<T>(key),
    { submittedAt: new Date().toISOString(), values }
  ];
  localStorage.setItem(SUBMISSIONS_STORAGE_PREFIX + key, JSON.stringify(next));
}
