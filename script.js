const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menú, progreso y volver arriba
const nav = $('#nav'), menu = $('#menu');
function setMenu(open) { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); }
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', () => setMenu(false));
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
  $('#top').classList.toggle('show', scrollY > 600);
});
$('#top').addEventListener('click', () => window.scrollTo({ top: 0 }));

// Tema claro y oscuro
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $$('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === theme)));
  try { localStorage.setItem('theme', theme); } catch (e) { /* sin almacenamiento */ }
}
$$('[data-set]').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.set)));
try { if (localStorage.getItem('theme') === 'light') setTheme('light'); } catch (e) { /* sin almacenamiento */ }

// Aparición de secciones y contadores
if ('IntersectionObserver' in window && !calm) {
  document.documentElement.classList.add('js');
  const watcher = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('seen');
    e.target.querySelectorAll('[data-count]').forEach(count);
    watcher.unobserve(e.target);
  }), { threshold: 0, rootMargin: '0px 0px -40px' });
  $$('.reveal').forEach(el => watcher.observe(el));
}
function count(el) {
  const end = Number(el.dataset.count); let n = 0;
  const timer = setInterval(() => { el.textContent = ++n; if (n >= end) clearInterval(timer); }, 900 / end);
}

// Máquina de escribir
if (!calm) {
  const typed = $('#typed'), phrase = typed.textContent; let i = 0, step = 1;
  (function type() {
    i += step; typed.textContent = phrase.slice(0, i);
    let wait = step > 0 ? 80 : 35;
    if (i >= phrase.length) { step = -1; wait = 2200; }
    if (i <= 1) step = 1;
    setTimeout(type, wait);
  })();
}

// Tarjetas 3D
$$('.card:not(.book)').forEach(card => {
  card.addEventListener('pointermove', e => {
    if (calm || e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--x', x * 100 + '%'); card.style.setProperty('--y', y * 100 + '%');
    card.style.transform = `perspective(700px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 8}deg)`;
  });
  card.addEventListener('pointerleave', () => card.style.transform = '');
});

// Buscador y filtros
let filter = 'todos';
const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function apply() {
  const q = plain($('#search').value.trim()); let total = 0;
  $$('.cat').forEach(sec => {
    let shown = 0;
    sec.querySelectorAll('.card').forEach(c => {
      c.hidden = !plain(c.textContent).includes(q);
      if (!c.hidden) shown++;
    });
    sec.hidden = (filter !== 'todos' && sec.dataset.cat !== filter) || !shown;
    sec.querySelector('.demo').hidden = q !== '';
    if (!sec.hidden) { total += shown; sec.classList.add('seen'); }
  });
  $('#none').hidden = total > 0;
}
$('#search').addEventListener('input', apply);
$$('[data-filter]').forEach(b => {
  b.classList.toggle('active', b.dataset.filter === filter);
  b.addEventListener('click', () => {
    filter = b.dataset.filter;
    $$('[data-filter]').forEach(x => x.classList.toggle('active', x === b));
    apply();
  });
});
// Los enlaces del menú restablecen los filtros para que la sección exista
$$('a[href^="#"]').forEach(a => a.addEventListener('click', () => { $('#search').value = ''; $('[data-filter="todos"]').click(); }));

// Paquete de red
const steps = ['Su equipo crea el paquete.', 'El router lo envía fuera de la red local.', 'El proveedor lo encamina por Internet.', 'El DNS traduce el nombre en una dirección IP.', 'El servidor recibe la solicitud y responde.'];
$('#send').addEventListener('click', () => {
  const btn = $('#send'); let i = 0; btn.disabled = true;
  (function hop() {
    $$('#nodes li').forEach((n, k) => n.classList.toggle('on', k === i));
    $('#netMsg').textContent = steps[i];
    if (++i < steps.length) setTimeout(hop, 900); else btn.disabled = false;
  })();
});

// Editor de botón
function paint() {
  const color = $('#eColor').value, radius = $('#eRad').value + 'px', pad = $('#ePad').value + 'px';
  Object.assign($('#eBtn').style, { background: color, borderColor: color, borderRadius: radius, padding: pad });
  $('#eCss').textContent = `button {\n  background: ${color};\n  border-radius: ${radius};\n  padding: ${pad};\n}`;
}
['#eColor', '#eRad', '#ePad'].forEach(id => $(id).addEventListener('input', paint));
paint();

// Maqueta de celular
const screens = [['Inicio', 'Bienvenido a su aula móvil.'], ['Cursos', 'Diseño, programación, datos y seguridad móvil.'], ['Perfil', 'Docente: Andrés Felipe Osorio Quintero.']];
$$('[data-screen]').forEach(b => b.addEventListener('click', () => {
  const [title, text] = screens[b.dataset.screen], s = $('#screen');
  s.innerHTML = `<h4>${title}</h4><p>${text}</p>`;
  s.style.animation = 'none'; void s.offsetWidth; s.style.animation = '';
}));

// Gráfico de barras
let data = [45, 80, 30, 95, 60, 20, 70];
const bars = data.map(() => $('#bars').appendChild(document.createElement('div')));
const draw = () => bars.forEach((b, i) => { b.style.height = data[i] + '%'; b.textContent = data[i]; });
$('#shuffle').addEventListener('click', () => { data = data.map(() => 15 + Math.floor(Math.random() * 85)); draw(); });
$('#sort').addEventListener('click', () => { data.sort((a, b) => a - b); draw(); });
draw();

// Videojuego
const game = $('#game'), g = game.getContext('2d');
let player = 210, bit = { x: 100, y: 0 }, score = 0, lives = 0;
function render() {
  if (!g) return;
  g.clearRect(0, 0, 480, 260);
  g.fillStyle = '#3EE6D0'; g.fillRect(bit.x, bit.y, 16, 16);
  g.fillStyle = '#5CC8FF'; g.fillRect(player, 235, 70, 14);
  g.fillStyle = '#F5F9FF'; g.font = '16px sans-serif';
  g.fillText(lives > 0 ? 'Vidas: ' + lives : 'Pulse Jugar', 10, 22);
}
function loop() {
  bit.y += 2 + Math.min(score / 8, 4);
  const caught = bit.y >= 219 && bit.y <= 245 && bit.x + 16 > player && bit.x < player + 70;
  if (caught) $('#score').textContent = ++score;
  if (!caught && bit.y > 260) lives--;
  if (caught || bit.y > 260) bit = { x: Math.random() * 464, y: 0 };
  render();
  if (lives > 0) requestAnimationFrame(loop);
}
const move = x => { player = Math.max(0, Math.min(410, x)); render(); };
$('#play').addEventListener('click', () => {
  const running = lives > 0;
  score = 0; lives = 3; bit.y = 0; $('#score').textContent = 0;
  game.focus({ preventScroll: true });
  if (!running) loop();
});
game.addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault(); move(player + (e.key === 'ArrowLeft' ? -30 : 30));
});
const point = e => { const r = game.getBoundingClientRect(); move((e.clientX - r.left) * 480 / r.width - 35); };
game.addEventListener('pointerdown', point);
game.addEventListener('pointermove', point);
render();

