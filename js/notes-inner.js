(() => {
  const bar = document.querySelector('.crumbbar');
  const sheet = document.getElementById('marginSheet');
  const trigger = document.querySelector('.open-sheet');
  const phone = matchMedia('(max-width: 880px)');
  const close = sheet.querySelector('.close-sheet');
  const root = document.documentElement;
  const page = document.querySelector('.leaf');

  function setSheet(open, refocus = false) {
    root.classList.toggle('show-sheet', open);
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      sheet.setAttribute('role','dialog');
      sheet.setAttribute('aria-modal','true');
      close.focus({ preventScroll: true });
      const list = sheet.querySelector('.sheet-links');
      const current = list.querySelector('[aria-current]');
      if (current && list.scrollHeight > list.clientHeight) {
        list.scrollTop += current.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 3;
      }
    } else {
      sheet.removeAttribute('role');
      sheet.removeAttribute('aria-modal');
      if (refocus) trigger.focus({ preventScroll: true });
    }
  }
  trigger.addEventListener('click', () => setSheet(true));
  close.addEventListener('click', () => setSheet(false, true));
  document.querySelector('.sheet-shade').addEventListener('click', () => setSheet(false, true));
  sheet.addEventListener('click', e => {
    if (phone.matches && e.target.closest('a, #notesArticleTop')) setSheet(false, true);
  });
  document.addEventListener('keydown', e => {
    if (!root.classList.contains('show-sheet')) return;
    if (e.key === 'Escape') setSheet(false, true);
    if (e.key !== 'Tab') return;
    const tabs = [...sheet.querySelectorAll('button, a[href]')].filter(el => el.offsetHeight > 0);
    const first = tabs[0], last = tabs[tabs.length - 1];
    if (document.activeElement === (e.shiftKey ? first : last)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    }
  });
  phone.addEventListener('change', () => setSheet(false));

  const line = document.querySelector('.reading-line');
  if (!line) return;
  const measure = () => {
    const limit = Math.max(1, page.offsetTop + page.offsetHeight - window.innerHeight);
    line.style.transform = 'scaleX(' + Math.min(1, Math.max(0, window.scrollY / limit)) + ')';
  };
  measure();
  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(page);
})();
