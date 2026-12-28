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
