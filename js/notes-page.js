(() => {
  const poolElement = document.getElementById('note-pool');


  const mode = document.getElementById('mode');
  const root = document.documentElement;
  const key = 'user-color-scheme';
  function setTheme(dark) {
    root.dataset.userColorScheme = dark ? 'dark' : 'light';
    mode.setAttribute('aria-pressed', String(dark));
  }
  setTheme(root.dataset.userColorScheme === 'dark');
  mode.addEventListener('click', () => {
    setTheme(root.dataset.userColorScheme !== 'dark');
    try { localStorage.setItem(key, root.dataset.userColorScheme); } catch (_) {}
  });
  window.addEventListener('storage', event => {
    if (event.key === key) setTheme(event.newValue === 'dark');
  });

  const menu = document.querySelector('.menu');
  const links = document.getElementById('navLinks');
  function openMenu(show) {
    menu.setAttribute('aria-expanded', String(show));
    links.classList.toggle('open', show);
  }
  menu.addEventListener('click', () => openMenu(!links.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) openMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      openMenu(false);
      menu.focus();
    }
  });

  if (poolElement) {
  const pool = JSON.parse(poolElement.textContent);
  const shuffle = document.getElementById('shuffle');
  let remaining = [];
  function pick() {
    if (!pool.length) return;
    if (!remaining.length) remaining = pool.slice();
    shuffle.href = remaining.splice(Math.floor(Math.random() * remaining.length), 1)[0];
  }
  pick();
  shuffle.addEventListener('click', () => setTimeout(pick, 0));
  window.addEventListener('pageshow', event => {
    if (event.persisted) pick();
  });

  }
  let timers = [];
  function clearTraversal() {
    timers.forEach(clearTimeout);
    timers = [];
    document.querySelectorAll('.playing, .hit').forEach(el => el.classList.remove('hit', 'playing'));
  }
  window.addEventListener('pagehide', clearTraversal);
  document.querySelectorAll('.order').forEach(row => {
    row.addEventListener('click', () => {
      clearTraversal();
      row.classList.add('playing');
      const steps = Array.from(row.dataset.order);
      const output = document.querySelector('.sequence');
      if (output) {
        output.replaceChildren(...steps.map(letter => {
          const item = document.createElement('span');
          item.textContent = letter;
          return item;
        }));
      }
      const letters = output ? output.children : row.querySelectorAll('.letters span');
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        Array.from(letters).forEach(letter => letter.classList.add('hit'));
        timers.push(setTimeout(clearTraversal, 2100));
        return;
      }
      steps.forEach((step, i) => {
        timers.push(setTimeout(() => {
          document.querySelector('.tree-node.hit')?.classList.remove('hit');
          document.getElementById('node-' + step).classList.add('hit');
          letters[i].classList.add('hit');
        }, i * 520));
      });
      timers.push(setTimeout(clearTraversal, steps.length * 520 + 300));
    });
  });
})();
