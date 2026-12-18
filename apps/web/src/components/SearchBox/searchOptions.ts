export interface SearchMessage {
  title?: string;
  text: string;
}

/** Shared by the field (aria-activedescendant) and the list. */
export function optionId(listboxId: string, index: number): string {
  return `${listboxId}-option-${index}`;
}
