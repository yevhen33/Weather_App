export const ABOUT_FEATURES = [
  {
    illustration: 'result',
    title: 'Accurate forecasts',
    text: 'Current conditions and up to 14 days ahead from Open-Meteo, built on national weather services.'
  },
  {
    illustration: 'security',
    title: 'Private by design',
    text: 'No accounts and no tracking. Your location is only used in your browser to look up the forecast.'
  },
  {
    illustration: 'tool',
    title: 'Made for every screen',
    text: 'A responsive layout, light and dark themes, and full keyboard and screen reader support.'
  }
] as const;

export type AboutIllustration = (typeof ABOUT_FEATURES)[number]['illustration'];
