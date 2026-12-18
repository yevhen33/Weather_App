import { STATIC_PAGES } from '../../config/pageHead';
import { page } from './page';
import type { TemperatureUnit } from '../../store/unitsStore';

const TEMPERATURE_UNIT_NAMES: Record<TemperatureUnit, string> = {
  celsius: 'Celsius',
  fahrenheit: 'Fahrenheit'
};

export const en = {
  locale: 'en-US',

  common: {
    loading: 'Loading…',
    somethingWentWrong: 'Something went wrong',
    tryAgain: 'Try again',
    goBack: 'Go back',
    goHome: 'Go home',
    done: 'Done',
    offlineTitle: "You're offline",
    opensInNewTab: ' (opens in a new tab)'
  },

  layout: {
    skipToContent: 'Skip to content',
    mainNav: 'Main',
    footerNav: 'Footer',
    nav: { home: 'Home', about: 'About', contacts: 'Contacts' },
    copyright: (year: number) => `Skyhood © ${year}`,
    privacy: 'Privacy',
    weatherDataBy: 'Weather data by'
  },

  language: {
    groupLabel: 'Language',
    names: { en: 'English', ru: 'Русский' },
    short: { en: 'EN', ru: 'RU' }
  },

  settings: {
    title: 'Settings',
    open: (summary: string) => `Settings: ${summary}`
  },

  theme: {
    groupLabel: 'Theme',
    light: 'Light',
    system: 'System',
    dark: 'Dark'
  },

  units: {
    temperature: 'Temperature',
    windSpeed: 'Wind speed',
    precipitation: 'Precipitation',
    windSpeedLabels: { ms: 'm/s', kmh: 'km/h', mph: 'mph' },
    precipitationLabels: { mm: 'mm', inch: 'in' },
    metres: 'm',
    kilometres: 'km',
    miles: 'mi',
    hectopascals: 'hPa',
    hours: 'h',
    minutes: 'min',
    micrograms: 'μg/m³',
    grains: 'grains/m³'
  },

  time: {
    today: 'Today',
    tomorrow: 'Tomorrow',
    justNow: 'just now',
    minutesAgo: (minutes: number) => `${minutes} min ago`,
    hoursAgo: (hours: number) => `${hours} h ago`
  },

  temperature: {
    notAvailable: 'not available',
    /** Spoken form, e.g. "minus 3 degrees Celsius". */
    spoken: (value: number, unit: TemperatureUnit) =>
      `${value < 0 ? 'minus ' : ''}${Math.abs(value)} degrees ${TEMPERATURE_UNIT_NAMES[unit]}`
  },

  compass: [
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW'
  ],

  // WMO weather interpretation codes, as documented at https://open-meteo.com/en/docs
  weatherCodes: {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Freezing drizzle',
    61: 'Slight rain',
    63: 'Rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Freezing rain',
    71: 'Slight snowfall',
    73: 'Snowfall',
    75: 'Heavy snowfall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
  },
  unknownWeather: 'Unknown',

  levels: {
    uv: {
      low: 'Low',
      moderate: 'Moderate',
      high: 'High',
      veryHigh: 'Very high',
      extreme: 'Extreme'
    },
    aqi: {
      good: 'Good',
      fair: 'Fair',
      moderate: 'Moderate',
      poor: 'Poor',
      veryPoor: 'Very poor',
      extremelyPoor: 'Extremely poor',
      unhealthyForSensitive: 'Unhealthy for sensitive groups',
      unhealthy: 'Unhealthy',
      veryUnhealthy: 'Very unhealthy',
      hazardous: 'Hazardous'
    },
    pollen: { low: 'Low', moderate: 'Moderate', high: 'High' }
  },

  pollenTypes: {
    alder: 'Alder',
    birch: 'Birch',
    olive: 'Olive',
    grass: 'Grass',
    mugwort: 'Mugwort',
    ragweed: 'Ragweed'
  },

  pressureTrend: { steady: 'steady', rising: 'rising', falling: 'falling' },

  current: {
    yourLocation: 'Your location',
    localTime: (clock: string, timezone: string) => `Local time ${clock} · ${timezone}`,
    conditionsAsOf: (time: string) => `Conditions as of ${time}`,
    updated: (ago: string) => `updated ${ago}`,
    offline: (ago: string) => `offline, last checked ${ago}`,
    updating: 'updating…',
    refreshFailed: (ago: string) => `couldn't update, last checked ${ago}`,
    refresh: 'Refresh',
    feelsLike: 'Feels like',
    wind: 'Wind',
    gusts: 'Gusts',
    humidity: 'Humidity',
    precipitation: 'Precipitation',
    uvIndex: 'UV index',
    pressure: 'Pressure',
    visibility: 'Visibility',
    cloudCover: 'Cloud cover',
    dewPoint: 'Dew point'
  },

  hourly: {
    upcomingTitle: (hours: number) => `Next ${hours} hours`,
    dayTitle: (day: string) => `Hourly forecast, ${day}`,
    scrollHint: (title: string) => `${title}, scroll horizontally for more hours`,
    now: 'Now',
    precipitationChance: (percent: string) => `${percent} chance of precipitation`
  },

  daily: {
    title: (days: number) => `${days}-day forecast`,
    detailedTitle: (days: number) => `${days}-day detailed forecast`,
    high: (temperature: string) => `High ${temperature},`,
    low: (temperature: string) => `low ${temperature}`,
    precipitationProbability: 'Precipitation probability',
    maxWind: 'Maximum wind speed',
    sunrise: 'Sunrise',
    sunset: 'Sunset'
  },

  dayDetails: {
    highLow: (high: string, low: string) => `High ${high}, low ${low}`,
    feelsLike: 'Feels like',
    humidity: 'Humidity',
    precipitationChance: 'Precip. chance',
    precipitation: 'Precipitation',
    maxWind: 'Max wind',
    windGusts: 'Wind gusts',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    daylight: 'Daylight',
    uvIndex: 'UV index',
    showHourly: 'Show hourly forecast',
    hideHourly: 'Hide hourly forecast'
  },

  airQuality: {
    title: 'Air quality',
    loading: 'Loading air quality…',
    unavailable: 'Air quality data is unavailable right now.',
    usScale: 'US AQI (EPA)',
    europeanScale: 'European AQI',
    ozone: 'Ozone',
    pollen: 'Pollen',
    noPollen: 'No significant pollen right now.'
  },

  forecast: {
    loading: 'Loading forecast…',
    offline: "The forecast will load as soon as you're back online.",
    loadFailed: 'Could not load the forecast'
  },

  errors: {
    generic: 'Something unexpected happened. Please try again.',
    busy: 'The weather service is busy right now. Please wait a minute and try again.',
    serverDown: 'The weather service is temporarily unavailable. Please try again later.',
    badRequest: 'The weather service could not handle this request.',
    network: 'Could not reach the weather service. Check your internet connection and try again.',
    invalidResponse: 'The weather service returned unexpected data. Please try again later.'
  },

  geolocation: {
    denied: 'Location access was denied.',
    unavailable: 'Your location could not be determined.',
    timeout: 'Getting your location took too long.',
    unsupported: 'Geolocation is not supported by this browser.'
  },

  home: {
    meta: page(STATIC_PAGES['/']),
    heading: 'Weather for your location',
    detecting: 'Detecting your location…',
    fallback: (reason: string, city: string) => `${reason} Showing weather for ${city}.`,
    searchForCity: 'Search for your city',
    useMyLocation: 'Use my location'
  },

  search: {
    meta: page(STATIC_PAGES['/search']),
    title: 'See the weather in any city in the world',
    inputLabel: 'Search for a city',
    placeholder: 'Find a city',
    open: 'Search',
    clear: 'Clear the text',
    cancel: 'Cancel',
    myLocation: 'My location',
    results: 'Cities',
    offline: { title: "You're offline", text: 'City search needs an internet connection.' },
    unavailable: { title: 'Search is unavailable', text: 'Please try again.' },
    searching: 'Searching…',
    noResultsTitle: 'City not found',
    noResults: (query: string) => `No cities found for “${query}”.`
  },

  city: {
    metaTitle: 'City forecast',
    metaDescription: 'Current weather, hourly and 7-day forecast for any city in the world.',
    weatherIn: (city: string) => `Weather in ${city}`,
    placeDescription: (days: number, place: string) =>
      `${days}-day forecast for ${place}: current conditions, hourly forecast, air quality and pollen.`,
    heading: 'Weather forecast',
    notFound: 'City not found',
    unknown: 'Unknown city',
    invalidLink: 'This link does not point to a valid city.',
    backToSearch: 'Back to search',
    offline: "This city will load as soon as you're back online.",
    loading: 'Loading city…',
    loadFailed: 'Could not load this city',
    notFoundMessage: "We couldn't find this city. Check the link or search again."
  },

  places: {
    favoriteCities: 'Favorite cities',
    recent: 'Recently viewed',
    clear: 'Clear',
    edit: 'Edit',
    undo: 'Undo',
    removed: (city: string) => `${city} removed from favorites`,
    moveUp: (city: string) => `Move ${city} up`,
    moveDown: (city: string) => `Move ${city} down`,
    remove: (city: string) => `Remove ${city} from favorites`,
    favorite: 'Favorite'
  },

  offlineBanner:
    "You're offline. Showing the last loaded data; it will update when you're back online.",

  updatePrompt: {
    text: 'A new version of the app is available.',
    reload: 'Reload',
    later: 'Later'
  }
};

export type Messages = typeof en;
