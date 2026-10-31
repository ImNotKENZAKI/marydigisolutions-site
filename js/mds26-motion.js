/* Shared editorial motion. The hero has its own controller.
   Reading content is never hidden, blurred or held waiting for JavaScript. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 860px)');
  const active = new Map(), seen = new WeakSet(), played = new WeakSet();
  const ease = 'cubic-bezier(.2,.75,.25,1)';
  const allowed = () => !reduced.matches && !document.hidden && !document.body.classList.contains('mds-motion-paused');
  const heroOwned = element => !!element.closest('.mds-studio-hero,.mds-home-hero,[data-studio-hero],[data-team-showcase],.m26-team-home,.m26-team-directory');
  const visible = element => {
    if (!element?.isConnected) return false;
    const rect = element.getBoundingClientRect();
    return (rect.width > 0 || rect.height > 0) && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
  };
  const visibilityObserver = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) return;
      active.forEach((owner, animation) => {if (owner === entry.target) animation.cancel();});
    });
  }, {threshold: 0}) : null;

  function animate(element, frames, duration = 700, delay = 0, timing = ease) {
    if (!element || !allowed() || heroOwned(element) || !visible(element) || typeof element.animate !== 'function') return;
    const animation = element.animate(frames, {duration, delay, easing: timing, fill: 'backwards'});
    const owner = element.closest('svg') || element;
    active.set(animation, owner);
    visibilityObserver?.observe(owner);
    animation.finished.catch(() => {}).finally(() => {
      active.delete(animation);
      if (![...active.values()].includes(owner)) visibilityObserver?.unobserve(owner);
    });
    return animation;
  }
  function move(element, options = {}) {
    const {x = 0, y = 18, scale = 1, delay = 0, duration = 720, visual = false} = options;
    if (!element || played.has(element) || heroOwned(element) || !allowed()) return;
    if (!visible(element)) {observe(element); return;}
    played.add(element);
    const resting = getComputedStyle(element).transform;
    const suffix = resting === 'none' ? '' : ' ' + resting;
    animate(element, [
      {transform: 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')' + suffix, opacity: 1},
      {transform: resting, opacity: 1}
    ], duration, delay);
  }
  function spring(element, options = {}) {
    const {x = 0, y = 42, scale = .96, rotate = 0, delay = 0, duration = 1200, visual = true} = options;
    if (!element || played.has(element) || heroOwned(element) || !allowed()) return;
    if (!visible(element)) {observe(element); return;}
    played.add(element);
    const resting = getComputedStyle(element).transform;
    const suffix = resting === 'none' ? '' : ' ' + resting;
    const frame = (dx, dy, zoom, turn, offset, easing) => ({
      transform: `translate3d(${dx}px,${dy}px,0) rotateZ(${turn}deg) scale(${zoom})${suffix}`,
      opacity: 1, offset, easing
    });
    if (visual) element.classList.add('mds-motion-visual');
    animate(element, [
      frame(x, y, scale, rotate, 0, 'cubic-bezier(.18,.8,.22,1)'),
      frame(-x * .11, -y * .13, visual ? 1.012 : 1, -rotate * .12, .67, 'ease-out'),
      frame(x * .025, y * .035, visual ? .997 : 1, rotate * .025, .86, 'ease-out'),
      {transform: resting, opacity: 1, offset: 1}
    ], duration, delay, 'linear');
  }
  function layeredVisual(visual, index = 0, direction = 1) {
    if (!visual || heroOwned(visual)) return;
    const delay = compact.matches ? 0 : Math.min(index, 2) * 110;
    spring(visual, {x: compact.matches ? 0 : 36 * direction, y: compact.matches ? 30 : 48, scale: .965, rotate: compact.matches ? 0 : -.9 * direction, delay, duration: 1250});
    const windowLayer = visual.querySelector('.mds-product-window');
    if (windowLayer) spring(windowLayer, {x: compact.matches ? 0 : 15 * direction, y: 23, scale: .97, rotate: compact.matches ? 0 : .75 * direction, delay: delay + 80, duration: 1320});
    const image = visual.querySelector('img');
    if (image) move(image, {y: 13, scale: 1.045, delay: delay + 130, duration: 1400, visual: true});
    const caption = visual.querySelector('figcaption,.srg-feature-caption,.pf-media-label');
    if (caption) move(caption, {y: 10, delay: delay + 270, duration: 650});
  }

  /* Only authored <br> breaks become line groups; natural wrapping stays intact. */
  function hardLines(heading) {
    const explicit = [...heading.children].filter(child => child.matches('[data-motion-line],.mds-copy-line'));
    if (explicit.length) return explicit;
    if (!heading.querySelector('br') || heading.querySelector('a,button')) return [heading];
    const fragment = document.createDocumentFragment(), lines = [];
    let line = document.createElement('span');
    line.className = 'mds-copy-line';
    for (const node of [...heading.childNodes]) {
      if (node.nodeName === 'BR') {
        if (line.childNodes.length) {lines.push(line); fragment.append(line);}
        fragment.append(node);
        line = document.createElement('span');
        line.className = 'mds-copy-line';
      } else line.append(node);
    }
    if (line.childNodes.length) {lines.push(line); fragment.append(line);}
    heading.replaceChildren(fragment);
    return lines;
  }
  function copySequence(root, start = 0) {
    if (!root || heroOwned(root)) return;
    const children = root.matches('h1,h2,h3,p,[data-motion-line]') ? [root] : [...root.children];
    let cursor = start;
    children.forEach(child => {
      if (child.matches('[data-motion-brand]')) return;
      if (child.matches('div') && child.querySelector(':scope>h1,:scope>h2,:scope>h3') && !child.matches('.button-row')) {
        copySequence(child, cursor);
        cursor += 280;
      } else if (child.matches('h1,h2,h3')) {
        hardLines(child).forEach(line => {
          spring(line, {y: compact.matches ? 22 : 29, scale: 1, delay: cursor, duration: 900, visual: false});
          cursor += 105;
        });
        cursor += 55;
      } else {
        move(child, {y: child.matches('.eyebrow') ? 8 : child.matches('.button-row') ? 11 : 15, delay: cursor, duration: child.matches('.button-row') ? 720 : 680});
        cursor += child.matches('.eyebrow') ? 70 : 95;
      }
    });
  }
  function traceIcons(root, delay = 0) {
    if (!root || !allowed()) return;
    const paths = root.querySelectorAll('.mds-service-glyph path,.mds-service-glyph rect,.mds-service-glyph circle,.mds-flow-icon svg path,.mds-flow-icon svg rect,.mds-flow-icon svg circle,.mds-mary-topic>svg path,.mds-mary-topic>svg rect,.srg-flow-step svg path,[data-motion-trace]');
    [...paths].slice(0, 18).forEach((path, index) => {
      if (typeof path.getTotalLength !== 'function' || getComputedStyle(path).fill !== 'none') return;
      try {
        const length = path.getTotalLength();
        if (!Number.isFinite(length) || length <= 0) return;
        animate(path, [
          {strokeDasharray: length + ' ' + length, strokeDashoffset: length},
          {strokeDasharray: length + ' ' + length, strokeDashoffset: 0}
        ], 900, delay + Math.min(index, 5) * 55);
      } catch (_) { /* Unsupported geometry keeps its normal drawing. */ }
    });
  }

  function routeSweep(root, delay = 0) {
    if (!root || !visible(root) || !allowed() || heroOwned(root)) return;
    if (root.matches('.mds-workflow')) {
      const track = root.querySelector('.mds-flow-track');
      if (track) animate(track, [{clipPath: 'inset(0 0 100% 0)'}, {clipPath: 'inset(0 0 0 0)'}], 1550, delay);
    } else if (root.matches('.srg-flow')) {
      root.classList.add('mds-route-owned');
      let rail = root.querySelector('.mds-route-sweep');
      if (!rail) {
        rail = document.createElement('span');
        rail.className = 'mds-route-sweep';
        rail.setAttribute('aria-hidden', 'true');
        root.append(rail);
      }
      const vertical = matchMedia('(max-width: 800px)').matches;
      animate(rail, [{transform: vertical ? 'scaleY(0)' : 'scaleX(0)'}, {transform: vertical ? 'scaleY(1)' : 'scaleX(1)'}], 1650, delay);
    }
  }

  /* Semantic service drawings; no inferred or automatic CTA decoration. */
  const glyphs = {
    'Business Automation': '<rect x="2" y="3" width="7" height="6" rx="1.5"/><rect x="15" y="15" width="7" height="6" rx="1.5"/><path d="M9 6h6a3 3 0 0 1 3 3v6M15 12l3 3 3-3M2 18h7M5.5 14.5v7"/>',
    'CRM & Lead Management': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11M15 9v11M6 13h.01M12 13h.01M18 13h.01M6 16h.01M12 16h.01"/>',
    'Websites & Funnels': '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M2 7h20M6 5h.01M9 5h.01M8 21h8M12 17v4M6 11h5M6 14h8"/>',
    'Booking Systems': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18m-13 5 3 3 5-5"/>',
    'GHL Setup': '<path d="M4 5h16M4 12h16M4 19h16"/><circle cx="8" cy="5" r="2.5" fill="var(--paper,#f7f8f2)"/><circle cx="16" cy="12" r="2.5" fill="var(--paper,#f7f8f2)"/><circle cx="10" cy="19" r="2.5" fill="var(--paper,#f7f8f2)"/>',
    'Social Media Management': '<path d="M4 6h9l7-3v16l-7-3H4V6ZM8 16l2 6h4l-2-6M13 6v10M2 9v4"/>',
    'Video Editing': '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="m10 7 5 3-5 3V7ZM2 21h20M6 19v4M16 19v4"/>',
    'Lead Generation': '<circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3"/><path d="m15 15 7 7M10 1v3M1 10h3M10 16v3M16 10h3"/>',
    'Admin / Executive Support': '<rect x="5" y="4" width="15" height="18" rx="2"/><rect x="9" y="2" width="7" height="4" rx="1"/><path d="m8 11 1.5 1.5L12 10M14 11h3m-9 6 1.5 1.5L12 16M14 17h3"/>',
    'Admin & Executive Support': '<rect x="5" y="4" width="15" height="18" rx="2"/><rect x="9" y="2" width="7" height="4" rx="1"/><path d="m8 11 1.5 1.5L12 10M14 11h3m-9 6 1.5 1.5L12 16M14 17h3"/>'
  };
  document.querySelectorAll('.v78-service-card[data-service-title]').forEach(card => {
    const drawing = glyphs[card.dataset.serviceTitle], previous = card.querySelector('.v78-icon svg');
    if (!drawing || !previous) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('class', 'mds-service-glyph');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = drawing;
    previous.replaceWith(svg);
  });

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || seen.has(entry.target)) return;
      seen.add(entry.target);
      observer.unobserve(entry.target);
      enter(entry.target);
    });
  }, {threshold: .12, rootMargin: '0px 0px -2% 0px'}) : null;
  function observe(element) {
    if (!element || seen.has(element) || heroOwned(element)) return;
    if (observer) observer.observe(element);
    else seen.add(element);
  }
  function enter(root) {
    if (!allowed() || heroOwned(root)) return;
    if (root.matches('[data-motion="product"]')) {
      const visual = root.querySelector('[data-motion-visual],.mds-product-preview,.mds-app-wide-preview');
      const copy = root.querySelector('[data-motion-copy],.mds-product-words');
      const brand = root.querySelector('[data-motion-brand],.mds-product-brand');
      if (visual) {
        const rect = visual.getBoundingClientRect();
        if (rect.top < innerHeight && rect.bottom > 0) layeredVisual(visual, 0, root.classList.contains('mds-product-story--tools') ? -1 : 1);
        else observe(visual);
      }
      move(brand, {y: 12, delay: 65, duration: 750});
      spring(brand?.querySelector('img'), {x: -9, y: 8, scale: .88, rotate: -5, delay: 95, duration: 1100});
      if (copy) {
        const rect = copy.getBoundingClientRect();
        if (rect.top < innerHeight && rect.bottom > 0) copySequence(copy, 160);
        else observe(copy);
      }
      else root.querySelectorAll('.mds-app-detail-head>div,.mds-home-manager-copy').forEach((element, index) => copySequence(element, 90 + index * 80));
    } else if (root.matches('[data-motion-visual],[data-motion="project-frame"],.srg-feature-visual,.pf-media,.srg-page-preview')) {
      layeredVisual(root, Number(root.dataset.motionIndex || 0), Number(root.dataset.motionIndex || 0) % 2 ? -1 : 1);
    } else if (root.matches('.mds-service-row,.v78-service-card')) {
      const delay = Math.min(Number(root.dataset.motionOrder || 0), 2) * 85;
      move(root, {y: 22, delay, duration: 760}); traceIcons(root, delay + 120);
    } else if (root.matches('.mds-workflow')) {
      routeSweep(root, 100);
      root.querySelectorAll('.mds-flow-item').forEach((element, index) => {
        spring(element, {x: compact.matches ? 0 : 25, y: 14, scale: 1, delay: index * 130, duration: 1000, visual: false});
        spring(element.querySelector('.mds-flow-icon'), {y: 12, scale: .86, delay: index * 130 + 70, duration: 1000});
        traceIcons(element, index * 130 + 120);
      });
    } else if (root.matches('.srg-flow')) {
      routeSweep(root, 130);
      root.querySelectorAll('.srg-flow-step').forEach((element, index) => {
        move(element, {y: 18, delay: compact.matches ? 0 : index * 125, duration: 850});
        spring(element.querySelector('.srg-flow-icon'), {y: 17, scale: .87, delay: compact.matches ? 40 : index * 125 + 90, duration: 1050});
        traceIcons(element, compact.matches ? 100 : index * 125 + 130);
      });
    } else if (root.matches('[data-mary-appointment]')) {
      copySequence(root.querySelector('.mds-mary-copy'));
      spring(root.querySelector('.mds-mary-portrait-stage'), {x: compact.matches ? 0 : 28, y: 24, scale: .97, rotate: compact.matches ? 0 : -.5, delay: 100, duration: 1250});
      root.querySelectorAll('.mds-mary-topic').forEach((element, index) => {
        move(element, {y: 12, delay: 160 + index * 70, duration: 650});
        traceIcons(element, 220 + index * 70);
      });
    } else if (root.matches('[data-motion="flow-step"],.srg-flow-step')) {
      const delay = compact.matches ? 0 : Math.min(Number(root.dataset.motionIndex || 0), 4) * 115;
      move(root, {y: 18, delay, duration: 850});
      spring(root.querySelector('.srg-flow-icon'), {y: 17, scale: .87, delay: delay + 70, duration: 1050});
      traceIcons(root, delay + 110);
    } else if (root.matches('.mds-flow-icon,.srg-flow-icon')) {
      spring(root, {y: 15, scale: .87, duration: 1000});
      traceIcons(root.closest('.mds-flow-item,.srg-flow-step'), 100);
    } else if (root.matches('.section-heading,.mds-services-intro,.srg-feature-copy,.pf-work-heading,.srg-gallery-heading,.srg-intake-head,[data-motion="copy"],[data-motion-copy],[data-motion="project-copy"]')) {
      copySequence(root);
    } else move(root, {y: 18, duration: 720});
  }
  document.querySelectorAll('.mds-service-rows,.v78-services-grid,.srg-flow').forEach(group => {
    [...group.children].forEach((element, index) => {element.dataset.motionOrder = compact.matches ? 0 : index % 3;});
  });
  document.querySelectorAll('.pf-work-grid,.srg-gallery-grid').forEach(group => {
    [...group.children].forEach((element, index) => {
      const visual = element.querySelector('.pf-media,.srg-page-preview');
      if (visual) visual.dataset.motionIndex = compact.matches ? 0 : index % 2;
    });
  });
  document.querySelectorAll('.section-heading,.mds-services-intro,.pf-work-heading,.srg-gallery-heading,.srg-intake-head,[data-motion="copy"],[data-motion-copy],[data-motion="product"],[data-motion-visual],.mds-service-row,.v78-service-card,.mds-workflow,.srg-flow,[data-mary-appointment],[data-motion="project-frame"],[data-motion="project-copy"],[data-motion="flow-step"],.srg-feature-visual,.srg-feature-copy,.pf-media,.srg-page-preview,.srg-flow-step').forEach(observe);

  const header = document.querySelector('.mds-header'), flow = document.querySelector('.mds-workflow');
  const flowItems = flow ? [...flow.querySelectorAll('.mds-flow-item')] : [];
  let scrollFrame = 0;
  function paintScroll() {
    scrollFrame = 0;
    const distance = document.documentElement.scrollHeight - innerHeight;
    header?.style.setProperty('--mds-reading', distance > 0 ? Math.max(0, Math.min(1, scrollY / distance)).toFixed(4) : '0');
    if (!flow) return;
    const rect = flow.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    const progress = allowed() ? Math.max(0, Math.min(1, (innerHeight * .76 - rect.top) / (rect.height + innerHeight * .2))) : 0;
    flow.style.setProperty('--flow-progress', progress.toFixed(3));
    const index = Math.min(flowItems.length - 1, Math.floor(progress * flowItems.length));
    flowItems.forEach((element, position) => element.classList.toggle('is-flow-active', allowed() && position === index));
  }
  function requestScrollPaint() {if (!scrollFrame) scrollFrame = requestAnimationFrame(paintScroll);}
  addEventListener('scroll', requestScrollPaint, {passive: true});
  addEventListener('resize', requestScrollPaint, {passive: true});
  paintScroll();
  function synchronize() {
    if (!allowed()) {active.forEach((owner, animation) => animation.cancel()); active.clear();}
    requestScrollPaint();
  }
  document.addEventListener('mds:motionchange', synchronize);
  document.addEventListener('visibilitychange', synchronize);
  reduced.addEventListener('change', synchronize);
  new MutationObserver(synchronize).observe(document.body, {attributes: true, attributeFilter: ['class']});
  addEventListener('pagehide', () => {active.forEach((owner, animation) => animation.cancel()); visibilityObserver?.disconnect(); if (scrollFrame) cancelAnimationFrame(scrollFrame);});
})();
