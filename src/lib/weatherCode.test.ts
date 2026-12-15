import { describeWeatherCode } from './weatherCode';

describe('describeWeatherCode', () => {
  it.each([
    [0, 'Clear sky', 'clear'],
    [2, 'Partly cloudy', 'partly-cloudy'],
    [45, 'Fog', 'fog'],
    [63, 'Rain', 'rain'],
    [75, 'Heavy snowfall', 'snow'],
    [99, 'Thunderstorm with heavy hail', 'thunderstorm']
  ])('describes code %s', (code, label, icon) => {
    expect(describeWeatherCode(code)).toEqual({ label, icon });
  });

  it('falls back for unknown codes', () => {
    expect(describeWeatherCode(1234)).toEqual({ label: 'Unknown', icon: 'cloudy' });
  });
});
