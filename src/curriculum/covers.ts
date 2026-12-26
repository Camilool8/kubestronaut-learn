/*
 * The cover of each page: the 1200 by 630 picture a chat, a feed or a search shows when somebody shares the link
 * (src/engine/cover.ts draws them, src/pages/cover/[...file].jpg.ts writes the files). A lesson's cover shows one step
 * of its own scene, without words.
 */

/**
 * The step on a lesson's cover, for the lessons where the automatic choice (engine/cover.ts bestStep) is not the one that
 * says what the lesson is about.
 */
export const COVER_STEP: Readonly<Record<string, number>> = {
  "0.1": 5, "2.2": 4, "2.5": 4, "2.7": 4, "3.1": 1, "3.2": 2, "3.6": 6, "3.9": 6,
  "4.2": 5, "4.3": 3, "4.9": 3, "5.2": 1, "6.1": 4, "6.3": 2, "6.4": 2, "6.6": 3,
  "8.1": 2, "9.7": 2, "10.2": 5, "10.3": 2, "11.2": 5, "12.5": 2, "12.10": 6, "13.1": 5,
  "13.2": 3, "14.1": 6, "14.4": 4, "14.8": 1, "14.9": 5, "15.5": 3, "16.6": 5, "17.3": 3,
  "17.4": 3, "17.6": 6, "18.4": 3, "18.6": 4, "18.7": 3, "19.8": 6, "20.2": 4,
};

export const COVER = { width: 1200, height: 630 } as const;

/** A page's cover, relative to the site base. `page` is the page's folder ("" is the home page). */
export const coverPath = (page: string) => `cover/${page === "" ? "home" : page.replace(/\/$/, "")}.jpg`;
