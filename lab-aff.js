/* lab-aff.js — Z.10.29.11: مكانين واضحين في المختبر (check.html) لسلطة البرج الكاملة:
   (٥) 💰 أرباح المسوّقين = أفيليت المنتجات (جدول affiliates المستقل)
   (٦) 🤝 إدارة الشركاء = شركاء المنصة (جدول marketers المستقل)
   كل الدوال بتتحقق من صلاحية البرج في السيرفر (admin_can) والواجهة هنا عرض وتحكم بس. */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fm(n) { return String(Math.round((Number(n) || 0) * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function dt(s) { return esc(String(s || '').slice(0, 10)); }
  function tok() { try { var r = localStorage.getItem('sb-shr-tower-auth-token'); return r && JSON.parse(r).access_token || ''; } catch (e) { return ''; } }
  function R(fn, a) {
    return fetch(U + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: K, Authorization: 'Bearer ' + (tok() || K) }, body: JSON.stringify(a || {}) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error((j && (j.message || j.hint)) || ('حالة ' + r.status)); return j; }); });
  }
  var st = { A: 'ov', P: 'ov', days: 30, tid: null };
  var SS = { pending: 'قيد المراجعة', approved: 'معتمدة', paid: 'اتصرفت', rejected: 'مرفوضة', reversed: 'مستردة' };
  var FL = { self: 'شراء لنفسه', velocity: 'تكرار سريع', repeat_buyer: 'زبون متكرر', high: 'قيمة عالية', clawback: 'استرداد' };
  var ES = { active: 'شغّال', pending: 'مستني موافقة', paused: 'موقوف', blocked: 'محظور' };

  function css() {
    if ($('labAffCss')) return; var s = document.createElement('style'); s.id = 'labAffCss';
    s.textContent = '.la{border:1px solid rgba(128,128,128,.35);border-radius:12px;padding:10px;margin:10px 0}.la h3{margin:0 0 6px}.la table{width:100%;border-collapse:collapse;font-size:13px}.la td,.la th{padding:5px 4px;border-top:1px solid rgba(128,128,128,.25);text-align:start;vertical-align:top}'
      + '.la .tb{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.la .tb button,.la button.s{padding:8px 11px;border-radius:10px;border:1px solid rgba(128,128,128,.5);background:transparent;color:inherit;cursor:pointer;min-height:40px;font:inherit}.la .tb button.on{background:rgba(212,175,55,.25);border-color:#d4af37}'
      + '.la .k{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:6px}.la .k div{border:1px solid rgba(128,128,128,.3);border-radius:10px;padding:8px}.la .k b{font-size:18px;display:block}.la .bar{display:flex;align-items:flex-end;gap:2px;height:70px}.la .bar i{flex:1;background:#d4af37;min-height:2px;border-radius:2px 2px 0 0}'
      + '.la input,.la select{padding:7px;border-radius:8px;border:1px solid rgba(128,128,128,.5);background:transparent;color:inherit;font:inherit;max-width:100%}.la .w{overflow-x:auto}.la .bd{display:inline-block;padding:1px 8px;border-radius:99px;border:1px solid currentColor;font-size:12px}.la .ok{color:#3fb27f}.la .no{color:#e05a5a}.la .wn{color:#e0b000}.la .m{opacity:.7;font-size:12px}';
    document.head.appendChild(s);
  }
  function bar(d, key) { var mx = 1; (d || []).forEach(function (x) { mx = Math.max(mx, Number(x[key]) || 0); }); return '<div class="bar">' + (d || []).map(function (x) { return '<i title="' + esc(x.d) + ': ' + fm(x[key]) + '" style="height:' + Math.max(3, Math.round((Number(x[key]) || 0) / mx * 100)) + '%"></i>'; }).join('') + '</div>'; }
  function tabs(id, cur, list) { return '<div class="tb" data-tabs="' + id + '">' + list.map(function (t) { return '<button type="button" data-t="' + t[0] + '" class="' + (cur === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>'; }
  function days() { return '<select data-days><option value="7"' + (st.days == 7 ? ' selected' : '') + '>7 أيام</option><option value="30"' + (st.days == 30 ? ' selected' : '') + '>30 يوم</option><option value="90"' + (st.days == 90 ? ' selected' : '') + '>90 يوم</option></select>'; }
  function err(el, e) { el.innerHTML = '<div class="la"><span class="no">⚠️ ' + esc(e && e.message || e) + '</span><div class="m">لو الرسالة «admin_only» يبقى حسابك مالوش صلاحية «مسوّقو المنتجات / المسوّقون».</div></div>'; }
  function say(m) { var t = $('labAffToast'); if (!t) { t = document.createElement('div'); t.id = 'labAffToast'; t.style.cssText = 'position:fixed;bottom:14px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:9px 14px;border-radius:10px;z-index:99999;max-width:90vw'; document.body.appendChild(t); } t.textContent = m; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(function () { t.style.display = 'none'; }, 2600); }

  /* ============ (٥) أرباح المسوّقين ============ */
  function drawA() {
    var el = $('labAff'); if (!el || !el.open) return; var b = el.querySelector('.lb');
    b.innerHTML = tabs('A', st.A, [['ov', '📊 الأرباح'], ['af', '👥 المسوّقين'], ['st', '🏪 التجار والبرامج'], ['po', '💸 الدفعات'], ['fl', '🚩 تلاعب']]) + '<div id="laAB">⏳</div>';
    var c = $('laAB'); var f = { ov: aOv, af: aAf, st: aSt, po: aPo, fl: aOv }[st.A]; f(c);
  }
  function aOv(c) {
    Promise.all([R('admin_aff_profit', { p_days: st.days }), R('admin_aff_overview')]).then(function (x) {
      var p = x[0], o = x[1], T = p.totals || {};
      var h = '<div class="m">الفترة: ' + days() + '</div><div class="k"><div><b>' + fm(T.sales_value) + '</b>مبيعات المسوّقين</div><div><b>' + fm(T.commission) + '</b>إجمالي العمولات</div><div><b>' + fm(T.review) + '</b>قيد المراجعة</div><div><b>' + fm(T.approved) + '</b>معتمد (مستحق)</div><div><b>' + fm(T.paid) + '</b>اتصرف</div><div><b>' + fm(T.reversed) + '</b>مسترد</div><div><b>' + esc(T.orders) + '</b>طلبات</div><div><b>' + esc(p.new_affiliates) + '</b>مسوّق جديد</div><div><b>' + esc(p.open_requests) + '</b>طلب صرف مفتوح</div><div><b>' + esc(o.flagged) + '</b>علامات تلاعب</div></div>';
      h += '<div class="la"><h3>العمولات يوميًا</h3>' + ((p.daily || []).length ? bar(p.daily, 'commission') : '<div class="m">لسه مفيش.</div>') + '</div>';
      h += '<div class="la"><h3>🏆 أعلى المسوّقين</h3><div class="w"><table><tr><th>الاسم</th><th>طلبات</th><th>عمولات</th><th>اتصرف</th></tr>' + (p.top_affiliates || []).map(function (a) { return '<tr><td>' + esc(a.name) + '<div class="m" dir="ltr">' + esc(a.phone) + '</div></td><td>' + esc(a.orders) + '</td><td>' + fm(a.commission) + '</td><td>' + fm(a.paid) + '</td></tr>'; }).join('') + '</table></div></div>';
      h += '<div class="la"><h3>🏪 أعلى التجار</h3><div class="w"><table><tr><th>التاجر</th><th>طلبات</th><th>عمولات</th></tr>' + (p.top_stores || []).map(function (a) { return '<tr><td>' + esc(a.store) + '</td><td>' + esc(a.orders) + '</td><td>' + fm(a.commission) + '</td></tr>'; }).join('') + '</table></div></div>';
      h += '<div class="la"><h3>🚩 عمولات عليها علامة تلاعب (' + (p.flagged || []).length + ')</h3>' + ((p.flagged || []).length ? '<div class="w"><table>' + p.flagged.map(function (s) { return '<tr><td>' + esc(s.name) + '<div class="m">' + esc(s.store) + ' · #' + esc(s.ref) + ' · ' + dt(s.at) + '</div></td><td><span class="bd wn">' + esc(FL[s.flag] || s.flag) + '</span></td><td>' + fm(s.commission) + '</td><td><button class="s" data-sale="' + esc(s.id) + '" data-st="approved">✔ اعتمد</button> <button class="s" data-sale="' + esc(s.id) + '" data-st="rejected">✖ ارفض</button></td></tr>'; }).join('') + '</table></div>' : '<div class="m ok">مفيش حاجة مشبوهة.</div>') + '</div>';
      h += '<div class="m">بيتحسب تلقائي: شراء المسوّق لنفسه (بيترفض)، 3 طلبات من نفس الزبون في 24 ساعة، زبون متكرر (6+)، وعمولة 3000+ (مراجعة). التحويل ممكن يتاخد لتصدير آمن:</div><div class="tb"><button type="button" data-exp="aff">⬇️ تصدير المسوّقين CSV (آمن من حقن الصيغ)</button></div>';
      c.innerHTML = h;
    }).catch(function (e) { err(c, e); });
  }
  var AFL = [];
  function aAf(c) {
    R('admin_affiliates_list', { p_q: st.q || null, p_status: st.qs || null }).then(function (l) {
      AFL = l || [];
      c.innerHTML = '<div class="tb"><input data-q placeholder="بحث بالاسم أو الموبايل" value="' + esc(st.q || '') + '"><select data-qs><option value="">كل الحالات</option><option value="active">شغّال</option><option value="pending">معلّق</option><option value="suspended">موقوف</option></select><button type="button" data-go="af">بحث</button></div><div class="w"><table><tr><th>المسوّق</th><th>تجار</th><th>طلبات</th><th>مستحق</th><th>اتصرف</th><th>تحكم</th></tr>'
        + AFL.map(function (a) { return '<tr><td>' + esc(a.name) + (a.trusted ? ' ⭐' : '') + (a.locked ? ' 🔒' : '') + '<div class="m" dir="ltr">' + esc(a.phone) + '</div><div class="m">' + esc(ES[a.status] || a.status) + ' · ' + dt(a.since) + (a.flagged ? ' · 🚩' + esc(a.flagged) : '') + '</div></td><td>' + esc(a.stores) + '</td><td>' + esc(a.orders) + '</td><td>' + fm(a.due) + '</td><td>' + fm(a.paid) + '</td><td>'
          + (a.status === 'suspended' ? '<button class="s" data-afs="' + esc(a.id) + '" data-v="active">▶ فعّل</button>' : '<button class="s" data-afs="' + esc(a.id) + '" data-v="suspended">⏸ أوقف</button>') + ' <button class="s" data-aft="' + esc(a.id) + '" data-v="' + (a.trusted ? '0' : '1') + '">' + (a.trusted ? 'شيل الثقة' : '⭐ موثوق') + '</button> <button class="s" data-afp="' + esc(a.id) + '">🔑 كلمة سر</button></td></tr>'; }).join('') + '</table></div>' + (AFL.length ? '' : '<div class="m">مفيش مسوّقين.</div>');
      var q = c.querySelector('[data-qs]'); if (q) q.value = st.qs || '';
    }).catch(function (e) { err(c, e); });
  }
  var TL = [];
  function aSt(c) {
    if (st.tid) return aTeam(c);
    R('admin_aff_tenants', { p_all: !!st.all }).then(function (l) {
      TL = l || [];
      c.innerHTML = '<div class="m">المفتاح بيتحكم فيه من هنا: «حسب الباقة» = الافتراضي، «شغّل» أو «اقفل» = إجبار لتاجر بعينه. «وضع الإدارة» = مين بيدير المسوّقين: التاجر نفسه أو البرج نيابة عنه (والتاجر بيشوف بس).</div><label><input type="checkbox" data-all' + (st.all ? ' checked' : '') + '> اعرض كل التجار حتى اللي ماعندهمش برنامج</label><div class="w"><table><tr><th>التاجر</th><th>الميزة</th><th>البرنامج</th><th>مسوّقين</th><th>مستحق / اتصرف</th><th></th></tr>'
        + TL.map(function (t) { return '<tr><td>' + esc(t.name) + '<div class="m">' + esc(t.slug) + '</div></td><td><select data-ft="' + esc(t.tenant_id) + '"><option value="default"' + (t.feature_forced == null ? ' selected' : '') + '>حسب الباقة (' + (t.feature ? 'مفتوحة' : 'مقفولة') + ')</option><option value="on"' + (t.feature_forced === 'true' ? ' selected' : '') + '>شغّل</option><option value="off"' + (t.feature_forced === 'false' ? ' selected' : '') + '>اقفل</option></select></td><td>' + (t.enabled ? '<span class="ok">شغّال</span>' : '<span class="m">متوقف</span>') + '<div class="m">نسبة ' + esc(t.pct == null ? '-' : t.pct) + '% · انتظار ' + esc(t.hold_days) + 'ي · ' + (t.approval === 'manual' ? 'بموافقة' : 'تلقائي') + '</div><select data-md="' + esc(t.tenant_id) + '"><option value="merchant"' + (t.mode === 'merchant' ? ' selected' : '') + '>التاجر يدير</option><option value="tower"' + (t.mode === 'tower' ? ' selected' : '') + '>البرج يدير</option></select></td><td>' + esc(t.active) + '/' + esc(t.affiliates) + '</td><td>' + fm(t.due) + ' / ' + fm(t.paid) + (t.requests ? '<div class="wn">' + esc(t.requests) + ' طلب صرف</div>' : '') + '</td><td><button class="s" data-team="' + esc(t.tenant_id) + '">إدارة ←</button></td></tr>'; }).join('') + '</table></div>';
    }).catch(function (e) { err(c, e); });
  }
  function aTeam(c) {
    var t = TL.filter(function (x) { return x.tenant_id === st.tid; })[0] || {};
    Promise.all([R('admin_aff_team', { p_tenant: st.tid })]).then(function (x) {
      var L = x[0] || [];
      c.innerHTML = '<div class="tb"><button type="button" data-back>→ رجوع</button><b>' + esc(t.name) + '</b></div>'
        + '<div class="la"><h3>إعدادات البرنامج</h3><div class="tb">فعّال <select id="lf_en"><option value="1"' + (t.enabled ? ' selected' : '') + '>نعم</option><option value="0"' + (!t.enabled ? ' selected' : '') + '>لا</option></select> نسبة% <input id="lf_pct" type="number" min="0" max="50" step="0.5" style="width:70px" value="' + esc(t.pct == null ? 5 : t.pct) + '"> انتظار أيام <input id="lf_hd" type="number" min="0" max="60" style="width:60px" value="' + esc(t.hold_days) + '"> أقل سحب <input id="lf_mp" type="number" min="0" style="width:80px" value="' + esc(t.min_payout) + '"> الانضمام <select id="lf_ap"><option value="auto"' + (t.approval === 'auto' ? ' selected' : '') + '>تلقائي</option><option value="manual"' + (t.approval === 'manual' ? ' selected' : '') + '>بموافقة</option></select> <button class="s" data-cfg="1">💾 احفظ</button></div>'
        + '<div class="tb"><button class="s" data-bulk="paused">⏸ وقّف كل المسوّقين</button><button class="s" data-bulk="active">▶ شغّل كل المسوّقين</button></div></div>'
        + '<div class="w"><table><tr><th>المسوّق</th><th>الحالة / النسبة</th><th>طلبات</th><th>مراجعة / معتمد / اتصرف</th><th></th></tr>' + L.map(function (a) { return '<tr><td>' + esc(a.name) + (a.trusted ? ' ⭐' : '') + '<div class="m" dir="ltr">' + esc(a.phone) + '</div><div class="m">كود ' + esc(a.code) + (a.flagged ? ' · 🚩' + esc(a.flagged) : '') + '</div></td><td><select data-es="' + esc(a.enroll_id) + '">' + ['active', 'pending', 'paused', 'blocked'].map(function (k) { return '<option value="' + k + '"' + (a.status === k ? ' selected' : '') + '>' + ES[k] + '</option>'; }).join('') + '</select><div><input data-ep="' + esc(a.enroll_id) + '" type="number" min="0" max="50" step="0.5" style="width:70px" placeholder="' + esc(a.pct) + '%" value="' + esc(a.pct_override == null ? '' : a.pct_override) + '"> <button class="s" data-eps="' + esc(a.enroll_id) + '">نسبة خاصة</button></div><div class="m">فاضي = النسبة العامة</div></td><td>' + esc(a.orders) + '<div class="m">' + esc(a.visits30) + ' زيارة/30ي</div></td><td>' + fm(a.review) + ' / ' + fm(a.approved) + ' / ' + fm(a.paid) + (a.req > 0 ? '<div class="wn">طلب سحب ' + fm(a.req) + '</div>' : '') + '</td><td><button class="s" data-et="' + esc(a.enroll_id) + '" data-v="' + (a.trusted ? '0' : '1') + '">' + (a.trusted ? 'شيل الثقة' : '⭐ موثوق') + '</button> <button class="s" data-pay="' + esc(a.affiliate_id) + '">💸 ادفع المستحق</button></td></tr>'; }).join('') + '</table></div>' + (L.length ? '' : '<div class="m">مفيش مسوّقين منضمين.</div>');
    }).catch(function (e) { err(c, e); });
  }
  function aPo(c) {
    R('admin_aff_payouts', { p_status: st.ps || 'requested' }).then(function (l) {
      c.innerHTML = '<div class="tb"><select data-ps><option value="requested">طلبات مستنية</option><option value="paid">اتصرفت</option><option value="rejected">مرفوضة</option><option value="">الكل</option></select></div><div class="w"><table><tr><th>المسوّق / التاجر</th><th>المبلغ</th><th>الطريقة</th><th>الحالة</th><th></th></tr>'
        + (l || []).map(function (p) { return '<tr><td>' + esc(p.name) + '<div class="m" dir="ltr">' + esc(p.phone) + '</div><div class="m">' + esc(p.store) + ' · ' + dt(p.at) + '</div></td><td>' + fm(p.amount) + '</td><td>' + esc(p.method || '—') + '<div class="m" dir="ltr">' + esc(p.account || '') + '</div></td><td>' + esc({ requested: 'مستني', paid: 'اتصرف', rejected: 'مرفوض' }[p.status] || p.status) + '</td><td>' + (p.status === 'requested' ? '<button class="s" data-pd="' + esc(p.id) + '" data-ok="1">✔ ادفع</button> <button class="s" data-pd="' + esc(p.id) + '" data-ok="0">✖ ارفض</button>' : '') + '</td></tr>'; }).join('') + '</table></div>' + ((l || []).length ? '' : '<div class="m">مفيش.</div>');
      var s = c.querySelector('[data-ps]'); if (s) s.value = st.ps || 'requested';
    }).catch(function (e) { err(c, e); });
  }

  /* ============ (٦) إدارة الشركاء ============ */
  function drawP() {
    var el = $('labPtn'); if (!el || !el.open) return; var b = el.querySelector('.lb');
    b.innerHTML = tabs('P', st.P, [['ov', '📊 أرباح الشركاء'], ['pt', '🤝 الشركاء'], ['cm', '💰 العمولات'], ['po', '💸 طلبات الصرف'], ['rq', '📨 طلبات الشركاء']]) + '<div id="laPB">⏳</div>';
    var c = $('laPB'); ({ ov: pOv, pt: pPt, cm: pCm, po: pPo, rq: pRq })[st.P](c);
  }
  function pOv(c) {
    R('admin_partner_profit', { p_days: st.days }).then(function (p) {
      var bs = p.by_status || {}, per = p.period || {};
      c.innerHTML = '<div class="m">الفترة: ' + days() + '</div><div class="k"><div><b>' + esc((p.partners || {}).total) + '</b>شريك (' + esc((p.partners || {}).active) + ' شغّال)</div><div><b>' + fm(per.amount) + '</b>عمولات الفترة</div><div><b>' + fm(per.base) + '</b>مبيعات الفترة</div>'
        + Object.keys(bs).map(function (k) { return '<div><b>' + fm(bs[k].amount) + '</b>' + esc(k) + ' (' + esc(bs[k].n) + ')</div>'; }).join('') + '<div><b>' + fm((p.open_payouts || {}).amount) + '</b>صرف مفتوح (' + esc((p.open_payouts || {}).n) + ')</div><div><b>' + esc(p.open_requests) + '</b>طلبات مفتوحة</div></div>'
        + '<div class="la"><h3>العمولات يوميًا</h3>' + ((p.daily || []).length ? bar(p.daily, 'amount') : '<div class="m">لسه مفيش.</div>') + '</div>'
        + '<div class="la"><h3>🏆 أعلى الشركاء</h3><div class="w"><table><tr><th>الشريك</th><th>إحالات</th><th>مكسبه</th><th>مستحق</th><th>اتصرف</th></tr>' + (p.top || []).map(function (a) { return '<tr><td>' + esc(a.name) + '<div class="m">كود ' + esc(a.code) + ' · ' + esc(a.status) + '</div></td><td>' + esc(a.refs) + '</td><td>' + fm(a.earned) + '</td><td>' + fm(a.due) + '</td><td>' + fm(a.paid) + '</td></tr>'; }).join('') + '</table></div></div>'
        + '<div class="tb"><button type="button" data-exp="ptn">⬇️ تصدير الشركاء CSV (آمن)</button></div>';
    }).catch(function (e) { err(c, e); });
  }
  var PL = [];
  function pPt(c) {
    R('admin_marketers_list').then(function (l) {
      PL = l || [];
      c.innerHTML = '<div class="tb"><button class="s" data-padd="1">➕ شريك جديد</button></div><div class="w"><table><tr><th>الشريك</th><th>نسبة / شهور</th><th>إحالات</th><th>مستحق / اتصرف</th><th>تحكم</th></tr>' + PL.map(function (m) {
        return '<tr><td>' + esc(m.name) + '<div class="m" dir="ltr">' + esc(m.phone || '') + '</div><div class="m">كود ' + esc(m.code) + ' · ' + esc(m.status) + '</div></td><td>' + esc(m.pct) + '% / ' + esc(m.months) + ' ش</td><td>' + esc(m.refs) + '</td><td>' + fm(m.pending) + ' / ' + fm(m.paid) + '</td><td><button class="s" data-pe="' + esc(m.id) + '">✏️ عدّل</button> <button class="s" data-pst="' + esc(m.id) + '" data-v="' + (m.status === 'active' ? 'paused' : 'active') + '">' + (m.status === 'active' ? '⏸ أوقف' : '▶ فعّل') + '</button> <button class="s" data-ppin="' + esc(m.phone || '') + '">🔑</button> <button class="s" data-pdel="' + esc(m.id) + '">🗑</button></td></tr>'; }).join('') + '</table></div><div id="laPF"></div>';
    }).catch(function (e) { err(c, e); });
  }
  function pCm(c) {
    R('admin_commissions_list').then(function (l) {
      c.innerHTML = '<div class="w"><table><tr><th>الشريك / التاجر</th><th>عمولة</th><th>الحالة</th><th></th></tr>' + (l || []).map(function (x) { return '<tr><td>' + esc(x.marketer) + '<div class="m">' + esc(x.tenant) + ' · ' + dt(x.created_at) + '</div></td><td>' + fm(x.amount) + '<div class="m">' + fm(x.base) + ' × ' + esc(x.pct) + '%</div></td><td>' + esc(x.status) + '</td><td>' + ['approved', 'paid', 'void'].filter(function (k) { return k !== x.status; }).map(function (k) { return '<button class="s" data-cs="' + esc(x.id) + '" data-v="' + k + '">' + esc({ approved: 'اعتمد', paid: 'اتصرف', void: 'ألغي' }[k]) + '</button>'; }).join(' ') + '</td></tr>'; }).join('') + '</table></div>' + ((l || []).length ? '' : '<div class="m">مفيش.</div>');
    }).catch(function (e) { err(c, e); });
  }
  function pPo(c) {
    R('admin_marketer_payouts', { p_status: null }).then(function (l) {
      c.innerHTML = '<div class="w"><table><tr><th>الشريك</th><th>المبلغ</th><th>الطريقة</th><th>الحالة</th><th></th></tr>' + (l || []).map(function (p) { return '<tr><td>' + esc(p.name) + '<div class="m" dir="ltr">' + esc(p.phone) + '</div><div class="m">' + dt(p.created_at) + '</div></td><td>' + fm(p.amount) + '</td><td>' + esc(p.method || '') + '<div class="m" dir="ltr">' + esc(p.account || '') + '</div></td><td>' + esc(p.status) + '</td><td>' + (p.status === 'requested' ? '<button class="s" data-mpd="' + esc(p.id) + '" data-ok="1">✔ ادفع</button> <button class="s" data-mpd="' + esc(p.id) + '" data-ok="0">✖ ارفض</button>' : '') + '</td></tr>'; }).join('') + '</table></div>' + ((l || []).length ? '' : '<div class="m">مفيش.</div>');
    }).catch(function (e) { err(c, e); });
  }
  function pRq(c) {
    R('admin_marketer_requests', { p_status: null }).then(function (l) {
      c.innerHTML = '<div class="w"><table><tr><th>الشريك</th><th>الطلب</th><th>الحالة</th><th></th></tr>' + (l || []).map(function (r) { return '<tr><td>' + esc(r.name) + '<div class="m">' + dt(r.created_at) + '</div></td><td>' + esc(r.kind) + '<div class="m">' + esc(r.body) + '</div></td><td>' + esc(r.status) + '</td><td>' + (r.status === 'open' ? '<button class="s" data-rq="' + esc(r.id) + '" data-v="done">✔ تمّ</button> <button class="s" data-rq="' + esc(r.id) + '" data-v="rejected">✖ رفض</button>' : '') + '</td></tr>'; }).join('') + '</table></div>' + ((l || []).length ? '' : '<div class="m">مفيش.</div>');
    }).catch(function (e) { err(c, e); });
  }
  function pForm(m) {
    var f = $('laPF'); m = m || {};
    f.innerHTML = '<div class="la"><h3>' + (m.id ? 'تعديل شريك' : 'شريك جديد') + '</h3><div class="tb"><input id="pf_n" placeholder="الاسم" value="' + esc(m.name || '') + '"><input id="pf_p" placeholder="موبايل" dir="ltr" value="' + esc(m.phone || '') + '"><input id="pf_c" placeholder="الكود" dir="ltr" value="' + esc(m.code || '') + '"><input id="pf_pct" type="number" placeholder="نسبة %" style="width:80px" value="' + esc(m.pct == null ? 10 : m.pct) + '"><input id="pf_m" type="number" placeholder="شهور" style="width:80px" value="' + esc(m.months == null ? 12 : m.months) + '"><button class="s" data-psave="' + esc(m.id || '') + '">💾 احفظ</button></div></div>';
    f.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }


  /* ============ (٧) سجل التدقيق ش-48 و(٨) تدوير المفاتيح ش-44 ============ */
  var AUD = [];
  function drawL() {
    var el = $('labAud'); if (!el || !el.open) return; var b = el.querySelector('.lb');
    b.innerHTML = '<div class="tb"><select data-asev><option value="">كل الخطورة</option><option value="info">info</option><option value="warn">warn</option><option value="critical">critical</option></select><input data-aq placeholder="بحث في الحدث أو الجدول" value="' + esc(st.aq || '') + '"><select data-ad><option value="1">آخر يوم</option><option value="7">7 أيام</option><option value="30">30 يوم</option></select><select data-alim><option value="100">100</option><option value="300">300</option><option value="500">500</option></select><button type="button" data-aload="1">تحميل</button><button type="button" data-aexp="1">⬇️ CSV</button></div><div id="laAU">⏳</div>';
    var s = b.querySelector('[data-asev]'); s.value = st.asev || ''; b.querySelector('[data-ad]').value = st.ad || '7'; b.querySelector('[data-alim]').value = st.alim || '100'; loadAud();
  }
  function loadAud() {
    var c = $('laAU'); if (!c) return;
    R('admin_audit_list', { p_limit: Number(st.alim || 100) }).then(function (l) {
      AUD = (l || []).filter(function (x) {
        var okS = !st.asev || String(x.severity) === st.asev, d0 = Date.now() - Number(st.ad || 7) * 864e5, okD = new Date(x.at).getTime() >= d0, q = (st.aq || '').toLowerCase();
        return okS && okD && (!q || (String(x.action) + ' ' + String(x.tbl) + ' ' + String(x.row_key)).toLowerCase().indexOf(q) > -1);
      });
      c.innerHTML = '<div class="m">' + AUD.length + ' حدث</div><div class="w"><table><tr><th>الوقت</th><th>الحدث</th><th>الجدول / المفتاح</th><th>الخطورة</th><th>تفاصيل</th></tr>' + AUD.map(function (x) { var sv = x.severity === 'critical' ? 'no' : x.severity === 'warn' ? 'wn' : ''; return '<tr><td dir="ltr">' + esc(String(x.at || '').slice(5, 16).replace('T', ' ')) + '</td><td>' + esc(x.action) + '<div class="m">' + esc(x.actor_role || '') + '</div></td><td>' + esc(x.tbl || '') + '<div class="m" dir="ltr">' + esc(String(x.row_key || '').slice(0, 36)) + '</div></td><td class="' + sv + '">' + esc(x.severity) + '</td><td class="m" dir="ltr" style="max-width:260px;overflow-wrap:anywhere">' + esc(JSON.stringify(x.detail || {}).slice(0, 180)) + '</td></tr>'; }).join('') + '</table></div>';
    }).catch(function (e) { err(c, e); });
  }
  function drawK() {
    var el = $('labKey'); if (!el || !el.open) return; var b = el.querySelector('.lb'); b.innerHTML = '⏳';
    R('admin_rotation_status').then(function (l) {
      b.innerHTML = '<div class="m">كل مفتاح له فترة. لما يتأخر بتوصل تنبيه تلقائي أسبوعي. بعد ما تدوّر المفتاح فعلًا دوس «اتدوّر».</div><div class="w"><table><tr><th>المفتاح</th><th>آخر تدوير</th><th>الحالة</th><th></th></tr>' + (l || []).map(function (k) { return '<tr><td>' + esc(k.label) + '<details><summary class="m">إزاي أدوّره</summary><div class="m">' + esc(k.how) + '</div></details></td><td>' + (k.last_rotated ? dt(k.last_rotated) : '<span class="wn">مش متسجّل</span>') + '<div class="m">كل ' + esc(k.period_days) + ' يوم</div></td><td class="' + (k.overdue ? 'no' : 'ok') + '">' + (k.overdue ? 'متأخر ⚠️' : 'باقي ' + esc(k.due_in) + ' يوم') + '</td><td><button class="s" data-kmark="' + esc(k.name) + '">✔ اتدوّر دلوقتي</button></td></tr>'; }).join('') + '</table></div>';
    }).catch(function (e) { err(b, e); });
  }

  function exportCsv(kind) {
    if (!window.ShrSafe) { say('shr-safe.js مش متحمّل'); return; }
    if (kind === 'aff') { var rows = [['الاسم', 'الموبايل', 'الحالة', 'موثوق', 'تجار', 'طلبات', 'مستحق', 'اتصرف']].concat(AFL.map(function (a) { return [a.name, a.phone, a.status, a.trusted ? 'نعم' : 'لا', a.stores, a.orders, a.due, a.paid]; })); if (AFL.length === 0) { R('admin_affiliates_list', {}).then(function (l) { AFL = l || []; exportCsv('aff'); }); return; } ShrSafe.download('affiliates.csv', ShrSafe.csv(rows)); }
    else { if (!PL.length) { R('admin_marketers_list').then(function (l) { PL = l || []; exportCsv('ptn'); }); return; } ShrSafe.download('partners.csv', ShrSafe.csv([['الاسم', 'الموبايل', 'الكود', 'نسبة', 'شهور', 'الحالة', 'إحالات', 'مستحق', 'اتصرف']].concat(PL.map(function (m) { return [m.name, m.phone, m.code, m.pct, m.months, m.status, m.refs, m.pending, m.paid]; })))); }
  }
  function done(p, msg, redraw) { return p.then(function (r) { if (r && r.ok === false) say('ما اتنفّذش: ' + (r.why || '')); else say(msg || 'تمّ ✔'); redraw(); }).catch(function (e) { say('⚠️ ' + e.message); }); }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('#labAff, #labPtn, #labAud, #labKey'); if (!t) return; var b = ev.target.closest('button'); if (!b) return; var d = b.dataset;
    if (d.aload) { var q = t.querySelector('[data-aq]'); st.aq = q ? q.value : ''; st.asev = t.querySelector('[data-asev]').value; st.ad = t.querySelector('[data-ad]').value; st.alim = t.querySelector('[data-alim]').value; loadAud(); return; }
    if (d.aexp) { if (window.ShrSafe) ShrSafe.download('audit-log.csv', ShrSafe.csv([['الوقت', 'الحدث', 'الجدول', 'المفتاح', 'الخطورة', 'الدور', 'التفاصيل']].concat(AUD.map(function (x) { return [x.at, x.action, x.tbl, x.row_key, x.severity, x.actor_role, JSON.stringify(x.detail || {})]; })))); return; }
    if (d.kmark) { if (confirm('أكدت إنك دوّرت المفتاح فعلًا؟')) done(R('admin_rotation_mark', { p_name: d.kmark, p_note: null }), 'اتسجّل ✔', drawK); return; }
    if (b.parentNode && b.parentNode.dataset && b.parentNode.dataset.tabs) { st[b.parentNode.dataset.tabs] = d.t; st.tid = null; (b.parentNode.dataset.tabs === 'A' ? drawA : drawP)(); return; }
    if (d.back !== undefined) { st.tid = null; drawA(); return; }
    if (d.exp) { exportCsv(d.exp); return; }
    if (d.go) { st.q = (t.querySelector('[data-q]') || {}).value; st.qs = (t.querySelector('[data-qs]') || {}).value; drawA(); return; }
    if (d.sale) { done(R('admin_aff_sale_decide', { p_sale: d.sale, p_status: d.st }), 'اتسجّل ✔', drawA); return; }
    if (d.afs) { done(R('admin_affiliate_set', { p_id: d.afs, p_status: d.v, p_trusted: null, p_note: null }), 'اتحدّث ✔', drawA); return; }
    if (d.aft) { done(R('admin_affiliate_set', { p_id: d.aft, p_status: null, p_trusted: d.v === '1', p_note: null }), 'اتحدّث ✔', drawA); return; }
    if (d.afp) { var np = prompt('كلمة سر جديدة للمسوّق (8 حروف أو أكتر). هتتقفل كل جلساته:'); if (np) done(R('admin_affiliate_reset_pin', { p_id: d.afp, p_pin: np }), 'اتغيّرت ✔', drawA); return; }
    if (d.team) { st.tid = d.team; drawA(); return; }
    if (d.cfg) { var g = function (i) { return $(i).value; }; done(R('admin_aff_tenant_set', { p_tenant: st.tid, p_cfg: { enabled: g('lf_en') === '1', pct: Number(g('lf_pct')), hold_days: Number(g('lf_hd')), min_payout: Number(g('lf_mp')), approval: g('lf_ap') } }), 'اتحفظ ✔', function () { R('admin_aff_tenants', { p_all: !!st.all }).then(function (l) { TL = l || []; drawA(); }); }); return; }
    if (d.bulk) { if (!confirm('تأكيد؟ ده بيغيّر حالة كل مسوّقي التاجر.')) return; done(R('admin_aff_bulk', { p_tenant: st.tid, p_status: d.bulk }), 'تمّ ✔', drawA); return; }
    if (d.eps) { var v = t.querySelector('[data-ep="' + d.eps + '"]').value; done(R('admin_aff_enroll_set', { p_enroll: d.eps, p_status: null, p_pct: v === '' ? -1 : Number(v), p_trusted: null, p_note: null }), 'اتحفظت ✔', drawA); return; }
    if (d.et) { done(R('admin_aff_enroll_set', { p_enroll: d.et, p_status: null, p_pct: null, p_trusted: d.v === '1', p_note: null }), 'اتحدّث ✔', drawA); return; }
    if (d.pay) { if (!confirm('ده هيعلّم كل المستحق المعتمد لهذا المسوّق إنه اتصرف. متأكد إنك دفعتله؟')) return; done(R('admin_aff_pay', { p_tenant: st.tid, p_affiliate: d.pay, p_method: 'tower', p_note: 'صرف من البرج' }), 'اتسجّل الصرف ✔', drawA); return; }
    if (d.pd) { done(R('admin_aff_payout_decide', { p_payout: d.pd, p_ok: d.ok === '1', p_note: null }), 'تمّ ✔', drawA); return; }
    if (d.padd) { pForm(); return; }
    if (d.pe) { pForm(PL.filter(function (x) { return x.id === d.pe; })[0]); return; }
    if (d.psave !== undefined) { var g2 = function (i) { return $(i).value; }; done(R('admin_marketer_save', { p_id: d.psave || null, p_name: g2('pf_n'), p_phone: g2('pf_p'), p_code: g2('pf_c'), p_pct: Number(g2('pf_pct')), p_months: Number(g2('pf_m')), p_status: null, p_notes: null }), 'اتحفظ ✔', drawP); return; }
    if (d.pst) { done(R('admin_marketer_set', { p_id: d.pst, p_status: d.v }), 'اتحدّث ✔', drawP); return; }
    if (d.ppin !== undefined) { if (!d.ppin) { say('الشريك ده من غير موبايل'); return; } var pp = prompt('كلمة سر جديدة للشريك:'); if (pp) done(R('admin_marketer_set_pin', { p_phone: d.ppin, p_pin: pp }), 'اتغيّرت ✔', drawP); return; }
    if (d.pdel) { if (!confirm('تأكيد حذف الشريك وإحالاته وعمولاته؟ مفيش رجوع.')) return; done(R('admin_marketer_delete', { p_id: d.pdel }), 'اتحذف', drawP); return; }
    if (d.cs) { done(R('admin_commission_status', { p_id: d.cs, p_status: d.v }), 'اتحدّث ✔', drawP); return; }
    if (d.mpd) { done(R('admin_marketer_payout_decide', { p_id: d.mpd, p_ok: d.ok === '1', p_note: null }), 'تمّ ✔', drawP); return; }
    if (d.rq) { done(R('admin_marketer_request_decide', { p_id: d.rq, p_status: d.v, p_note: null }), 'تمّ ✔', drawP); }
  });
  document.addEventListener('change', function (ev) {
    var e = ev.target; if (!e.closest || !e.closest('#labAff, #labPtn')) return; var d = e.dataset;
    if (d.days !== undefined) { st.days = Number(e.value); (e.closest('#labAff') ? drawA : drawP)(); return; }
    if (d.all !== undefined) { st.all = e.checked; drawA(); return; }
    if (d.ps !== undefined) { st.ps = e.value; drawA(); return; }
    if (d.ft) { done(R('admin_aff_tenant_set', { p_tenant: d.ft, p_cfg: { feature: e.value } }), 'اتغيّرت الميزة ✔', function () { }); return; }
    if (d.md) { done(R('admin_aff_tenant_set', { p_tenant: d.md, p_cfg: { mode: e.value } }), 'اتغيّر وضع الإدارة ✔', function () { }); return; }
    if (d.es) { done(R('admin_aff_enroll_set', { p_enroll: d.es, p_status: e.value, p_pct: null, p_trusted: null, p_note: null }), 'اتحدّثت الحالة ✔', function () { }); }
  });

  function mount() {
    css(); var main = document.querySelector('main'); if (!main || $('labAff')) return;
    var mk = function (id, title, fn) { var d = document.createElement('details'); d.id = id; d.className = 'la'; d.innerHTML = '<summary style="cursor:pointer;font-weight:700;font-size:16px;min-height:40px">' + title + '</summary><div class="lb"></div>'; d.addEventListener('toggle', function () { if (d.open) fn(); }); return d; };
    var anchor = $('cp') ? $('cp').parentNode : null;
    var a = mk('labAff', '💰 أرباح المسوّقين وإدارتهم (أفيليت المنتجات)', drawA), p = mk('labPtn', '🤝 إدارة الشركاء وأرباحهم (شركاء المنصة)', drawP), l = mk('labAud', '📜 سجل التدقيق (مين عمل إيه ومتى)', drawL), k = mk('labKey', '🔑 تدوير المفاتيح والأسرار', drawK);
    [a, p, l, k].forEach(function (x) { if (anchor) main.insertBefore(x, anchor); else main.appendChild(x); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
