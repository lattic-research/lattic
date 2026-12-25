import { linkName, teamLink } from "./team-links";

/** Pages that are counted. Students' private pages (/my/...) and /admin never are. */
export const COUNTED_PAGES = ["/", "/waitlist", "/survey", "/mentors", "/founder", "/team", "/contact", "/privacy", "/terms"] as const;

/**
 * Runs once when someone arrives from outside, not on reloads or when they move around the site.
 * It keeps nothing on their device, and sends only the page, the site they came from and whether they used an invite link.
 */
export const VISIT_SCRIPT = `(function(){try{
var go=function(){
if(navigator.webdriver)return;
var n=performance.getEntriesByType("navigation")[0];if(n&&n.type!=="navigate")return;
var p=location.pathname.replace(/(.)\\/$/,"$1");if(${JSON.stringify(COUNTED_PAGES)}.indexOf(p)<0)return;
var h="";try{h=new URL(document.referrer).hostname}catch(e){}
if(h===location.hostname)return;
var q=new URLSearchParams(location.search);
fetch("/api/visit",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({page:p,host:h,tag:q.get("utm_source")||"",invite:q.has("ref"),link:q.get("from")||""})}).catch(function(){});
};
if(document.prerendering)document.addEventListener("prerenderingchange",go,{once:true});else go();
}catch(e){}})()`;

const SOURCES: [RegExp, string][] = [
  [/whatsapp|(^|\.)wa\.me$|^wa$/, "WhatsApp"],
  [/instagram|^(ig|insta)$/, "Instagram"],
  [/linkedin|lnkd\.in/, "LinkedIn"],
  [/youtube|youtu\.be/, "YouTube"],
  [/facebook|(^|\.)fb\.|^fb$/, "Facebook"],
  [/mail\.google|gmail|outlook|mail\.yahoo|^e-?mail$/, "Email"],
  [/(^|\.)google\.|^google$|android-app.*google/, "Google"],
  [/(^|\.)bing\.|duckduckgo|search\.yahoo/, "Other search"],
];

/** Turns where they came from into one of a few fixed names, so nothing unusual is ever saved. */
export function sourceName(v: { host?: unknown; tag?: unknown; invite?: unknown; link?: unknown }): string {
  const link = teamLink(v.link);
  if (link) return linkName(link);
  if (v.invite === true) return "Friend's invite link";
  for (const raw of [v.tag, v.host]) {
    if (typeof raw !== "string" || !raw) continue;
    const found = SOURCES.find(([re]) => re.test(raw.toLowerCase().slice(0, 200)));
    if (found) return found[1];
  }
  return v.host || v.tag ? "Another website" : "Typed the address or unknown";
}
