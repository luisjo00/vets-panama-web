/* VETS · Panamá — enlaces, horario y película que avanza con el scroll */
'use strict';

/* ===== DATOS DEL NEGOCIO (edita aquí) ===== */
const NEGOCIO = {
  nombre: 'VETS',
  whatsapp: '50767715387',             // sede San Francisco (Linktree); las demás sedes están en el HTML
  mensajes: {
    general: 'Hola VETS, vi su página web y quiero agendar una consulta.',
    reserva: 'Hola VETS, vi su página web y quiero reservar peluquería u hotel para mi mascota.',
  },
  mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('VETS Clínica Veterinaria, Calle 74 Este, San Francisco, Ciudad de Panamá'),
  instagram: 'https://www.instagram.com/vetspanama/',
  facebook: 'https://linktr.ee/vetspanama',
  // Horario por día (0 = domingo). null = cerrado. Costa del Este: L-S 7 a 7 (Infoguía); las demás sedes [SUPUESTO].
  horario: {
    1: ['7:00 a. m.', '7:00 p. m.'], 2: ['7:00 a. m.', '7:00 p. m.'], 3: ['7:00 a. m.', '7:00 p. m.'],
    4: ['7:00 a. m.', '7:00 p. m.'], 5: ['7:00 a. m.', '7:00 p. m.'], 6: ['7:00 a. m.', '7:00 p. m.'], 0: null,
  },
  pelicula: { escritorio: 'img/film/vets-desktop.mp4', movil: 'img/film/vets-mobile.mp4' },
};

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.remove('no-js');
if (reduced) document.documentElement.classList.add('motion-off');

/* ---- enlaces ---- */
const waUrl = (tipo) => `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(NEGOCIO.mensajes[tipo] || NEGOCIO.mensajes.general)}`;
document.querySelectorAll('[data-wa]').forEach(a => { a.href = waUrl(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-map]').forEach(a => { a.href = NEGOCIO.mapa; a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-ig]').forEach(a => { a.href = NEGOCIO.instagram; a.target = '_blank'; a.rel = 'noopener'; });
document.querySelectorAll('[data-fb]').forEach(a => { a.href = NEGOCIO.facebook; a.target = '_blank'; a.rel = 'noopener'; });

/* ---- navegación ---- */
const nav = document.getElementById('nav');
const onScrollNav = () => nav.classList.toggle('solid', window.scrollY > 40);
onScrollNav(); window.addEventListener('scroll', onScrollNav, { passive: true });
const burger = document.getElementById('burger'), menu = document.getElementById('menu');
burger.addEventListener('click', () => { const open = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; });
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); document.body.style.overflow = ''; }));

/* ---- horario: marcar hoy y estado abierto/cerrado ---- */
(function horario() {
  const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const box = document.getElementById('hours'); if (!box) return;
  const hoy = new Date().getDay();
  box.innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => { const h = NEGOCIO.horario[d]; return `<div class="${d === hoy ? 'today' : ''}"><span>${dias[d]}${d === hoy ? ' (hoy)' : ''}</span><span>${h ? h[0] + ' a ' + h[1] : 'Cerrado'}</span></div>`; }).join('');
  const st = document.getElementById('open-now'); if (!st) return;
  const h = NEGOCIO.horario[hoy];
  const to24 = (s) => { const m = s.match(/(\d+):(\d+)\s*(a|p)/); let hh = +m[1]; if (m[3] === 'p' && hh !== 12) hh += 12; if (m[3] === 'a' && hh === 12) hh = 0; return hh * 60 + (+m[2]); };
  const now = new Date(); const mins = now.getHours() * 60 + now.getMinutes();
  const abierto = h && mins >= to24(h[0]) && mins < to24(h[1]);
  st.classList.toggle('on', !!abierto);
  st.querySelector('span').textContent = abierto ? `Abierto ahora · cierra a las ${h[1]}` : h ? `Cerrado ahora · abre a las ${h[0]}` : 'Hoy cerrado · abre el lunes';
})();

/* ---- entradas de sección (solo transform) ---- */
if (!reduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => { entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
}

/* ---- película que avanza con el scroll ---- */
(function pelicula() {
  const film = document.querySelector('.film'), video = document.getElementById('film-video');
  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const index = Array.from(document.querySelectorAll('.film-index button'));
  if (!film || !video) return;
  const mobile = window.matchMedia('(max-width: 760px)').matches;
  const src = mobile ? NEGOCIO.pelicula.movil : NEGOCIO.pelicula.escritorio;

  const progress = () => { const total = film.offsetHeight - window.innerHeight; if (total <= 0) return 0; const p = -film.getBoundingClientRect().top / total; return Math.min(1, Math.max(0, p)); };
  const setChapter = (p) => {
    const i = Math.min(chapters.length - 1, Math.floor(p * chapters.length));
    chapters.forEach((c, k) => c.classList.toggle('on', k === i));
    index.forEach((b, k) => b.classList.toggle('on', k === i));
  };
  index.forEach(b => b.addEventListener('click', () => {
    const k = +b.dataset.go; const total = film.offsetHeight - window.innerHeight;
    window.scrollTo({ top: film.offsetTop + total * ((k + .5) / chapters.length), behavior: reduced ? 'auto' : 'smooth' });
  }));
  if (reduced) { chapters.forEach(c => c.classList.add('on')); return; }

  let duration = 0, ready = false, seeking = false, pending = null;
  const seekTo = (t) => { if (Math.abs(video.currentTime - t) < .02) return; seeking = true; video.currentTime = t; };
  video.addEventListener('loadedmetadata', () => { duration = video.duration || 0; ready = duration > 0; update(); });
  video.addEventListener('seeked', () => { seeking = false; if (pending !== null) { const t = pending; pending = null; seekTo(t); } });
  const update = () => {
    const p = progress();
    setChapter(p);
    if (!ready) return;
    const t = p * Math.max(0, duration - .06);
    if (seeking) pending = t; else seekTo(t);
  };
  let ticking = false;
  window.addEventListener('scroll', () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); }, { passive: true });
  window.addEventListener('resize', update);
  update();

  fetch(src).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => { video.src = URL.createObjectURL(b); video.load(); }).catch(() => { /* queda el póster */ });
  const prime = () => { video.play().then(() => video.pause()).catch(() => {}); window.removeEventListener('touchstart', prime); };
  window.addEventListener('touchstart', prime, { passive: true });
})();
