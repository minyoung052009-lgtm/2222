/* Turns a PDF or PPTX into a deck: { name, ratio, slides: [{img} | {title, lines, images, notes}] } */
(function () {
  const MAX_MB = 30, MAX_PAGES = 80;
  if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  async function fromPdf(file, onProgress) {
    if (!window.pdfjsLib) throw new Error('Không tải được bộ đọc PDF. Kiểm tra mạng rồi thử lại.');
    const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
    const n = Math.min(pdf.numPages, MAX_PAGES);
    const slides = [];
    let ratio = 16 / 9;
    for (let i = 1; i <= n; i++) {
      const page = await pdf.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: 1600 / Math.max(base.width, base.height) });
      const canvas = document.createElement('canvas');
      canvas.width = vp.width; canvas.height = vp.height;
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
      if (i === 1) ratio = vp.width / vp.height;
      slides.push({ img: canvas.toDataURL('image/jpeg', 0.86), notes: '' });
      onProgress(i, n);
    }
    return { name: file.name, ratio, slides };
  }

  const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
  const tags = (node, name) => Array.from(node.getElementsByTagName(name));
  const paragraphs = (node) => tags(node, 'a:p').map((p) => tags(p, 'a:t').map((t) => t.textContent).join('').trim()).filter(Boolean);
  const resolve = (target) => ('ppt/slides/' + target).split('/').reduce((out, part) => {
    if (part === '..') out.pop(); else out.push(part);
    return out;
  }, []).join('/');

  async function fromPptx(file, onProgress) {
    if (!window.JSZip) throw new Error('Không tải được bộ đọc PPTX. Kiểm tra mạng rồi thử lại.');
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const text = (path) => zip.file(path) ? zip.file(path).async('string') : Promise.resolve('');
    const pres = xml(await text('ppt/presentation.xml'));
    const presRels = xml(await text('ppt/_rels/presentation.xml.rels'));
    const byId = Object.fromEntries(tags(presRels, 'Relationship').map((r) => [r.getAttribute('Id'), r.getAttribute('Target')]));
    const order = tags(pres, 'p:sldId').map((s) => 'ppt/' + byId[s.getAttribute('r:id')].replace(/^\/?ppt\//, '')).slice(0, MAX_PAGES);
    const size = tags(pres, 'p:sldSz')[0];
    const ratio = size ? size.getAttribute('cx') / size.getAttribute('cy') : 16 / 9;
    const slides = [];
    for (let i = 0; i < order.length; i++) {
      const doc = xml(await text(order[i]));
      const rels = xml(await text(order[i].replace('slides/', 'slides/_rels/') + '.rels'));
      let title = '';
      const lines = [];
      tags(doc, 'p:sp').forEach((sp) => {
        const ph = tags(sp, 'p:ph')[0];
        const type = ph ? ph.getAttribute('type') : '';
        if (!title && /title/i.test(type || '')) title = paragraphs(sp).join(' ');
        else lines.push(...paragraphs(sp));
      });
      tags(doc, 'a:tbl').forEach((t) => tags(t, 'a:tr').forEach((tr) => lines.push(tags(tr, 'a:tc').map((c) => paragraphs(c).join(' ')).join(' | '))));
      const images = [];
      let notes = '';
      for (const r of tags(rels, 'Relationship')) {
        const target = r.getAttribute('Target');
        const type = r.getAttribute('Type');
        const ext = (target.split('.').pop() || '').toLowerCase();
        const path = target.startsWith('/') ? target.slice(1) : resolve(target);
        if (/\/image$/.test(type) && /^(png|jpe?g|gif)$/.test(ext) && zip.file(path) && images.length < 2) {
          images.push(`data:image/${ext === 'jpg' ? 'jpeg' : ext};base64,` + await zip.file(path).async('base64'));
        }
        if (/\/notesSlide$/.test(type)) {
          const nd = xml(await text(path));
          notes = tags(nd, 'p:sp').filter((sp) => (tags(sp, 'p:ph')[0]?.getAttribute('type')) === 'body').flatMap(paragraphs).join('\n');
        }
      }
      if (!title) title = lines.shift() || `Slide ${i + 1}`;
      slides.push({ title, lines: lines.slice(0, 8), images, notes, cover: i === 0 });
      onProgress(i + 1, order.length);
    }
    if (!slides.length) throw new Error('Tệp PPTX này không có slide nào.');
    return { name: file.name, ratio, slides, simplified: true };
  }

  CQ.slides = {
    async read(file, onProgress = () => {}) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['pdf', 'pptx'].includes(ext)) throw new Error('Chỉ nhận tệp .pdf hoặc .pptx.');
      if (file.size > MAX_MB * 1048576) throw new Error(`Tệp lớn hơn ${MAX_MB} MB. Hãy nén ảnh trong slide rồi thử lại.`);
      try {
        return await (ext === 'pdf' ? fromPdf : fromPptx)(file, onProgress);
      } catch (e) {
        throw /[À-ỹ]/.test(e.message) ? e : new Error('Không đọc được tệp. Tệp có thể bị hỏng hoặc đặt mật khẩu.');
      }
    },
    html(slide, index) {
      const e = CQ.esc;
      if (!slide) return '';
      if (slide.img) return `<img class="full" src="${slide.img}" alt="Slide ${index + 1}">`;
      return `<div class="sl${slide.cover ? ' cover' : ''}"><h4>${e(slide.title)}</h4>` +
        (slide.lines.length ? (slide.cover ? `<p>${slide.lines.map(e).join('<br>')}</p>` : `<ul>${slide.lines.map((l) => `<li>${e(l)}</li>`).join('')}</ul>`) : '') +
        (slide.images || []).map((s) => `<img src="${s}" alt="">`).join('') + '</div>';
    },
    frame(deck, i, cls = 'slide') {
      return `<div class="${cls}" style="--ratio:${deck.ratio};--r-num:${deck.ratio}">${this.html(deck.slides[i], i)}</div>`;
    }
  };
  /* The current deck lives in memory only (files can be large). */
  CQ.deck = null;
})();
