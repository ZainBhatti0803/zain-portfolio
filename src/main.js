import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { LINKS, CV_PATH, CV_DOWNLOAD_NAME, AVATAR_FRAMES } from './config.js';

gsap.registerPlugin(ScrollTrigger);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

/* ---------------- Smooth scroll ---------------- */
let lenis = null;
if (!reduced) {
  lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollToTarget = (target) => {
  if (lenis) lenis.scrollTo(target, { offset: -70 });
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
};

/* ---------------- Toast ---------------- */
const toastEl = $('.toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

/* ---------------- Nav ---------------- */
const nav = $('.nav');
const menuBtn = $('.menu-btn');
ScrollTrigger.create({ start: 40, onUpdate: (s) => nav.classList.toggle('scrolled', s.scroll() > 40) });
nav.classList.toggle('scrolled', window.scrollY > 40);
menuBtn.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
  open ? lenis?.stop() : lenis?.start();
});
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2 || !document.querySelector(id)) return;
    e.preventDefault();
    nav.classList.remove('open');
    lenis?.start();
    scrollToTarget(id === '#top' ? 0 : id);
  })
);
$$('.nav-links a').forEach((a) => {
  const sec = document.querySelector(a.getAttribute('href'));
  if (!sec) return;
  ScrollTrigger.create({
    trigger: sec, start: 'top 50%', end: 'bottom 50%',
    onToggle: (s) => s.isActive && ($$('.nav-links a').forEach((x) => x.classList.remove('active')), a.classList.add('active')),
  });
});

/* ---------------- Links from config ---------------- */
$$('.repo-link').forEach((a) => {
  const url = LINKS.repos[a.dataset.repo];
  if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  else {
    a.classList.add('is-off');
    a.addEventListener('click', (e) => { e.preventDefault(); toast('Repo coming soon — being cleaned up for GitHub.'); });
  }
});
$('.email-link').href = `mailto:${LINKS.email}`;
$('.email-link').textContent = LINKS.email;
$('.linkedin-link').href = LINKS.linkedin;
if (LINKS.github) $('.github-link').href = LINKS.github;
else $('.github-link').parentElement.remove();
$('.year').textContent = new Date().getFullYear();

/* ---------------- CV download ---------------- */
let cvOk = null;
async function cvAvailable() {
  if (cvOk !== null) return cvOk;
  try {
    const r = await fetch(CV_PATH, { method: 'HEAD', cache: 'no-store' });
    cvOk = r.ok && (r.headers.get('content-type') || '').includes('pdf');
  } catch { cvOk = false; }
  return cvOk;
}
$$('.cv-link').forEach((a) => {
  a.href = CV_PATH;
  a.setAttribute('download', CV_DOWNLOAD_NAME);
  a.addEventListener('click', async (e) => {
    if (cvOk === true) return;
    e.preventDefault();
    if (await cvAvailable()) a.click();
    else toast('CV is being updated — check back soon.');
  });
});

/* ---------------- Char split for big titles ---------------- */
function splitChars(el) {
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((word) => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.append(' '); return; }
          const w = document.createElement('span');
          w.style.display = 'inline-block';
          w.style.whiteSpace = 'nowrap';
          [...word].forEach((c) => {
            const s = document.createElement('span');
            s.className = 'ch';
            s.textContent = c;
            w.append(s);
          });
          frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  return $$('.ch', el);
}

/* ---------------- Hero ---------------- */
const heroImg = $('.hero-img');
const heroAvatar = $('.hero-avatar');
if (!reduced) {
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
  intro
    .from('.hero-bigname span', { yPercent: 40, opacity: 0, duration: 1.1, stagger: 0.12 })
    .fromTo('.hero-bigname', { opacity: 1 }, { opacity: 0.1, duration: 1.2, ease: 'power2.inOut' }, '+=0.15')
    .from('.hero-rings i', { scale: 0.6, opacity: 0, duration: 1.4, stagger: 0.1 }, '<')
    .from(heroAvatar, { y: 80, opacity: 0, duration: 1.3 }, '<0.1')
    .from('.hero-title .line', { yPercent: 110, opacity: 0, duration: 1, stagger: 0.1 }, '<0.25')
    .from(['.eyebrow', '.hero-sub', '.hero-cta', '.hero-foot'], { y: 24, opacity: 0, duration: 0.9, stagger: 0.08 }, '<0.3');

  gsap.to('.hero-bigname', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-copy', { y: -60, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  if (finePointer) {
    const hero = $('.hero');
    const rx = gsap.quickTo(heroImg, 'rotationY', { duration: 0.8, ease: 'power3' });
    const ry = gsap.quickTo(heroImg, 'rotationX', { duration: 0.8, ease: 'power3' });
    const gx = gsap.quickTo('.hero-glow', 'x', { duration: 1.2, ease: 'power3' });
    hero.addEventListener('mousemove', (e) => {
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      rx(x * 10); ry(-y * 6); gx(x * 40);
    });
    hero.addEventListener('mouseleave', () => { rx(0); ry(0); gx(0); });
  }
}

/* Rotating avatar: image sequence scrubbed by scroll (enabled from config) */
if (AVATAR_FRAMES.count > 0 && !reduced) {
  const canvas = $('.hero-seq');
  const ctx = canvas.getContext('2d');
  const frames = [];
  const state = { f: 0 };
  let loaded = 0;
  const draw = () => {
    const img = frames[Math.round(state.f)];
    if (!img?.complete) return;
    if (canvas.width !== img.naturalWidth) { canvas.width = img.naturalWidth; canvas.height = img.naturalHeight; }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
  };
  for (let i = 1; i <= AVATAR_FRAMES.count; i++) {
    const img = new Image();
    img.src = AVATAR_FRAMES.path(i);
    img.onload = () => {
      if (++loaded === 1) { canvas.hidden = false; heroImg.hidden = true; draw(); }
    };
    frames.push(img);
  }
  gsap.to(state, {
    f: AVATAR_FRAMES.count - 1, ease: 'none', onUpdate: draw,
    scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=120%', pin: true, scrub: 0.4 },
  });
}

