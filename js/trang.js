(function () {
  'use strict';
  const $ = (s, g) => (g || document).querySelector(s), $$ = (s, g) => [...(g || document).querySelectorAll(s)];
  const it = matchMedia('(prefers-reduced-motion: reduce)').matches, hep = matchMedia('(max-width: 860px)');
  const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), muot = t => t * t * (3 - 2 * t);
  document.documentElement.classList.add('co-js');

  /* Đổi ngôn ngữ: sang trang kia đúng mục đang xem, không chạy lại màn mở đầu */
  let doi = false; try { doi = sessionStorage.getItem('doi-tieng'); sessionStorage.removeItem('doi-tieng'); } catch (e) {}
  $$('.tieng a').forEach(a => a.addEventListener('click', () => {
    const m = $$('section[id]').filter(s => s.getBoundingClientRect().top < innerHeight / 2).pop();
    a.hash = m && scrollY > 80 ? (m.id === 'thu-vien' && /^#sp-/.test(location.hash) ? location.hash : m.id) : ''; try { sessionStorage.setItem('doi-tieng', 1); } catch (e) {}
  }));

  /* Trang chủ và tên xưởng: về đầu trang, địa chỉ trở lại như lúc mới vào */
  $$('a[href="#dau-trang"]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); history.pushState(null, '', location.pathname + location.search); scrollTo({ top: 0, behavior: it ? 'auto' : 'smooth' });
  }));

  /* 1. Mở trang: tấm đá phủ kín ảnh, nứt từ một nhát đục rồi rơi xuống */
  (function () {
    const c = $('#manh-vo'), mo = $('.mo'), anh = $('.mo-anh'), img = $('img', anh), xong = () => { c.hidden = true; };
    if (it || doi || location.hash || scrollY > 80) return xong();
    const x = c.getContext('2d'), d = Math.min(devicePixelRatio || 1, 1.5), W = mo.clientWidth, H = mo.clientHeight, h = anh.clientHeight;
    c.width = W * d; c.height = H * d;
    const da = document.createElement('canvas'); da.width = W * d; da.height = h * d;
    const g = da.getContext('2d'); g.scale(d, d); g.fillStyle = '#eef3f6'; g.fillRect(0, 0, W, h);
    const R = Math.random;
    for (let i = 0; i < 90; i++) { const r = 60 + R() * 260, a = R() * W, b = R() * h, q = g.createRadialGradient(a, b, 0, a, b, r), t = R() < .5 ? '150,170,190' : '255,255,255'; q.addColorStop(0, `rgba(${t},.13)`); q.addColorStop(1, `rgba(${t},0)`); g.fillStyle = q; g.fillRect(a - r, b - r, 2 * r, 2 * r); }
    g.lineCap = 'round';
    for (let i = 0; i < 16; i++) { let a = R() * W, b = R() * h, k = R() * 6.28; g.strokeStyle = `rgba(112,132,154,${.1 + R() * .2})`; g.lineWidth = .6 + R() * 1.8; g.beginPath(); g.moveTo(a, b); for (let j = 0; j < 40; j++) { k += (R() - .5) * .7; a += Math.cos(k) * 15; b += Math.sin(k) * 15; g.lineTo(a, b); } g.stroke(); }
    for (let i = 0; i < W * h / 160; i++) { g.fillStyle = R() < .5 ? 'rgba(90,110,135,.16)' : 'rgba(255,255,255,.6)'; g.fillRect(R() * W, R() * h, 1.3, 1.3); }
    // lưới tam giác méo
    const o = Math.max(70, W / 15), nx = Math.ceil(W / o), ny = Math.max(3, Math.round(h / o)), P = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push([i / nx * W + (i && i < nx ? (R() - .5) * o * .72 : 0), j / ny * h + (j && j < ny ? (R() - .5) * o * .72 : 0)]);
    const tx = W * .5, ty = h * .46, far = Math.hypot(W * .5, h * .55), M = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = P[j * (nx + 1) + i], b = P[j * (nx + 1) + i + 1], e = P[(j + 1) * (nx + 1) + i], f = P[(j + 1) * (nx + 1) + i + 1];
      for (const t of R() < .5 ? [[a, b, f], [a, f, e]] : [[a, b, e], [b, f, e]]) {
        const mx = (t[0][0] + t[1][0] + t[2][0]) / 3, my = (t[0][1] + t[1][1] + t[2][1]) / 3, r = Math.hypot(mx - tx, my - ty) / far;
        const xs = t.map(p => p[0]), ys = t.map(p => p[1]);
        M.push({ t, mx, my, n: .22 + r * .42, r: .62 + r * .75 + R() * .22, vx: (mx - tx) / far * 260 + (R() - .5) * 90, vy: -60 - R() * 130, w: (R() - .5) * 4.5, s: R() * .12 - .05, bx: Math.min(...xs), by: Math.min(...ys), bw: Math.max(...xs) - Math.min(...xs), bh: Math.max(...ys) - Math.min(...ys) });
      }
    }
    const duong = (m) => { x.beginPath(); m.t.forEach((p, i) => i ? x.lineTo(p[0] - m.mx, p[1] - m.my) : x.moveTo(p[0] - m.mx, p[1] - m.my)); x.closePath(); };
    let t0 = 0;
    const ve = (now) => {
      const t = t0 ? (now - t0) / 1000 : 0; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); let con = 0;
      for (const m of M) {
        const k = Math.max(0, t - m.r), dx = m.vx * k, dy = m.vy * k + 1150 * k * k; if (m.my + dy > H + 200) continue; con++;
        const a = m.w * k, co = Math.cos(a) * d, si = Math.sin(a) * d;
        x.setTransform(co, si, -si, co, (m.mx + dx) * d, (m.my + dy) * d);
        if (k > 0) { x.save(); x.translate(3, 5); duong(m); x.fillStyle = '#8fa2b5'; x.fill(); x.restore(); }
        duong(m); x.save(); x.clip(); x.drawImage(da, Math.max(0, m.bx * d), Math.max(0, m.by * d), Math.max(1, m.bw * d), Math.max(1, m.bh * d), m.bx - m.mx, m.by - m.my, m.bw, m.bh);
        if (t > m.n) { x.fillStyle = m.s > 0 ? `rgba(255,255,255,${m.s * 3})` : `rgba(50,75,110,${-m.s * 2.6})`; x.fillRect(-500, -500, 1000, 1000); }
        x.restore();
        if (t > m.n) { x.strokeStyle = `rgba(52,72,100,${kep((t - m.n) * 6) * .6})`; x.lineWidth = 1.3; x.stroke(); } else { x.strokeStyle = '#eef3f6'; x.lineWidth = .8; x.stroke(); }
      }
      if (con && t < 4) requestAnimationFrame(ve); else xong();
    };
    ve(0);
    const bat = () => { if (!t0) { t0 = performance.now(); requestAnimationFrame(ve); } };
    img.complete ? setTimeout(bat, 250) : (img.addEventListener('load', () => setTimeout(bat, 120)), img.addEventListener('error', bat), setTimeout(bat, 3500));
    addEventListener('resize', () => { if (Math.abs(mo.clientWidth - W) > 2) xong(); });
  })();

  /* 2. Cuộn trang để đục tượng */
  (function () {
    const muc = $('.lam'), c = $('#tuong3d'), ghi = $('.chu-thich-3d'), bo = () => muc.classList.add('khong-3d');
    if (!window.WebGL2RenderingContext) return bo();
    let T, hien = false, chay = false, keo = 0, qua = 0, cu = 0, cham = 0, lan = 0;
    const s = { f1: 3.1, f2: 3.1, bong: 0, zoom: 1, cao: 1.34 };
    const dich = () => {
      const li = $$('li', muc), giua = innerHeight * (hep.matches ? .8 : .52);
      // vị trí giữa các bước: 0 = bước 1 ở giữa màn hình, 3 = bước 4
      const tam = li.map(e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; });
      let p = 0; for (let i = 0; i < 3; i++) p += kep((giua - tam[i]) / (tam[i + 1] - tam[i]));
      const a = kep((p - .25) / .9), b = kep((p - 1.2) / .95), e = muot(kep((p - 2.3) / .6)), m = hep.matches;
      return { f1: 3.1 - 3.4 * a, f2: 3.1 - 3.4 * b, bong: e, zoom: (m ? .74 : .93) + e * (m ? .5 : .95), cao: (m ? 1.02 : 1.34) + e * (m ? .62 : .58), yaw: -.42 + p * .32 };
    };
    const khung = now => {
      if (!hien) { chay = false; return; }
      const h = kep((now - cu) / 1000, .001, .05); cu = now; const d = dich(), k = it ? 1 : 1 - Math.exp(-h * 7);
      for (const n in s) s[n] += (d[n] - s[n]) * k;
      if (!keo) qua *= Math.exp(-h * .25);
      Object.assign(T.st, s, { yaw: d.yaw + qua + (it ? 0 : Math.sin(now / 3400) * .09), vun: !it });
      T.draw(h); ghi.style.opacity = s.bong > .25 && !hep.matches ? 0 : 1;
      // máy yếu thì giảm độ phân giải
      if (++lan > 20) { cham = cham * .95 + h * .05; if (cham > .034 && T.st.scale > .5) { T.st.scale *= .8; cham = .016; lan = 0; } }
      requestAnimationFrame(khung);
    };
    const bat = () => { if (T && hien && !chay) { chay = true; cu = performance.now(); requestAnimationFrame(khung); } };
    const nap = () => {
      const q = document.createElement('script'); q.src = 'js/tuong-data.js';
      q.onload = () => { try { T = taoTuong3D(c, window.TUONG); window.TUONG = null; } catch (e) { console.error(e); } if (!T) return bo(); Object.assign(s, dich()); bat(); };
      q.onerror = bo; document.head.append(q);
    };
    const xa = new IntersectionObserver(e => { if (e.some(i => i.isIntersecting)) { xa.disconnect(); nap(); } }, { rootMargin: '1200px' }); xa.observe(muc);
    new IntersectionObserver(e => { hien = e[e.length - 1].isIntersecting; bat(); }).observe(c);
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); hien = false; bo(); });
    let px = 0;
    c.addEventListener('pointerdown', e => { keo = 1; px = e.clientX; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (keo) { qua += (e.clientX - px) * .008; px = e.clientX; } });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => { keo = 0; qua = ((qua + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; });
  })();

  /* 3. Gạch bỏ đá bột, đá ép, đá đúc */
  { const k = $('.khong'), o = new IntersectionObserver(e => { if (e[0].isIntersecting) { k.classList.add('gach'); o.disconnect(); } }, { threshold: .5 }); o.observe(k); }

  /* 4. Lại gần từng pho tượng */
  {
    const hang = $('#hang'), img = $('img', hang), nut = $$('.tuong .chon button'); let dang = nut[0];
    const toi = b => {
      dang = b; nut.forEach(n => n.setAttribute('aria-pressed', n === b));
      const W = hang.clientWidth, H = hang.clientHeight, iw = img.offsetWidth, ih = img.offsetHeight, tl = Math.max(iw / 1920, ih / 880), w = 1920 * tl, hh = 880 * tl;
      const z = +b.dataset.z / (hep.matches && +b.dataset.z > 1 ? 1.35 : 1), px = b.dataset.x / 100 * w - (w - iw) / 2, py = b.dataset.y / 100 * hh - (hh - ih);
      const x = kep(W / 2 - px * z, W - iw * z, 0), y = kep(H / 2 - py * z, H - ih * z, 0);
      img.style.transform = `translate(${x}px,${y}px) scale(${z})`;
    };
    nut.forEach(b => b.addEventListener('click', () => toi(b)));
    addEventListener('resize', () => toi(dang)); toi(dang);
  }

  /* 5. Dải ảnh ngang: nút Trước, Tiếp */
  { const r = $('.ray'); $$('.chuyen [data-di]').forEach(b => b.addEventListener('click', () => r.scrollBy({ left: b.dataset.di * r.clientWidth * .6, behavior: it ? 'auto' : 'smooth' }))); }

  /* 6. Lọc thư viện theo nhóm và theo loại tượng. Địa chỉ dạng #sp-quan-am mở thẳng loại đó */
  {
    const nhom = $$('.kho .chon:not(.con) button'), hangCon = $$('.kho .con'), loai = $$('.kho .con button'), anh = $$('.luoi figure'), luoi = $('.luoi'), them = $('.them');
    const gon = g => { luoi.classList.toggle('gon', g); them.hidden = !g; }; gon(true);
    $('button', them).addEventListener('click', () => { gon(false); $('.mo-to', anh[16]).focus({ preventScroll: true }); });
    const loc = ma => {
      const l = loai.find(b => b.dataset.loai === ma), n = nhom.find(b => b.dataset.nhom === (l ? l.parentNode.dataset.nhom : ma)) || nhom[0];
      const giu = l ? [ma] : (n.dataset.loc || '').split(' ').filter(Boolean);
      gon(!giu.length); nhom.forEach(b => b.setAttribute('aria-pressed', b === n)); loai.forEach(b => b.setAttribute('aria-pressed', b === l)); hangCon.forEach(h => { h.hidden = h.dataset.nhom !== n.dataset.nhom; });
      anh.forEach(f => { f.hidden = !!giu.length && !f.dataset.loai.split(' ').some(k => giu.includes(k)); });
      for (const b of [n, l]) if (b) { const h = b.parentNode; h.scrollLeft = b.offsetLeft - h.offsetLeft - (h.clientWidth - b.offsetWidth) / 2; }
      return l || n;
    };
    const doi = ma => {
      history.replaceState(null, '', ma ? '#sp-' + ma : location.pathname + location.search);
      if (it || !document.startViewTransition) return loc(ma);
      anh.forEach((f, i) => { const r = f.getBoundingClientRect(); f.style.viewTransitionName = r.top < innerHeight * 1.5 && r.bottom > -200 || f.hidden ? 'anh-' + i : 'none'; });
      const v = document.startViewTransition(() => { loc(ma); }); v.ready.catch(() => {}); v.finished.catch(() => {}).then(() => anh.forEach(f => { f.style.viewTransitionName = ''; }));
    };
    nhom.forEach(b => b.addEventListener('click', () => doi(b.dataset.nhom)));
    loai.forEach(b => b.addEventListener('click', () => doi(b.getAttribute('aria-pressed') === 'true' ? b.parentNode.dataset.nhom : b.dataset.loai)));
    const toi = () => {
      if (!/^#sp-/.test(location.hash)) return;
      const b = loc(location.hash.slice(4)); $('#kho-td').scrollIntoView({ behavior: 'instant', block: 'start' }); b.focus({ preventScroll: true });
    };
    addEventListener('hashchange', toi); toi();

    /* Menu Sản phẩm: trỏ hoặc bấm để mở; trên điện thoại từng nhóm mở ra riêng */
    const nut = $('.sp-nut'), bang = $('#bang-sp'), xem = $('.sp-xem img'), dau = $('.dau'); let hen = 0, doTro = 0;
    const hien = f => { const a = f.dataset.anh; if (a && !hep.matches) xem.src = `anh/thu-vien/${a}.jpg`; };
    const mo = m => { clearTimeout(hen); if (bang.hidden !== m) return; bang.hidden = !m; nut.setAttribute('aria-expanded', m); if (m && xem.getAttribute('src') === 'data:,') hien($('[data-anh]', bang)); };
    const chuot = e => e.pointerType === 'mouse' && !hep.matches;
    nut.addEventListener('pointerenter', e => { if (chuot(e)) { clearTimeout(hen); if (bang.hidden) hen = setTimeout(() => { mo(true); doTro = performance.now(); }, 90); } });
    bang.addEventListener('pointerenter', () => clearTimeout(hen));
    for (const x of [nut, bang]) x.addEventListener('pointerleave', e => { if (chuot(e)) { clearTimeout(hen); hen = setTimeout(() => mo(false), 320); } });
    nut.addEventListener('click', () => { clearTimeout(hen); if (bang.hidden || performance.now() - doTro > 600) mo(bang.hidden); });
    dau.addEventListener('keydown', e => { if (e.key === 'Escape' && !bang.hidden) { mo(false); nut.focus({ preventScroll: true }); } });
    addEventListener('pointerdown', e => { if (!bang.contains(e.target) && !nut.contains(e.target)) mo(false); });
    bang.addEventListener('focusout', e => { if (e.relatedTarget && !bang.contains(e.relatedTarget) && e.relatedTarget !== nut) mo(false); });
    for (const s of ['pointerover', 'focusin']) bang.addEventListener(s, e => { const a = e.target.closest('[data-anh]'); if (a) hien(a); });
    $$('.cot-mo', bang).forEach(b => b.addEventListener('click', () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true')));
    bang.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); mo(false); history.pushState(null, '', a.hash || '#sp-'); toi(); });
    addEventListener('popstate', toi);
  }

  /* Bản đồ: vẽ đường đi rồi đánh dấu tick từng nước */
  { const k = $('.ban-do'), o = new IntersectionObserver(e => { if (e[0].isIntersecting) { k.classList.add('di'); o.disconnect(); } }, { threshold: .35 }); o.observe(k); }

  /* Bản đồ Google: chỉ tải khi khách cuộn gần tới */
  {
    const d = $('.duong-bd'), o = new IntersectionObserver(e => {
      if (!e.some(i => i.isIntersecting)) return; o.disconnect();
      const f = document.createElement('iframe'); f.title = d.dataset.ten; f.allowFullscreen = true; f.referrerPolicy = 'no-referrer-when-downgrade'; f.src = d.dataset.src; d.append(f);
    }, { rootMargin: '700px' }); o.observe(d);
  }

  /* Nút liên hệ nổi: ẩn khi phần Liên hệ đã hiện, vì ở đó có đủ các nút này */
  new IntersectionObserver(e => $('.noi').classList.toggle('an-di', e[e.length - 1].isIntersecting), { rootMargin: '-45% 0px -45% 0px' }).observe($('#lien-he'));

  /* 7. Xem ảnh lớn */
  {
    const h = $('#hop-anh'), a = $('img', h), chu = $('figcaption', h); let bo = [], k = 0;
    const mo = n => {
      k = (n + bo.length) % bo.length; const l = bo[k], i = $('img', l);
      a.src = i.currentSrc || i.src; a.width = i.naturalWidth || i.width; a.height = i.naturalHeight || i.height; a.alt = i.alt; chu.textContent = $('figcaption', l.parentNode).textContent;
      const to = new Image(); to.onload = () => { if (bo[k] === l) { a.src = to.src; a.width = to.naturalWidth; a.height = to.naturalHeight; } }; to.src = l.href;
    };
    $$('.mo-to').forEach(l => l.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault();
      bo = $$('.mo-to', l.closest('[data-bo]')).filter(x => x.offsetParent); h.classList.toggle('mot', bo.length < 2); mo(bo.indexOf(l)); h.showModal();
    }));
    $$('[data-di]', h).forEach(b => b.addEventListener('click', () => mo(k + +b.dataset.di)));
    h.addEventListener('keydown', e => { if (bo.length > 1 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) mo(k + (e.key === 'ArrowLeft' ? -1 : 1)); });
    h.addEventListener('click', e => { if (e.target === h || e.target.closest('[data-dong]') || e.target.tagName === 'FIGURE') h.close(); });
  }
})();
