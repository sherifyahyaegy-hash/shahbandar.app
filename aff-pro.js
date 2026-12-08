/* aff-pro.js — Z.10.29.19: تبويب «🧰 أدواتي» في تطبيق مسوّق المنتجات.
   ش-79 أدوات (باني لينك، حاسبة عمولة، قوالب، هدف) | ش-91 رسائل وبنرات من التجار | ش-92 تحويل دقيق | ش-93 بانر بصورة المنتج | ش-145 إشعارات خارج التطبيق.
   بيتحمّل بعد aff-app.js وبيستخدم window.ShrAF (rpc, tok). */
(function () {
  'use strict';
  var IMG = 'https://wmrcjzakirjxudtovkfh.supabase.co/storage/v1/object/public/product-images/';
  var SRC = [['whatsapp', 'واتساب'], ['facebook', 'فيسبوك'], ['telegram', 'تيليجرام'], ['instagram', 'إنستجرام'], ['tiktok', 'تيك توك'], ['sms', 'رسالة'], ['group', 'جروب'], ['other', 'تاني']];
  var BUILTIN = [
    { id: 'b1', title: 'عرض مباشر', body: '🛒 {product} من {store}\nالسعر: {price} ج\nاطلب من هنا 👇\n{link}' },
    { id: 'b2', title: 'كود خصم', body: '🔥 اطلب من {store} واستخدم كود {code} (لو فيه خصم مفعّل)\n{link}' },
    { id: 'b3', title: 'تشويق', body: 'لسه بتدوّر على {product}؟ متوفر دلوقتي عند {store} 👇\n{link}' },
    { id: 'b4', title: 'للجروبات', body: 'يا جماعة، {store} عنده {product}. اللينك فيه كل الأسعار والطلب بسهولة:\n{link}' }
  ];
  var D = null, BOX = null, CACHE = {}, TPL = null, MAT = null, CONV = null, convDays = 30, CUR = {};
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fm(n) { return String(Math.round((Number(n) || 0) * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function rpc(f, a) { return window.ShrAF.rpc(f, a); }
  function tok() { return window.ShrAF.tok(); }
  function toast(m) { if (window.ShrShare) ShrShare.toast(m); }
  function act() { return (D.enrolls || []).filter(function (e) { return e.status === 'active' && e.program_on; }); }
  function fill(t, v) { return String(t).replace(/\{(store|code|link|product|price)\}/g, function (_, k) { return v[k] == null ? '' : v[k]; }); }
  function storeUrl(e, src) { return ShrShare.shortLink(ShrShare.storeLink(e.slug, { aff: e.code, src: src || 'share' })); }
  function prodUrl(e, pid, src) { return ShrShare.shortLink(ShrShare.productLink(e.slug, pid, { aff: e.code, src: src || 'share' })); }
  function products(slug) {
    if (CACHE[slug]) return Promise.resolve(CACHE[slug]);
    return rpc('aff_products', { p_slug: slug }).then(function (l) { CACHE[slug] = Array.isArray(l) ? l : []; return CACHE[slug]; }).catch(function () { return []; });
  }
  function enrollOpts(sel) { return act().map(function (e) { return '<option value="' + esc(e.slug) + '"' + (sel === e.slug ? ' selected' : '') + '>' + esc(e.name) + '</option>'; }).join(''); }
  function byslug(s) { return act().filter(function (e) { return e.slug === s; })[0]; }

  function mount(box, d) {
    D = d; BOX = box;
    var h = '';
    if (!act().length) { box.innerHTML = '<div class="afc mu">انضم لتاجر الأول من «🏪 التجار» وبعدها هتلاقي أدواتك هنا.</div>' + pushCard(); bindPush(); return; }
    h += '<div class="afc"><h3 style="margin-top:0">📊 تحويل لينكاتك (دقيق)</h3><div class="afr"><select id="apDays"><option value="7">7 أيام</option><option value="30" selected>30 يوم</option><option value="90">90 يوم</option></select></div><div id="apConv" class="mu">⏳</div></div>';
    h += '<div class="afc"><h3 style="margin-top:0">🔗 باني اللينكات</h3><div class="afr"><select id="apS">' + enrollOpts(CUR.s) + '</select><select id="apP"><option value="">المتجر كله</option></select><select id="apC">' + SRC.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></div><input class="afl" id="apL" readonly dir="ltr"><div class="afr"><button class="btn" type="button" data-ap="copy">📋 انسخ</button><button class="btn" type="button" data-ap="share">📤 شارك</button><button class="btn" type="button" data-ap="qr">▦ QR</button><button class="btn" type="button" data-ap="ban">🖼 بانر المنتج</button></div><div class="mu">اختار المنتج عشان لينكه يفتح صفحته مباشرة. كل مصدر بيتسجّل لوحده في «تحويل لينكاتك».</div></div>';
    h += '<div class="afc"><h3 style="margin-top:0">🧮 حاسبة العمولة</h3><div class="afr"><input id="kPr" type="number" inputmode="decimal" placeholder="سعر القطعة" style="width:110px"><input id="kQ" type="number" inputmode="numeric" placeholder="العدد" value="10" style="width:80px"><input id="kPc" type="number" inputmode="decimal" placeholder="نسبتك %" style="width:90px"></div><div id="kOut" class="mu"></div></div>';
    h += '<div class="afc"><h3 style="margin-top:0">🎯 هدفي الشهري</h3><div class="afr"><input id="gT" type="number" inputmode="decimal" placeholder="هدف العمولة (ج)" style="width:150px"><button class="btn" type="button" data-ap="goal">حفظ</button></div><div id="gOut"></div></div>';
    h += '<div class="afc"><h3 style="margin-top:0">✍️ قوالب الرسائل</h3><div id="apTpl" class="mu">⏳</div></div>';
    h += '<div class="afc"><h3 style="margin-top:0">📣 من التجار</h3><div id="apMat" class="mu">⏳</div></div>';
    h += pushCard();
    box.innerHTML = h;
    bindPush(); loadConv(); drawGoal(); refreshProducts(); loadTpl(); loadMat(); calc();
  }
  function curSel() { var s = $('apS'); return s ? byslug(s.value) : null; }
  function refreshProducts() {
    var e = curSel(); if (!e) return; CUR.s = e.slug;
    var sel = $('apP'); sel.innerHTML = '<option value="">المتجر كله</option>';
    var pc = $('kPc'); if (pc && !pc.value) pc.value = e.pct;
    products(e.slug).then(function (l) { if (!$('apP') || curSel() !== e) return; $('apP').innerHTML = '<option value="">المتجر كله</option>' + l.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + (p.price != null ? ' — ' + fm(p.price) + ' ج' : '') + '</option>'; }).join(''); mkLink(); });
    mkLink();
  }
  function cur() {
    var e = curSel(), pid = $('apP') && $('apP').value, src = $('apC') && $('apC').value || 'share', p = null;
    if (e && pid && CACHE[e.slug]) p = CACHE[e.slug].filter(function (x) { return String(x.id) === pid; })[0] || null;
    return { e: e, pid: pid, src: src, p: p };
  }
  function mkLink() {
    var c = cur(); if (!c.e || !window.ShrShare) return ''; var u = c.pid ? prodUrl(c.e, c.pid, c.src) : storeUrl(c.e, c.src);
    if ($('apL')) $('apL').value = u; return u;
  }
  function vars(c, u) { return { store: c.e.name, code: c.e.code, link: u, product: c.p ? c.p.name : 'منتجاتهم', price: c.p && c.p.price != null ? fm(c.p.price) : '' }; }
  function calc() {
    var pr = Number(($('kPr') || {}).value), q = Number(($('kQ') || {}).value) || 0, pc = Number(($('kPc') || {}).value) || 0, o = $('kOut'); if (!o) return;
    if (!(pr > 0)) { o.textContent = 'اكتب سعر القطعة وهتشوف عمولتك.'; return; }
    o.innerHTML = 'عمولة القطعة ≈ <b>' + fm(pr * pc / 100) + ' ج</b> · لـ ' + q + ' قطعة ≈ <b>' + fm(pr * pc / 100 * q) + ' ج</b> <span class="mu">(تقديري، الفعلي بعد التسليم والمراجعة)</span>';
  }
  function drawGoal() {
    var g = 0; try { g = Number(localStorage.getItem('shr_af_goal')) || 0; } catch (e) {}
    var T = D.totals || {}, mon = 0, now = new Date(), ym = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    (D.daily || []).forEach(function (x) { if (String(x.d).slice(0, 7) === ym) mon += Number(x.c) || 0; });
    if ($('gT') && g) $('gT').value = g;
    var o = $('gOut'); if (!o) return;
    if (!g) { o.innerHTML = '<div class="mu">اكتب هدفك وهتتابع تقدمك طول الشهر.</div>'; return; }
    var pct = Math.min(100, Math.round(mon / g * 100));
    o.innerHTML = '<div style="height:10px;background:#0b0d1f;border-radius:8px;margin:8px 0"><div style="height:10px;width:' + pct + '%;background:#d4af37;border-radius:8px"></div></div><div>' + fm(mon) + ' ج من ' + fm(g) + ' ج (' + pct + '%)' + (pct >= 100 ? ' 🎉 حققت الهدف!' : '') + '</div>';
  }
  /* ---------- ش-92 ---------- */
  function loadConv() {
    var o = $('apConv'); if (!o) return; o.textContent = '⏳';
    rpc('aff_conv', { p_tok: tok(), p_days: convDays }).then(function (r) {
      if (!r || !r.ok) { o.textContent = 'مقدرناش نحمّل الإحصائيات.'; return; }
      var L = r.stores || [];
      o.innerHTML = L.length ? L.map(function (x) {
        var conv = x.uniq > 0 ? Math.min(100, Math.round(x.orders / x.uniq * 1000) / 10) : null;
        var src = (x.by_src || []).map(function (s) { return '<div class="afp"><span>' + esc(s.src) + '</span><span>' + s.visits + ' زائر · ' + s.orders + ' طلب · ' + (s.conv == null ? '—' : s.conv + '%') + '</span></div>'; }).join('');
        var pr = (x.by_product || []).slice(0, 8).map(function (s) { return '<div class="afp"><span>' + esc(s.name || '—') + '</span><span>' + s.visits + ' زائر · ' + s.orders + ' طلب · ' + (s.conv == null ? '—' : s.conv + '%') + '</span></div>'; }).join('');
        return '<div class="afc" style="margin:8px 0"><b>' + esc(x.store) + '</b><div class="afk"><div><b>' + x.uniq + '</b><span>زوّار فريدين</span></div><div><b>' + x.orders + '</b><span>طلبات (' + x.delivered + ' اتسلّمت)</span></div><div><b>' + (conv == null ? '—' : conv + '%') + '</b><span>نسبة التحويل</span></div><div><b>' + fm(x.commission) + ' ج</b><span>عمولة</span></div></div>'
          + (src ? '<div class="mu" style="margin-top:6px"><b>حسب المصدر</b></div>' + src : '') + (pr ? '<div class="mu" style="margin-top:6px"><b>حسب المنتج</b></div>' + pr : '') + '</div>';
      }).join('') + '<div class="mu">التحويل = الطلبات ÷ الزوّار الفريدين. الطلبات القديمة قبل التحديث بتتحسب تحت «مباشر».</div>' : '<div class="mu">لسه مفيش زيارات.</div>';
    }).catch(function () { o.textContent = 'مفيش اتصال.'; });
  }
  /* ---------- قوالب ---------- */
  function loadTpl() {
    rpc('aff_tpl_list', { p_tok: tok() }).then(function (r) { TPL = (r && r.items) || []; drawTpl(); }).catch(function () { TPL = []; drawTpl(); });
  }
  function drawTpl() {
    var o = $('apTpl'); if (!o) return;
    var all = BUILTIN.map(function (t) { return { id: t.id, title: t.title, body: t.body, own: false }; }).concat((TPL || []).map(function (t) { return { id: t.id, title: t.title, body: t.body, own: true }; }));
    o.innerHTML = '<div class="mu">القالب بيتملّي من اختياراتك في «باني اللينكات»: {store} {code} {link} {product} {price}</div>' + all.map(function (t) {
      return '<div class="msg"><b>' + esc(t.title) + '</b><p style="white-space:pre-wrap">' + esc(t.body) + '</p><div class="afr"><button class="btn" type="button" data-ap="tcopy" data-i="' + esc(t.id) + '">📋 انسخ جاهز</button><button class="btn" type="button" data-ap="twa" data-i="' + esc(t.id) + '">واتساب</button>' + (t.own ? '<button class="btn" type="button" data-ap="tdel" data-i="' + esc(t.id) + '">🗑</button>' : '') + '</div></div>';
    }).join('') + '<div class="afr"><input id="tnT" placeholder="عنوان قالبك" maxlength="60" style="flex:1 1 140px"></div><textarea id="tnB" rows="3" placeholder="نص قالبك…" maxlength="600" style="width:100%;padding:10px;border-radius:10px;border:1px solid var(--bd);background:#0b0d1f;color:var(--tx);font:inherit"></textarea><div class="afr"><button class="btn" type="button" data-ap="tsave">💾 احفظ قالب جديد</button></div>';
  }
  function tplText(id) {
    var c = cur(); if (!c.e) return ''; var all = BUILTIN.concat(TPL || []), t = all.filter(function (x) { return String(x.id) === String(id); })[0]; if (!t) return '';
    return fill(t.body, vars(c, mkLink()));
  }
  /* ---------- ش-91 ---------- */
  function loadMat() {
    rpc('aff_mat_feed', { p_tok: tok() }).then(function (r) { MAT = (r && r.items) || []; drawMat(); }).catch(function () { MAT = []; drawMat(); });
  }
  function drawMat() {
    var o = $('apMat'); if (!o) return;
    o.innerHTML = MAT.length ? MAT.map(function (m, i) {
      var e = byslug(m.slug) || { slug: m.slug, code: m.code, name: m.store }, u = storeUrl(e, 'material'), body = fill(m.body || '', { store: m.store, code: m.code, link: u, product: '', price: '' });
      if (m.body && m.body.indexOf('{link}') < 0) body += '\n' + u;
      var img = m.image ? (/^https:\/\//i.test(m.image) ? m.image : IMG + encodeURI(m.image)) : '';
      return '<div class="msg">' + (m.pinned ? '📌 ' : '') + '<b>' + esc(m.title) + '</b> <span class="mu">— ' + esc(m.store) + '</span>' + (img ? '<div><img src="' + esc(img) + '" alt="" loading="lazy" style="max-height:180px;border-radius:10px;margin:6px 0"></div>' : '') + '<p style="white-space:pre-wrap">' + esc(body) + '</p><div class="afr"><button class="btn" type="button" data-ap="mcopy" data-i="' + i + '">📋 انسخ</button><button class="btn" type="button" data-ap="mwa" data-i="' + i + '">واتساب</button>' + (img ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(img) + '">⬇️ الصورة</a>' : '') + '</div></div>';
    }).join('') : '<div class="mu">التجار لسه ما نشروش مواد. أول ما ينشروا هتلاقيها هنا وهيوصلك إشعار.</div>';
  }
  /* ---------- ش-145 push ---------- */
  function pushCard() {
    return '<div class="afc"><h3 style="margin-top:0">🔔 إشعارات خارج التطبيق</h3><div class="mu">استلم إشعار على موبايلك أول ما عمولتك تتعتمد أو يتدفعلك أو التاجر ينشر مادة جديدة، حتى والتطبيق مقفول.</div><div class="afr"><button class="btn" type="button" id="apPush">⏳</button></div><div id="apPushM" class="mu"></div></div>';
  }
  function u8(b) { var p = '='.repeat((4 - b.length % 4) % 4), s = (b + p).replace(/-/g, '+').replace(/_/g, '/'), r = atob(s), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function getReg() { return navigator.serviceWorker.getRegistration().then(function (r) { return r || navigator.serviceWorker.register('/sw.js'); }).then(function (r) { return navigator.serviceWorker.ready.then(function () { return r; }); }); }
  function bindPush() {
    var b = $('apPush'), m = $('apPushM'); if (!b) return;
    if (!pushSupported()) { b.style.display = 'none'; m.textContent = 'المتصفح ده مش بيدعم الإشعارات. على الآيفون ثبّت التطبيق على الشاشة الرئيسية الأول.'; return; }
    getReg().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
      return rpc('aff_push_state', { p_tok: tok(), p_endpoint: sub ? sub.endpoint : null }).then(function (st) { b._on = !!(st && st.this && Notification.permission === 'granted'); b.textContent = b._on ? '🔕 اقفل الإشعارات' : '🔔 شغّل الإشعارات'; if (st && st.devices) m.textContent = st.devices + ' جهاز مسجّل.'; });
    }).catch(function () { b.textContent = '🔔 شغّل الإشعارات'; });
    b.onclick = function () { b._on ? pushOff(b, m) : pushOn(b, m); };
  }
  function pushOn(b, m) {
    b.disabled = true; m.textContent = '';
    Notification.requestPermission().then(function (p) {
      if (p !== 'granted') throw new Error('denied');
      return getReg();
    }).then(function (reg) {
      return rpc('aff_push_state', { p_tok: tok(), p_endpoint: null }).then(function (st) {
        if (!st || !st.key) throw new Error('nokey');
        return reg.pushManager.getSubscription().then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: u8(st.key) }); });
      });
    }).then(function (sub) {
      var j = sub.toJSON(); return rpc('aff_push_subscribe', { p_tok: tok(), p_endpoint: j.endpoint, p_p256dh: j.keys && j.keys.p256dh, p_auth: j.keys && j.keys.auth, p_ua: navigator.userAgent });
    }).then(function (r) { b.disabled = false; if (r && r.ok) { b._on = true; b.textContent = '🔕 اقفل الإشعارات'; m.textContent = 'اتفعّلت ✔'; } else m.textContent = 'مقدرناش نفعّلها.'; })
      .catch(function (e) { b.disabled = false; m.textContent = e && e.message === 'denied' ? 'لازم تسمح بالإشعارات من إعدادات المتصفح.' : 'مقدرناش نفعّلها دلوقتي.'; });
  }
  function pushOff(b, m) {
    b.disabled = true;
    getReg().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { if (!sub) return null; var ep = sub.endpoint; return rpc('aff_push_unsubscribe', { p_tok: tok(), p_endpoint: ep }); })
      .then(function () { b.disabled = false; b._on = false; b.textContent = '🔔 شغّل الإشعارات'; m.textContent = 'اتقفلت للجهاز ده.'; }).catch(function () { b.disabled = false; });
  }

  document.addEventListener('change', function (e) {
    var t = e.target; if (!t || !BOX || !BOX.contains(t)) return;
    if (t.id === 'apS') { refreshProducts(); } else if (t.id === 'apP' || t.id === 'apC') { mkLink(); var c0 = cur(); if (t.id === 'apP' && c0.p) { if ($('kPr') && c0.p.price != null) $('kPr').value = c0.p.price; if ($('kPc') && c0.p.pct != null) $('kPc').value = c0.p.pct; calc(); } } else if (t.id === 'apDays') { convDays = Number(t.value) || 30; loadConv(); }
  });
  document.addEventListener('input', function (e) { var t = e.target; if (t && (t.id === 'kPr' || t.id === 'kQ' || t.id === 'kPc')) calc(); });
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-ap]'); if (!t || !BOX || !BOX.contains(t)) return;
    var a = t.dataset.ap, c = cur();
    if (a === 'copy') { ShrShare.copy(mkLink(), function (ok) { t.textContent = ok ? '✔ اتنسخ' : 'انسخ تاني'; }); return; }
    if (a === 'share') { if (!c.e) return; ShrShare.open({ heading: 'شارك', title: c.p ? c.p.name : c.e.name, text: '🛒 ' + (c.p ? c.p.name : c.e.name), mk: function (src) { return c.pid ? prodUrl(c.e, c.pid, src) : storeUrl(c.e, src); } }); return; }
    if (a === 'qr') { ShrShare.qr(mkLink(), c.p ? c.p.name : (c.e && c.e.name)); return; }
    if (a === 'ban') { if (!c.e) return; if (!c.p) { toast('اختار منتج الأول عشان بانر بصورته.'); return; } ShrShare.productBanner({ u: mkLink(), title: c.p.name, price: c.p.price != null ? fm(c.p.price) : '', img: c.p.img ? IMG + encodeURI(c.p.img) : '', store: c.e.name, code: c.e.code, share: true }); return; }
    if (a === 'goal') { var g = Number($('gT').value) || 0; try { localStorage.setItem('shr_af_goal', String(g)); } catch (x) {} drawGoal(); return; }
    if (a === 'tcopy') { ShrShare.copy(tplText(t.dataset.i), function (ok) { t.textContent = ok ? '✔ اتنسخ' : 'انسخ تاني'; }); return; }
    if (a === 'twa') { window.open('https://wa.me/?text=' + encodeURIComponent(tplText(t.dataset.i)), '_blank', 'noopener'); return; }
    if (a === 'tdel') { if (!confirm('تحذف القالب ده؟')) return; rpc('aff_tpl_del', { p_tok: tok(), p_id: t.dataset.i }).then(loadTpl); return; }
    if (a === 'tsave') { rpc('aff_tpl_save', { p_tok: tok(), p_id: null, p_title: $('tnT').value, p_body: $('tnB').value }).then(function (r) { if (r && r.ok) loadTpl(); else toast({ limit: 'وصلت لحد 20 قالب.', empty: 'اكتب العنوان والنص.', rate: 'استنى شوية وجرّب.' }[r && r.why] || 'مقدرناش نحفظ.'); }); return; }
    if (a === 'mcopy' || a === 'mwa') {
      var m = MAT[Number(t.dataset.i)]; if (!m) return; var e0 = byslug(m.slug) || { slug: m.slug, code: m.code, name: m.store }, u = storeUrl(e0, 'material'), body = fill(m.body || '', { store: m.store, code: m.code, link: u, product: '', price: '' });
      if (!m.body || m.body.indexOf('{link}') < 0) body += (body ? '\n' : '') + u;
      if (a === 'mcopy') ShrShare.copy(body, function (ok) { t.textContent = ok ? '✔ اتنسخ' : 'انسخ تاني'; }); else window.open('https://wa.me/?text=' + encodeURIComponent(body), '_blank', 'noopener');
    }
  });
  window.ShrAFPro = { mount: mount };
})();