/* ---------------- Section reveals ---------------- */
if (!reduced) {
  $$('.title.split').forEach((t) => {
    const chars = splitChars(t);
    gsap.from(chars, {
      yPercent: 100, opacity: 0, rotate: 6, duration: 0.9, ease: 'power4.out', stagger: 0.022,
      scrollTrigger: { trigger: t, start: 'top 85%' },
    });
  });
  const fadeUp = (sel, opts = {}) =>
    $$(sel).forEach((el) =>
      gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', ...opts, scrollTrigger: { trigger: el, start: 'top 88%' } })
    );
  fadeUp('.lead');
  fadeUp('.panel');
  fadeUp('.p-body');
  fadeUp('.p-visual', { y: 60, scale: 0.96 });
  fadeUp('.client');
  fadeUp('.quote, .about-text, .facts');
  $$('.sec-side .orb, .about .orb, .contact .orb').forEach((o) =>
    gsap.from(o, { scale: 0.4, opacity: 0, duration: 1.1, ease: 'back.out(1.6)', scrollTrigger: { trigger: o, start: 'top 90%' } })
  );
  gsap.from('.step', { y: 50, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '.steps', start: 'top 80%' } });
  gsap.from('.svc li', { x: -40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.svc', start: 'top 82%' } });
  gsap.from('.timeline li', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: '.timeline', start: 'top 80%' } });
  gsap.from('.p-num', { yPercent: 60, opacity: 0, duration: 1, ease: 'power4.out', stagger: 0.1, scrollTrigger: { trigger: '.work', start: 'top 70%' } });

  // count-up numbers
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    const suf = el.dataset.suffix || '';
    const o = { v: 0 };
    gsap.to(o, {
      v: end, duration: 1.6, ease: 'power2.out',
      onUpdate: () => (el.textContent = Math.round(o.v) + suf),
      scrollTrigger: { trigger: el, start: 'top 90%' },
    });
  });

  // process line draws in
  const path = $('.steps-line path');
  if (path) {
    const len = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, {
      strokeDashoffset: 0, ease: 'none',
      scrollTrigger: { trigger: '.steps', start: 'top 80%', end: 'top 35%', scrub: true },
    });
  }

  // journey progress line
  const tl = $('.timeline');
  const prog = document.createElement('span');
  prog.className = 'prog';
  tl.prepend(prog);
  gsap.to(prog, { height: 'calc(100% - 16px)', ease: 'none', scrollTrigger: { trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: true } });
  $$('.timeline li').forEach((li) =>
    ScrollTrigger.create({ trigger: li, start: 'top 60%', onEnter: () => li.classList.add('lit'), onLeaveBack: () => li.classList.remove('lit') })
  );
} else {
  $$('.timeline li').forEach((li) => li.classList.add('lit'));
}

/* ---------------- Project visuals ---------------- */
// Stego pixel grid
(function drawPixels() {
  const box = $('.pix');
  const warm = ['#3b1a22', '#5a2430', '#7a2f2a', '#a4402c', '#c85a32', '#2a1b33', '#46304d', '#6b4a52', '#8d5b3f', '#1d1626'];
  const cells = [];
  for (let i = 0; i < 96; i++) {
    const s = document.createElement('span');
    s.style.setProperty('--c', warm[(i * 7 + (i % 5) * 3) % warm.length]);
    box.append(s);
    cells.push(s);
  }
  if (reduced) return;
  setInterval(() => {
    cells.forEach((c) => c.classList.remove('on'));
    for (let k = 0; k < 9; k++) cells[(Math.random() * cells.length) | 0].classList.add('on');
  }, 1400);
})();

/* ---------------- Case study toggles ---------------- */
$$('.case-toggle').forEach((btn) => {
  const box = btn.closest('.project').querySelector('.case');
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open);
    if (open) {
      box.hidden = false;
      if (!reduced) gsap.fromTo(box, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.6, ease: 'power3.out', onComplete: () => ScrollTrigger.refresh() });
    } else if (!reduced) {
      gsap.to(box, { height: 0, opacity: 0, duration: 0.4, ease: 'power2.in', onComplete: () => { box.hidden = true; ScrollTrigger.refresh(); } });
    } else box.hidden = true;
  });
});

/* ---------------- The Trade: static list ---------------- */
if (!reduced) {
  gsap.from('.tool-groups li', { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.tool-groups', start: 'top 85%' } });
}

/* ---------------- Contact form (Netlify Forms) ---------------- */
const form = $('form[name="contact"]');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('button[type="submit"]', form);
  btn.disabled = true;
  try {
    const r = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(new FormData(form)).toString(),
    });
    if (!r.ok) throw new Error(r.status);
    form.reset();
    toast('Message sent — thanks! I’ll reply soon.');
  } catch {
    toast(`Couldn't send right now — email me at ${LINKS.email}`);
  } finally {
    btn.disabled = false;
  }
});

/* ---------------- Cursor glow ---------------- */
if (finePointer && !reduced) {
  const g = $('.cursor-glow');
  const gx = gsap.quickTo(g, 'x', { duration: 0.6, ease: 'power3' });
  const gy = gsap.quickTo(g, 'y', { duration: 0.6, ease: 'power3' });
  window.addEventListener('mousemove', (e) => { gx(e.clientX); gy(e.clientY); });
}

window.addEventListener('load', () => ScrollTrigger.refresh());
