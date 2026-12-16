import { useEffect } from 'react';
import { resolveTheme, useThemeStore } from '../store/themeStore';
import { syncThemeColor } from '../lib/themeColor';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Mirrors the chosen theme onto <html data-theme> and the theme-color meta tags,
 * and follows the OS while in "system" mode.
 */
export function useApplyTheme(): void {
  const mode = useThemeStore(state => state.mode);

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const apply = () => {
      const theme = resolveTheme(mode, media.matches);
      document.documentElement.dataset.theme = theme;
      document.documentElement.style.colorScheme = theme;
      syncThemeColor(mode, theme);
    };

    apply();
    if (mode !== 'system') return;

    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [mode]);
}
