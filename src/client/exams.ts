/*
 * The exam page's address follows the exam shown (#cka), so it can be shared, kept, and returned to with Back. The
 * switch itself is radio buttons and CSS; the page opens on the address's exam through an inline script (exams.astro).
 */
export function startExams(): void {
  const inputs = [...document.querySelectorAll<HTMLInputElement>('[data-exams] input[name="exam"]')];
  for (const input of inputs) input.addEventListener("change", () => history.replaceState(history.state, "", `#${input.value}`));
  addEventListener("hashchange", () => {
    // Back to the address without an exam: the first one, as the page opens.
    const match = location.hash ? inputs.find((i) => `#${i.value}` === location.hash) : inputs[0];
    if (match) match.checked = true;
  });
}
