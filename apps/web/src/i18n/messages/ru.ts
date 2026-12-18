import type { TemperatureUnit } from '../../store/unitsStore';
import { plural } from '../languages';
import type { Messages } from './en';

const LOCALE = 'ru-RU';

const days = (count: number) =>
  `${count} ${plural(LOCALE, count, { one: 'день', few: 'дня', other: 'дней' })}`;

const TEMPERATURE_UNIT_NAMES: Record<TemperatureUnit, string> = {
  celsius: 'Цельсию',
  fahrenheit: 'Фаренгейту'
};

export const ru: Messages = {
  locale: LOCALE,

  common: {
    loading: 'Загрузка…',
    somethingWentWrong: 'Что-то пошло не так',
    tryAgain: 'Попробовать снова',
    goBack: 'Назад',
    goHome: 'На главную',
    done: 'Готово',
    offlineTitle: 'Нет подключения к интернету',
    opensInNewTab: ' (откроется в новой вкладке)'
  },

  layout: {
    skipToContent: 'Перейти к содержимому',
    mainNav: 'Основная навигация',
    footerNav: 'Навигация внизу страницы',
    nav: { home: 'Главная', about: 'О проекте', contacts: 'Контакты' },
    copyright: (year: number) => `Skyhood © ${year}`,
    privacy: 'Конфиденциальность',
    weatherDataBy: 'Данные о погоде:'
  },

  language: {
    groupLabel: 'Язык',
    names: { en: 'English', ru: 'Русский' },
    short: { en: 'EN', ru: 'RU' }
  },

  settings: {
    title: 'Настройки',
    open: (summary: string) => `Настройки: ${summary}`
  },

  theme: {
    groupLabel: 'Тема',
    light: 'Светлая',
    system: 'Как в системе',
    dark: 'Тёмная'
  },

  units: {
    temperature: 'Температура',
    windSpeed: 'Скорость ветра',
    precipitation: 'Осадки',
    windSpeedLabels: { ms: 'м/с', kmh: 'км/ч', mph: 'миль/ч' },
    precipitationLabels: { mm: 'мм', inch: 'дюйм' },
    metres: 'м',
    kilometres: 'км',
    miles: 'миль',
    hectopascals: 'гПа',
    hours: 'ч',
    minutes: 'мин',
    micrograms: 'мкг/м³',
    grains: 'зёрен/м³'
  },

  time: {
    today: 'Сегодня',
    tomorrow: 'Завтра',
    justNow: 'только что',
    minutesAgo: (minutes: number) => `${minutes} мин назад`,
    hoursAgo: (hours: number) => `${hours} ч назад`
  },

  temperature: {
    notAvailable: 'нет данных',
    spoken: (value: number, unit: TemperatureUnit) => {
      const amount = Math.abs(value);
      const degrees = plural(LOCALE, amount, { one: 'градус', few: 'градуса', other: 'градусов' });
      return `${value < 0 ? 'минус ' : ''}${amount} ${degrees} по ${TEMPERATURE_UNIT_NAMES[unit]}`;
    }
  },

  compass: [
    'С',
    'ССВ',
    'СВ',
    'ВСВ',
    'В',
    'ВЮВ',
    'ЮВ',
    'ЮЮВ',
    'Ю',
    'ЮЮЗ',
    'ЮЗ',
    'ЗЮЗ',
    'З',
    'ЗСЗ',
    'СЗ',
    'ССЗ'
  ],

  weatherCodes: {
    0: 'Ясно',
    1: 'Преимущественно ясно',
    2: 'Переменная облачность',
    3: 'Пасмурно',
    45: 'Туман',
    48: 'Туман с изморозью',
    51: 'Слабая морось',
    53: 'Морось',
    55: 'Сильная морось',
    56: 'Слабая ледяная морось',
    57: 'Ледяная морось',
    61: 'Небольшой дождь',
    63: 'Дождь',
    65: 'Сильный дождь',
    66: 'Небольшой ледяной дождь',
    67: 'Ледяной дождь',
    71: 'Небольшой снег',
    73: 'Снег',
    75: 'Сильный снег',
    77: 'Снежная крупа',
    80: 'Небольшой ливень',
    81: 'Ливень',
    82: 'Сильный ливень',
    85: 'Небольшой снегопад',
    86: 'Сильный снегопад',
    95: 'Гроза',
    96: 'Гроза с небольшим градом',
    99: 'Гроза с сильным градом'
  },
  unknownWeather: 'Нет данных',

  levels: {
    uv: {
      low: 'Низкий',
      moderate: 'Умеренный',
      high: 'Высокий',
      veryHigh: 'Очень высокий',
      extreme: 'Экстремальный'
    },
    aqi: {
      good: 'Хорошее',
      fair: 'Приемлемое',
      moderate: 'Умеренное',
      poor: 'Плохое',
      veryPoor: 'Очень плохое',
      extremelyPoor: 'Крайне плохое',
      unhealthyForSensitive: 'Вредно для чувствительных групп',
      unhealthy: 'Вредное',
      veryUnhealthy: 'Очень вредное',
      hazardous: 'Опасное'
    },
    pollen: { low: 'Низкий', moderate: 'Умеренный', high: 'Высокий' }
  },

  pollenTypes: {
    alder: 'Ольха',
    birch: 'Берёза',
    olive: 'Олива',
    grass: 'Злаки',
    mugwort: 'Полынь',
    ragweed: 'Амброзия'
  },

  pressureTrend: { steady: 'стабильно', rising: 'растёт', falling: 'падает' },

  current: {
    yourLocation: 'Ваше местоположение',
    localTime: (clock: string, timezone: string) => `Местное время ${clock} · ${timezone}`,
    conditionsAsOf: (time: string) => `Данные на ${time}`,
    updated: (ago: string) => `обновлено ${ago}`,
    offline: (ago: string) => `офлайн, последняя проверка ${ago}`,
    updating: 'обновление…',
    refreshFailed: (ago: string) => `не удалось обновить, последняя проверка ${ago}`,
    refresh: 'Обновить',
    feelsLike: 'Ощущается как',
    wind: 'Ветер',
    gusts: 'Порывы',
    humidity: 'Влажность',
    precipitation: 'Осадки',
    uvIndex: 'УФ-индекс',
    pressure: 'Давление',
    visibility: 'Видимость',
    cloudCover: 'Облачность',
    dewPoint: 'Точка росы'
  },

  hourly: {
    upcomingTitle: (hours: number) =>
      `Ближайшие ${hours} ${plural(LOCALE, hours, { one: 'час', few: 'часа', other: 'часов' })}`,
    dayTitle: (day: string) => `Почасовой прогноз, ${day}`,
    scrollHint: (title: string) => `${title}, прокрутите по горизонтали, чтобы увидеть больше`,
    now: 'Сейчас',
    precipitationChance: (percent: string) => `вероятность осадков ${percent}`
  },

  daily: {
    title: (count: number) => `Прогноз на ${days(count)}`,
    detailedTitle: (count: number) => `Подробный прогноз на ${days(count)}`,
    high: (temperature: string) => `Днём до ${temperature},`,
    low: (temperature: string) => `ночью до ${temperature}`,
    precipitationProbability: 'Вероятность осадков',
    maxWind: 'Максимальная скорость ветра',
    sunrise: 'Восход',
    sunset: 'Закат'
  },

  dayDetails: {
    highLow: (high: string, low: string) => `Днём до ${high}, ночью до ${low}`,
    feelsLike: 'Ощущается как',
    humidity: 'Влажность',
    precipitationChance: 'Вероятность осадков',
    precipitation: 'Осадки',
    maxWind: 'Макс. ветер',
    windGusts: 'Порывы ветра',
    sunrise: 'Восход',
    sunset: 'Закат',
    daylight: 'Световой день',
    uvIndex: 'УФ-индекс',
    showHourly: 'Показать почасовой прогноз',
    hideHourly: 'Скрыть почасовой прогноз'
  },

  airQuality: {
    title: 'Качество воздуха',
    loading: 'Загрузка данных о качестве воздуха…',
    unavailable: 'Данные о качестве воздуха сейчас недоступны.',
    usScale: 'AQI США (EPA)',
    europeanScale: 'Европейский AQI',
    ozone: 'Озон',
    pollen: 'Пыльца',
    noPollen: 'Сейчас пыльцы почти нет.'
  },

  forecast: {
    loading: 'Загрузка прогноза…',
    offline: 'Прогноз загрузится, как только появится подключение к интернету.',
    loadFailed: 'Не удалось загрузить прогноз'
  },

  errors: {
    generic: 'Произошла непредвиденная ошибка. Попробуйте ещё раз.',
    busy: 'Сервис погоды сейчас перегружен. Подождите минуту и попробуйте снова.',
    serverDown: 'Сервис погоды временно недоступен. Попробуйте позже.',
    badRequest: 'Сервис погоды не смог обработать этот запрос.',
    network:
      'Не удалось связаться с сервисом погоды. Проверьте подключение к интернету и попробуйте снова.',
    invalidResponse: 'Сервис погоды вернул неожиданные данные. Попробуйте позже.'
  },

  geolocation: {
    denied: 'Доступ к местоположению запрещён.',
    unavailable: 'Не удалось определить ваше местоположение.',
    timeout: 'Определение местоположения заняло слишком много времени.',
    unsupported: 'Этот браузер не поддерживает геолокацию.'
  },

  home: {
    meta: {
      title: 'Погода в вашем местоположении',
      description:
        'Текущая погода, почасовой прогноз и прогноз на 14 дней, качество воздуха и пыльца там, где вы находитесь.'
    },
    heading: 'Погода в вашем местоположении',
    detecting: 'Определяем ваше местоположение…',
    fallback: (reason: string, city: string) => `${reason} Показываем погоду для города ${city}.`,
    searchForCity: 'Найти свой город',
    useMyLocation: 'Определить моё местоположение'
  },

  search: {
    meta: {
      title: 'Поиск городов',
      description:
        'Найдите любой город мира и посмотрите текущую погоду, почасовой прогноз и прогноз на 7 дней.'
    },
    title: 'Погода в любом городе мира',
    inputLabel: 'Поиск города',
    placeholder: 'Найти город',
    open: 'Поиск',
    clear: 'Очистить текст',
    cancel: 'Отмена',
    myLocation: 'Моё местоположение',
    results: 'Города',
    offline: { title: 'Нет интернета', text: 'Для поиска городов нужен интернет.' },
    unavailable: { title: 'Поиск недоступен', text: 'Попробуйте ещё раз.' },
    searching: 'Поиск…',
    noResultsTitle: 'Город не найден',
    noResults: (query: string) => `По запросу «${query}» города не найдены.`
  },

  city: {
    metaTitle: 'Прогноз для города',
    metaDescription:
      'Текущая погода, почасовой прогноз и прогноз на 7 дней для любого города мира.',
    weatherIn: (city: string) => `Погода: ${city}`,
    placeDescription: (count: number, place: string) =>
      `Прогноз на ${days(count)} для ${place}: текущая погода, почасовой прогноз, качество воздуха и пыльца.`,
    heading: 'Прогноз погоды',
    notFound: 'Город не найден',
    unknown: 'Неизвестный город',
    invalidLink: 'Эта ссылка не ведёт ни на один город.',
    backToSearch: 'Вернуться к поиску',
    offline: 'Город загрузится, как только появится подключение к интернету.',
    loading: 'Загрузка города…',
    loadFailed: 'Не удалось загрузить город',
    notFoundMessage: 'Мы не нашли этот город. Проверьте ссылку или поищите снова.'
  },

  places: {
    favoriteCities: 'Избранные города',
    recent: 'Недавно просмотренные',
    clear: 'Очистить',
    edit: 'Изменить',
    undo: 'Вернуть',
    removed: (city: string) => `Город удалён из избранного: ${city}`,
    moveUp: (city: string) => `Переместить ${city} выше`,
    moveDown: (city: string) => `Переместить ${city} ниже`,
    remove: (city: string) => `Удалить ${city} из избранного`,
    favorite: 'В избранное'
  },

  offlineBanner:
    'Нет подключения к интернету. Показаны последние загруженные данные; они обновятся, когда связь восстановится.',

  updatePrompt: {
    text: 'Доступна новая версия приложения.',
    reload: 'Обновить',
    later: 'Позже'
  }
};
