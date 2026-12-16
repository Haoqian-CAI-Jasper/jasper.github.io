(() => {
  'use strict';
  const one = (s, node = document) => node.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const article = one('.article');
  if (article) {
    const contents = one('#contents');
    // 按真实的标题顺序生成目录，保留 Markdown 已指定的锚点。
    all('.story-body h2, .story-body h3').forEach((heading, i) => {
      if (!heading.id) heading.id = 'heading-' + (i + 1);
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + encodeURIComponent(heading.id);
      link.textContent = heading.textContent;
      item.className = heading.tagName.toLowerCase();
      item.append(link);
      one('ol', contents).append(item);
      contents.hidden = false;
    });
    const progress = one('#progress');
    function updateProgress() {
      const rect = article.getBoundingClientRect();
      const end = scrollY + rect.bottom - innerHeight;
      progress.value = end <= 0 ? 100 : 100 * Math.min(1, scrollY / end);
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    new ResizeObserver(updateProgress).observe(article);
    updateProgress();

    const focus = one('#focus');
    const toggleFocus = () => {
      const focused = document.body.classList.toggle('reading');
      focus.setAttribute('aria-pressed', String(focused));
      one('span', focus).textContent = focused ? focus.dataset.on : focus.dataset.off;
      updateProgress();
    };
    focus.addEventListener('click', toggleFocus);
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && document.body.classList.contains('reading') && !one('dialog[open]')) toggleFocus();
    });
    const share = one('#share');
    const shareText = one('span', share);
    const initial = shareText.textContent;
    share.addEventListener('click', async () => {
      const url = location.href;
      if (navigator.share) {
        try { await navigator.share({ title: document.title, url }); return; }
        catch (e) { if (e.name === 'AbortError') return; }
      }
      try {
        await navigator.clipboard.writeText(url);
        shareText.textContent = share.dataset.copied;
        setTimeout(() => { shareText.textContent = initial; }, 2000);
      } catch (_) { window.prompt(share.dataset.copy, url); }
    });
    all('.prose img, .story-cover').forEach(img => {
      if (img.closest('a,button') || img.hasAttribute('data-no-zoom')) return;
      const a = document.createElement('a');
      a.className = 'zoom';
      a.href = img.dataset.hd || img.src;
      img.replaceWith(a);
      a.append(img);
    });
  }
  const viewer = one('#viewer');
  if (!viewer) return;
  const sources = all('.zoom');
  const photo = one('img', viewer);
  const hd = one('.hd', viewer);
  const prev = one('.backward', viewer);
  const next = one('.forward', viewer);
  const fullscreen = one('#fullscreen');
  let group = [];
  let current = 0;
  function show(index) {
    current = (index + group.length) % group.length;
    const a = group[current];
    const thumbnail = one('img', a);
    photo.alt = thumbnail.alt;
    photo.src = thumbnail.currentSrc || thumbnail.src;
    hd.href = a.href;
    const caption = a.closest('figure')?.querySelector('figcaption');
    one('.caption', viewer).textContent = caption ? caption.innerText : thumbnail.alt;
    one('.counter', viewer).textContent = (current + 1) + ' / ' + group.length;
    prev.disabled = next.disabled = group.length < 2;
    if (hd.href !== photo.src) {
      const full = new Image();
      full.onload = () => { if (hd.href === full.src) photo.src = full.src; };
      full.src = hd.href;
    }
  }
  sources.forEach(a => a.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    group = sources.filter(item => !item.closest('[hidden]'));
    viewer.showModal();
    show(group.indexOf(a));
  }));
  prev.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  let touch;
  viewer.addEventListener('touchstart', e => { touch = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  viewer.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(48, Math.abs(dy))) show(current + (dx < 0 ? 1 : -1));
    touch = null;
  });
  // dialog 本身占满可视区。浏览器允许时，还可以隐藏地址栏进入原生全屏。
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (_) { fullscreen.hidden = true; }
  });
  viewer.addEventListener('close', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    photo.removeAttribute('src');
  });
})();
