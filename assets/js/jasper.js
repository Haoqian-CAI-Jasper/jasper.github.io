/* 只在本设备保存主动选择的界面语言和配色，不记录搜索词或浏览历史。 */
(() => {
  'use strict';
  const one = (s, node = document) => node.querySelector(s);
  const all = (s, node = document) => Array.from(node.querySelectorAll(s));
  const root = document.documentElement;
  const base = window.jasperBase || '';
  const lang = root.lang;
  const remember = (key, value) => {
    try { localStorage.setItem(base + ':' + key, value); } catch (_) { /* 私密浏览也能切换 */ }
  };
  const theme = one('#theme');
  function labelTheme() {
    const label = root.dataset.theme === 'dark' ? theme.dataset.light : theme.dataset.dark;
    theme.title = label;
    theme.setAttribute('aria-label', label);
  }
  labelTheme();
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    labelTheme();
    remember('theme', root.dataset.theme);
  });
  all('[data-lang]').forEach(a => {
    a.addEventListener('click', () => {
      if (one('.article')) a.hash = location.hash;
      remember('lang', a.dataset.lang);
    });
  });

  // 一级文字始终可进入汇总首页，相邻按钮单独展开子菜单。
  const menu = one('#menu');
  const primary = one('#primary');
  const mobile = matchMedia('(max-width: 860px)');
  const popups = all('[data-popup]');
  const setOpen = (parent, state) => {
    one('[data-open]', parent).setAttribute('aria-expanded', String(state));
    one('.popup', parent).hidden = !state;
  };
  const closePopups = () => popups.forEach(el => setOpen(el, false));
  const setMobile = state => {
    menu.setAttribute('aria-expanded', String(state));
    primary.classList.toggle('expanded', state);
    closePopups();
  };
  menu.addEventListener('click', event => {
    const opening = !primary.classList.contains('expanded');
    setMobile(opening);
    if (opening && event.detail === 0) one('a', primary).focus();
  });
  mobile.addEventListener('change', () => { if (!mobile.matches) setMobile(false); });
  popups.forEach(parent => {
    const trigger = one('[data-open]', parent);
    const panel = one('.popup', parent);
    function expand(open) {
      closePopups();
      if (parent.classList.contains('locale')) setMobile(false);
      setOpen(parent, open);
    }
    trigger.addEventListener('click', () => expand(panel.hidden));
    parent.addEventListener('keydown', event => {
      const links = all('a', panel);
      if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        const direction = event.key === 'ArrowDown' ? 1 : -1;
        const index = links.indexOf(document.activeElement);
        if (panel.hidden) expand(true);
        links[index < 0 ? (direction > 0 ? 0 : links.length - 1) : (index + direction + links.length) % links.length].focus();
      }
    });
    parent.addEventListener('focusout', event => {
      if (event.relatedTarget && !parent.contains(event.relatedTarget)) setOpen(parent, false);
    });
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-popup]')) closePopups();
    if (!event.target.closest('.mast')) setMobile(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.mast')) setMobile(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || one('dialog[open]')) return;
    const popup = popups.find(el => !one('.popup', el).hidden);
    if (popup) {
      setOpen(popup, false);
      one('[data-open]', popup).focus();
    } else if (primary.classList.contains('expanded')) {
      setMobile(false);
      menu.focus();
    }
  });

  // 索引按需读取，匹配三语标题、栏目和全文。结果使用 textContent，不拼接 HTML。
  const dialog = one('#search');
  const box = one('input', dialog);
  const results = one('#results');
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  let records;
  function render() {
    if (!records) return;
    const terms = normalize(box.value).split(' ').filter(Boolean);
    // 同一条路由只显示一个最相关的语言版本；同名的不同作品仍可分开检索。
    const matches = new Map();
    for (const item of records) {
      if (!terms.length && (item.lang !== lang || item.versions)) continue;
      if (!terms.every(t => item.haystack.includes(t))) continue;
      const score = (item.lang === lang ? 3 : 0) + terms.reduce((n, t) => n + (item.heading.includes(t) ? 10 : 0), 0);
      const key = item.route || item.url;
      if (!matches.has(key) || score > matches.get(key).score) matches.set(key, { item, score });
    }
    const list = Array.from(matches.values());
    const frag = document.createDocumentFragment();
    list.sort((a, b) => b.score - a.score).forEach(({ item }) => {
      const link = document.createElement('a');
      const route = item.versions ? item.versions[lang] : item.url;
      link.href = base + route + (route === '/' ? '?lang=en' : '');
      link.lang = item.lang;
      const label = document.createElement('span');
      label.textContent = item.title;
      const badge = document.createElement('small');
      badge.textContent = { en: 'English', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文' }[item.lang];
      link.append(label, badge);
      frag.append(link);
    });
    results.replaceChildren(frag);
    results.scrollTop = 0;
    if (!list.length) results.textContent = dialog.dataset.empty;
  }
  async function openSearch() {
    if (one('dialog[open]')) return;
    setMobile(false);
    dialog.showModal();
    box.value = '';
    box.focus();
    if (!records) {
      results.textContent = dialog.dataset.loading;
      try {
        const res = await fetch(base + '/search.json', { credentials: 'omit' });
        if (!res.ok) throw new Error('search');
        records = (await res.json()).map(item => ({
          ...item, heading: normalize(item.title), haystack: normalize([item.title, item.section, item.text].join(' '))
        }));
      } catch (_) {
        results.textContent = dialog.dataset.error;
        return;
      }
    }
    render();
  }
  one('#find').addEventListener('click', openSearch);
  box.addEventListener('input', render);
  dialog.addEventListener('keydown', event => {
    const links = all('a', results);
    if (event.isComposing) return;
    // search 输入框会优先消费 Esc。统一为按一次即关闭对话框。
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dialog.close();
      return;
    }
    if (!links.length) return;
    if (event.key === 'Enter' && event.target === box) {
      event.preventDefault();
      links[0].click();
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const i = links.indexOf(document.activeElement);
      const next = i + (event.key === 'ArrowDown' ? 1 : -1);
      (links[next] || (i === -1 ? links.at(-1) : box)).focus();
    }
  });
  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    }
  });
  all('dialog').forEach(el => {
    one('[data-close]', el).addEventListener('click', () => el.close());
    el.addEventListener('click', evt => {
      if (evt.target !== el) return;
      const rect = el.getBoundingClientRect();
      if (evt.clientX < rect.left || evt.clientX > rect.right || evt.clientY < rect.top || evt.clientY > rect.bottom) el.close();
    });
  });

  // 句子在 _data/quotes.yml，自动切换的秒数在 _data/display.yml。
  const quoteBox = one('[data-quotes]');
  if (quoteBox) {
    const lines = JSON.parse(quoteBox.dataset.quotes);
    const controls = one('.quote-controls', quoteBox);
    if (lines.length > 1 && controls) {
      const quote = one('blockquote', quoteBox);
      const toggle = one('[data-quote-toggle]', controls);
      const next = one('[data-quote-next]', controls);
      const delay = Number(quoteBox.dataset.seconds) * 1000;
      const automatic = delay >= 1000 && delay <= 2147483647;
      let current = Math.floor(Math.random() * lines.length);
      let paused = false;
      let timer;
      quote.textContent = lines[current];
      controls.hidden = false;

      function schedule() {
        clearTimeout(timer);
        if (automatic && !paused && !document.hidden) {
          timer = setTimeout(() => changeQuote(false), delay);
        }
      }
      function changeQuote(manual) {
        // 从当前句以外的所有句子中等概率抽取，自动与手动切换都不会连续重复。
        const offset = 1 + Math.floor(Math.random() * (lines.length - 1));
        current = (current + offset) % lines.length;
        quote.setAttribute('aria-live', manual ? 'polite' : 'off');
        quote.textContent = lines[current];
        schedule();
      }
      next.addEventListener('click', () => changeQuote(true));
      if (automatic) {
        function syncToggle() {
          toggle.classList.toggle('paused', paused);
          toggle.title = paused ? toggle.dataset.resume : toggle.dataset.pause;
          toggle.setAttribute('aria-label', toggle.title);
        }
        toggle.hidden = false;
        syncToggle();
        toggle.addEventListener('click', () => {
          paused = !paused;
          syncToggle();
          schedule();
        });
        document.addEventListener('visibilitychange', schedule);
        window.addEventListener('pagehide', () => clearTimeout(timer));
        window.addEventListener('pageshow', event => { if (event.persisted) schedule(); });
        schedule();
      }
    }
  }

  const filters = one('[data-filters]');
  if (filters) {
    const entries = all('[data-category]');
    const filter = () => {
      const tag = one('#tag')?.value;
      const category = one('#category').value;
      for (const item of entries) {
        const tags = JSON.parse(item.dataset.tags || '[]') || [];
        item.hidden = Boolean((category && category !== item.dataset.category) || (tag && !tags.includes(tag)));
      }
      one('[role=status]', filters).hidden = entries.some(item => !item.hidden);
    };
    filters.addEventListener('change', filter);
    filter();
  }
  // 筛选条件随当前网址传递，刷新、切换语言或从文章返回时保持一致。
  const essayFilters = one('[data-essay-filters]');
  const essayReturn = one('[data-essay-return]');
  const filterKeys = ['genre', 'year', 'tag'];
  function withFilters(url, filters) {
    for (const key of filterKeys) {
      const value = filters.get(key);
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    return url.href;
  }
  if (essayReturn) {
    const query = new URLSearchParams(location.search);
    for (const link of [essayReturn, ...all('[data-lang]')]) link.href = withFilters(new URL(link.href), query);
  }
  if (essayFilters) {
    const year = one('#essay-year', essayFilters);
    const tag = one('#tag', essayFilters);
    const genres = one('.essay-genres', essayFilters);
    const choices = all('[data-genre]', genres);
    const links = all('[data-lang], .essay-year .post-link, .essay-year a.entry');
    let genre = '';
    const groups = all('.essay-year').map(group => ({
      group,
      entries: all('.entry', group).map(item => ({item, tags:JSON.parse(item.dataset.tags || '[]') || []}))
    }));
    function filterEssays() {
      const selected = tag?.value || '';
      for (const button of choices) {
        const active = button.dataset.genre === genre;
        button.setAttribute('aria-pressed', String(active));
        if (active) button.title = genres.dataset.clearLabel;
        else button.removeAttribute('title');
      }
      let any = false;
      for (const {group, entries} of groups) {
        let count = 0;
        for (const {item, tags} of entries) {
          item.hidden = Boolean((genre && item.dataset.category !== genre) || (selected && !tags.includes(selected)));
          if (!item.hidden) count++;
        }
        one('.year-count span', group).textContent = count;
        group.hidden = Boolean((year.value && group.dataset.year !== year.value) || ((genre || selected) && count === 0));
        group.open = !group.hidden && (count > 0 || Boolean(year.value));
        if (!group.hidden) any = true;
      }
      one('[role=status]', essayFilters).hidden = any;
      const filters = new URLSearchParams({genre, year:year.value, tag:selected});
      const url = withFilters(new URL(location.href), filters);
      if (url !== location.href) history.replaceState(history.state, '', url);
      for (const link of links) link.href = withFilters(new URL(link.href), filters);
    }
    function restoreFilters() {
      const query = new URLSearchParams(location.search);
      genre = choices.find(el => el.dataset.genre === query.get('genre'))?.dataset.genre || '';
      for (const [select, key] of [[year, 'year'], [tag, 'tag']]) {
        if (!select) continue;
        const requested = query.get(key);
        select.value = Array.from(select.options).some(o => o.value === requested) ? requested : '';
      }
      filterEssays();
    }
    for (const button of choices) {
      button.addEventListener('click', () => {
        genre = button.dataset.genre === genre ? '' : button.dataset.genre;
        filterEssays();
      });
    }
    essayFilters.hidden = false;
    essayFilters.addEventListener('change', filterEssays);
    restoreFilters();
    window.addEventListener('pageshow', event => { if (event.persisted) restoreFilters(); });
  }
  const views = all('[data-switch] button');
  views.forEach(button => button.addEventListener('click', () => {
    views.forEach(view => {
      const chosen = view === button;
      view.setAttribute('aria-pressed', String(chosen));
      document.getElementById(view.getAttribute('aria-controls')).hidden = !chosen;
    });
  }));
})();
