/** Letters and digits that are hard to mix up when read aloud or copied by hand (no 0/O, 1/I/L, U/V). */
export const CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTWXYZ";
export const CODE_LENGTH = 12;

export function normalizeCode(input: string) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function isCode(code: string) {
  return code.length === CODE_LENGTH && [...code].every((c) => CODE_ALPHABET.includes(c));
}

/** ABCD-EFGH-JKMN */
export function formatCode(code: string) {
  return code.match(/.{1,4}/g)?.join("-") ?? code;
}
