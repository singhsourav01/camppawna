(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const IMG = n => `assets/img/${n}.jpg`;
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- loader ---------- */
  const finishLoad = () => { $('#loader').classList.add('done'); document.body.classList.add('loaded'); };
  window.addEventListener('load', () => setTimeout(finishLoad, reduce ? 0 : 900));
  setTimeout(finishLoad, 3500); // safety net on slow connections

  /* ---------- header, progress, to-top ---------- */
  const header = $('#header'), bar = $('#scrollBar'), toTop = $('#toTop');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', y > 40);
    header.classList.toggle('hide', y > lastY && y > 600 && !document.body.classList.contains('menu-open'));
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    toTop.classList.toggle('show', y > 900);
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- mobile menu ---------- */
  const burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('#menu a').forEach(a => a.addEventListener('click', () => {
    document.body.classList.remove('menu-open'); document.body.style.overflow = ''; burger.setAttribute('aria-expanded', false);
  }));

  /* active menu link */
  const links = $$('#menu a');
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['hero', 'stays', 'package', 'gallery', 'faq', 'about', 'contact'].forEach(id => { const s = document.getElementById(id); s && secObs.observe(s); });
  $('a[href="#top"]', $('#menu')).setAttribute('href', '#top');

  /* ---------- hero slideshow ---------- */
  const slides = $$('#heroSlides img'), dotsWrap = $('#slideDots');
  let cur = 0, timer;
  slides.forEach((_, i) => {
    const b = document.createElement('button'); b.innerHTML = '<i></i>'; b.setAttribute('aria-label', `Slide ${i + 1}`);
    b.onclick = () => go(i); dotsWrap.appendChild(b);
  });
  const dots = $$('button', dotsWrap);
  function go(i) {
    slides[cur].classList.remove('on'); dots[cur].classList.remove('on');
    cur = (i + slides.length) % slides.length;
    slides[cur].classList.add('on');
    void dots[cur].offsetWidth; dots[cur].classList.add('on');
    clearTimeout(timer); timer = setTimeout(() => go(cur + 1), 6000);
  }
  go(0);

  /* ---------- fireflies ---------- */
  const cv = $('#fireflies'), ctx = cv.getContext('2d');
  let flies = [], W, H;
  const size = () => { W = cv.width = cv.offsetWidth * devicePixelRatio; H = cv.height = cv.offsetHeight * devicePixelRatio; };
  size(); addEventListener('resize', size);
  if (!reduce) {
    for (let i = 0; i < 46; i++) flies.push({ x: Math.random(), y: .35 + Math.random() * .65, r: Math.random() * 1.8 + .6, s: Math.random() * .0006 + .0002, a: Math.random() * 6.28, p: Math.random() * 6.28 });
    let heroVisible = true;
    new IntersectionObserver(([e]) => heroVisible = e.isIntersecting).observe($('#hero'));
    (function draw(t) {
      if (heroVisible) {
        ctx.clearRect(0, 0, W, H);
        flies.forEach(f => {
          f.a += (Math.random() - .5) * .2;
          f.x += Math.cos(f.a) * f.s; f.y += Math.sin(f.a) * f.s - .0001;
          if (f.y < .2) f.y = 1; if (f.x < 0) f.x = 1; if (f.x > 1) f.x = 0;
          const glow = (Math.sin(t / 600 + f.p) + 1) / 2;
          const x = f.x * W, y = f.y * H, r = f.r * devicePixelRatio;
          const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
          g.addColorStop(0, `rgba(255,210,120,${.9 * glow})`); g.addColorStop(1, 'rgba(255,180,80,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 6, 0, 6.28); ctx.fill();
        });
      }
      requestAnimationFrame(draw);
    })(0);
  }

  /* ---------- split headings into words ---------- */
  $$('.split').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = part; w.appendChild(s); frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    $$('.w > span', el).forEach((s, i) => s.style.transitionDelay = `${i * 0.06}s`);
  });

  /* ---------- reveal on scroll ---------- */
  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); }
  }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .clip, .split').forEach(el => revObs.observe(el));

  /* ---------- counters ---------- */
  const fmt = (v, dec) => dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN');
  const cntObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, suf = el.dataset.suffix || '';
    cntObs.unobserve(el);
    if (reduce) { el.textContent = fmt(end, dec) + suf; return; }
    const t0 = performance.now(), dur = 1800;
    (function tick(t) {
      const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(end * eased, dec) + suf;
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cntObs.observe(el));

  /* ---------- stay carousels ---------- */
  $$('[data-stay]').forEach(stay => {
    const media = $('.stay-media', stay), thumbs = $('.thumbs', stay), count = $('.stay-count', stay);
    const names = media.dataset.imgs.split(',');
    const title = $('h3', stay).textContent;
    const imgs = names.map((n, i) => {
      const im = document.createElement('img'); im.src = IMG(n); im.alt = `${title}, photo ${i + 1}`; im.loading = 'lazy';
      media.insertBefore(im, count);
      const tb = document.createElement('button'); tb.setAttribute('aria-label', `Show photo ${i + 1}`);
      tb.innerHTML = `<img src="${IMG(n)}" alt="" loading="lazy">`; tb.onclick = () => show(i); thumbs.appendChild(tb);
      return im;
    });
    const tbs = $$('button', thumbs);
    let i = 0, auto;
    function show(n) {
      imgs[i].classList.remove('on'); tbs[i].classList.remove('on');
      i = (n + imgs.length) % imgs.length;
      imgs[i].classList.add('on'); tbs[i].classList.add('on');
      count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(imgs.length).padStart(2, '0')}`;
      clearInterval(auto); if (!reduce) auto = setInterval(() => show(i + 1), 4500);
    }
    $('[data-prev]', stay).onclick = () => show(i - 1);
    $('[data-next]', stay).onclick = () => show(i + 1);
    let sx = 0;
    media.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    media.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); });
    show(0);
  });

  /* pre-select stay in booking form */
  $$('[data-stay-book]').forEach(a => a.addEventListener('click', () => {
    const v = a.dataset.stayBook, sel = $('#fStay');
    [...sel.options].forEach(o => { if (o.text === v) sel.value = v; });
  }));

  /* ---------- timeline progress ---------- */
  const tl = $('#timeline'), prog = $('#tlProgress'), items = $$('li', tl);
  const tlUpdate = () => {
    const r = tl.getBoundingClientRect(), mid = innerHeight * .6;
    const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
    prog.style.height = `${p * (r.height - 16)}px`;
    items.forEach(li => li.classList.toggle('lit', li.getBoundingClientRect().top < mid));
  };
  addEventListener('scroll', tlUpdate, { passive: true }); tlUpdate();

  /* ---------- parallax ---------- */
  const par = $$('[data-parallax]');
  if (!reduce) addEventListener('scroll', () => par.forEach(img => {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    img.style.transform = `translateY(${p * -12}%)`;
  }), { passive: true });

  /* ---------- FAQ accordion ---------- */
  $$('.acc-item').forEach(item => {
    const q = $('.acc-q', item);
    q.addEventListener('click', () => {
      const open = !item.classList.contains('open');
      $$('.acc-item.open').forEach(o => { o.classList.remove('open'); $('.acc-q', o).setAttribute('aria-expanded', false); });
      item.classList.toggle('open', open); q.setAttribute('aria-expanded', open);
    });
  });

  /* ---------- gallery ---------- */
  const G = {
    lakeside: ['20210714-0038','20210712-0025-1','20211009-0005','20210714-0035','20211009-0007','20210712-0033','20210714-0013','20210712-0020','20210712-0034','20211009-0003','20210714-0036','20211009-0006','20210712-0027','20210714-0037','20210714-0004','20210828-0021','20211009-0008','20211009-0004','20210712-0031-1','20210828-0020'],
    lakeview: ['20201106-0027','20201106-0007','20210312-0004','20201106-0017-1','20201106-0021','20201106-0002','20201106-0031','20201106-0022','20201106-0004','20211009-0000','20201106-0020','20201106-0010','20201106-0000','20201106-0023','20201106-0024','20201106-0006','20201106-0030','20201106-0018','20211009-0004-1','20201106-0001','20211009-0003-1','20201106-0029','20201106-0011','20211009-0001']
  };
  const all = [];
  const maxLen = Math.max(G.lakeside.length, G.lakeview.length);
  for (let k = 0; k < maxLen; k++) {
    if (G.lakeside[k]) all.push({ n: G.lakeside[k], c: 'lakeside' });
    if (G.lakeview[k]) all.push({ n: G.lakeview[k], c: 'lakeview' });
  }
  const mas = $('#masonry'), more = $('#galMore');
  const label = { lakeside: 'Lakeside', lakeview: 'Lake view' };
  all.forEach((g, k) => {
    const a = document.createElement('a'); a.href = IMG(g.n); a.dataset.c = g.c;
    a.innerHTML = `<img src="${IMG(g.n)}" alt="${label[g.c]} at Camp Pawna, photo ${k + 1}" loading="lazy"><span class="zoom"><svg><use href="#i-plus"/></svg></span>`;
    mas.appendChild(a);
  });
  const tiles = $$('a', mas);
  const galObs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); galObs.unobserve(e.target); } }), { threshold: .1 });
  let filter = 'all', limit = 12;
  function renderGallery() {
    let shown = 0;
    tiles.forEach(t => {
      const match = filter === 'all' || t.dataset.c === filter;
      const vis = match && shown < limit;
      if (vis) shown++;
      t.classList.toggle('hidden', !vis);
      if (vis) { t.classList.remove('in'); galObs.observe(t); }
    });
    const total = tiles.filter(t => filter === 'all' || t.dataset.c === filter).length;
    more.parentElement.style.display = shown < total ? '' : 'none';
  }
  $$('#filters button').forEach(b => b.onclick = () => {
    $$('#filters button').forEach(x => x.classList.toggle('on', x === b));
    filter = b.dataset.f; limit = 12; renderGallery();
  });
  more.onclick = () => { limit += 12; renderGallery(); };
  renderGallery();

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCount = $('#lbCount');
  let list = [], li = 0;
  const lbShow = n => {
    li = (n + list.length) % list.length;
    lbImg.style.opacity = 0;
    setTimeout(() => { lbImg.src = list[li].href; lbImg.alt = $('img', list[li]).alt; lbImg.style.opacity = 1; }, 150);
    lbCount.textContent = `${li + 1} / ${list.length}`;
  };
  mas.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault();
    list = tiles.filter(t => filter === 'all' || t.dataset.c === filter);
    lb.classList.add('open'); document.body.style.overflow = 'hidden';
    lbShow(list.indexOf(a)); $('#lbClose').focus();
  });
  const lbClose = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
  $('#lbClose').onclick = lbClose;
  $('#lbPrev').onclick = () => lbShow(li - 1);
  $('#lbNext').onclick = () => lbShow(li + 1);
  lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowLeft') lbShow(li - 1);
    if (e.key === 'ArrowRight') lbShow(li + 1);
  });
  let lsx = 0;
  lb.addEventListener('touchstart', e => lsx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - lsx; if (Math.abs(dx) > 40) lbShow(li + (dx < 0 ? 1 : -1)); });

  /* ---------- booking form -> WhatsApp ---------- */
  const d = $('#fDate'); d.min = new Date().toISOString().slice(0, 10);
  $('#bookForm').addEventListener('submit', e => {
    e.preventDefault();
    const msg = `Hi Camp Pawna! I'm interested in Pawna lake camping.\n` +
      `Name: ${$('#fName').value}\nDate: ${d.value}\nStay: ${$('#fStay').value}\n` +
      `Adults: ${$('#fAdults').value}\nChildren: ${$('#fKids').value}\nFood: ${$('#fFood').value}`;
    window.open(`https://api.whatsapp.com/send?phone=918623009201&text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });
})();
