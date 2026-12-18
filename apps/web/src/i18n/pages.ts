import { loadedPageMessages, useLanguage, type PageMessages } from '.';
import { enPages } from './messages/en.pages';

/**
 * UI strings of the News, About, Contacts, Privacy and 404 pages. Import it only from those pages and
 * their components: it carries the English texts, which must stay out of the initial bundle.
 */
export function usePageT(): PageMessages {
  return loadedPageMessages(useLanguage()) ?? enPages;
}
