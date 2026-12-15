import { readSubmissions, saveSubmission } from './submissions';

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
