// Portfolio content. Brands are private: every video is labelled by category only.
const FORMATS = [
  { id: 'ugc', title: 'UGC Ads', desc: 'Creator-style ads that feel native to the feed: real voices, real reactions, fast hooks.', videos: [
    { id: 'ugc-1', label: 'Cleaning cloth', kind: 'UGC Ad', dur: '0:56' },
    { id: 'ugc-2', label: 'Supplement', kind: 'UGC Ad', dur: '0:37' },
    { id: 'ugc-3', label: 'Travel accessory', kind: 'UGC Mash-up', dur: '0:40' } ] },
  { id: 'drama', title: 'Drama Ads', desc: 'Short, story-driven ads with a hook, a twist and a payoff that lands on the product.', videos: [
    { id: 'drama-1', label: 'Night-driving glasses', kind: 'Drama Ad', dur: '1:37' },
    { id: 'drama-2', label: 'Night-driving glasses', kind: 'Cinematic Music Ad', dur: '4:17' },
    { id: 'drama-3', label: 'Menswear', kind: 'Story Ad', dur: '0:28' } ] },
  { id: 'vsl', title: 'VSL', desc: 'Video sales letters that hold attention from the first line to the buy button.', videos: [
    { id: 'vsl-1', label: 'Supplement', kind: 'Doctor-led VSL', dur: '4:05' },
    { id: 'vsl-3', label: 'Joint supplement', kind: 'Testimonial VSL', dur: '2:36' },
    { id: 'vsl-4', label: 'Pain relief device', kind: 'Doctor-led VSL · 16:9', dur: '1:56' } ] },
  { id: 'product', title: 'Product Ads', desc: 'Clean showcases that make the product the hero of every frame.', videos: [
    { id: 'product-1', label: 'Fitness product', kind: 'Demo Ad', dur: '0:21' },
    { id: 'product-2', label: 'Creative gadget', kind: 'Product Ad', dur: '0:15' },
    { id: 'product-3', label: 'Skincare', kind: 'Product Ad', dur: '0:56' },
    { id: 'product-4', label: 'Outdoor living', kind: 'Text-Behind-Person Ad', dur: '0:16' } ] },
  { id: 'pixar', title: 'Pixar-Style', desc: '3D and cartoon characters, created with AI and edited to tell a story.', still: 'img/pixar.jpg', videos: [
    { id: 'pixar-2', label: 'Health product', kind: '3D Animated Ad', dur: '1:54' },
    { id: 'pixar-3', label: 'Home appliance', kind: '3D Animated Ad', dur: '1:52' },
    { id: 'pixar-1', label: 'Home product', kind: '2D Cartoon Ad', dur: '1:25' } ] },
  { id: 'clay', title: 'Claymation', desc: 'The warm, handmade look of stop-motion, created with AI for brands that want charm.', still: 'img/clay.jpg', videos: [
    { id: 'clay-1', label: 'Bedding', kind: 'Claymation Character Ad', dur: '1:50' },
    { id: 'clay-2', label: 'Body soap', kind: 'Claymation Story Ad', dur: '0:36' } ] },
  { id: 'motion', title: 'Motion Graphics', desc: 'Whiteboard, illustration and animated graphics that explain the offer and keep eyes on screen.', videos: [
    { id: 'motion-1', label: 'Night-driving glasses', kind: 'Whiteboard Animation', dur: '3:25' },
    { id: 'motion-2', label: 'Supplement', kind: 'Motion Graphics Ad', dur: '1:52' },
    { id: 'motion-3', label: 'Night-driving glasses', kind: 'Illustrated Story Ad', dur: '1:30' },
    { id: 'motion-4', label: 'Eye health supplement', kind: 'Explainer Motion Ad', dur: '1:47' } ] },
];

const el = (tag, attrs = {}, html = '') => Object.assign(document.createElement(tag), attrs, html ? { innerHTML: html } : {});

// ---- Render format sections + jump chips ----
const root = document.getElementById('formats');
const chips = document.querySelector('.chips');
FORMATS.forEach((f, i) => {
  const num = String(i + 1).padStart(2, '0');
  chips.append(el('a', { href: `#${f.id}`, textContent: f.title }));
  const sec = el('section', { id: f.id, className: 'format wrap' });
  sec.innerHTML = `
    <div class="format-head">
      <span class="format-num reveal">${num}</span>
      <div class="reveal" style="--d:.08s"><h3 class="format-title">${f.title}</h3><p class="format-desc">${f.desc}</p></div>
      ${f.still ? `<figure class="format-still reveal" style="--d:.16s"><img src="${f.still}" alt="" loading="lazy"></figure>` : '<span></span>'}
    </div>`;
  const reel = el('div', { className: 'reel' });
  f.videos.forEach((v, j) => {
    const card = el('button', { className: 'card reveal', type: 'button' });
    card.style.setProperty('--d', `${j * 0.08}s`);
    card.dataset.src = `media/${v.id}.mp4`;
    card.dataset.label = `${v.label} · ${v.kind}`;
    card.setAttribute('aria-label', `Play ${v.label}, ${v.kind}, ${v.dur}`);
    card.innerHTML = `
      <img src="media/${v.id}.jpg" alt="" loading="lazy">
      <video muted loop playsinline preload="none" data-preview="media/${v.id}-preview.mp4" poster="media/${v.id}.jpg"></video>
      <span class="dur">${v.dur}</span>
      <span class="play" aria-hidden="true"></span>
      <span class="meta"><strong>${v.label}</strong><span>${v.kind}</span></span>`;
    reel.append(card);
  });
  sec.append(reel);
  root.append(sec);
});

// ---- Scroll reveals ----
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); } });
}, { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((n) => revealObs.observe(n));

// ---- Preview loops: play only while on screen ----
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const previewObs = new IntersectionObserver((entries) => {
  entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      if (!v.src) v.src = v.dataset.preview;
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  });
}, { threshold: 0.35 });
if (!reduceMotion) document.querySelectorAll('.card video').forEach((v) => previewObs.observe(v));

// ---- Player dialog ----
const dlg = document.querySelector('.player');
const player = dlg.querySelector('video');
const label = dlg.querySelector('.player-label');
document.addEventListener('click', (e) => {
  const card = e.target.closest('.card');
  if (!card) return;
  player.src = card.dataset.src;
  label.textContent = card.dataset.label;
  dlg.showModal();
  player.play().catch(() => {});
});
const closePlayer = () => { player.pause(); player.removeAttribute('src'); player.load(); dlg.close(); };
dlg.querySelector('.close').addEventListener('click', closePlayer);
dlg.addEventListener('click', (e) => { if (e.target === dlg) closePlayer(); });
dlg.addEventListener('cancel', (e) => { e.preventDefault(); closePlayer(); });
