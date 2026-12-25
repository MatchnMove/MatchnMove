export const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(" ");

/** Joins an address without repeating a city or region the street line already has. */
export function joinAddress(...parts: Array<string | null | undefined>) {
  return parts.reduce<string>((address, part) => {
    const value = part?.trim();
    if (!value || /^not (provided|supplied)$/i.test(value)) return address;
    // "Waikato 3204" already covers both "Waikato" and "3204".
    const known = address.toLowerCase().split(/,\s*/).flatMap((item) => [item, item.replace(/\s+\d{4}$/, ""), item.match(/\s(\d{4})$/)?.[1]]);
    if (known.includes(value.toLowerCase())) return address;
    return address ? `${address}, ${value}` : value;
  }, "");
}
