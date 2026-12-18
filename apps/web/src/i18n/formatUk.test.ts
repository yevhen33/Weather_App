import { uk } from './messages/uk';
import {
  describeTemperature,
  formatDayLabel,
  formatLongDate,
  formatNumber,
  windDirectionLabel
} from '../lib/format';
import { formatWindSpeed } from '../lib/units';
import { describeWeatherCode } from '../lib/weatherCode';
import { METRIC_UNITS } from '../api/openMeteo';

describe('Ukrainian formatting', () => {
  it('labels days and dates', () => {
    expect(formatDayLabel('2026-12-15', '2026-12-15', uk)).toBe('Сьогодні');
    expect(formatDayLabel('2026-12-17', '2026-12-15', uk)).toBe('Чт, 17');
    expect(formatLongDate('2026-12-23', uk)).toBe('Середа, 23 грудня');
  });

  it('uses a decimal comma and Ukrainian units', () => {
    expect(formatNumber(2.47, 1, uk)).toBe('2,5');
    expect(formatNumber(12345.6, 0, uk)).toBe('12346');
    expect(formatWindSpeed(4.25, METRIC_UNITS, uk)).toBe('4,3 м/с');
    expect(windDirectionLabel(45, uk)).toBe('ПнСх');
    expect(describeWeatherCode(63, uk).label).toBe('Дощ');
  });

  it('declines degrees, days and hours', () => {
    expect(describeTemperature(1, 'celsius', uk)).toBe('1 градус за Цельсієм');
    expect(describeTemperature(-3, 'celsius', uk)).toBe('мінус 3 градуси за Цельсієм');
    expect(describeTemperature(25, 'fahrenheit', uk)).toBe('25 градусів за Фаренгейтом');
    expect(uk.daily.title(1)).toBe('1 день');
    expect(uk.daily.title(3)).toBe('3 дні');
    expect(uk.daily.title(14)).toBe('14 днів');
    expect(uk.hourly.title(24)).toBe('24 години');
  });

  it('joins the parts of a day and names the weekday in the right case', () => {
    expect(uk.daily.wet('Дощ', 'вранці')).toBe('Дощ вранці');
    expect(uk.daily.wet('Дощ', 'вночі', 'вранці', 'вдень')).toBe('Дощ вночі, вранці і вдень');
    expect(uk.outlook.dryUntil(5)).toBe('Опадів не чекаємо до п’ятниці');
  });
});
