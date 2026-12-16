// Weftcode landing page. Everything here is progressive: without this script (or with reduced motion)
// the page is already complete; the script only adds motion and the two small interactive pieces.
(() => {
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const token = (name) => getComputedStyle(root).getPropertyValue(name).trim();
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  window.__weftReady = true;

  // Pieces that work with or without the animation library.
  const tune = initTune();
  initCopy();
  const nav = $('.nav');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const loom = initLoom();

  const { gsap, ScrollTrigger, Lenis } = window;
  splitHeads();
  if (!gsap || !ScrollTrigger) { root.classList.remove('js'); return; }
  gsap.registerPlugin(ScrollTrigger);

  // ── smooth scroll ──
  let lenis = null;
  if (!prefersReduced && Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const target = id.length > 1 && $(id);
    if (!target || !lenis) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: id === '#top' ? 0 : -10, duration: 1.6 });
  }));

  const mm = gsap.matchMedia();

  mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 961px)' }, ({ conditions }) => {
    if (!conditions.motion) return;
    const wide = conditions.wide;

    heroIntro();
    heroScroll();
    progressSpine();
    if (finePointer) { cursorGlow(); magnetic(); }
    reveals();
    if (wide) { problemPinned(); condensePinned(); sortedPinned(); }
    else { problemSimple(); condenseSimple(); sortedSimple(); }
    cacheBars();
    verbatim();
    tuneDemo();
    cardsParallax();
    sideBranch();
    relay();
    marquee();
    ctaReveal();
  });

  // Reduced motion: nothing moves, the static page shows.
  mm.add('(prefers-reduced-motion: reduce)', () => { loom.setOrder(0); });

  // ───────────────────────── hero ─────────────────────────

  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from('.nav', { y: -30, autoAlpha: 0, duration: 1.2 }, 0.2)
      .from('.hero__mark', { scale: 0.3, rotate: -35, autoAlpha: 0, duration: 1.6 }, 0)
      .from('.hero__title .split-char', { yPercent: 115, rotate: 10, autoAlpha: 0, duration: 1.3, stagger: 0.022 }, 0.15)
      .from('.hero__lede', { y: 26, autoAlpha: 0, duration: 1.1 }, 0.65)
      .from('.hero__actions > *', { y: 26, autoAlpha: 0, duration: 1.1, stagger: 0.09 }, 0.75)
      .from('.hero__hint', { autoAlpha: 0, duration: 1 }, 1.2);
  }

  /** The hero holds while its threads straighten into the logo's three rows, then the caption lands. */
  function heroScroll() {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.hero', start: 'top top', end: '+=120%', pin: true, scrub: true,
        onUpdate: (s) => loom.setOrder((s.progress - 0.15) / 0.65),
      },
    });
    tl.to('.hero__hint', { autoAlpha: 0, duration: 0.08, ease: 'none' }, 0)
      .to('.hero__inner', { yPercent: -16, scale: 0.94, autoAlpha: 0, duration: 0.4, ease: 'none' }, 0)
      .fromTo('.hero__woven', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 0.7)
      .to({}, { duration: 0.1 });
  }

  function textIn(selector) {
    gsap.from(selector, { y: 50, autoAlpha: 0, stagger: 0.12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: selector, start: 'top 85%' } });
  }

  function progressSpine() {
    gsap.to('.spine__fill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.4 } });
  }

  function cursorGlow() {
    const glow = $('.glow-cursor');
    const x = gsap.quickTo(glow, 'x', { duration: 0.8, ease: 'power3' });
    const y = gsap.quickTo(glow, 'y', { duration: 0.8, ease: 'power3' });
    let shown = false;
    window.addEventListener('pointermove', (e) => {
      x(e.clientX); y(e.clientY);
      if (!shown) { shown = true; gsap.to(glow, { opacity: 1, duration: 1 }); }
    }, { passive: true });
  }

  function magnetic() {
    $$('[data-magnetic]').forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
      const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        x((e.clientX - (r.left + r.width / 2)) * 0.3);
        y((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      el.addEventListener('pointerleave', () => { gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' }); });
    });
  }

  function reveals() {
    const items = $$('[data-reveal]');
    gsap.set(items, { autoAlpha: 0, y: 48 });
    ScrollTrigger.batch(items, {
      start: 'top 88%', once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.09, overwrite: true }),
    });
  }

  // ───────────────────────── 2 · the history pile ─────────────────────────

  function problemPinned() {
    const blocks = $$('.blk');
    const call = $('.stack__call');
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '.problem__pin', start: 'top top', end: '+=170%', pin: true, scrub: 0.8,
        onUpdate: (s) => { call.textContent = `Call ${Math.max(1, Math.round(s.progress * blocks.length))}`; },
      },
    });
    textIn('.problem__text > *');
    tl.from('.stack__meter span', { scaleY: 0, ease: 'none', duration: blocks.length * 0.3 }, 0.2)
      .from(blocks, { y: 50, scale: 0.92, autoAlpha: 0, rotateX: -40, transformOrigin: '50% 0%', stagger: 0.3, duration: 0.5, ease: 'back.out(1.6)' }, 0.2)
      .to('.stack', { boxShadow: `0 0 0 1px ${token('--c-violet-a55')}, 0 40px 120px -40px ${token('--c-violet-a55')}`, duration: 0.6 }, '>-0.3');
  }

  function problemSimple() {
    gsap.from('.blk', { y: 30, autoAlpha: 0, stagger: 0.06, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '.stack', start: 'top 80%' } });
  }

  // ───────────────────────── 3 · condensing a turn ─────────────────────────

  function condensePinned() {
    const lines = $$('.raw__lines span');
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.condense__pin', start: 'top top', end: '+=150%', pin: true, scrub: 0.8 } });
    textIn('.condense__text > *');
    tl.to(lines, { scaleX: 0.08, autoAlpha: 0.25, stagger: { each: 0.06, from: 'end' }, duration: 0.5, ease: 'power2.in' }, 0.5)
      .to('.raw', { scale: 0.9, autoAlpha: 0.35, duration: 0.6 }, 1.3)
      .fromTo('.entry', { autoAlpha: 0, y: 80, scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: 'expo.out', immediateRender: true }, 1.5)
      .from('.entry__body > *', { x: -24, autoAlpha: 0, stagger: 0.08, duration: 0.4 }, 1.7);
  }

  function condenseSimple() {
    gsap.from('.entry', { y: 40, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.entry', start: 'top 85%' } });
  }

  // ───────────────────────── 4 · the cache bars ─────────────────────────

  function cacheBars() {
    gsap.from('.bar__fill', {
      scaleX: 0, stagger: 0.25, ease: 'power3.out',
      scrollTrigger: { trigger: '.bars', start: 'top 80%', end: 'center 45%', scrub: 0.8 },
    });
  }

  // ───────────────────────── 5 · the reply pulled apart ─────────────────────────

  /** Where an item would have to start to sit on top of the sentence it came from. */
  function offsetFrom(item, axis) {
    const src = $(`.s[data-src="${item.dataset.item}"]`);
    if (!src) return 0;
    const a = src.getBoundingClientRect();
    const b = item.getBoundingClientRect();
    const current = gsap.getProperty(item, axis);
    return axis === 'x' ? a.left - (b.left - current) : a.top - (b.top - current);
  }

  function sortedPinned() {
    const items = $$('.item');
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.sorted__pin', start: 'top top', end: '+=220%', pin: true, scrub: 1, invalidateOnRefresh: true } });
    textIn('.sorted__head > *');
    tl.from('.lane', { autoAlpha: 0.25, scale: 0.96, stagger: 0.08, duration: 0.6 }, 0.2)
      .fromTo('.s--drop', { textDecorationColor: 'transparent', color: token('--c-silver-2') }, { textDecorationColor: token('--c-violet'), color: token('--c-silver-3'), duration: 0.4 }, 0.5);
    items.forEach((item, i) => {
      const at = 0.9 + i * 0.32;
      const src = $(`.s[data-src="${item.dataset.item}"]`);
      tl.fromTo(src, { color: token('--c-silver-2') }, { color: token('--c-violet-bright'), duration: 0.15 }, at)
        .fromTo(item,
          { x: () => offsetFrom(item, 'x'), y: () => offsetFrom(item, 'y'), scale: 0.7, autoAlpha: 0, rotate: () => gsap.utils.random(-12, 12) },
          { x: 0, y: 0, scale: 1, autoAlpha: 1, rotate: 0, duration: 0.6, ease: 'power3.out' }, at)
        .to(src, { color: token('--c-silver-3'), duration: 0.2 }, at + 0.45);
    });
  }

  function sortedSimple() {
    gsap.from('.item', { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: 'expo.out', scrollTrigger: { trigger: '.lanes', start: 'top 85%' } });
  }

  // ───────────────────────── 6 · quotes checked ─────────────────────────

  function verbatim() {
    gsap.fromTo('.verbatim__head', { clipPath: 'inset(0 100% 0 0)', x: -30 }, {
      clipPath: 'inset(0 0% 0 0)', x: 0, ease: 'none',
      scrollTrigger: { trigger: '.verbatim', start: 'top 80%', end: 'top 25%', scrub: true },
    });
    gsap.fromTo('.quote mark', { backgroundSize: '0% 100%' }, {
      backgroundSize: '100% 100%', ease: 'none',
      scrollTrigger: { trigger: '.quote', start: 'top 80%', end: 'top 40%', scrub: true },
    });
  }

  // ───────────────────────── 7 · the slider plays itself once ─────────────────────────

  function tuneDemo() {
    if (!tune) return;
    ScrollTrigger.create({
      trigger: '.tune__demo', start: 'top 70%', once: true,
      onEnter: () => {
        const state = { v: 1 };
        const tl = gsap.timeline({ delay: 0.6 });
        tl.to(state, { v: 4, duration: 1.4, ease: 'power2.inOut', onUpdate: () => tune.set(Math.round(state.v)) })
          .to(state, { v: 1, duration: 1.2, ease: 'power2.inOut', delay: 1, onUpdate: () => tune.set(Math.round(state.v)) });
        tune.onUserInput(() => tl.kill());
      },
    });
  }

  // ───────────────────────── 8 · cards at three depths ─────────────────────────

  function cardsParallax() {
    $$('.card').forEach((card) => {
      const depth = Number(card.dataset.depth) || 0.5;
      gsap.fromTo(card, { y: 140 * depth, rotate: -4 * depth }, {
        y: -140 * depth, rotate: 3 * depth, ease: 'none',
        scrollTrigger: { trigger: '.asks', start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });
  }

  // ───────────────────────── 9 · the side branch ─────────────────────────

  function sideBranch() {
    const draw = (path) => { const len = path.getTotalLength(); gsap.set(path, { strokeDasharray: len, strokeDashoffset: len }); return len; };
    const main = $('.side__main');
    const branch = $('.side__branch');
    draw(main); draw(branch);
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.side', start: 'top 75%', end: 'center 45%', scrub: 0.8 } });
    tl.to(main, { strokeDashoffset: 0, duration: 1, ease: 'none' }, 0)
      .from('.side__dot', { scale: 0, transformOrigin: '50% 50%', duration: 0.2 }, 0.35)
      .to(branch, { strokeDashoffset: 0, duration: 0.9, ease: 'none' }, 0.4)
      .from('.side__end', { scale: 0, transformOrigin: '50% 50%', duration: 0.3, ease: 'back.out(3)' }, 1.2)
      .from('.side__t', { autoAlpha: 0, duration: 0.3, stagger: 0.2 }, 1.1);
  }

  // ───────────────────────── 10 · the relay ─────────────────────────

  function relay() {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.relay__track', start: 'top 82%', end: 'top 35%', scrub: 0.8 } });
    tl.fromTo('.relay__track', { '--draw': 0 }, { '--draw': 1, ease: 'none', duration: 1 }, 0)
      .from('.relay__track li', { y: 30, autoAlpha: 0, stagger: 0.25, duration: 0.3 }, 0)
      .from('.relay__node', { scale: 0, stagger: 0.25, duration: 0.25, ease: 'back.out(3)' }, 0.05);
  }

  // ───────────────────────── 11 · the marquee runs faster as you scroll ─────────────────────────

  function marquee() {
    const rows = $$('.marquee__row');
    let boost = 0;
    const skew = gsap.quickTo('.marquee', 'skewX', { duration: 0.5, ease: 'power3' });
    ScrollTrigger.create({
      trigger: '.own', start: 'top bottom', end: 'bottom top',
      onUpdate: (s) => { boost = gsap.utils.clamp(-12, 12, s.getVelocity() / 250); skew(gsap.utils.clamp(-8, 8, s.getVelocity() / -300)); },
    });
    const state = rows.map((row, i) => ({ row, x: i ? -row.scrollWidth / 2 : 0, dir: i ? 1 : -1 }));
    gsap.ticker.add((_, delta) => {
      boost *= 0.94;
      for (const s of state) {
        const half = s.row.scrollWidth / 2;
        s.x += s.dir * (0.6 + Math.abs(boost)) * (delta / 16);
        if (s.x <= -half) s.x += half;
        if (s.x >= 0) s.x -= half;
        gsap.set(s.row, { x: s.x });
      }
    });
  }

  // ───────────────────────── 13 · install ─────────────────────────

  function ctaReveal() {
    gsap.from('.cta__head .split-char', {
      yPercent: 120, rotate: 12, autoAlpha: 0, stagger: 0.04, duration: 1.2, ease: 'expo.out',
      scrollTrigger: { trigger: '.cta', start: 'top 70%' },
    });
    gsap.from('.cta__mark', { rotate: -180, scale: 0.4, autoAlpha: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.cta', start: 'top 70%' } });
    gsap.fromTo('.cta__glow', { scale: 0.6, autoAlpha: 0.3 }, { scale: 1.1, autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: '.cta', start: 'top bottom', end: 'center center', scrub: true } });
  }

  // ───────────────────────── helpers that don't need the library ─────────────────────────

  /** Splits a heading into words and letters for the entrance; screen readers keep the plain text. */
  function splitHeads() {
    $$('[data-split]').forEach((el) => {
      const text = el.textContent.trim();
      el.setAttribute('aria-label', text);
      el.textContent = '';
      text.split(' ').forEach((word, i, all) => {
        const w = document.createElement('span');
        w.className = 'split-word';
        w.setAttribute('aria-hidden', 'true');
        for (const ch of word) {
          const c = document.createElement('span');
          c.className = 'split-char';
          c.textContent = ch;
          w.append(c);
        }
        el.append(w);
        if (i < all.length - 1) el.append(' ');
      });
      el.classList.add('is-split');
    });
  }

  function initTune() {
    const range = $('.tune__range');
    if (!range) return null;
    const out = $('.tune__value');
    const count = $('.tune__count');
    const items = $$('.tune__list li');
    const listeners = [];
    const apply = () => {
      const v = Number(range.value);
      range.style.setProperty('--pct', `${((v - 1) / 4) * 100}%`);
      out.textContent = `${v}+`;
      let shown = 0;
      for (const li of items) {
        const isOn = Number(li.dataset.importance) >= v;
        li.classList.toggle('is-out', !isOn);
        if (isOn) shown++;
      }
      count.textContent = shown === items.length ? `Showing all ${items.length} items` : `Showing ${shown} of ${items.length}. ${items.length - shown} below ${v} are hidden.`;
    };
    range.addEventListener('input', () => { listeners.forEach((fn) => fn()); apply(); });
    apply();
    return {
      set(v) { range.value = String(v); apply(); },
      onUserInput(fn) { listeners.push(fn); range.addEventListener('pointerdown', fn, { once: true }); },
    };
  }

  function initCopy() {
    $$('[data-copy]').forEach((btn) => {
      const state = $('.cmd__state', btn);
      btn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(btn.dataset.copy); state.textContent = 'Copied'; }
        catch { state.textContent = 'Select and copy'; }
        setTimeout(() => { state.textContent = 'Copy'; }, 1800);
      });
    });
  }

  // ───────────────────────── the loom ─────────────────────────

  /**
   * Weft threads drawn on a canvas. At order 0 they wander and part around the pointer; as order goes to 1
   * (the hero scrolling away) they straighten and gather into three bright rows with checks, like the logo.
   */
  function initLoom() {
    const canvas = $('.loom');
    const ctx = canvas?.getContext('2d');
    if (!ctx) return { setOrder() {} };
    const colors = { violet: token('--c-violet-bright'), deep: token('--c-violet'), silver: token('--c-silver-2'), faint: token('--c-silver-3') };
    const COUNT = 42;
    const STEP = 14;
    let w = 0, h = 0, dpr = 1;
    let order = 0, shownOrder = 0;
    let time = 0;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, nx: 0.5, ny: 0.5 };
    let isVisible = true;
    let frame = 0;

    const rand = mulberry(7);
    const threads = Array.from({ length: COUNT }, (_, i) => ({
      i,
      amp: 26 + rand() * 70,
      freq: 0.0025 + rand() * 0.0045,
      speed: 0.25 + rand() * 0.6,
      phase: rand() * Math.PI * 2,
      phase2: rand() * Math.PI * 2,
      width: 0.8 + rand() * 1.1,
      alpha: 0.22 + rand() * 0.4,
      color: i % 3 === 0 ? 'violet' : i % 7 === 0 ? 'deep' : 'silver',
      row: i % 3,
      spread: Math.floor(i / 3) - (COUNT / 3 - 1) / 2,
    }));

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (prefersReduced) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const o = shownOrder;
      const loose = Math.pow(1 - o, 1.6);
      const cx = w / 2, cy = h / 2;
      const gap = Math.min(h * 0.11, 84);
      const rowLeft = cx - Math.min(w * 0.22, 220), rowRight = cx + Math.min(w * 0.3, 300);
      const parallaxY = (pointer.ny - 0.5) * 26 * loose;

      // warp: faint vertical threads, shifted a little by the pointer
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = colors.faint;
      ctx.globalAlpha = 0.05 * loose;
      ctx.lineWidth = 1;
      const shift = (pointer.nx - 0.5) * 30;
      for (let x = (shift % 46) - 46; x < w + 46; x += 46) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }

      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      const xFrom = -40 + (rowLeft + 40) * o;
      const xTo = w + 40 - (w + 40 - rowRight) * o;
      for (const t of threads) {
        const baseY = h * (0.06 + 0.88 * (t.i / (COUNT - 1))) + parallaxY * (t.i / COUNT - 0.5) * 2;
        const rowY = cy + (t.row - 1) * gap + t.spread * 1.6;
        const y0 = baseY + (rowY - baseY) * smooth(0, 0.85, o);
        const amp = t.amp * loose;
        ctx.beginPath();
        for (let x = xFrom; x <= xTo + STEP; x += STEP) {
          let y = y0 + amp * Math.sin(x * t.freq + time * t.speed + t.phase) + amp * 0.35 * Math.sin(x * t.freq * 2.7 - time * 0.6 + t.phase2);
          const dx = x - pointer.x, dy = y - pointer.y;
          const dist = Math.hypot(dx, dy);
          const radius = 150;
          if (dist < radius) y += Math.sign(dy || 1) * (radius - dist) * 0.42 * loose;
          if (x === xFrom) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = colors[t.color];
        ctx.globalAlpha = t.alpha * (0.55 + 0.45 * o) * (o > 0.9 ? 0.6 : 1);
        ctx.lineWidth = t.width + o * 1.4;
        ctx.stroke();
      }

      // the logo's checks, drawn in as the rows settle
      const checkAlpha = smooth(0.6, 1, o);
      if (checkAlpha > 0) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = checkAlpha;
        ctx.strokeStyle = colors.violet;
        ctx.lineWidth = 9;
        ctx.lineJoin = 'round';
        const s = gap * 0.32;
        for (let r = 0; r < 3; r++) {
          const y = cy + (r - 1) * gap;
          const x = rowLeft - s * 2.4;
          ctx.beginPath();
          ctx.moveTo(x - s, y);
          ctx.lineTo(x - s * 0.25, y + s * 0.75);
          ctx.lineTo(x + s * 1.1, y - s * 0.9);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      frame = 0;
      if (!isVisible) return;
      time += 0.016;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;
      shownOrder += (order - shownOrder) * 0.12;
      draw();
      frame = requestAnimationFrame(loop);
    };
    const start = () => { if (!frame && !prefersReduced) frame = requestAnimationFrame(loop); };

    window.addEventListener('resize', resize);
    resize();
    if (prefersReduced) draw();
    else {
      window.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        pointer.tx = e.clientX - r.left; pointer.ty = e.clientY - r.top;
        if (pointer.x < -1000) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
        pointer.nx = e.clientX / window.innerWidth; pointer.ny = e.clientY / window.innerHeight;
      }, { passive: true });
      new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; if (isVisible) start(); }).observe(canvas);
      start();
    }
    return { setOrder(v) { order = clamp01(v); } };
  }

  /** Small seeded random, so the threads look the same on every visit. */
  function mulberry(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
})();
