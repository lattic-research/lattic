/**
 * Share links for the team: lattic.in/naman opens the normal waitlist and remembers which link was used.
 * They aren't invite links: nobody earns priority from them. Totals are on the admin overview.
 * To add one, add a line here. The short name must not match a page, such as "team" or "survey".
 */
export const TEAM_LINKS = {
  naman: "Naman",
  deepanshu: "Deepanshu",
  manas: "Manas",
  rayyan: "Rayyan",
  manan: "Manan",
  ayaan: "Ayaan",
  anya: "Anya",
  amika: "Amika",
  lattic: "Lattic",
} as const;

export type TeamLink = keyof typeof TEAM_LINKS;

/** The short name if it's one of ours, otherwise nothing. */
export function teamLink(v: unknown): TeamLink | undefined {
  const k = typeof v === "string" ? v.trim().toLowerCase() : "";
  return Object.hasOwn(TEAM_LINKS, k) ? (k as TeamLink) : undefined;
}

export const linkName = (k: TeamLink) => `${TEAM_LINKS[k]}'s link`;
