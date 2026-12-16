import { syncThemeColor, THEME_COLORS } from './themeColor';

function addMeta(media: string, content: string): HTMLMetaElement {
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.media = media;
  meta.content = content;
  document.head.append(meta);
  return meta;
}

describe('syncThemeColor', () => {
  let light: HTMLMetaElement;
  let dark: HTMLMetaElement;

  beforeEach(() => {
    light = addMeta('(prefers-color-scheme: light)', THEME_COLORS.light);
    dark = addMeta('(prefers-color-scheme: dark)', THEME_COLORS.dark);
  });

  afterEach(() => {
    light.remove();
    dark.remove();
  });

  it('forces the picked theme colour regardless of the OS scheme', () => {
    syncThemeColor('dark', 'dark');
    expect(light.content).toBe(THEME_COLORS.dark);
    expect(dark.content).toBe(THEME_COLORS.dark);

    syncThemeColor('light', 'light');
    expect(dark.content).toBe(THEME_COLORS.light);
  });

  it('restores per-scheme colours in system mode', () => {
    syncThemeColor('dark', 'dark');
    syncThemeColor('system', 'light');
    expect(light.content).toBe(THEME_COLORS.light);
    expect(dark.content).toBe(THEME_COLORS.dark);
  });
});
