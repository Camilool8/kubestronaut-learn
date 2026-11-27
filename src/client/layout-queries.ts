/*
 * The page's layout media queries, the one source for TypeScript. The stylesheets cannot import them, so each CSS copy
 * is pinned to these strings by tests/unit/layout-queries.test.ts (same terms, whitespace aside), which also checks
 * that the four lesson layouts never overlap and leave no gap (apart from the 0.02px band between 520 and 520.02px).
 *
 * Written as comma lists of plain `and` terms. The build (Astro's CSS minifier) rewrites every query into Media
 * Queries 4 range syntax (`(width>=900px)`), so the shipped baseline is a browser that reads range syntax (Safari
 * 16.4+, Chrome 104+, Firefox 63+) whatever the source says; the comma form is for the source's readability and for
 * the pin test, which compares terms.
 *
 * Spec: docs/superpowers/specs/2026-11-25-lesson-page-layout-design.md ("Breakpoints").
 */

/**
 * The rail layout (lesson.css "900px and up"): 900px and wider, except a short touch window on its side (a large
 * phone in landscape), which takes the landscape layout instead. Read by the lesson runtime (src/client/lesson/) for the code box's fit, the step
 * card's own scroll box and the step-change scroll.
 */
export const RAIL_LAYOUT =
  "(min-width: 900px) and (min-height: 520.02px), (min-width: 900px) and (orientation: portrait), " +
  "(min-width: 900px) and (pointer: fine), (min-width: 900px) and (pointer: none)";

/**
 * The two-column landscape layout (lesson.css, global.css's 48px bar, ProjectBar.astro's bar padding): a short window
 * on its side, narrower than 900px or on a touch screen at any width.
 */
export const LANDSCAPE_LAYOUT =
  "(max-width: 899.98px) and (max-height: 520px) and (orientation: landscape), " +
  "(pointer: coarse) and (max-height: 520px) and (orientation: landscape)";

/** A tablet (640-899px wide, taller than 520px): the stage and the bar pinned at the top, the card under them. */
export const TABLET_LAYOUT = "(min-width: 640px) and (max-width: 899.98px) and (min-height: 520.02px)";

/** A phone (under 640px, taller than 520px): the stage pinned at the top, Back/Next a fixed bottom bar. */
export const PHONE_LAYOUT = "(max-width: 639.98px) and (min-height: 520.02px)";

/** The course nav is the sidebar from 1260px (CourseNav.astro, global.css); below it, a drawer. */
export const SIDEBAR_LAYOUT = "(min-width: 1260px)";

/** SIDEBAR_LAYOUT's complement, as the stylesheets write it. */
export const DRAWER_LAYOUT = "(max-width: 1259.98px)";
