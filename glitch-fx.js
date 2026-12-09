/* Sam Awasthi — digital glitch FX (orange + green).
   Drop-in: <script src="glitch-fx.js" defer></script> before </body>.
   Glitches the hero name and section/case-study headings when they scroll into view,
   on hover, and at random every few seconds. Skips users who prefer reduced motion. */
(() => {
  if (window.__samGlitch || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.__samGlitch = true;

  const ORANGE = '#ff5a14', GREEN = '#1fa36b';

  const st = document.createElement('style');
  st.textContent = [
    '.fx{position:relative}',
    '.fx-layer{position:absolute;inset:0;pointer-events:none;user-select:none;opacity:0;z-index:2;overflow:visible}',
    '.fx-layer,.fx-layer *{color:var(--fxc)!important;-webkit-text-fill-color:var(--fxc)!important;text-shadow:none!important;',
    'background:none!important;border-color:transparent!important;box-shadow:none!important;animation:none!important;transition:none!important}',
    '.fx-layer img,.fx-layer svg{visibility:hidden}',
    '.fx-nav{position:relative;display:inline-block}'
  ].join('');
  document.head.appendChild(st);

  const targets = new Set();
  const visible = new Set();

  function wrap(el) {
    if (el.__fx) return;
    const r = el.getBoundingClientRect();
    if (r.height < 14 || r.width < 20) return;          // skip visually-hidden headings
    if (getComputedStyle(el).position === 'static') el.classList.add('fx');
    else el.classList.add('fx-keep');
    const mk = (color) => {
      const l = document.createElement('div');
      l.className = 'fx-layer';
      l.setAttribute('aria-hidden', 'true');
      l.style.setProperty('--fxc', color);
      l.innerHTML = el.innerHTML;
      l.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
      el.appendChild(l);
      return l;
    };
    el.__fx = [mk(ORANGE), mk(GREEN)];
    targets.add(el);
    io.observe(el);
    el.addEventListener('mouseenter', () => burst(el));
  }

  function frames(n, amp) {
    const f = [];
    for (let i = 0; i < n; i++) {
      const top = Math.random() * 82, h = 5 + Math.random() * 26;
      f.push({
        opacity: Math.random() < .88 ? 1 : 0,
        clipPath: 'inset(' + top + '% 0 ' + Math.max(0, 100 - top - h) + '% 0)',
        transform: 'translateX(' + ((Math.random() - .5) * 2 * amp).toFixed(1) + 'px)'
      });
    }
    f.push({ opacity: 0, clipPath: 'inset(0)', transform: 'none' });
    return f;
  }

  function burst(el) {
    if (!el.__fx || el.__busy) return;
    el.__busy = true;
    const fs = parseFloat(getComputedStyle(el).fontSize) || 16;
    const amp = Math.min(16, Math.max(3, fs * 0.14));
    const dur = 520, opt = { duration: dur, easing: 'steps(1)' };
    el.__fx[0].animate(frames(9, amp), opt);
    el.__fx[1].animate(frames(9, amp), opt);
    el.animate([
      { transform: 'none' }, { transform: 'translateX(' + (-amp * .3) + 'px) skewX(-3deg)' },
      { transform: 'translateX(' + (amp * .35) + 'px)' }, { transform: 'none' },
      { transform: 'translateX(' + (-amp * .2) + 'px) skewX(2deg)' }, { transform: 'none' }
    ], opt);
    setTimeout(() => { el.__busy = false; }, dur + 250);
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
    if (hero) { wrap(hero); setTimeout(() => burst(hero), 700); }
    document.querySelectorAll('h1,h2,h3').forEach(h => { if (!h.contains(hero) && !(hero && hero.contains(h))) wrap(h); });
    document.querySelectorAll('nav a').forEach(a => {
      if (a.__fx || a.getBoundingClientRect().width < 10) return;
      a.classList.add('fx-nav');
      const mk = (c) => { const l = document.createElement('span'); l.className = 'fx-layer'; l.setAttribute('aria-hidden', 'true');
        l.style.setProperty('--fxc', c); l.textContent = a.textContent; a.appendChild(l); return l; };
      a.__fx = [mk(ORANGE), mk(GREEN)];
      a.addEventListener('mouseenter', () => burst(a));
    });
    // ambient random glitch every few seconds on something you can see
    (function loop() {
      setTimeout(() => {
        const pool = [...visible];
        if (hero && visible.has(hero)) pool.push(hero, hero);      // name glitches a bit more often
        if (pool.length && !document.hidden) burst(pool[Math.floor(Math.random() * pool.length)]);
        loop();
      }, 3500 + Math.random() * 4500);
    })();
  }

  window.samGlitch = { burst, targets };   // handy for manual triggers: samGlitch.burst(el)

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else window.addEventListener('load', init);
})();
