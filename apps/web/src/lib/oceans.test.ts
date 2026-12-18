import { oceanAt } from './oceans';

describe('oceanAt', () => {
  it.each([
    ['Miami', 25.8, -80.2, 'northAtlantic'],
    ['Gulf of Mexico', 22, -95, 'northAtlantic'],
    ['Caribbean off Honduras', 16.5, -85, 'northAtlantic'],
    ['Acapulco', 16.8, -99.9, 'eastPacific'],
    ['off El Salvador', 12.5, -90, 'eastPacific'],
    ['Baja California', 23, -110, 'eastPacific'],
    ['Hawaii', 20, -156, 'eastPacific'],
    ['Philippines', 14, 125, 'westPacific'],
    ['Bay of Bengal', 15, 88, 'northIndian'],
    ['Arabian Sea', 18, 62, 'northIndian'],
    ['Madagascar', -18, 50, 'southIndian'],
    ['north-west Australia', -20, 116, 'southIndian'],
    ['Queensland', -18, 148, 'southPacific'],
    ['Samoa', -13, -172, 'southPacific'],
    ['off Brazil', -28, -45, 'southAtlantic']
  ])('%s', (_, latitude, longitude, ocean) => {
    expect(oceanAt(latitude, longitude)).toBe(ocean);
  });
});
