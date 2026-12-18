import { STATIC_PAGES } from '../../config/pageHead';
import { page } from './page';

/** Texts that only the About, Contacts, Privacy and 404 pages use; they load with those pages. */
export const enPages = {
  about: {
    meta: page(STATIC_PAGES['/about']),
    title: 'About the app',
    lead: 'Skyhood shows the weather where you are right now and lets you check any city in the world. It started as a learning project and now runs on free, open weather data, so no API key is required.',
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
    lead: 'Skyhood has no accounts, no cookies, no analytics and no database of its own. Here is exactly what leaves your browser and what stays in it.',
    locationTitle: 'Your location',
    locationText: (precision: number) =>
      `The Home page asks your browser for your location. If you allow it, the coordinates are rounded to ${precision} decimal places (about 1 km) before they are used, so your exact position never leaves your device. If you deny access, we show Kyiv instead.`,
    servicesTitle: 'Services we call',
    servicesIntro: 'Your browser talks to these services directly. They also see your IP address.',
    services: {
      openMeteo:
        'the coordinates of the place you are viewing (to get the forecast and air quality) and of your saved cities (to show their temperatures), and the text you type into city search',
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
  }
};

export type PageMessages = typeof enPages;
