// Card order on the About page; texts live in the message dictionaries (about.features).
export const ABOUT_FEATURES = ['result', 'security', 'tool'] as const;

export type AboutIllustration = (typeof ABOUT_FEATURES)[number];
