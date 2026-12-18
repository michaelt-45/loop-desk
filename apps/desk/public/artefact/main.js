(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = document.querySelector(".hero");
  const nodes = document.querySelectorAll("[data-reveal]");

  const reveal = () => {
    nodes.forEach((el) => el.classList.add("is-in"));
  };

  if (hero) {
    hero.classList.add("is-ready");
  }

  if (reduce) {
    reveal();
    return;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(reveal);
  });
})();
