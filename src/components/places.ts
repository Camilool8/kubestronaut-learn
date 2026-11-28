import { course } from "../../course.config";

/** The Kubestronaut sites, in the order the bar (900px and up) and the drawer's foot (below 900px) list them. */
export const places = [
  { id: "learn", href: import.meta.env.BASE_URL },
  { id: "simulator", href: course.landing },
  { id: "docs", href: course.docs },
  { id: "github", href: course.repo },
] as const;

export type PlaceId = (typeof places)[number]["id"];
