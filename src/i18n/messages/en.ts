import { STATIC_PAGES } from '../../config/pageHead';
import type { TemperatureUnit } from '../../store/unitsStore';

interface PageText {
  title: string;
  description: string;
}

// STATIC_PAGES is also prerendered for bots, so English page titles live in one place.
const page = ({ title, description }: PageText): PageText => ({ title, description });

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
    offlineTitle: "You're offline",
    opensInNewTab: ' (opens in a new tab)'
  },

  layout: {
    skipToContent: 'Skip to content',
    mainNav: 'Main',
    nav: { home: 'Home', search: 'Search', about: 'About', contacts: 'Contacts' },
    copyright: (year: number) => `Weather App © ${year}`,
    privacy: 'Privacy',
    weatherDataBy: 'Weather data by'
  },

  language: {
    groupLabel: 'Language',
    names: { en: 'English', ru: 'Русский' },
    short: { en: 'EN', ru: 'RU' }
  },

  theme: {
    groupLabel: 'Color theme',
    light: 'Light theme',
    system: 'System theme',
    dark: 'Dark theme'
  },

  units: {
    menuLabel: (summary: string) => `Units: ${summary}`,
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
    lead: 'Type at least two letters and pick a city to get a detailed 7-day forecast.',
    inputLabel: 'Search for a city',
    placeholder: 'Start typing a city, e.g. Lviv',
    myLocation: 'Weather for my location',
    results: 'Cities',
    offline: "You're offline. City search needs an internet connection.",
    unavailable: 'Search is unavailable right now. Please try again.',
    searching: 'Searching…',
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
    favorites: 'Favorites',
    favoriteCities: 'Favorite cities',
    recent: 'Recently viewed',
    clear: 'Clear',
    moveUp: (city: string) => `Move ${city} up`,
    moveDown: (city: string) => `Move ${city} down`,
    remove: (city: string) => `Remove ${city} from favorites`,
    favorite: 'Favorite'
  },

  about: {
    meta: page(STATIC_PAGES['/about']),
    title: 'About the app',
    lead: 'Weather App shows the weather where you are right now and lets you check any city in the world. It started as a learning project and now runs on free, open weather data, so no API key is required.',
    whyTitle: 'Why choose us',
    features: {
      result: {
        title: 'Accurate forecasts',
        text: 'Current conditions and up to 14 days ahead from Open-Meteo, built on national weather services.'
      },
      security: {
        title: 'Private by design',
        text: 'No accounts, no cookies and no tracking. Only your approximate location (rounded to about 1 km) is sent to the weather and city-name services, and this site has no database.',
        textWithMonitoring:
          'No accounts, no cookies and no ad tracking. Only your approximate location (rounded to about 1 km) is sent to the weather and city-name services. Anonymous error reports help us fix bugs.'
      },
      tool: {
        title: 'Made for every screen',
        text: 'A responsive layout, light and dark themes, and full keyboard and screen reader support.'
      }
    }
  },

  contacts: {
    meta: page(STATIC_PAGES['/contacts']),
    title: 'We are ready for criticism!',
    lead: 'Found a bug, missing a feature or just want to say hi? Leave your feedback below. It goes straight to the author by email.',
    projectLinksTitle: 'Open source on GitHub',
    sourceCode: 'Source code',
    reportIssue: 'Report an issue'
  },

  notFound: {
    meta: {
      title: 'Page not found',
      description: 'This page does not exist. Search for a city or go back home.'
    },
    title: 'Error 404',
    subtitle: 'Page not found',
    lead: "Sorry, we couldn't find the page at this address. Go back or return home."
  },

  forms: {
    fullName: 'Full name',
    emailNoteBefore: 'This is sent to the author by email. See the ',
    emailNoteLink: 'privacy page',
    emailNoteAfter: ' for details.',
    send: 'Send',
    sending: 'Sending…',
    sendFailed:
      'Could not send your message. What you typed is still here: check your connection and try again in a few minutes.',
    validation: {
      nameTooShort: 'Please enter at least 2 characters',
      emailRequired: 'Email is required',
      emailInvalid: 'Enter a valid email address',
      ratingRequired: 'Please choose a rating',
      messageTooShort: 'Message should be at least 10 characters',
      termsRequired: 'You need to accept the privacy policy',
      ideaTooShort: 'Please enter at least 5 characters',
      tooLong: 'This text is too long'
    },
    feedback: {
      title: 'Leave feedback',
      email: 'Email',
      rating: 'How would you rate the app?',
      ratingPlaceholder: 'Choose one of the options',
      ratings: { 'very-good': 'Very good', good: 'Good', bad: 'Bad', 'very-bad': 'Very bad' },
      message: 'Your message',
      messageHint: 'Optional, at least 10 characters.',
      termsBefore: 'I agree with the ',
      termsLink: 'privacy policy',
      sent: 'Thank you! Your feedback has been sent.'
    },
    idea: {
      title: 'Share your ideas',
      idea: 'Your idea',
      sent: 'Thanks! Your idea has been sent.'
    }
  },

  privacy: {
    meta: page(STATIC_PAGES['/privacy']),
    title: 'Privacy',
    lead: 'Weather App has no accounts, no cookies, no analytics and no database of its own. Here is exactly what leaves your browser and what stays in it.',
    locationTitle: 'Your location',
    locationText: (precision: number) =>
      `The Home page asks your browser for your location. If you allow it, the coordinates are rounded to ${precision} decimal places (about 1 km) before they are used, so your exact position never leaves your device. If you deny access, we show Kyiv instead.`,
    servicesTitle: 'Services we call',
    servicesIntro: 'Your browser talks to these services directly. They also see your IP address.',
    services: {
      openMeteo:
        'the coordinates of the place you are viewing (to get the forecast and air quality) and the text you type into city search',
      bigDataCloud:
        'your approximate coordinates, only if you allow location access, to show the name of your city',
      sentry:
        'error reports (what failed, the page path, browser and OS) and page-speed metrics for a sample of visits. No form data, location, search text, cookies or IP address is included'
    },
    hostingLogs: 'The hosting provider that serves this site may keep standard access logs.',
    messagesTitle: 'Messages you send',
    messagesContent:
      'The feedback form sends your name, email, rating and message. The idea form sends your name and idea. They are used only to read your message and reply to you.',
    messagesDeliveryBefore:
      'The message passes through our hosting provider and is delivered to the author by email with ',
    messagesDeliveryAfter:
      ", which processes it on our behalf. This site keeps no copy; the email stays in the author's mailbox.",
    messagesDeletionBefore: 'To have your message deleted, ask through the ',
    messagesDeletionLink: 'contact form',
    messagesDeletionAfter: ' and use the same email or name.',
    storageTitle: 'What is stored in your browser',
    storageIntroBefore: "These items are saved in your browser's ",
    storageIntroAfter: '. They are never sent anywhere:',
    stored: {
      theme: 'your light / dark / system theme choice',
      language: 'your interface language',
      units: 'your temperature, wind and precipitation units',
      places: 'your favorite and recently viewed cities',
      queryCache:
        'the last forecasts and air-quality data you viewed (up to 24 hours), so they open instantly and offline'
    },
    clearStorage: "You can remove all of it by clearing this site's data in your browser settings."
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
