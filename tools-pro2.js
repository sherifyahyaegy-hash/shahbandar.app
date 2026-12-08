/* Z.10.29.19 — أدوات التاجر (ش-78 استيراد بالصورة، ش-94 لينك المنتج بالاسم وشارت الزيارات، ش-91 مواد المسوّقين، ش-71 إثبات الدفع).
   بيتحمّل بعد tools-pro.js في tools-plus.html وبيلفّ proCards/proInit. بيستخدم SB وT من الصفحة. */
(function () {
  'use strict';
  var W = window, U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ID(i) { return document.getElementById(i); }
  function ok(k) { try { return W.FS ? W.FS(k) : true; } catch (e) { return true; } }
  function tid() { return T && T.id; }
  async function R(fn, args) { var r = await SB.rpc(fn, args); if (r.error) throw r.error; return r.data; }
  function fail(e) { alert('حصلت مشكلة: ' + ((e && e.message) || e)); }
  function base() { return String((W.SHR_SITE && W.SHR_SITE.BASE) || location.origin).replace(/\/+$/, ''); }
  function wa(p, t) { var d = String(p || '').replace(/\D/g, ''); if (d.indexOf('0') === 0) d = '20' + d.slice(1); else if (d.length === 10) d = '20' + d; return 'https://wa.me/' + d + '?text=' + encodeURIComponent(t); }
  var IMP = [];

  var prevCards = W.proCards;
  W.proCards = function () {
    var h = '';
    try { h = prevCards ? prevCards() : ''; } catch (e) { h = ''; }
    var add = '';
    if (ok('img_import')) add += '<div class="card" id="iiBox"><h2>📷 استيراد منتجات بالصورة</h2><div class="mut">صوّر فاتورة مورّد أو قايمة أسعار أو ورقة بخط اليد، والذكاء الاصطناعي بيقرأ المنتجات. راجعها وعدّلها قبل ما تتضاف (مفيش حاجة بتتضاف من غير تأكيدك).</div><div class="row"><input type="file" id="iiF" accept="image/*" capture="environment"><button class="p" id="iiGo">قراءة الصورة</button></div><div id="iiOut" class="mut"></div></div>';
    if (ok('product_slug')) add += '<div class="card" id="psBox"><h2>🔗 لينك المنتج بالاسم + زيارات</h2><div class="mut">اكتب اسم قصير بالإنجليزي لكل منتج (مثال: <b dir="ltr">omo-3kg</b>) وهتاخد لينك سهل يتشارك. اضغط 📈 تشوف زيارات آخر 30 يوم.</div><div id="psList">…</div></div>';
    if (ok('aff_materials') && ok('affiliate_products')) add += '<div class="card" id="amBox"><h2>📣 رسائل وبنرات للمسوّقين</h2><div class="mut">اكتب رسالة جاهزة أو بنر لمسوّقيك، بتظهر لكل مسوّق منضم في تبويب «أدواتي» وبيوصله إشعار.</div><div class="row"><select id="amK"><option value="message">رسالة</option><option value="banner">بنر (صورة)</option></select><input id="amT" placeholder="العنوان" maxlength="80"></div><div class="row"><textarea id="amB" rows="3" placeholder="نص الرسالة (استخدم {link} مكان لينك المسوّق)" maxlength="800" style="width:100%"></textarea></div><div class="row"><input id="amI" placeholder="رابط صورة البنر (اختياري، https://)" dir="ltr" style="flex:1"><label><input type="checkbox" id="amP"> مثبّتة</label><button class="p" id="amAdd">+ انشر</button></div><div id="amList">…</div></div>';
    if (ok('pay_proof')) add += '<div class="card" id="ppBox"><h2>🧾 إثباتات الدفع</h2><div class="mut">الزبون بيبعت رقم العملية (فودافون كاش / إنستاباي). أكّد أو ارفض.</div><div id="ppList">…</div></div>';
    return add + h;
  };
  var prevInit = W.proInit;
  W.proInit = function () {
    try { prevInit && prevInit(); } catch (e) { console.warn(e); }
    if (ID('psList')) loadPS(); if (ID('amList')) loadAM(); if (ID('ppList')) loadPP();
  };

  /* ---------- ش-78 استيراد بالصورة ---------- */
  function shrink(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onerror = function () { rej(new Error('read')); };
      fr.onload = function () {
        var im = new Image();
        im.onerror = function () { rej(new Error('img')); };
        im.onload = function () {
          var M = 1700, w = im.width, h = im.height, s = Math.min(1, M / Math.max(w, h));
          var c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.82).split(',')[1]);
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  async function iiRead() {
    var f = ID('iiF').files[0], out = ID('iiOut'); if (!f) return alert('اختار صورة الأول.');
    out.textContent = '⏳ بنقرأ الصورة…';
    try {
      var b64 = await shrink(f), ses = (await SB.auth.getSession()).data.session; if (!ses) throw new Error('سجّل دخول تاني');
      var r = await fetch(U + '/functions/v1/img-import', { method: 'POST', headers: { 'Content-Type': 'application/json', 'apikey': K, 'Authorization': 'Bearer ' + ses.access_token }, body: JSON.stringify({ tenant: tid(), image: b64, mime: 'image/jpeg' }) });
      var d = await r.json();
      if (!d.ok) { out.textContent = { off: 'الميزة مقفولة لحسابك.', daily_limit: 'وصلت للحد اليومي (30 صورة). جرّب بكرة.', not_allowed: 'مش مسموح.', read: 'مقدرناش نقرا الصورة. جرّب صورة أوضح.', nokey: 'الذكاء الاصطناعي مش متاح دلوقتي.' }[d.why] || 'مقدرناش نقرا الصورة (' + (d.why || r.status) + ').'; return; }
      IMP = d.items || [];
      if (!IMP.length) { out.textContent = 'مالقيناش منتجات في الصورة.'; return; }
      iiDraw();
    } catch (e) { out.textContent = 'حصلت مشكلة: ' + ((e && e.message) || e); }
  }
  function iiDraw() {
    var out = ID('iiOut');
    out.innerHTML = '<div style="margin:6px 0">لقينا <b>' + IMP.length + '</b> منتج. عدّل واختار اللي عايزه:</div>'
      + '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><tr><th></th><th>الاسم</th><th>السعر</th><th>الوحدة</th><th>باركود</th><th>الكمية</th></tr>'
      + IMP.map(function (x, i) { return '<tr><td><input type="checkbox" data-ii="' + i + '" checked></td><td><input data-f="name" data-i="' + i + '" value="' + E(x.name) + '" style="min-width:150px"></td><td><input data-f="price" data-i="' + i + '" value="' + (x.price == null ? '' : E(x.price)) + '" inputmode="decimal" style="width:70px"></td><td><input data-f="unit" data-i="' + i + '" value="' + E(x.unit) + '" style="width:70px"></td><td><input data-f="barcode" data-i="' + i + '" value="' + E(x.barcode) + '" dir="ltr" style="width:110px"></td><td><input data-f="qty" data-i="' + i + '" value="' + E(x.qty) + '" inputmode="decimal" style="width:60px"></td></tr>'; }).join('')
      + '</table></div><div class="row" style="margin-top:8px"><label>السعر يتحط على: </label><label><input type="checkbox" class="iiL" value="consumer" checked> مستهلك</label><label><input type="checkbox" class="iiL" value="retail" checked> قطاعي</label><label><input type="checkbox" class="iiL" value="wholesale"> جملة</label><label><input type="checkbox" class="iiL" value="distributor"> موزّع</label></div>'
      + '<div class="row"><label><input type="checkbox" id="iiQ"> اضبط المخزون بالكمية المكتوبة</label><button class="p" id="iiSave">✅ أضف المحدد</button></div><div id="iiRes"></div>';
  }
  async function iiSave() {
    var res = ID('iiRes'), lv = [].map.call(document.querySelectorAll('.iiL:checked'), function (x) { return x.value; }), useQ = ID('iiQ').checked, added = 0, skipped = [], errs = [];
    var rows = [].filter.call(document.querySelectorAll('[data-ii]'), function (x) { return x.checked; }).map(function (x) { return +x.dataset.ii; });
    if (!rows.length) return alert('اختار منتج واحد على الأقل.');
    res.textContent = '⏳ بنضيف…';
    for (var k = 0; k < rows.length; k++) {
      var i = rows[k], g = function (f) { var el = document.querySelector('[data-f="' + f + '"][data-i="' + i + '"]'); return el ? el.value.trim() : ''; };
      var name = g('name'), price = g('price') === '' ? null : Number(g('price')), bc = g('barcode').replace(/\D/g, ''), unit = g('unit'), qty = Number(g('qty'));
      if (!name) continue;
      try {
        if (bc) { var ex = await SB.from('products').select('id').eq('tenant_id', tid()).eq('barcode', bc).limit(1); if (ex.data && ex.data.length) { skipped.push(name + ' (باركود موجود)'); continue; } }
        var row = { tenant_id: tid(), name_ar: name, is_active: true }; if (unit) row.unit = unit; if (bc) row.barcode = bc; if (useQ && isFinite(qty)) row.stock_qty = qty;
        var ins = await SB.from('products').insert(row).select('id').single(); if (ins.error) throw ins.error;
        if (price != null && isFinite(price) && lv.length) { var pr = await SB.from('product_prices').insert(lv.map(function (l) { return { product_id: ins.data.id, tenant_id: tid(), level: l, price: price }; })); if (pr.error) throw pr.error; }
        added++;
      } catch (e) { errs.push(name + ': ' + ((e && e.message) || e)); if (/limit|plan|max/i.test((e && e.message) || '')) break; }
    }
    res.innerHTML = '<div class="ok">✔ اتضاف ' + added + ' منتج.</div>' + (skipped.length ? '<div class="mut">اتخطّينا: ' + skipped.map(E).join('، ') + '</div>' : '') + (errs.length ? '<div class="bad">أخطاء: ' + errs.map(E).join('<br>') + '</div>' : '');
    if (added) { IMP = []; loadPS(); }
  }

  /* ---------- ش-94 slug + شارت ---------- */
  async function loadPS() {
    var B = ID('psList'); if (!B) return;
    try {
      var l = await R('products_slugs', { p_tenant: tid() });
      B.innerHTML = '<div class="row"><input id="psQ" placeholder="ابحث عن منتج…" style="flex:1"></div><div id="psRows">' + psRows(l, '') + '</div>';
      B._l = l;
    } catch (e) { B.textContent = 'مش متاح دلوقتي'; }
  }
  function psRows(l, q) {
    var f = l.filter(function (p) { return !q || String(p.name || '').indexOf(q) >= 0; }).slice(0, 60);
    return f.map(function (p) {
      var lk = p.slug ? base() + '/s/' + encodeURIComponent(T.slug) + '/' + p.slug : '';
      return '<div style="padding:6px 0;border-bottom:1px dashed var(--line)"><b>' + E(p.name) + '</b> <span class="mut">· ' + (p.visits || 0) + ' زيارة (30 يوم)</span><div class="row"><input data-sl="' + p.id + '" value="' + E(p.slug || '') + '" placeholder="slug-انجليزي" dir="ltr" maxlength="40" style="flex:1"><button data-pss="' + p.id + '">حفظ</button><button data-psc="' + p.id + '">📈</button>' + (lk ? '<button data-pcp="' + E(lk) + '">📋 انسخ</button>' : '') + '</div><div id="psch-' + p.id + '"></div></div>';
    }).join('') || '<div class="mut">مفيش منتجات.</div>';
  }
  function chart(d) {
    var a = d.days || [], mx = Math.max(1, Math.max.apply(null, a.map(function (x) { return x.n; }))), w = 300, h = 70, bw = w / Math.max(1, a.length);
    var bars = a.map(function (x, i) { var bh = Math.round(x.n / mx * (h - 6)); return '<rect x="' + (i * bw + 1).toFixed(1) + '" y="' + (h - bh) + '" width="' + Math.max(1, bw - 2).toFixed(1) + '" height="' + bh + '" rx="2" fill="#d4af37"><title>' + E(x.d) + ': ' + x.n + '</title></rect>'; }).join('');
    var tot = a.reduce(function (s, x) { return s + x.n; }, 0), src = Object.keys(d.by_src || {}).map(function (k) { return E(k) + ' ' + d.by_src[k]; }).join(' · ') || '—';
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" role="img" aria-label="زيارات المنتج">' + bars + '</svg><div class="mut">إجمالي ' + tot + ' زيارة · ' + (d.orders || 0) + ' طلب · المصادر: ' + src + '</div>';
  }

  /* ---------- ش-91 مواد المسوّقين ---------- */
  async function loadAM() {
    var B = ID('amList'); if (!B) return;
    try {
      var l = await R('aff_mat_list', { p_tenant: tid() });
      B.innerHTML = l.length ? l.map(function (m) { return '<div style="padding:6px 0;border-bottom:1px dashed var(--line)">' + (m.pinned ? '📌 ' : '') + (m.kind === 'banner' ? '🖼 ' : '💬 ') + '<b>' + E(m.title) + '</b><div class="mut" style="white-space:pre-wrap">' + E(m.body || '') + '</div>' + (m.image ? '<div class="mut" dir="ltr">' + E(m.image) + '</div>' : '') + '<button data-amd="' + m.id + '">🗑 احذف</button></div>'; }).join('') : '<div class="mut">لسه مفيش مواد.</div>';
    } catch (e) { B.textContent = 'مش متاح دلوقتي'; }
  }
  /* ---------- ش-71 إثبات الدفع ---------- */
  async function loadPP() {
    var B = ID('ppList'); if (!B) return;
    try {
      var l = await R('pay_proofs_list', { p_tenant: tid() });
      var nm = { proof: '🟡 مستني تأكيد', paid: '🟢 مدفوع', rejected: '🔴 مرفوض' };
      B.innerHTML = l.length ? l.map(function (o) { return '<div style="padding:6px 0;border-bottom:1px dashed var(--line)"><b>#' + E(o.ref) + '</b> · ' + E(o.total) + ' ج · ' + E(o.method || '') + ' · ' + (nm[o.st] || '') + '<div class="mut">' + E(o.buyer || '') + ' ' + E(o.phone || '') + '<br>رقم العملية: <b dir="ltr">' + E(o.pay_ref || '') + '</b></div><div class="row">' + (o.st !== 'paid' ? '<button data-pps="' + o.id + '" data-v="paid">✅ استلمت الفلوس</button>' : '') + (o.st === 'proof' ? '<button data-pps="' + o.id + '" data-v="rejected">❌ مش وصلت</button>' : '') + (o.phone ? '<a target="_blank" rel="noopener" href="' + wa(o.phone, 'بخصوص طلبك #' + o.ref + ' — رقم العملية ' + (o.pay_ref || '')) + '">واتساب</a>' : '') + '</div></div>'; }).join('') : '<div class="mut">مفيش إثباتات دفع جديدة.</div>';
    } catch (e) { B.textContent = 'مش متاح دلوقتي'; }
  }

  document.addEventListener('input', function (ev) { if (ev.target && ev.target.id === 'psQ') { var B = ID('psList'); if (B && B._l) ID('psRows').innerHTML = psRows(B._l, ev.target.value.trim()); } });
  document.addEventListener('click', async function (ev) {
    var b = ev.target.closest && ev.target.closest('button'); if (!b) return;
    try {
      if (b.id === 'iiGo') return iiRead();
      if (b.id === 'iiSave') return iiSave();
      if (b.dataset.pss) { var inp = document.querySelector('[data-sl="' + b.dataset.pss + '"]'), r = await R('product_slug_set', { p_tenant: tid(), p_product: b.dataset.pss, p_slug: inp.value }); if (!r.ok) return alert({ bad_format: 'الاسم لازم حروف إنجليزية صغيرة وأرقام وشرطة (3 حروف على الأقل).', hex_like: 'الاسم ده شبه رقم تعريف. زوّد حرف مش a-f أو كلمة.', taken: 'الاسم ده مستخدم لمنتج تاني.' }[r.why] || 'مقدرناش نحفظ.'); b.textContent = '✔'; return loadPS(); }
      if (b.dataset.psc) { var bx = ID('psch-' + b.dataset.psc); if (bx.innerHTML) { bx.innerHTML = ''; return; } bx.innerHTML = '…'; bx.innerHTML = chart(await R('product_visits_chart2', { p_tenant: tid(), p_product: b.dataset.psc, p_days: 30 })); return; }
      if (b.dataset.pcp) { try { await navigator.clipboard.writeText(b.dataset.pcp); b.textContent = '✔ اتنسخ'; } catch (e) { prompt('انسخ اللينك:', b.dataset.pcp); } return; }
      if (b.id === 'amAdd') { if (ID('amT').value.trim().length < 2) return alert('اكتب العنوان.'); var im = ID('amI').value.trim(); if (im && !/^https:\/\//i.test(im)) return alert('رابط الصورة لازم يبدأ بـ https://'); await R('aff_mat_save', { p_tenant: tid(), p_id: null, p_kind: ID('amK').value, p_title: ID('amT').value, p_body: ID('amB').value, p_image: im, p_product: null, p_pinned: ID('amP').checked, p_active: true }); ID('amT').value = ''; ID('amB').value = ''; ID('amI').value = ''; return loadAM(); }
      if (b.dataset.amd) { if (!confirm('تحذف المادة دي؟')) return; await R('aff_mat_del', { p_tenant: tid(), p_id: b.dataset.amd }); return loadAM(); }
      if (b.dataset.pps) { await R('pay_status_set', { p_tenant: tid(), p_order: b.dataset.pps, p_status: b.dataset.v }); return loadPP(); }
    } catch (e) { fail(e); }
  });
})();
