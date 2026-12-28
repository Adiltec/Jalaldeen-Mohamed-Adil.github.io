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