// Terminal
const commands = {
  ayuda: () => 'Comandos: ayuda, cursos, libros, youtube, sobre-mi, limpiar',
  cursos: () => $$('.cat .card h3').map(h => h.textContent).join('\n'),
  libros: () => $$('#libros h3').map(h => h.textContent).join('\n'),
  youtube: () => 'https://www.youtube.com/@TecnicosUdeCaldas',
  'sobre-mi': () => $('#bio').textContent
};
$('#cmd').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  const value = e.target.value.trim().toLowerCase(), out = $('#out');
  e.target.value = '';
  if (!value) return;
  if (value === 'limpiar') { out.textContent = ''; return; }
  const answer = Object.hasOwn(commands, value) ? commands[value]() : 'Comando no reconocido. Escriba ayuda.';
  out.textContent += `\n> ${value}\n${answer}`;
  out.scrollTop = out.scrollHeight;
});

// Partículas
const canvas = $('#particles'), ctx = canvas.getContext('2d');
if (ctx) {
  const mouse = { x: -999, y: -999 }; let dots = [];
  const resize = () => {
    canvas.width = innerWidth; canvas.height = innerHeight;
    dots = Array.from({ length: Math.min(90, Math.floor(innerWidth / 16)) }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: Math.random() - 0.5, vy: Math.random() - 0.5 }));
  };
  const line = (a, b, max) => {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > max) return;
    ctx.strokeStyle = `rgba(92,200,255,${(1 - d / max) * 0.4})`;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  };
  const frame = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots.forEach((p, i) => {
      if (!calm) { p.x = (p.x + p.vx + canvas.width) % canvas.width; p.y = (p.y + p.vy + canvas.height) % canvas.height; }
      ctx.fillStyle = '#5CC8FF'; ctx.fillRect(p.x, p.y, 2, 2);
      dots.slice(i + 1).forEach(q => line(p, q, 110));
      line(p, mouse, 170);
    });
    if (!calm) requestAnimationFrame(frame);
  };
  window.addEventListener('resize', () => { resize(); if (calm) frame(); });
  window.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  resize(); frame();
}
