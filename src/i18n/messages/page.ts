interface PageText {
  title: string;
  description: string;
}

// STATIC_PAGES is also prerendered for bots, so English page titles live in one place.
export const page = ({ title, description }: PageText): PageText => ({ title, description });
