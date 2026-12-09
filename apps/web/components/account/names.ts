/** Initials and first name from a full name the customer gave (never made up: empty when there is no name). */
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]!)
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .join('')
    .toUpperCase()
    .slice(0, 2);

export const firstNameOf = (name: string | null | undefined) => name?.trim().split(/\s+/)[0] ?? '';

export const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);
