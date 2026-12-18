/* 仅访问本机静态构建。可指定 BROWSERS=chromium,firefox,webkit 和 FIXTURE=1。 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const playwright = require('@playwright/test');
const { expect } = playwright;
const fixture = process.env.FIXTURE === '1';
const dir = path.resolve(process.env.SITE_DIR || (fixture ? 'output/rendered' : '_site'));
const base = process.env.BASEURL ?? '/jasper.github.io';
const browsers = (process.env.BROWSERS || 'chromium').split(',');
const types = {
  '.js':'text/javascript', '.svg':'image/svg+xml', '.html':'text/html; charset=utf-8', '.png':'image/png',
  '.jpg':'image/jpeg', '.woff2':'font/woff2', '.css':'text/css', '.json':'application/json',
  '.ico':'image/x-icon', '.webp':'image/webp', '.pdf':'application/pdf'
};
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (!url.startsWith(base + '/')) return res.writeHead(404).end();
  const target = path.resolve(dir, url.slice(base.length + 1), url.endsWith('/') ? 'index.html' : '');
  if (!target.startsWith(dir + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) return res.writeHead(404).end();
  const bytes = fs.readFileSync(target);
  res.writeHead(200, { 'Content-Type':types[path.extname(target)] || 'application/octet-stream', 'Content-Length':bytes.length });
  res.end(bytes);
});

async function run(name, url) {
  const browser = await playwright[name].launch({ executablePath:process.env[name.toUpperCase() + '_PATH'] || undefined });
  const errors = [];
  try {
    const page = await browser.newPage({ viewport:{ width:1380, height:880 }, locale:'zh-TW', colorScheme:'light', reducedMotion:'reduce' });
    page.setDefaultTimeout(6500);
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push(r.url()); });
    page.on('request', r => { if (/^https?:/.test(r.url()) && !r.url().startsWith(url)) errors.push('External ' + r.url()); });
    const loc = s => page.locator(s);
    const click = s => loc(s).click();
    const key = s => page.keyboard.press(s);
    async function go(route) {
      await page.goto(url + route, {waitUntil:'load'});
      await page.evaluate(() => document.fonts.ready);
    }
    async function audit() {
      if (name !== 'chromium' || process.env.SKIP_AXE) return;
      await page.addScriptTag({ path:require.resolve('axe-core/axe.min.js') });
      const problems = await page.evaluate(async () => (await axe.run(document, {
        runOnly: {type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']},
        rules:{ 'color-contrast':{enabled:true} }
      })).violations.map(v => [v.id, v.nodes.slice(0,3).map(n => [n.target, n.failureSummary])]));
      if (problems.length) errors.push([page.url(), problems]);
    }
    const layout = async (width, height = 850) => {
      await page.setViewportSize({width,height});
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      const size = await page.evaluate(() => [document.documentElement.scrollWidth,innerWidth]);
      assert.ok(size[0] <= size[1]+1, 'Overflow: ' + page.url() + ' ' + size);
    };
    console.log(name, browser.version(), fixture ? 'fixture' : 'production', base);
    if (!fixture) {
      await go('/');
      assert.equal(await page.title(), "Jasper's Personal Website");
      await expect(loc('html')).toHaveAttribute('lang','en');
      await expect(loc('html')).toHaveAttribute('data-theme','dark');
      await expect(loc('h1')).toHaveText('Haoqian Cai (Jasper)');
      await expect(loc('.profile-row:has(#education) + .profile-row #work')).toHaveText('Work Experience');
      if (await loc('.work-list').count()) await expect(loc('.work-list tr').first()).toBeVisible();
      else await expect(loc('#work + p')).toHaveText('Coming Soon');
      assert.ok(await loc('.portrait img').evaluate(img => img.naturalWidth > 0));
      await expect(loc('.contact a[href^="mailto:"]')).toHaveAttribute('href','mailto:caihaoqian1112@gmail.com');
      const socialHosts = new Set(['www.youtube.com', 'space.bilibili.com', 'www.xiaohongshu.com', 'www.zhihu.com', 'x.com', 'www.instagram.com', 'www.facebook.com']);
      for (const link of await loc('.contact .social-link').all()) {
        const target = new URL(await link.getAttribute('href'));
        assert.equal(target.protocol, 'https:');
        assert.ok(socialHosts.delete(target.hostname), 'Unexpected or duplicate social link');
        assert.ok(target.pathname.length > 1);
        await expect(link).toHaveAccessibleName(/.+/);
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', /noopener/);
        await expect(link.locator('svg > *').first()).toBeAttached();
      }
      await audit();
      await key('Tab');
      await expect(loc('.skip')).toBeFocused();
      await expect(loc('#primary .nav-item > a')).toHaveText(['Home','Academics','Personal','Teaching','CV']);
      await expect(loc('#primary button, #primary [data-popup], #primary .popup')).toHaveCount(0);
      await loc('#primary a[href$="/academics/"]').focus();
      await key('Tab');
      await expect(loc('#primary a[href$="/personal/"]')).toBeFocused();
      await key('Tab');
      await expect(loc('#primary a[href$="/teaching/"]')).toBeFocused();
      await loc('.locale button').focus();
      await key('ArrowDown');
      await expect(loc('#languages a').first()).toBeFocused();
      await key('Escape');
      await expect(loc('#languages')).toBeHidden();
      await click('#theme');
      await click('#primary a[href$="/academics/"]');
      await expect(loc('#primary .active > a')).toHaveAttribute('aria-current','page');
      await expect(loc('html')).toHaveAttribute('data-theme','light');
      await expect(loc('.portals a')).toHaveCount(4);
      await audit();
      await click('.portals a[href$="/academics/notes/"]');
      await expect(loc('#primary .active > a')).toHaveText('Academics');
      await expect(loc('h1')).toHaveText('Study Notes');
      await click('.locale button');
      await click('[data-lang="zh-Hans"]');
      await expect(loc('h1')).toHaveText('学习笔记');
      await expect(loc('html')).toHaveAttribute('lang','zh-Hans');
      await go('/');
      await expect(loc('h1')).toHaveText('蔡浩谦（Jasper）');
      await audit();
      await go('/?lang=en');
      await expect(loc('html')).toHaveAttribute('lang','en');
      await go('/zh-hant/academics/notes/');
      await expect(loc('h1')).toHaveText('學習筆記');
      await key('Control+k');
      await expect(loc('#search input')).toBeFocused();
      await loc('#search input').fill('SUSTech');
      await expect(loc('#results a').first()).toBeVisible();
      await loc('#search input').fill('學術資源');
      await key('ArrowDown');
      await key('Enter');
      await expect(loc('h1')).toHaveText('學術資源');
      await click('.locale button');
      await click('[data-lang=en]');
      await go('/');
      await expect(loc('html')).toHaveAttribute('lang','en');
      for (const width of [320,390,680,768,860,861,1024,1440]) await layout(width);
      await layout(390);
      await loc('#menu').focus();
      await key('Enter');
      await expect(loc('#primary a').first()).toBeFocused();
      await key('Escape');
      await expect(loc('#menu')).toBeFocused();
      await click('#menu');
      await expect(loc('#primary button, #primary .popup')).toHaveCount(0);
      await expect(loc('#primary a')).toHaveText(['Home','Academics','Personal','Teaching','CV']);
      await click('#primary a[href$="/personal/"]');
      await expect(loc('#primary .active > a')).toHaveAttribute('aria-current','page');
      await expect(loc('.portals a')).toHaveCount(4);
      await expect(loc('link[rel="stylesheet"][href*="/assets/css/jasper.css"]')).toHaveAttribute('href', /jasper[.]css[?]v=[a-f0-9]{16}$/);
      const personalHeading = loc('#main.personal-index > .section-head');
      await expect(personalHeading).toBeVisible();
      await expect(personalHeading.locator('img')).toHaveCount(0);
      // 模拟浏览器仍在使用曾给个人页添加横幅的样式表。
      const legacyStyle = await page.addStyleTag({content:'.personal .section-head{min-height:369px!important}.personal .section-head::before{content:"old"!important}'});
      await expect(personalHeading).toHaveCSS('background-image','none');
      await expect(personalHeading).toHaveCSS('min-height','0px');
      assert.deepEqual(await personalHeading.evaluate(h => ['::before','::after'].map(p => getComputedStyle(h,p).content)), ['none','none']);
      await legacyStyle.evaluate(style => style.remove());
      await expect(loc('.portals .ordinal')).toHaveText(['01','02','03','04']);
      await click('.portals a[href$="/personal/photography/"]');
      await expect(loc('h1')).toHaveText('Photo Albums');
      if (await loc('#albums').count()) {
        await expect(loc('#albums a.entry').first()).toBeVisible();
        await expect.poll(() => loc('#albums img').first().evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      } else {
        await expect(loc('.empty')).toBeVisible();
      }
      await click('#menu');
      await click('#primary .nav-item.active > a[href$="/personal/"]');
      await expect(loc('.portals a')).toHaveCount(4);
      await layout(320);
      await audit();
      await click('#find');
      await loc('#search input').fill('unmatched-string-9993234');
      await expect(loc('#results')).toHaveText('No results found');
      await key('Escape');
      await expect(loc('#search')).toBeHidden();
      await go('/zh-cn/personal/');
      await expect(loc('.personal-index .post-row, .latest-posts')).toHaveCount(0);
      await expect(loc('.personal-quote h2')).toHaveCount(0);
      const entryTypography = () => loc('.portals h2').evaluateAll(items => items.map(item => {
        const style = getComputedStyle(item);
        return [style.fontFamily,style.fontSize,style.fontWeight,style.lineHeight];
      }));
      for (const width of [1366,390]) {
        await layout(width);
        const personal = await entryTypography();
        await go('/zh-cn/academics/');
        assert.deepEqual(await entryTypography(),personal);
        await go('/zh-cn/personal/');
      }
      await layout(768);
      await click('#theme');
      await audit();
      await go('/zh-hant/');
      await layout(320);
      await layout(768);
      await layout(1200);
      await expect(loc('html')).toHaveAttribute('data-theme','dark');
      await expect(loc('h1')).toHaveText('蔡浩謙（Jasper）');
      await expect(loc('#work')).toHaveText('工作經歷');
      await go('/zh-hant/personal/writings/');
      assert.deepEqual((await loc('.year-title').allTextContents()).slice(-3), ['2027年','2026年','更早']);
      if (!(await loc('.essay-year .entry').count())) {
        await expect(loc('.year-count span')).toHaveText(['0','0','0']);
        await loc('#essay-year').selectOption('earlier');
        await expect(loc('.year-empty:visible')).toHaveText('暫無隨筆');
      }
      await layout(320);
      await go('/cv/');
      await expect(loc('.empty')).toBeVisible();
    } else {
      await go('/academics/notes/');
      await loc('#category').selectOption('analysis');
      await expect(loc('.entry:visible')).toHaveCount(1);
      await loc('#tag').selectOption('ODE');
      await expect(loc('.filters [role=status]')).toBeVisible();
      await loc('#tag').selectOption('极限');
      await click('.entry:visible');
      await expect(loc('mjx-container')).toHaveCount(3);
      assert.ok(await page.evaluate(() => {
        const a = document.querySelector('mjx-container a');
        const ref = a?.getAttribute('href') || a?.getAttribute('xlink:href');
        return ref && document.getElementById(decodeURIComponent(ref.slice(1))) && !document.querySelector('mjx-merror,[data-mml-node="merror"]')
          && getComputedStyle(document.querySelector('.definition mjx-container svg')).display !== 'block';
      }), 'MathJax reference or inline display error');
      await expect(loc('.statement')).toHaveCount(5);
      await expect(loc('.highlight code')).toBeVisible();
      await expect(loc('#contents a').first()).toBeVisible();
      await expect(loc('.citation')).toHaveAttribute('href','#fixture');
      await expect(loc('#fixture')).toContainText('QA Reference');
      await audit();
      await click('.pdf summary');
      await expect(loc('.pdf iframe')).toBeVisible();
      const pdf = await page.request.get(await loc('.pdf iframe').getAttribute('src').then(src => new URL(src,url).href));
      assert.equal(pdf.headers()['content-type'], 'application/pdf');
      assert.ok((await pdf.body()).toString().startsWith('%PDF'));
      const download = page.waitForEvent('download');
      await click('.pdf [download]');
      const file = await download;
      assert.ok(fs.readFileSync(await file.path()).toString().startsWith('%PDF'));
      await loc('.notebook iframe').scrollIntoViewIfNeeded();
      await expect(page.frameLocator('.notebook iframe').locator('body')).toContainText('42');
      await click('.locale button');
      await click('[data-lang="zh-Hant"]');
      await expect(loc('.theorem strong')).toHaveText('定理 1');
      await expect(loc('.prose')).toHaveAttribute('lang','zh-Hans');
      await expect(loc('mjx-container')).toHaveCount(3);
      await layout(390);
      await go('/zh-cn/teaching/');
      await expect(loc('.line-link')).toHaveCount(2);
      await click('a[href*="/course-slug/"]');
      await expect(loc('.pdf')).toHaveCount(3);
      await expect(loc('a[href*="/handouts/"]')).toHaveCount(1);
      await go('/personal/projects/test/');
      await expect(loc('.story-body')).toContainText('Ruby · Jekyll');
      await expect(loc('.project-images img')).toBeVisible();
      await go('/personal/writings/essay-2/');
      await expect(loc('.paging a')).toHaveCount(2);
      await expect(loc('.related a')).toHaveCount(2);
      // 无系统分享面板时应能复制本页链接。原生操作系统面板由访问者控制。
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'share', {value:undefined,configurable:true});
        Object.defineProperty(navigator, 'clipboard', {value:{writeText:async url => { window.testCopied = url; }},configurable:true});
      });
      await click('#share');
      await expect.poll(() => page.evaluate(() => window.testCopied)).toBe(page.url());
      await click('#focus');
      await expect(loc('.mast')).toBeHidden();
      await key('Escape');
      await expect(loc('.mast')).toBeVisible();
      await page.evaluate(() => scrollTo(0,document.body.scrollHeight));
      await expect.poll(() => loc('#progress').evaluate(p => p.value)).toBeGreaterThan(95);
      await click('.zoom:has(.story-cover)');
      await expect(loc('#viewer')).toBeVisible();
      await key('Escape');
      await click('#find');
      await loc('#search input').fill('QA-searchable');
      await expect(loc('#results a')).toHaveCount(3);
      await key('Escape');
      await go('/zh-cn/personal/photography/');
      await expect(loc('#albums .post-date')).toHaveText('2025-09-28 港湾');
      await click('#find');
      await loc('#search input').fill('Caption 2');
      await expect(loc('#results a')).toHaveCount(1);
      await expect(loc('#results a')).toHaveAttribute('href',/\/zh-cn\/personal\/photography\/photo-test\/$/);
      await key('Escape');
      await click('#albums a[href*="photo-test/"]');
      await expect(loc('.photo-grid.with-lead figure')).toHaveCount(9);
      await expect(loc('.photo-grid figcaption').first()).toHaveText('Caption 1');
      await expect(loc('.photo-grid figcaption').filter({hasText:'Caption 2'})).toHaveCount(2);
      await expect(loc('.afterword')).toContainText('Second paragraph.');
      await expect(loc('.afterword')).toContainText('<escaped>');
      assert.ok(await loc('.afterword').evaluate(el=>el.getBoundingClientRect().top>document.querySelector('.photo-grid').getBoundingClientRect().bottom));
      await layout(390);
      await click('.photo-grid figure:first-child a');
      await key('ArrowRight');
      await expect(loc('#viewer .caption')).toHaveText('Caption 2');
      await key('Escape');
      await go('/zh-cn/personal/photography/');
      await click('[aria-controls=photos]');
      await expect(loc('.masonry img')).toHaveCount(11);
      await click('.masonry a[href$="one-hd.jpg"]');
      await expect(loc('#viewer .hd')).toHaveAttribute('href',/one-hd.jpg$/);
      await key('ArrowRight');
      await expect(loc('#viewer .caption')).toContainText('Photo 2');
      await expect(loc('#viewer .hd')).toHaveAttribute('href',/two-hd.jpg$/);
      await expect.poll(() => loc('#viewer img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      if (await loc('#fullscreen').isVisible() && name === 'chromium') {
        await click('#fullscreen');
        await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true);
        await click('#fullscreen');
      }
      await click('#viewer [data-close]');
      await click('[aria-controls=albums]');
      await click('#albums a[href*="album-slug/"]');
      await expect(loc('.photo-grid figure')).toHaveCount(2);
      await layout(1280);
      await audit();
      await go('/zh-cn/personal/');
      await expect(loc('.personal-index .post-row, .latest-posts')).toHaveCount(0);
      await expect(loc('.portals + .personal-quote')).toHaveCount(1);
      await expect(loc('.personal-quote :is(h2,h3,figcaption)')).toHaveCount(0);
      const quote = loc('.personal-quote blockquote');
      const nextQuote = loc('[data-quote-next]');
      const toggleQuotes = loc('[data-quote-toggle]');
      if (await toggleQuotes.isVisible()) {
        await expect(toggleQuotes).toHaveAccessibleName('暂停自动换句');
        await toggleQuotes.click();
        await expect(toggleQuotes).toHaveAccessibleName('继续自动换句');
      }
      await expect(nextQuote).toHaveAccessibleName('换一句');
      const shown = await quote.innerText();
      assert.ok(['测试摘句 A <tag> & B','测试摘句二'].includes(shown));
      await nextQuote.click();
      await expect(quote).not.toHaveText(shown);
      await expect(quote.locator('tag')).toHaveCount(0);
      await nextQuote.press('Enter');
      await expect(quote).toHaveText(shown);
      if (await toggleQuotes.isVisible()) await toggleQuotes.click();
      await layout(320);
      await layout(1280);
      await audit();
      await go('/personal/writings/');
      await expect(loc('[data-genre]')).toHaveText(['Prose','Poetry','Other']);
      await expect(loc('[data-year="2027"] .post-date')).toHaveText(['2027-03-04 广州', '2027-01-01']);
      await go('/zh-hant/personal/writings/spring-note/');
      await expect(loc('.post-date')).toHaveText('2027-03-04 广州');
      await expect(loc('.document-post .kicker')).toHaveText('隨筆 · 散文');
      await go('/zh-hant/personal/writings/autumn-note/');
      await expect(loc('.document-post .kicker')).toHaveText('隨筆 · 詩詞');
      await expect(loc('.post-date')).toHaveText('2027-01-01');
      await expect(loc('.post-date span')).toHaveCount(0);
      await go('/zh-cn/');
      await expect(loc('#work')).toHaveText('工作经历');
      await expect(loc('.work-list th')).toHaveText(['测试单位', 'QA Studio']);
      await expect(loc('.work-list tr').first()).toContainText('测试职位');
      await expect(loc('.work-list tr').first()).toContainText('至今');
      await expect(loc('.work-list tr').last()).not.toContainText('至今');
      await layout(320);
      await go('/zh-cn/personal/writings/');
      await expect(loc('.year-title')).toHaveText(['2027年','2026年','更早']);
      await expect(loc('.year-count span')).toHaveText(['2','1','3']);
      await key('Control+k');
      await loc('#search input').fill('QA spring-note');
      await expect(loc('#results a')).toHaveCount(1);
      await expect(loc('#results a')).toHaveAttribute('href', /zh-cn\/personal\/writings\/spring-note\/$/);
      await key('Escape');
      await expect(loc('[data-essay-filters] label').first()).toContainText('初次编辑年份');
      await expect(loc('[data-year="2027"] h3')).toHaveText(['QA spring-note','QA autumn-note']);
      await expect(loc('[data-year="2027"] .post-date')).toHaveText(['2027-03-04 广州','2027-01-01']);
      await expect(loc('[data-year="2026"] .post-date')).toHaveText('2027-01-02 港湾');
      await expect(loc('[data-year="earlier"] h3')).toHaveText(['QA Essay 3','QA Essay 2','QA Essay 1']);
      await layout(320);
      await layout(1280);
      await audit();
      await expect(loc('[data-genre]')).toHaveText(['散文','诗词','其他']);
      await expect(loc('.post-kind')).toHaveText(['散文','诗词','其他']);
      await click('[data-genre=prose]');
      await expect(loc('.entry:visible h3')).toHaveText(['QA spring-note','QA Essay 3']);
      await expect(loc('.essay-year:visible .year-count span')).toHaveText(['1','1']);
      await click('[data-genre=poetry]');
      await expect(loc('.entry:visible h3')).toHaveText(['QA autumn-note','QA Essay 2']);
      await loc('#essay-year').selectOption('2027');
      await expect(loc('.entry:visible h3')).toHaveText('QA autumn-note');
      await page.reload();
      await expect(loc('[data-genre=poetry]')).toHaveAttribute('aria-pressed','true');
      await expect(loc('#essay-year')).toHaveValue('2027');
      await expect(loc('.entry:visible h3')).toHaveText('QA autumn-note');
      await loc('#tag').selectOption('essay');
      await expect(loc('.filters [role=status]')).toBeVisible();
      await loc('#essay-year').selectOption('');
      await expect(loc('.entry:visible h3')).toHaveText('QA Essay 2');
      await loc('#tag').selectOption('');
      await click('[data-genre=others]');
      await expect(loc('.entry:visible h3')).toHaveText(['QA pdf-writings','QA Essay 1']);
      await click('[data-genre=others]');
      await expect(loc('[data-genre][aria-pressed=true]')).toHaveCount(0);
      await expect(loc('.entry:visible')).toHaveCount(6);
      await click('[data-year="2027"] summary');
      await expect(loc('.entry:visible')).toHaveCount(4);
      await loc('#essay-year').selectOption('2027');
      await expect(loc('.entry:visible')).toHaveCount(2);
      await loc('#tag').selectOption('essay');
      await expect(loc('.filters [role=status]')).toBeVisible();
      await loc('#essay-year').selectOption('');
      await expect(loc('.essay-year:visible .year-title')).toHaveText('更早');
      await loc('#tag').selectOption('');
      await loc('#essay-year').selectOption('2026');
      await expect(loc('.entry:visible')).toHaveCount(1);
      await expect(loc('.essay-year:visible .post-date')).toHaveText('2027-01-02 港湾');
      await click('.post-link:visible');
      await expect(loc('.pdf-paper canvas')).toBeVisible();
      await expect(loc('.page-count')).toHaveText('/ 2');
      await expect(loc('[data-prev]')).toBeDisabled();
      await click('[data-next]');
      await expect(loc('.pdf-text')).toContainText('Page two');
      await expect(loc('[data-next]')).toBeDisabled();
      await click('[data-in]');
      await expect(loc('[data-fit]')).toHaveText('125%');
      await click('[data-fit]');
      await click('[data-prev]');
      await expect(loc('.page-tools input')).toHaveValue('1');
      const downloadPost = page.waitForEvent('download');
      await click('.file-actions [download]');
      const received = await downloadPost;
      assert.equal(received.suggestedFilename(), 'QA pdf-writings.pdf');
      assert.ok(fs.readFileSync(await received.path()).toString().startsWith('%PDF'));
      await layout(320);
      await click('.locale button');
      await click('[data-lang="zh-Hant"]');
      await expect(loc('.post-date')).toHaveText('2027-01-02 港灣');
      await expect(loc('.pdf-paper canvas')).toBeVisible();
      await click('[data-essay-return]');
      await expect(loc('#essay-year')).toHaveValue('2026');
      await expect(loc('.entry:visible h3')).toHaveText('QA pdf-writings');
      await go('/personal/projects/pdf-projects/');
      await expect(loc('.post-date')).toHaveText('2024-07-02 Harbour');
      await expect(loc('.pdf-paper canvas')).toBeVisible();
      await expect(loc('.document-post')).not.toContainText('2025-08-09');
      await layout(1280);
      await audit();
    }
    assert.deepEqual(errors, []);
    console.log('PASS',name);
  } finally { await browser.close(); }
}

server.listen(0,'127.0.0.1',async () => {
  const url = 'http://127.0.0.1:' + server.address().port + base;
  try {
    for (const name of browsers) {
      try { await run(name, url); }
      catch (e) { console.error(name, e); process.exitCode = 1; }
    }
  } finally { server.close(); }
});
