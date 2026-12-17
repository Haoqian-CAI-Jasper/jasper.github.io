// 每次只绘制一页，保留文字选择与独立的原始 PDF 链接。
const reader = document.querySelector('.document-reader');
const tools = reader.querySelector('.page-tools');
const body = reader.querySelector('.page-body');
const message = reader.querySelector('.document-help');
const pageInput = tools.querySelector('input');
const prev = tools.querySelector('[data-prev]');
const next = tools.querySelector('[data-next]');
const larger = tools.querySelector('[data-in]');
const smaller = tools.querySelector('[data-out]');
const fit = tools.querySelector('[data-fit]');
const base = new URL('../pdfjs/', import.meta.url);
const path = name => new URL(name, base).href;
let book, engine, active, sheet, textLayer, number = 1, scale = 1, revision = 0;
function inform(label) {
  message.hidden = !label;
  message.querySelector('span').textContent = label || '';
  message.querySelector('a').hidden = label === reader.dataset.load;
}
function fail() {
  body.hidden = true;
  inform(reader.dataset.fail);
}
function syncTools() {
  pageInput.value = number;
  prev.disabled = number <= 1;
  next.disabled = number >= book.numPages;
  larger.disabled = scale >= 3;
  smaller.disabled = scale <= 0.5;
  fit.textContent = Math.round(scale * 100) + '%';
  fit.setAttribute('aria-label',fit.textContent+' · '+fit.title);
}
async function draw() {
  const id = ++revision;
  if (active) active.cancel();
  if (textLayer) textLayer.cancel();
  syncTools();
  body.hidden = false;
  body.setAttribute('aria-busy','true');
  try {
    const page = await book.getPage(number);
    if (id !== revision) return;
    const unit = page.getViewport({scale:1});
    const width = Math.max(1, body.clientWidth - 2*parseFloat(getComputedStyle(body).paddingLeft));
    const view = page.getViewport({scale:width*scale/unit.width});
    const ratio = Math.min(2.5, Math.max(1.5,devicePixelRatio), Math.sqrt(10000000/(view.width*view.height)),
      8192/Math.max(view.height,view.width));
    const paper = document.createElement('div');
    paper.className = 'pdf-paper';
    paper.style.width = view.width+'px';
    paper.style.height = view.height+'px';
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(view.width*ratio);
    canvas.height = Math.ceil(view.height*ratio);
    canvas.setAttribute('aria-hidden','true');
    const layer = document.createElement('div');
    layer.className = 'pdf-text';
    layer.style.setProperty('--total-scale-factor', view.scale * view.userUnit || view.scale);
    paper.append(canvas,layer);
    active = page.render({canvas, viewport:view, transform:[ratio,0,0,ratio,0,0]});
    await active.promise;
    if (id !== revision) return;
    active = null;
    body.replaceChildren(paper);
    body.scrollLeft = 0;
    if (sheet && sheet !== page) sheet.cleanup();
    sheet = page;
    inform('');
    try {
      textLayer = new engine.TextLayer({textContentSource:page.streamTextContent(),container:layer,viewport:view});
      await textLayer.render();
    } catch (_) { layer.remove(); }
  } catch (_) {
    if (id === revision) fail();
  } finally {
    if (id === revision) body.removeAttribute('aria-busy');
  }
}
function turn(target) {
  number = Math.max(1,Math.min(book.numPages,Math.trunc(target)||number));
  if (tools.getBoundingClientRect().top <= 0) reader.scrollIntoView({block:'start'});
  draw();
}
async function start() {
  inform(reader.dataset.load);
  engine = await import(path('pdf.min.js'));
  engine.GlobalWorkerOptions.workerSrc = path('pdf.worker.min.js');
  const task = engine.getDocument({url:reader.dataset.pdf, cMapUrl:path('cmaps/'), cMapPacked:true,
    standardFontDataUrl:path('standard_fonts/'), wasmUrl:path('wasm/'), iccUrl:path('iccs/'), isEvalSupported:false});
  book = await task.promise;
  tools.hidden = false;
  pageInput.max = book.numPages;
  tools.querySelector('.page-count').textContent = '/ '+book.numPages;
  prev.onclick = () => turn(number-1);
  next.onclick = () => turn(number+1);
  pageInput.onchange = () => turn(pageInput.valueAsNumber);
  pageInput.onkeydown = e => {if (e.key==='Enter') pageInput.blur();};
  larger.onclick = () => {scale=Math.min(3,scale+.25);draw();};
  smaller.onclick = () => {scale=Math.max(.5,scale-.25);draw();};
  fit.onclick = () => {scale=1;draw();};
  body.onkeydown = e => {
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
      if (body.scrollWidth>body.clientWidth || e.altKey || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      turn(number+(e.key==='ArrowRight'?1:-1));
    }
  };
  let before = reader.clientWidth, timeout;
  new ResizeObserver(() => {
    if (reader.clientWidth===before) return;
    before = reader.clientWidth;
    clearTimeout(timeout);
    timeout = setTimeout(draw,100);
  }).observe(reader);
  await draw();
}
start().catch(fail);
