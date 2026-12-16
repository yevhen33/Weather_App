import type { ResolvedTheme, ThemeMode } from '../store/themeStore';

/** Browser UI colour per theme; must match --color-bg in design-system.scss. */
export const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: '#ffffff',
  dark: '#1c1a1a'
};

const SCHEME_QUERY = /prefers-color-scheme:\s*(light|dark)/;

/**
 * index.html ships one theme-color per OS scheme. A manually picked theme has to win over
 * the OS, so both tags get that theme's colour; "system" restores the per-scheme colours.
 */
export function syncThemeColor(mode: ThemeMode, resolved: ResolvedTheme): void {
  document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach(meta => {
    const scheme = SCHEME_QUERY.exec(meta.media)?.[1] as ResolvedTheme | undefined;
    meta.content = mode === 'system' && scheme ? THEME_COLORS[scheme] : THEME_COLORS[resolved];
  });
}
