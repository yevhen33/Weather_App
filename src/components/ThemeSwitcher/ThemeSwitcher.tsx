import type { ReactElement } from 'react';
import { useThemeStore, type ThemeMode } from '../../store/themeStore';
import { Icon, type IconName } from '../Icon/Icon';
import './ThemeSwitcher.scss';

const OPTIONS: { mode: ThemeMode; label: string; icon: IconName }[] = [
  { mode: 'light', label: 'Light theme', icon: 'sun' },
  { mode: 'system', label: 'System theme', icon: 'monitor' },
  { mode: 'dark', label: 'Dark theme', icon: 'moon' }
];

export function ThemeSwitcher(): ReactElement {
  const mode = useThemeStore(state => state.mode);
  const setMode = useThemeStore(state => state.setMode);

  return (
    <div className="theme-switcher" role="group" aria-label="Color theme">
      {OPTIONS.map(option => (
        <button
          key={option.mode}
          type="button"
          className="theme-switcher__option"
          aria-pressed={mode === option.mode}
          aria-label={option.label}
          title={option.label}
          onClick={() => setMode(option.mode)}>
          <Icon name={option.icon} size={18} />
        </button>
      ))}
    </div>
  );
}
