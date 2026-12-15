(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('revealed');
      observer.unobserve(target);
    }
  }, { threshold: 0.06 });

  const targets = '.collection, .tiles a, .grid a, .intro, .library';
  for (const element of document.querySelectorAll(targets)) {
    element.classList.add('reveal');
    observer.observe(element);
  }
})();
