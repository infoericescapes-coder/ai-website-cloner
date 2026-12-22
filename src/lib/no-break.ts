/** Keeps names like "X-T5" and "16-55mm" on one line. Display only: never use it for links or search text. */
export const noBreak = (s: string) => s.replace(/(\w)-(?=\w)/g, "$1-\u2060");
