/** The longest inline code that is kept on one line: it fits a phone's step card with room to spare. */
const WHOLE = 24;

/**
 * Step text whose short inline code never breaks at a line's end (`--raw` would split after its hyphens). Longer code may
 * still break, so that it cannot push the page sideways.
 */
export const keepCodeWhole = (html: string): string =>
  html.replace(/<code>([^<]*)<\/code>/g, (all, code: string) => (code.length <= WHOLE ? `<code class="whole">${code}</code>` : all));
