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

  // The article template owns native anchors, scroll history and active-heading tracking.
  // Only group existing links here, so even a collapsed heading keeps its original URL.
  function makeOutline(list) {
    const links = [...list.querySelectorAll('.notes-article-toc-link')];
    const parents = [];
    const branches = [];
    const compact = links.length > 12;
    // Some imported notes give Part headings and numbered sections the same rank.
    const isPart = link => link.dataset.level === '1' && /^Part\s+\d+\b/i.test(link.title);
    const hasParts = compact && links.filter(isPart).length > 1;
    for (const link of links) {
      let level = Number(link.dataset.level);
      if (hasParts && level === 1) {
        if (isPart(link)) level = 0;
        else if (/^\d+\.\d+/.test(link.title)) level = 2;
      }
      while (parents.length && parents.at(-1).level >= level) parents.pop();
      const depth = parents.length;
      link.dataset.depth = depth;
      link.style.setProperty('--depth', depth);
      if (compact && depth) {
        const parent = parents.at(-1);
        if (!parent.group) {
          const row = document.createElement('div');
          row.className = 'toc-row';
          const group = document.createElement('div');
          group.id = 'notes-toc-group-' + branches.length;
          group.className = 'toc-group';
          const toggle = document.createElement('button');
          toggle.type = 'button';
          toggle.className = 'toc-fold';
          toggle.setAttribute('aria-label', parent.link.title + '的子目录');
          toggle.setAttribute('aria-controls', group.id);
          parent.link.replaceWith(row, group);
          row.append(parent.link, toggle);
          parent.group = group;
          parent.toggle = toggle;
          toggle.addEventListener('click', () => {
            parent.pinned = group.hidden;
            setOpen(parent, group.hidden);
            updateMode();
          });
          branches.push(parent);
        }
        parent.group.append(link);
      }
      parents.push({level, link});
    }
    if (!branches.length) return;
    const mode = document.createElement('button');
    mode.type = 'button';
    mode.className = 'toc-mode';
    mode.setAttribute('aria-controls', list.id);
    sheet.querySelector('.sheet-heading').insertBefore(mode, close);
    function setOpen(branch, open) {
      if (branch.toggle.getAttribute('aria-expanded') === String(open)) return;
      branch.group.hidden = !open;
      branch.toggle.setAttribute('aria-expanded', String(open));
    }
    function updateMode() {
      const all = branches.every(b => !b.group.hidden);
      if (mode.getAttribute('aria-expanded') === String(all)) return;
      mode.textContent = all ? '收起全部' : '展开全部';
      mode.setAttribute('aria-expanded', String(all));
    }
    function keepVisible(current) {
      if (!current || !list.clientHeight || list.scrollHeight <= list.clientHeight) return;
      const viewport = list.getBoundingClientRect();
      const row = current.getBoundingClientRect();
      if (row.top < viewport.top || row.bottom > viewport.bottom) {
        list.scrollTop += row.top - viewport.top - (viewport.height - row.height) / 2;
      }
    }
    mode.addEventListener('click', () => {
      const open = mode.getAttribute('aria-expanded') !== 'true';
      for (const branch of branches) {
        branch.pinned = open;
        setOpen(branch, open);
      }
      updateMode();
      if (open) keepVisible(list.querySelector('[aria-current]'));
      else list.scrollTop = 0;
    });
    function follow() {
      const current = list.querySelector('[aria-current]');
      for (const branch of branches) {
        const active = branch.link === current || branch.group.contains(current);
        setOpen(branch, Boolean(branch.pinned || active));
      }
      updateMode();
      keepVisible(current);
    }
    new MutationObserver(follow).observe(list, {subtree:true,attributeFilter:['aria-current']});
    follow();
  }
  makeOutline(document.getElementById('notesArticleToc'));


  const measure = () => {
    const limit = Math.max(1, page.offsetTop + page.offsetHeight - window.innerHeight);
    line.style.transform = 'scaleX(' + Math.min(1, Math.max(0, window.scrollY / limit)) + ')';
  };
  measure();
  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure);
  if (window.ResizeObserver) new ResizeObserver(measure).observe(page);
})();
