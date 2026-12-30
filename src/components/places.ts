import { course } from "../../course.config";

/** The site's own pages, in the order the bar (900px and up) and the top of the course menu (below 900px) list them. */
export const places = [
  { id: "course", href: import.meta.env.BASE_URL },
  { id: "exams", href: `${import.meta.env.BASE_URL}exams/` },
  { id: "cluster", href: `${import.meta.env.BASE_URL}cluster/` },
  { id: "simulator", href: `${import.meta.env.BASE_URL}practice/` },
] as const;

export type PlaceId = (typeof places)[number]["id"];

/** Where a reader reports a mistake: a new issue on the course's repository, its title filled in when the page is known. */
export const reportLink = (title?: string) => `${course.source}/issues/new${title ? `?title=${encodeURIComponent(title)}` : ""}`;
