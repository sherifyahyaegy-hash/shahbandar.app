/* shr-pd.js — Z.10.29.9: صفحة تفاصيل المنتج في المتجر + لينك مباشر لكل منتج (?t=التاجر&pr=رقم المنتج).
   بتفتح بالضغط على صورة المنتج أو اسمه، أو من لينك فيه pr (حتى للزائر اللي لسه ما سجّلش: بيشوف المنتج وزرار التسجيل).
   لو ?aff=كود موجود في اللينك، المتجر بيحفظه وبيربطه بالطلب (عمولة المسوّق). مفتاح الميزة: product_pages (سلطة البرج). */
(function () {
  'use strict';
  var S = null;
  function T(ar, en, es) { var l = S.lang(); return l === 'en' ? en : l === 'es' ? es : ar; }
  function esc(x) { return S.P(x); }
  function css() {
    if (document.getElementById('pdCss')) return;
    var s = document.createElement('style'); s.id = 'pdCss';
    s.textContent = '.item .thumb,.item .name{cursor:pointer}.pdp .pdimg{width:100%;max-height:300px;object-fit:contain;border-radius:14px;background:var(--panel-2,#1b2338);margin:8px 0}' +
      '.pdp .pdph{height:160px;border-radius:14px;margin:8px 0}.pdp .pdp-price{font-size:26px;font-weight:800;color:var(--gold,#d4af37);margin:6px 0}.pdp .pdp-price small{font-size:13px;opacity:.8;margin-inline-start:4px}' +
      '.pdp .pdtags{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.pdp .pdtags span{font-size:12px;padding:3px 9px;border-radius:20px;border:1px solid var(--line,#27304a);background:var(--panel-2,#1b2338)}' +
      '.pdp .pddesc{white-space:pre-wrap;line-height:1.8;margin:10px 0;font-size:14px;opacity:.92}.pdp .pdq{display:flex;align-items:center;justify-content:center;gap:14px;margin:10px 0}.pdp .pdq button{width:44px;height:44px;border-radius:50%;font-size:22px}.pdp .pdq b{font-size:20px;min-width:34px;text-align:center}' +
      '.pdp .pdrel{display:flex;gap:8px;overflow-x:auto;padding:6px 0}.pdp .pdrel button{flex:0 0 auto;min-width:120px;max-width:150px;text-align:start;padding:8px;border-radius:12px;border:1px solid var(--line,#27304a);background:var(--panel-2,#1b2338);color:inherit;font:inherit;font-size:12px;cursor:pointer}' +
      '.pdp .pdacts{display:flex;gap:8px;margin-top:10px}.pdp .pdacts .btn{flex:1}';
    document.head.appendChild(s);
  }
  var cur = null, mode = 'local', pub = null, deepDone = false;
  function find(id) {
    id = String(id || '').toLowerCase(); var ps = S.r.products || [];
    for (var i = 0; i < ps.length; i++) { var pid = String(ps[i].id).toLowerCase(); if (pid === id || (id.length >= 8 && id.length < 36 && pid.indexOf(id) === 0)) return ps[i]; }
    return null;
  }
  function imgUrl(p) { return p && p.image_path ? S.t + encodeURI(p.image_path) : ''; }
  function setUrl(id) {
    try { var u = new URL(location.href); if (id) u.searchParams.set('pr', id); else u.searchParams.delete('pr'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); } catch (e) {}
  }
  function priceHtml(p) {
    var v = mode === 'public' ? (pub && pub.price != null ? Number(pub.price) : null) : S.Q(p.id);
    if (v == null) { var hint = mode === 'public' ? T('سجّل دخول عشان تشوف السعر', 'Sign in to see the price', 'Inicia sesión para ver el precio') : (S.r.gm && S.r.gm.level < 2 ? S.L('regSee') : S.L('soon')); return '<div class="pdp-price" style="font-size:15px">' + esc(hint) + '</div>'; }
    return '<div class="pdp-price">' + S.q(v) + '<small>' + esc(S.L('cur')) + '</small></div>';
  }
  function tags(p) {
    var a = [];
    if (p.category) a.push(p.category);
    else if (p.category_id && S.r.cats) { for (var i = 0; i < S.r.cats.length; i++) if (S.r.cats[i].id === p.category_id) a.push(S.M(S.r.cats[i], 'name')); }
    if (p.size_label) a.push(p.size_label);
    if (p.manufacturer) a.push(p.manufacturer);
    if (p.origin) a.push(T('المنشأ: ', 'Origin: ', 'Origen: ') + p.origin);
    var av = p.availability;
    if (av && av !== 'available') a.push(av === 'short' ? S.L('limited') : av === 'soon' ? T('قريبًا', 'Coming soon', 'Próximamente') : String(av).replace(/^x:/, ''));
    return a.length ? '<div class="pdtags">' + a.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' : '';
  }
  function actHtml(p) {
    if (mode === 'local' && S.r.buyer) {
      if (p.availability === 'soon') return '<button class="btn" type="button" disabled>' + T('قريبًا', 'Coming soon', 'Próximamente') + '</button>';
      var n = S.r.cart.get(p.id) || 0;
      if (S.Q(p.id) == null) return '';
      return n > 0 ? '<div class="pdq"><button class="btn" type="button" data-pdq="dec">−</button><b>' + n + '</b><button class="btn gold" type="button" data-pdq="inc">+</button></div><div class="mute" style="text-align:center;font-size:12px">' + T('في السلة', 'In cart', 'En el carrito') + '</div>'
        : '<button class="btn gold" type="button" data-pdq="add" style="width:100%">' + T('أضف للسلة', 'Add to cart', 'Añadir') + '</button>';
    }
    if (S.r.user && !S.r.buyer) return '<div class="mute" style="text-align:center">' + T('حسابك لسه بيتراجع من التاجر. هتقدر تطلب أول ما يتفعّل.', 'Your account is pending approval.', 'Tu cuenta está pendiente.') + '</div>';
    return '<button class="btn gold" type="button" data-pdq="reg" style="width:100%">' + T('سجّل دخول عشان تطلب', 'Sign in to order', 'Inicia sesión para pedir') + '</button>';
  }
  function related(p) {
    if (mode !== 'local') return '';
    var ps = (S.r.products || []).filter(function (x) { return x.id !== p.id && x.category_id && x.category_id === p.category_id; }).slice(0, 8);
    if (!ps.length) return '';
    return '<h3 style="margin:12px 0 4px;font-size:14px">' + T('منتجات مشابهة', 'Related', 'Relacionados') + '</h3><div class="pdrel">' + ps.map(function (x) {
      var pr = S.Q(x.id); return '<button type="button" data-pdr="' + esc(x.id) + '"><b>' + esc(S.M(x, 'name')) + '</b><br>' + (pr != null ? S.q(pr) + ' ' + esc(S.L('cur')) : '') + '</button>';
    }).join('') + '</div>';
  }
  /* Z.10.29.14: فيديو المنتج في صفحة التفاصيل + زر ▶ على الكارت بالمشغّل الموحّد ShrEmbed (كل المنصات، وللي ما ينفعش يتضمّن: «افتح في تبويب جديد») */
  function vidHtml(p, name) {
    try { if (!p || !p.video_url || !window.ShrEmbed || (S.G && !S.G('product_video'))) return ''; var h = ShrEmbed.html(p.video_url, { title: name }); return h ? '<div class="pdvid" style="margin:8px 0">' + h + '</div>' : ''; } catch (e) { return ''; }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-vid]'); if (!b || !window.ShrEmbed) return;
    var p = find(b.getAttribute('data-vid')); if (!p || !p.video_url) return;
    e.preventDefault(); e.stopPropagation(); try { ShrEmbed.play(p.video_url, S.M(p, 'name')); } catch (x) { window.open(p.video_url, '_blank', 'noopener'); }
  }, true);
  function render() {
    var p = cur; if (!p) return;
    var w = document.getElementById('pdSheet');
    if (!w) { w = document.createElement('div'); w.id = 'pdSheet'; w.className = 'sheet'; w.style.zIndex = '60'; document.body.appendChild(w); w.onclick = onClick; }
    var im = imgUrl(p), name = S.M(p, 'name'), desc = S.M(p, 'description') || '';
    var store = mode === 'public' && pub ? ((S.lang() === 'en' && pub.store_en) || pub.store) : '';
    w.innerHTML = '<div class="panel pdp" role="dialog" aria-modal="true"><div class="sh-head"><h2>' + esc(name) + '</h2><button class="ghost" type="button" data-pdx>' + esc(T('إغلاق', 'Close', 'Cerrar')) + '</button></div>' +
      (store ? '<div class="mute" style="font-size:12px">' + esc(store) + '</div>' : '') +
      (im ? '<img class="pdimg" alt="" src="' + esc(im) + '">' : (window.__shrPh ? window.__shrPh(p, 'pdimg pdph') : '')) +
      vidHtml(p, name) + priceHtml(p) + tags(p) + (desc ? '<div class="pddesc">' + esc(desc) + '</div>' : '') + '<div id="pdAct">' + actHtml(p) + '</div>' +
      '<div id="pdRv"></div><div class="pdacts"><button class="btn" type="button" data-pds>🔗 ' + T('شارك المنتج', 'Share', 'Compartir') + '</button></div>' + related(p) + '</div>';
    rvLoad(p);
  }
  /* Z.10.29.18 (ش-85): تقييمات ومراجعات: بعد الاستلام بس، وللتاجر رد */
  function stars(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
  function rvLoad(p) {
    try {
      var box = document.getElementById('pdRv'); if (!box || mode !== 'local' || !S.r.tenant || S.G('reviews') === false) return;
      S.a.rpc('reviews_public', { p_tenant: S.r.tenant.id, p_product: p.id }).then(function (res) {
        var l = (res && res.data) || []; box = document.getElementById('pdRv'); if (!box || !cur || cur.id !== p.id) return;
        var avg = l.length ? Math.round(10 * l.reduce(function (a, x) { return a + x.stars; }, 0) / l.length) / 10 : 0;
        var h = '<h3 style="margin:12px 0 4px;font-size:14px">' + T('التقييمات', 'Reviews', 'Reseñas') + (l.length ? ' — ' + avg + ' ★ (' + l.length + ')' : '') + '</h3>';
        h += l.map(function (x) { return '<div style="padding:6px 0;border-bottom:1px dashed var(--line,#27304a)"><span style="color:var(--gold,#d4af37)">' + stars(x.stars) + '</span> <small class="mute">' + esc(x.who || '') + '</small>' + (x.comment ? '<div>' + esc(x.comment) + '</div>' : '') + (x.reply ? '<div class="mute" style="font-size:12px">↳ ' + T('رد التاجر: ', 'Reply: ', 'Respuesta: ') + esc(x.reply) + '</div>' : '') + '</div>'; }).join('');
        if (S.r.buyer) h += '<div style="margin-top:8px"><select id="pdRvS"><option value="5">★★★★★</option><option value="4">★★★★</option><option value="3">★★★</option><option value="2">★★</option><option value="1">★</option></select> <input id="pdRvC" maxlength="500" placeholder="' + esc(T('رأيك في المنتج (اختياري)', 'Your review (optional)', 'Tu opinión (opcional)')) + '" style="width:100%;margin:6px 0"><button class="btn" type="button" data-rvgo>' + T('أرسل تقييمك', 'Submit review', 'Enviar') + '</button></div>';
        box.innerHTML = h;
      }, function () {});
    } catch (e) {}
  }
  function rvSend() {
    var st = Number((document.getElementById('pdRvS') || {}).value) || 5, cm = (document.getElementById('pdRvC') || {}).value || '', p = cur; if (!p) return;
    S.a.rpc('review_submit', { p_tenant: S.r.tenant.id, p_product: p.id, p_stars: st, p_comment: cm }).then(function (res) {
      if (res && res.error) { var m = res.error.message || ''; S.D(/not_purchased/.test(m) ? T('تقدر تقيّم بعد ما تستلم المنتج.', 'You can review after delivery.', 'Puedes opinar tras la entrega.') : /not_a_buyer/.test(m) ? T('سجّل دخول كزبون الأول.', 'Sign in as a buyer.', 'Inicia sesión.') : T('تعذّر الإرسال.', 'Failed.', 'Error.')); return; }
      S.D(T('شكرًا على تقييمك ✓', 'Thanks ✓', 'Gracias ✓')); rvLoad(p);
    }, function () {});
  }
  function open(p, m, pd) { cur = p; mode = m || 'local'; pub = pd || null; css(); render(); setUrl(p.id); try { document.body.style.overflow = 'hidden'; } catch (e) {} }
  function close() {
    var w = document.getElementById('pdSheet'); if (w) w.remove(); cur = null; setUrl(null);
    try { document.body.style.overflow = ''; } catch (e) {}
  }
  function share() {
    if (!cur || !window.ShrShare) return;
    var p = cur, name = S.M(p, 'name'), pr = mode === 'public' ? (pub && pub.price != null ? Number(pub.price) : null) : S.Q(p.id);
    var store = mode === 'public' && pub ? pub.store : (S.r.tenant && S.r.tenant.name) || '';
    var text = '🛒 ' + name + (pr != null ? '\n' + S.q(pr) + ' ' + S.L('cur') : '') + (store ? '\n' + store : '');
    ShrShare.open({ heading: T('شارك المنتج', 'Share product', 'Compartir'), title: name, text: text, mk: function (src) { return ShrShare.productLink(S.ue, p.id, { src: src }); } });
  }
  function onClick(e) {
    var t = e.target;
    if (t === document.getElementById('pdSheet') || t.closest('[data-pdx]')) return close();
    if (t.closest('[data-pds]')) return share();
    if (t.closest('[data-rvgo]')) return rvSend();
    var rel = t.closest('[data-pdr]'); if (rel) { var q = find(rel.getAttribute('data-pdr')); if (q) { cur = q; mode = 'local'; render(); setUrl(q.id); var pn = document.querySelector('#pdSheet .panel'); if (pn) pn.scrollTop = 0; } return; }
    var a = t.closest('[data-pdq]'); if (!a || !cur) return;
    var k = a.getAttribute('data-pdq'), id = cur.id;
    if (k === 'reg') { close(); try { S.ve('signup'); } catch (e2) {} return; }
    var n = S.r.cart.get(id) || 0;
    if (k === 'add') { S.mt(id, S.V(id)); S.D(T('اتضاف للسلة ✓', 'Added to cart ✓', 'Añadido ✓')); }
    else if (k === 'inc') S.mt(id, n + 1);
    else if (k === 'dec') S.mt(id, Math.max(0, n - 1));
    var box = document.getElementById('pdAct'); if (box && cur) box.innerHTML = actHtml(cur);
  }
  function enabled() { try { return S && S.G('product_pages') !== false; } catch (e) { return true; } }
  function boot() {
    S = window.SHR_PD; if (!S) return setTimeout(boot, 200);
    css();
    document.addEventListener('click', function (e) {
      if (!enabled()) return;
      var t = e.target; if (!t || !t.closest) return;
      var row = t.closest('[data-row]'); if (!row || !row.classList.contains('item')) return;
      if (t.closest('.ctl,select,button,a,input,[data-fav],[data-rate],[data-notify]')) return;
      if (!t.closest('.thumb,.name,.meta')) return;
      var p = find(row.getAttribute('data-row')); if (p) { e.preventDefault(); open(p, 'local'); }
    }, false);
    var want = ''; try { want = new URLSearchParams(location.search).get('pr') || ''; } catch (e) {}
    if (!want) return;
    /* Z.10.29.19 (ش-94): لو pr مش id (يعني slug) نحلّه بـproduct_by_slug الأول */
    if (!/^[0-9a-f-]{8,36}$/i.test(want)) {
      var slugWant = want, tr0 = 0, iv0 = setInterval(function () {
        tr0++; var tn = S.r && S.r.tenant;
        if (tn && tn.id) { clearInterval(iv0); S.a.rpc('product_by_slug', { p_tenant: tn.id, p_slug: slugWant }).then(function (x) { if (x && x.data) { want = x.data; start(); } else setUrl(null); }, function () {}); }
        else if (tr0 > 60) clearInterval(iv0);
      }, 250);
      return;
    }
    start();
    function start() {
    var tries = 0, iv = setInterval(function () {
      tries++;
      if (deepDone) return clearInterval(iv);
      var p = S.r.products && S.r.products.length ? find(want) : null;
      if (p) { deepDone = true; clearInterval(iv); open(p, 'local'); return; }
      if ((S.r.tenant && tries >= 10) || tries >= 40) {
        deepDone = true; clearInterval(iv);
        try {
          S.a.rpc('product_public', { p_slug: S.ue, p_product: want }).then(function (res) {
            var d = res && res.data; if (!d || !d.product) { setUrl(null); return; }
            var again = S.r.products && S.r.products.length ? find(want) : null;
            if (again) open(again, 'local'); else open(d.product, 'public', d);
          }, function () {});
        } catch (e) {}
      }
    }, 400);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.ShrPD = { open: function (id) { var p = find(id); if (p) open(p, 'local'); }, close: close };
})();
