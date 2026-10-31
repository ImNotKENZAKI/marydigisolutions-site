/* Founder-led review: native topic tabs and a decorative route with shared motion controls. */
(() => {
  'use strict';

  function initializeMaryAppointment() {
    const root = document.querySelector('[data-mary-appointment]');
    if (!root || root.dataset.maryInitialized === 'true') return;

    const buttons = [...root.querySelectorAll('button[data-mary-topic]')];
    const panels = [...root.querySelectorAll('[data-mary-panel]')];
    if (!buttons.length || !panels.length) return;
    root.dataset.maryInitialized = 'true';

    const keys = buttons.map(button => button.dataset.maryTopic);
    const routeKeys = ['website', 'funnel', 'automation', 'booking', 'appointment'];
    // The four nodes sit at 12.5%, 37.5%, 62.5%, 87.5%; the action ends at 100%.
    const routeStops = [0, 2 / 7, 4 / 7, 6 / 7, 1];
    const routeSteps = [...root.querySelectorAll('[data-mary-route]')];
    const replay = root.querySelector('[data-mary-replay]');
    const status = root.querySelector('[data-mary-status]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const hasObserver = 'IntersectionObserver' in window;

    let visible = !hasObserver;
    let entered = false;
    let mode = 'auto';
    let elapsed = 0;
    let lastTime = null;
    let lastPaint = -1;
    let frame = 0;
    let entranceFrame = 0;
    let paintedRoute = '';
    let paintedProgress = '';

    const motionAllowed = () => visible && !document.hidden && !reduced.matches &&
      !document.body.classList.contains('mds-motion-paused');
    const canRun = () => mode === 'auto' && motionAllowed();

    function finishEntrance() {
      if (entranceFrame) cancelAnimationFrame(entranceFrame);
      entranceFrame = 0;
      entered = true;
      root.classList.add('is-entered');
    }

    function enterWhenVisible() {
      if (entered) return;
      if (reduced.matches || document.body.classList.contains('mds-motion-paused')) {
        finishEntrance();
      } else if (visible && !document.hidden && !entranceFrame) {
        // Let the initial state paint before the one-time coordinated entrance.
        entranceFrame = requestAnimationFrame(() => {
          entranceFrame = requestAnimationFrame(finishEntrance);
        });
      }
    }

    function paintRoute(key, progress) {
      if (key !== paintedRoute) {
        root.dataset.maryRoute = key;
        const index = routeKeys.indexOf(key);
        routeSteps.forEach(step => {
          const stepIndex = routeKeys.indexOf(step.dataset.maryRoute);
          step.classList.toggle('is-active', step.dataset.maryRoute === key);
          step.classList.toggle('is-complete', stepIndex >= 0 && stepIndex < index);
        });
        paintedRoute = key;
      }
      const value = Math.max(0, Math.min(1, progress)).toFixed(3);
      if (value !== paintedProgress) {
        root.style.setProperty('--mary-route-progress', value);
        root.dataset.maryRouteProgress = value;
        paintedProgress = value;
      }
    }

    function paintTimeline() {
      // Allow the entrance to settle; then draw through four topics and hold at the action.
      const cycleTime = Math.max(0, elapsed - 1000) % 9000;
      const progress = Math.min(1, cycleTime / 6400);
      let index = 0;
      routeStops.forEach((stop, next) => { if (progress >= stop) index = next; });
      const route = routeKeys[index];
      paintRoute(route, progress);
    }

    function tick(now) {
      frame = 0;
      if (!canRun()) {
        syncPlayback();
        return;
      }
      if (lastTime !== null) elapsed += now - lastTime;
      lastTime = now;
      if (lastPaint < 0 || now - lastPaint >= 32) {
        paintTimeline();
        lastPaint = now;
      }
      frame = requestAnimationFrame(tick);
    }

    function syncPlayback() {
      enterWhenVisible();
      const running = canRun();
      root.dataset.maryMotionRunning = String(running);
      root.classList.toggle('is-motion-active', running);
      if (replay) {
        replay.disabled = reduced.matches;
        replay.setAttribute('aria-label', reduced.matches
          ? 'Review route motion follows your reduced-motion setting'
          : 'Replay the review route');
      }
      if (running && !frame) {
        lastTime = null;
        frame = requestAnimationFrame(tick);
      } else if (!running) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        lastTime = null;
      }
    }

    function selectTopic(key, manual = false) {
      if (!keys.includes(key)) return;
      root.dataset.maryTopic = key;
      buttons.forEach(button => {
        const selected = button.dataset.maryTopic === key;
        button.setAttribute('aria-selected', String(selected));
        button.tabIndex = selected ? 0 : -1;
        button.classList.toggle('is-active', selected);
      });
      panels.forEach(panel => { panel.hidden = panel.dataset.maryPanel !== key; });

      if (manual) {
        // A visitor's reading choice stays open. Only explicit replay restarts the route.
        mode = 'manual';
        root.dataset.maryMode = mode;
        finishEntrance();
        paintRoute(key, routeStops[Math.max(0, routeKeys.indexOf(key))]);
        syncPlayback();
        const panel = panels.find(item => item.dataset.maryPanel === key);
        if (status && panel) {
          const copy = [...panel.querySelectorAll('h3,p')].map(item => item.textContent.trim()).join(' ');
          status.textContent = (copy || panel.textContent).replace(/\s+/g, ' ').trim();
        }
      }
    }

    buttons.forEach((button, index) => {
      button.addEventListener('click', () => selectTopic(button.dataset.maryTopic, true));
      button.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + buttons.length - 1) % buttons.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = buttons.length - 1;
        else return;
        event.preventDefault();
        selectTopic(buttons[next].dataset.maryTopic, true);
        buttons[next].focus();
      });
    });

    replay?.addEventListener('click', () => {
      if (reduced.matches) return;
      mode = 'auto';
      root.dataset.maryMode = mode;
      elapsed = 0;
      lastTime = null;
      lastPaint = -1;
      paintRoute(routeKeys[0], 0);
      syncPlayback();
      if (status) status.textContent = motionAllowed()
        ? 'The review route is replaying. Your selected topic stays open.'
        : 'The review route is ready to replay when motion resumes. Your selected topic stays open.';
    });

    if (hasObserver) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (entry.target === root) visible = entry.isIntersecting; });
        syncPlayback();
      }, { threshold: 0 });
      observer.observe(root);
    }
    document.addEventListener('visibilitychange', syncPlayback);
    window.addEventListener('mds:motionchange', syncPlayback);
    reduced.addEventListener('change', syncPlayback);
    // Also follow direct body-class changes made by existing site controls.
    new MutationObserver(syncPlayback).observe(document.body, {
      attributes: true, attributeFilter: ['class']
    });

    root.dataset.maryMode = mode;
    root.classList.add('is-ready');
    selectTopic(keys.includes(root.dataset.maryTopic) ? root.dataset.maryTopic : keys[0]);
    paintRoute(routeKeys[0], 0);
    syncPlayback();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeMaryAppointment, { once: true });
  } else initializeMaryAppointment();
})();
