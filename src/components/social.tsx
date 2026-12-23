import { cn } from "@/lib/utils";

/**
 * An empty link hides its button. Lattic's own accounts aren't confirmed yet, so both are empty. The addresses used
 * before were https://www.instagram.com/research.lattic/ and https://www.linkedin.com/company/lattic/
 */
export const LINKS = {
  naman: "https://www.linkedin.com/in/naman-pareek-894252331/",
  instagram: "",
  linkedin: "",
  /** WhatsApp link for people on the waitlist. Set NEXT_PUBLIC_WHATSAPP_URL in Vercel and the button appears. */
  whatsapp: /^https:\/\/\S+$/.test(process.env.NEXT_PUBLIC_WHATSAPP_URL ?? "") ? process.env.NEXT_PUBLIC_WHATSAPP_URL! : "",
};

export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-[18px]", className)} fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-[18px]", className)} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Lattic's own accounts, as round icon links. Shows only the ones that have an address. */
export function SocialLinks({ className }: { className?: string }) {
  const item = "grid size-11 place-items-center rounded-full border border-line text-soft transition-colors hover:border-mute hover:text-paper";
  if (!LINKS.instagram && !LINKS.linkedin) return null;
  return (
    <ul className={cn("flex gap-2.5", className)}>
      {LINKS.instagram && <li>
        <a className={item} href={LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Lattic on Instagram">
          <InstagramIcon />
        </a>
      </li>}
      {LINKS.linkedin && <li>
        <a className={item} href={LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Lattic on LinkedIn">
          <LinkedInIcon />
        </a>
      </li>}
    </ul>
  );
}
