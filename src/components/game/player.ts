/** Longest character name that still fits beside the portrait. */
export const NAME_MAX = 12;

/** The name as it is shown: trimmed, single spaces, at most NAME_MAX characters. Empty means no valid name. */
export function cleanName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, NAME_MAX).trim();
}
