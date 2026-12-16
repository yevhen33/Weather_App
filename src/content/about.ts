export const ABOUT_FEATURES = [
  {
    illustration: 'result',
    title: 'Accurate forecasts',
    text: 'Current conditions and up to 14 days ahead from Open-Meteo, built on national weather services.'
  },
  {
    illustration: 'security',
    title: 'Private by design',
    text: 'No accounts, no cookies and no tracking. Only your approximate location (rounded to about 1 km) is sent to the weather and city-name services, and nothing is stored on our side.'
  },
  {
    illustration: 'tool',
    title: 'Made for every screen',
    text: 'A responsive layout, light and dark themes, and full keyboard and screen reader support.'
  }
] as const;

export type AboutIllustration = (typeof ABOUT_FEATURES)[number]['illustration'];
