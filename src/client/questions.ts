/*
 * A link to one exam question (from the search or a shared address) opens its answer. The question stays closed for a
 * reader who comes to the whole group: there the point is to answer first.
 */
export function initQuestions(): void {
  const open = () => {
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (target instanceof HTMLDetailsElement) target.open = true;
  };
  open();
  addEventListener("hashchange", open);
}
