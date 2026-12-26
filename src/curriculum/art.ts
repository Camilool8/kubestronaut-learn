/*
 * The picture of each chapter on the home page: one step of one of its own lessons, drawn without words
 * (src/engine/art.ts). Pick a step that shows the chapter's idea at a small size: few objects, large, no crossed lines.
 */
export const CHAPTER_ART: Readonly<Record<string, { lesson: string; step: number }>> = {
  "00": { lesson: "0.4", step: 5 },
  "01": { lesson: "1.1", step: 5 },
  "02": { lesson: "2.1", step: 3 },
  "03": { lesson: "3.5", step: 3 },
  "04": { lesson: "4.4", step: 6 },
  "05": { lesson: "5.4", step: 3 },
  "06": { lesson: "6.2", step: 2 },
  "07": { lesson: "7.1", step: 3 },
  "08": { lesson: "8.1", step: 3 },
  "09": { lesson: "9.6", step: 3 },
  "10": { lesson: "10.1", step: 4 },
  "11": { lesson: "11.5", step: 3 },
  "12": { lesson: "12.3", step: 3 },
  "13": { lesson: "13.1", step: 5 },
  "14": { lesson: "14.2", step: 7 },
  "15": { lesson: "15.2", step: 4 },
  "16": { lesson: "16.4", step: 3 },
  "17": { lesson: "17.2", step: 6 },
  "18": { lesson: "18.4", step: 6 },
  "19": { lesson: "19.5", step: 3 },
  "20": { lesson: "20.4", step: 3 },
};

/** The picture's file for one theme, relative to the site base. */
export const chapterArtPath = (chapter: string, theme: "light" | "dark") => `art/ch-${chapter}-${theme}.svg`;
