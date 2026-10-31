/* Pause the explanatory signal while its figure is outside the viewport. */
(() => {
  const flows = document.querySelectorAll('.srg-flow');
  if (!flows.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting));
  }, { threshold: 0.2 });
  flows.forEach(flow => observer.observe(flow));
})();
