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
  } else {
    requestAnimationFrame(() => {
      requestAnimationFrame(reveal);
    });
  }

  // Desk iframe is short — confirm booking in place (no jump to another section).
  const button = document.querySelector("#book-ride");
  const note = document.querySelector("#book-note");
  const label = button?.querySelector(".cta-label");
  button?.addEventListener("click", () => {
    button.setAttribute("aria-pressed", "true");
    if (label) label.textContent = "Morning slot held";
    else button.textContent = "Morning slot held";
    button.disabled = true;
    note?.removeAttribute("hidden");
  });
})();
