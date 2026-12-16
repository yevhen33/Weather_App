import {
  clearSubmissions,
  countSubmissions,
  MAX_SUBMISSIONS_PER_KEY,
  readSubmissions,
  saveSubmission,
  SUBMISSION_MAX_AGE_DAYS
} from './submissions';

describe('submissions storage', () => {
  it('appends submissions instead of overwriting them', () => {
    saveSubmission('ideas', { name: 'Ann', idea: 'First' });
    saveSubmission('ideas', { name: 'Bob', idea: 'Second' });

    const stored = readSubmissions<{ name: string }>('ideas');
    expect(stored.map(s => s.values.name)).toEqual(['Ann', 'Bob']);
    expect(stored[0]?.submittedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('keeps feedback and ideas separate', () => {
    saveSubmission('feedback', { name: 'Ann' });
    expect(readSubmissions('ideas')).toEqual([]);
  });

  it('ignores corrupted data', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem('weather-app:submissions:ideas', '{not json');
    expect(readSubmissions('ideas')).toEqual([]);
    expect(warn).toHaveBeenCalled();
  });

  it('propagates storage failures so the UI can report them', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => saveSubmission('ideas', { name: 'Ann' })).toThrow('QuotaExceededError');
  });
});

describe('submission retention', () => {
  const now = new Date('2026-12-16T12:00:00Z');
  const daysAgo = (days: number) => new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  it(`keeps only the newest ${MAX_SUBMISSIONS_PER_KEY} submissions`, () => {
    for (let i = 0; i < MAX_SUBMISSIONS_PER_KEY + 5; i++) {
      saveSubmission('ideas', { n: i }, now);
    }
    const stored = readSubmissions<{ n: number }>('ideas', now);
    expect(stored).toHaveLength(MAX_SUBMISSIONS_PER_KEY);
    expect(stored[0]?.values.n).toBe(5);
    expect(stored.at(-1)?.values.n).toBe(MAX_SUBMISSIONS_PER_KEY + 4);
  });

  it(`drops submissions older than ${SUBMISSION_MAX_AGE_DAYS} days on read and on save`, () => {
    saveSubmission('feedback', { name: 'Old' }, daysAgo(SUBMISSION_MAX_AGE_DAYS + 1));
    saveSubmission('feedback', { name: 'Recent' }, daysAgo(1));
    expect(readSubmissions<{ name: string }>('feedback', now).map(s => s.values.name)).toEqual([
      'Recent'
    ]);

    saveSubmission('feedback', { name: 'New' }, now);
    const raw = JSON.parse(localStorage.getItem('weather-app:submissions:feedback') ?? '[]');
    expect(raw).toHaveLength(2);
  });

  it('skips malformed entries instead of failing', () => {
    localStorage.setItem(
      'weather-app:submissions:ideas',
      JSON.stringify([
        null,
        { values: {} },
        { submittedAt: 'nope' },
        { submittedAt: now.toISOString(), values: { ok: true } }
      ])
    );
    expect(readSubmissions('ideas', now)).toHaveLength(1);
  });

  it('counts and clears every stored submission', () => {
    saveSubmission('feedback', { name: 'Ann' }, now);
    saveSubmission('ideas', { name: 'Bob' }, now);
    localStorage.setItem('weather-app:theme', '{"state":{"mode":"dark"}}');
    expect(countSubmissions(now)).toBe(2);

    clearSubmissions();

    expect(countSubmissions(now)).toBe(0);
    expect(localStorage.getItem('weather-app:theme')).not.toBeNull();
  });
});
