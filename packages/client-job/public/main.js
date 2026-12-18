(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nodes = document.querySelectorAll("[data-reveal]");
  if (reduce) {
    nodes.forEach((el) => el.classList.add("is-in"));
    return;
  }
  requestAnimationFrame(() => {
    nodes.forEach((el) => el.classList.add("is-in"));
  });
})();
