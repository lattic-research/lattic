import { getCountries, getCountryCallingCode } from "libphonenumber-js/min";

export type Country = { iso: string; name: string; dial: string };

/** Every country and territory with a phone code, by name. Used on the server only, so the page stays light. */
export function allCountries(): Country[] {
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  const extra: Record<string, string> = { AC: "Ascension Island", TA: "Tristan da Cunha", XK: "Kosovo" };
  return getCountries()
    .map((iso) => ({ iso, name: extra[iso] ?? names.of(iso) ?? iso, dial: `+${getCountryCallingCode(iso)}` }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}
