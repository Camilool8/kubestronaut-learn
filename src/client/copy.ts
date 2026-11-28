/** Writes text to the clipboard. Never rejects: a missing clipboard, a denied permission or a throw all give "failed". */
export async function copyText(text: string, clip?: Pick<Clipboard, "writeText"> | undefined): Promise<"copied" | "failed"> {
  if (!clip) return "failed";
  try {
    await clip.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
