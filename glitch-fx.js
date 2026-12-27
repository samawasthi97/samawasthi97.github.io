/* Sam Awasthi — Spider-Verse style digital glitch FX.
   Misregistered print layers (magenta / cyan / yellow / blue + brand orange & green), halftone dots,
   chromatic edges, stuttery "on twos" timing and screen-tear bars.
   Fires on the hero name + every heading when it scrolls into view, on hover, and at random.
   Skips visitors who prefer reduced motion.
   Drop-in: <script src="glitch-fx.js" defer></script> before </body>. */
(() => {
  if (window.__samGlitch || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.__samGlitch = true;

  const PAL = ['#ff2bd6', '#00e5ff', '#ffe600', '#ff5a14', '#1fa36b', '#3b4bff'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const st = document.createElement('style');
  st.textContent = [
    '.fx{position:relative}',
    '.fx-layer{position:absolute;inset:0;pointer-events:none;user-select:none;opacity:0;z-index:2;overflow:visible;will-change:transform,clip-path}',
    '.fx-layer,.fx-layer *{color:var(--fxc)!important;-webkit-text-fill-color:var(--fxc)!important;text-shadow:none!important;',
    'background:none!important;border-color:transparent!important;box-shadow:none!important;animation:none!important;transition:none!important}',
    '.fx-layer img,.fx-layer svg{visibility:hidden}',
    '.fx-ht,.fx-ht *{color:transparent!important;-webkit-text-fill-color:transparent!important;',
    'background:radial-gradient(circle at 50% 50%,var(--fxc) 38%,transparent 44%) 0 0/5px 5px!important;',
    '-webkit-background-clip:text!important;background-clip:text!important}',
    '.fx-nav{position:relative;display:inline-block}',
    '.fx-tear{position:fixed;left:0;right:0;pointer-events:none;z-index:2147483000}'
  ].join('');
  document.head.appendChild(st);

  const small = matchMedia('(max-width: 760px)');   // phones: keep the glitch, tone it down

  const targets = new Set();
  const visible = new Set();

  // is the surface behind this element dark? (decides multiply vs screen blending)
  function isDark(el) {
    for (let n = el; n; n = n.parentElement) {
      const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.5)) return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) < 100;
    }
    return false;
  }

  function register(el, isNav) {
    if (el.__reg) return;
    const r = el.getBoundingClientRect();
    if (r.height < 14 || r.width < 20) return;          // skip visually-hidden headings
    el.__reg = true;
    el.__nav = !!isNav;
    if (isNav) el.classList.add('fx-nav');
    else if (getComputedStyle(el).position === 'static') el.classList.add('fx');
    targets.add(el);
    io.observe(el);
    el.addEventListener('mouseenter', () => burst(el));
  }

  // build the six colour layers lazily, the first time an element glitches
  function build(el) {
    if (el.__fx) return;
    const blend = isDark(el) ? 'screen' : 'multiply';
    const pad = getComputedStyle(el).padding;
    el.__fx = PAL.map((color, i) => {
      const l = document.createElement(el.__nav ? 'span' : 'div');
      l.className = 'fx-layer' + (i === 0 ? ' fx-ht' : '');
      l.setAttribute('aria-hidden', 'true');
      l.style.setProperty('--fxc', color);
      l.style.mixBlendMode = blend;
      l.style.padding = pad;
      l.style.boxSizing = 'border-box';
      if (el.__nav) l.textContent = el.textContent;
      else {
        l.innerHTML = el.innerHTML;
        l.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
      }
      el.appendChild(l);
      return l;
    });
  }

  function frames(n, amp) {
    const f = [];
    for (let i = 0; i < n; i++) {
      const full = Math.random() < 0.28;                       // whole-word misprint frame
      const top = rnd(0, 85), h = rnd(4, 42);
      f.push({
        opacity: Math.random() < 0.82 ? 1 : 0,
        clipPath: full ? 'inset(0)' : 'inset(' + top + '% 0 ' + Math.max(0, 100 - top - h) + '% 0)',
        transform: 'translate(' + rnd(-amp, amp).toFixed(1) + 'px,' + rnd(-amp * 0.22, amp * 0.22).toFixed(1) + 'px) skewX(' + rnd(-8, 8).toFixed(1) + 'deg)'
      });
    }
    f.push({ opacity: 0, clipPath: 'inset(0)', transform: 'none' });
    return f;
  }

  const SHADOWS = [
    'none',
    '-4px 0 #ff2bd6, 4px 0 #00e5ff',
    '3px 0 #ffe600, -3px 0 #3b4bff',
    '-6px 0 #ff2bd6, 6px 0 #00e5ff, 0 3px #ffe600',
    '5px 0 #1fa36b, -5px 0 #ff5a14'
  ];

  function mainFrames(n, amp) {
    const f = [];
    for (let i = 0; i < n; i++) {
      f.push({
        transform: Math.random() < 0.35 ? 'none' : 'translate(' + rnd(-amp * 0.35, amp * 0.35).toFixed(1) + 'px,' + rnd(-2, 2).toFixed(1) + 'px) skewX(' + rnd(-4, 4).toFixed(1) + 'deg)',
        textShadow: pick(SHADOWS),
        filter: Math.random() < 0.2 ? 'contrast(1.5) saturate(2.4)' : 'none'
      });
    }
    f.push({ transform: 'none', textShadow: 'none', filter: 'none' });
    return f;
  }

  // full-width coloured tear bars across the viewport near the glitching element
  function tear(el) {
    const r = el.getBoundingClientRect();
    const bars = [];
    for (let i = 0; i < 5; i++) {
      const b = document.createElement('div');
      b.className = 'fx-tear';
      b.style.top = Math.round(r.top + rnd(-30, r.height + 30)) + 'px';
      b.style.height = Math.round(rnd(2, 14)) + 'px';
      b.style.background = pick(PAL);
      b.style.opacity = '0.55';
      b.style.mixBlendMode = 'multiply';
      b.style.transform = 'translateX(' + Math.round(rnd(-40, 40)) + 'px)';
      document.body.appendChild(b);
      bars.push(b);
    }
    setTimeout(() => bars.forEach(b => b.remove()), 190);
  }

  function burst(el, big) {
    if (el.__busy) return;
    build(el);
    el.__busy = true;
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    const amp = Math.min(34, Math.max(5, fs * 0.22)) * (big ? 1.4 : 1) * (small.matches ? 0.45 : 1);
    const dur = big ? 780 : 640, N = 10;                       // ~13-15 fps stutter
    const opt = (delay) => ({ duration: dur, easing: 'steps(1)', delay: delay });
    el.__fx.forEach((l, i) => l.animate(frames(N, amp), opt(Math.round(rnd(0, 70)))));
    el.animate(mainFrames(N, amp), opt(0));
    if (!small.matches && (big || Math.random() < 0.35)) tear(el);
    setTimeout(() => { el.__busy = false; }, dur + 400);
  }

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        visible.add(e.target);
        if (!e.target.__seen) { e.target.__seen = true; setTimeout(() => burst(e.target), 120); }
      } else visible.delete(e.target);
    }
  }, { threshold: 0.6 });

  // find hero name ("Sam" / "Awasthi") and the block that holds it
  function heroBlock() {
    const em = [...document.querySelectorAll('em,span,b,strong')]
      .find(n => n.children.length === 0 && /^Sam$/i.test(n.textContent.trim()));
    if (!em) return null;
    let best = null;
    for (let n = em.parentElement; n && n !== document.body; n = n.parentElement) {
      const t = n.textContent.replace(/\s+/g, ' ').trim();
      if (/Awasthi/i.test(t) && t.length < 40) best = n; else if (best) break;
    }
    return best;
  }

  function init() {
    const hero = heroBlock();
    if (hero) { register(hero); setTimeout(() => burst(hero, true), 600); }
    document.querySelectorAll('h1,h2,h3').forEach(h => { if (!h.contains(hero) && !(hero && hero.contains(h))) register(h); });
    document.querySelectorAll('nav a').forEach(a => register(a, true));
    // ambient random glitch every few seconds on something you can see; the name gets hit more often
    (function loop() {
      setTimeout(() => {
        const pool = [...visible];
        if (hero && visible.has(hero)) pool.push(hero, hero, hero);
        if (pool.length && !document.hidden) { const t = pick(pool); burst(t, t === hero); }
        loop();
      }, rnd(2500, 6000));
    })();
  }

  window.samGlitch = { burst, targets };   // manual trigger: samGlitch.burst(el, true)

  // start after load, once the page is idle, so the effect never delays the first paint
  const start = () => window.requestIdleCallback ? requestIdleCallback(init, { timeout: 1500 }) : setTimeout(init, 500);
  const ready = () => (document.fonts && document.fonts.ready) ? document.fonts.ready.then(start) : start();
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
})();
