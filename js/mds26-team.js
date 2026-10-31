/* MDS portrait profiles: pointer, touch and keyboard share one selection model. */
(() => {
  'use strict';
  const showcases = [...document.querySelectorAll('[data-team-showcase]')];
  if (!showcases.length) return;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compactLayout = window.matchMedia('(max-width: 760px)');
  const motionAllowed = () => !reducedMotion.matches && !document.body.classList.contains('mds-motion-paused') && !document.hidden;

  showcases.forEach(showcase => {
    const buttons = [...showcase.querySelectorAll('[data-team-person]')];
    const panels = [...showcase.querySelectorAll('[data-team-panel]')];
    if (!buttons.length || buttons.length !== panels.length) return;
    let active = buttons.find(button => button.dataset.teamPerson === showcase.dataset.teamActive) || buttons[0];
    let pointerFrame = 0;
    let cardObserver = null;

    const select = (button, moveFocus = false) => {
      if (!buttons.includes(button)) return;
      const previousIndex = buttons.indexOf(active);
      const nextIndex = buttons.indexOf(button);
      active = button;
      const key = button.dataset.teamPerson;
      showcase.dataset.teamActive = key;
      showcase.dataset.teamDirection = nextIndex < previousIndex ? 'previous' : 'next';
      showcase.style.setProperty('--team-columns', buttons.map(item => item === button ? '1.55fr' : '.85fr').join(' '));
      showcase.style.setProperty('--team-marker-left', `${nextIndex * .85 / 4.1 * 100}%`);
      showcase.style.setProperty('--team-marker-width', `${1.55 / 4.1 * 100}%`);
      buttons.forEach(item => {
        const selected = item === button;
        item.classList.toggle('is-active', selected);
        item.setAttribute('aria-expanded', String(selected));
      });
      panels.forEach(panel => {
        const selected = panel.dataset.teamPanel === key;
        panel.classList.toggle('is-active', selected);
        panel.hidden = !selected;
      });
      if (moveFocus) button.focus({ preventScroll: true });
    };

    showcase.classList.add('is-enhanced');
    select(active);
    buttons.forEach((button, index) => {
      button.style.setProperty('--person-mobile-index', String(index % 2));
      button.addEventListener('click', () => select(button));
      button.addEventListener('focus', () => select(button));
      button.addEventListener('pointerenter', () => {
        if (finePointer.matches) select(button);
      });
      button.addEventListener('keydown', event => {
        let next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = buttons.length - 1;
        else if (compactLayout.matches && event.key === 'ArrowDown') next = (index + 2) % buttons.length;
        else if (compactLayout.matches && event.key === 'ArrowUp') next = (index - 2 + buttons.length) % buttons.length;
        else return;
        event.preventDefault();
        select(buttons[next], true);
      });
      button.addEventListener('pointermove', event => {
        if (!finePointer.matches || !motionAllowed() || !showcase.classList.contains('is-in-view')) return;
        if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
        pointerFrame = window.requestAnimationFrame(() => {
          const rect = button.getBoundingClientRect();
          if (rect.width && rect.height) {
            button.style.setProperty('--portrait-x', `${((event.clientX - rect.left) / rect.width) * 100}%`);
            button.style.setProperty('--portrait-y', `${((event.clientY - rect.top) / rect.height) * 100}%`);
          }
          pointerFrame = 0;
        });
      });
      button.addEventListener('pointerleave', () => {
        button.style.removeProperty('--portrait-x');
        button.style.removeProperty('--portrait-y');
      });
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          showcase.classList.toggle('is-in-view', entry.isIntersecting);
          if (entry.isIntersecting) showcase.classList.add('is-entered');
          else if (pointerFrame) {
            window.cancelAnimationFrame(pointerFrame);
            pointerFrame = 0;
          }
        });
      }, { threshold: .12 });
      observer.observe(showcase);
      const observeCompactCards = () => {
        cardObserver?.disconnect();
        cardObserver = null;
        if (!compactLayout.matches) return;
        cardObserver = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            entry.target.classList.toggle('is-card-in-view', entry.isIntersecting);
            if (entry.isIntersecting) entry.target.classList.add('is-card-entered');
          });
        }, { threshold: .18 });
        buttons.forEach(button => cardObserver.observe(button));
      };
      observeCompactCards();
      compactLayout.addEventListener?.('change', observeCompactCards);
    } else showcase.classList.add('is-in-view', 'is-entered');
    document.addEventListener('visibilitychange', () => {
      showcase.classList.toggle('is-suspended', document.hidden);
      if (document.hidden && pointerFrame) {
        window.cancelAnimationFrame(pointerFrame);
        pointerFrame = 0;
      }
    });
  });
})();
