// Light and dark. The choice is remembered on this device.
document.getElementById('theme').addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', root.dataset.theme);
});

// Shows only the projects that use the chosen technology.
const buttons = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('.card');
for (const button of buttons) {
  button.addEventListener('click', () => {
    const wanted = button.dataset.filter;
    let shown = 0;
    for (const card of cards) {
      const match = wanted === 'All' || card.dataset.stack.split(', ').includes(wanted);
      card.hidden = !match;
      if (match) shown++;
    }
    for (const other of buttons) other.setAttribute('aria-pressed', other === button);
    document.getElementById('count').textContent = `${shown} projects shown`;
  });
}

// The menu on small screens.
const menu = document.getElementById('menu');
const open = document.getElementById('open');
function showMenu(show) {
  menu.classList.toggle('open', show);
  open.setAttribute('aria-expanded', show);
}
open.addEventListener('click', () => showMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => showMenu(false));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') showMenu(false); });

// Marks the part of the page that is on screen in the navigation.
const links = new Map([...menu.children].map((link) => [link.hash.slice(1), link]));
const parts = new Map([['home', null], ['work', 'work'], ['more', 'work'], ['services', 'services'], ['about', 'about'], ['contact', 'contact']]);
const watcher = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const link of links.values()) link.removeAttribute('aria-current');
    links.get(parts.get(entry.target.id))?.setAttribute('aria-current', 'true');
  }
}, { rootMargin: '-45% 0px -50%' });
for (const id of parts.keys()) watcher.observe(document.getElementById(id));

// The scroll bar: a column of lines that rises like a wave around the place you are reading.
// Drag it or click it. The wheel, keyboard and touch still scroll the page in the normal way.
if (matchMedia('(pointer: fine) and (min-width: 48rem)').matches) {
  const root = document.documentElement;
  const names = { home: 'Home', work: 'Projects', more: 'More projects', services: 'Services', about: 'About', contact: 'Contact' };
  const rail = document.createElement('div');
  rail.className = 'rail';
  rail.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  const lines = Array.from({ length: 48 }, () => document.createElement('i'));
  rail.append(...lines, label);
  document.body.append(rail);
  root.classList.add('has-rail');

  let waiting = false, rest;
  const range = () => Math.max(1, root.scrollHeight - innerHeight);
  const sectionAt = (y) => Object.keys(names).findLast((id) => document.getElementById(id).offsetTop <= y + innerHeight * .4) ?? 'home';
  function draw() {
    waiting = false;
    const at = scrollY / range(), here = at * (lines.length - 1);
    lines.forEach((line, i) => {
      line.style.setProperty('--w', Math.exp(-((i - here) ** 2) / 9).toFixed(3));
      line.classList.toggle('past', i <= here + .5);
    });
    label.style.top = `${at * 100}%`;
    label.style.translate = `0 ${-at * 100}%`;
    label.textContent = `${names[sectionAt(scrollY)]} ${Math.round(at * 100)}%`;
  }
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', () => {
    ask();
    rail.classList.add('moving');
    clearTimeout(rest);
    rest = setTimeout(() => rail.classList.remove('moving'), 900);
  }, { passive: true });
  addEventListener('resize', ask);
  new ResizeObserver(ask).observe(document.body);

  const goTo = (event) => {
    const box = rail.getBoundingClientRect();
    scrollTo({ top: (event.clientY - box.top) / box.height * range(), behavior: 'instant' });
  };
  rail.addEventListener('pointerdown', (event) => { event.preventDefault(); rail.setPointerCapture(event.pointerId); rail.classList.add('held'); goTo(event); });
  rail.addEventListener('pointermove', (event) => { if (rail.hasPointerCapture(event.pointerId)) goTo(event); });
  rail.addEventListener('lostpointercapture', () => rail.classList.remove('held'));
  draw();
}
