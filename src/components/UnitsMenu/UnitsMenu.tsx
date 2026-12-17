import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactElement } from 'react';
import {
  PRECIPITATION_UNITS,
  TEMPERATURE_UNITS,
  useUnits,
  useUnitsStore,
  WIND_SPEED_UNITS,
  type Units
} from '../../store/unitsStore';
import { TEMPERATURE_SYMBOLS } from '../../lib/units';
import { useT } from '../../i18n';
import './UnitsMenu.scss';

interface UnitGroupProps<K extends keyof Units> {
  name: K;
  legend: string;
  options: readonly Units[K][];
  labelFor: (value: Units[K]) => string;
}

function UnitGroup<K extends keyof Units>({
  name,
  legend,
  options,
  labelFor
}: UnitGroupProps<K>): ReactElement {
  const value = useUnitsStore(state => state[name]);
  const setUnits = useUnitsStore(state => state.setUnits);

  return (
    <fieldset className="units-menu__group">
      <legend className="units-menu__legend">{legend}</legend>
      <div className="units-menu__options">
        {options.map(option => (
          <label key={option} className="units-menu__option">
            <input
              type="radio"
              name={`units-${name}`}
              value={option}
              checked={value === option}
              onChange={() => setUnits({ [name]: option })}
            />
            <span>{labelFor(option)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Header popover for °C/°F, wind speed and precipitation units. */
export function UnitsMenu(): ReactElement {
  const t = useT();
  const units = useUnits();
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    function handlePointerDown(event: PointerEvent): void {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setIsOpen(false);
    }
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && isOpen) {
      setIsOpen(false);
      toggleRef.current?.focus();
    }
  };

  const temperatureLabel = `°${TEMPERATURE_SYMBOLS[units.temperature]}`;
  const windLabel = t.units.windSpeedLabels[units.windSpeed];
  const summary = `${temperatureLabel}, ${windLabel}`;

  return (
    // Escape is handled for the whole popover, wherever focus is inside it.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="units-menu" ref={rootRef} onKeyDown={handleKeyDown}>
      <button
        ref={toggleRef}
        type="button"
        className="units-menu__toggle"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={t.units.menuLabel(summary)}
        onClick={() => setIsOpen(open => !open)}>
        {temperatureLabel}
        {/* Hidden on phones so the header fits 320–375 px; the aria-label keeps the full text. */}
        <span className="units-menu__toggle-extra">, {windLabel}</span>
      </button>
      <div id={panelId} className="units-menu__panel" hidden={!isOpen}>
        <UnitGroup
          name="temperature"
          legend={t.units.temperature}
          options={TEMPERATURE_UNITS}
          labelFor={unit => `°${TEMPERATURE_SYMBOLS[unit]}`}
        />
        <UnitGroup
          name="windSpeed"
          legend={t.units.windSpeed}
          options={WIND_SPEED_UNITS}
          labelFor={unit => t.units.windSpeedLabels[unit]}
        />
        <UnitGroup
          name="precipitation"
          legend={t.units.precipitation}
          options={PRECIPITATION_UNITS}
          labelFor={unit => t.units.precipitationLabels[unit]}
        />
      </div>
    </div>
  );
}
