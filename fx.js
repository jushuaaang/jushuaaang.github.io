// Extra motion: film-leader intro, scroll playhead, count-up stats,
// letter-by-letter titles, and a PLAY cursor with card tilt.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- 1. Film-leader intro (3, 2, 1) ----
  const leader = document.querySelector('.leader');
  if (root.classList.contains('leading') && leader) {
    const num = leader.querySelector('.leader-num');
    let n = 3;
    const tick = setInterval(() => {
      n -= 1;
      if (n > 0) { num.textContent = n; leader.classList.remove('tick'); void leader.offsetWidth; leader.classList.add('tick'); return; }
      clearInterval(tick);
      leader.classList.add('out');
      setTimeout(() => { root.classList.remove('leading'); leader.remove(); }, 450);
      try { sessionStorage.setItem('leaderSeen', '1'); } catch (e) {}
    }, 340);
    leader.classList.add('tick');
  } else if (leader) {
    leader.remove();
  }

  // ---- 2. Scroll playhead ----
  const fill = document.querySelector('.scrub-fill');
  const head = document.querySelector('.scrub-head');
  let ticking = false;
  const updateScrub = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    fill.style.transform = `scaleX(${p})`;
    head.style.left = `${p * 100}%`;
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(updateScrub); } }, { passive: true });
  addEventListener('resize', updateScrub);
  updateScrub();

  // ---- 3. Count-up stats ----
  const counters = document.querySelectorAll('[data-count]');
  const countUp = (b) => {
    const end = +b.dataset.count, suffix = b.dataset.suffix || '';
    if (reduce) { b.textContent = end + suffix; return; }
    const start = performance.now(), dur = 1400;
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      b.textContent = Math.round(end * eased) + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    b.textContent = '0' + suffix;
    requestAnimationFrame(step);
  };
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); countObs.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach((b) => countObs.observe(b));

  // ---- 4. Letter-by-letter titles ----
  // Wraps each letter in a span (words stay together) and staggers them in.
  document.querySelectorAll('.split').forEach((title) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(' ')); return; }
            const word = document.createElement('span');
            word.className = 'w';
            [...part].forEach((ch) => {
              const c = document.createElement('span');
              c.className = 'ch';
              c.textContent = ch;
              c.style.setProperty('--i', i++);
              word.append(c);
            });
            frag.append(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(title);
    title.setAttribute('aria-label', title.textContent.replace(/\s+/g, ' ').trim());
  });

  // ---- 6. Word-by-word blur reveal ----
  document.querySelectorAll('.blurwords').forEach((p) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = 'bw'; w.textContent = part; w.style.setProperty('--i', i++);
            frag.append(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(p);
  });

  // ---- 5. PLAY cursor + card tilt (mouse only) ----
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cursor = document.querySelector('.cursor');
  if (!fine || reduce) { cursor.remove(); return; }
  root.classList.add('has-cursor');
  let cx = 0, cy = 0, tx = 0, ty = 0;
  addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
  const follow = () => {
    cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(follow);
  };
  follow();

  document.querySelectorAll('.card').forEach((card) => {
    card.addEventListener('pointerenter', () => cursor.classList.add('on'));
    card.addEventListener('pointerleave', () => {
      cursor.classList.remove('on');
      card.style.transform = '';
    });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
    });
  });
})();
