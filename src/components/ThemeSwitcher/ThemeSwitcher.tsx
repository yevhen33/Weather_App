import type { ReactElement } from 'react';
import { useThemeStore, type ThemeMode } from '../../store/themeStore';
import { Icon, type IconName } from '../Icon/Icon';
import { useT } from '../../i18n';
import './ThemeSwitcher.scss';

const OPTIONS: { mode: ThemeMode; icon: IconName }[] = [
  { mode: 'light', icon: 'sun' },
  { mode: 'system', icon: 'monitor' },
  { mode: 'dark', icon: 'moon' }
];

export function ThemeSwitcher(): ReactElement {
  const t = useT();
  const mode = useThemeStore(state => state.mode);
  const setMode = useThemeStore(state => state.setMode);

  return (
    <div className="theme-switcher" role="group" aria-label={t.theme.groupLabel}>
      {OPTIONS.map(option => (
        <button
          key={option.mode}
          type="button"
          className="theme-switcher__option"
          aria-pressed={mode === option.mode}
          aria-label={t.theme[option.mode]}
          title={t.theme[option.mode]}
          onClick={() => setMode(option.mode)}>
          <Icon name={option.icon} size={18} />
        </button>
      ))}
    </div>
  );
}
