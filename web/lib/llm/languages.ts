export const DRAFT_LANGUAGES = ["sl", "hr", "hu", "cs", "sk", "ro"] as const;
export type DraftLanguage = (typeof DRAFT_LANGUAGES)[number];

export function isDraftLanguage(value: string): value is DraftLanguage {
  return (DRAFT_LANGUAGES as readonly string[]).includes(value);
}
