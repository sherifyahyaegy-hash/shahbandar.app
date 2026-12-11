/* aff-app.js — Z.10.29.11: تطبيق «مسوّق المنتجات» المستقل بالكامل (aff.html).
   مفيش أي ارتباط بحسابات شركاء المنصة (partners.html): هوية وجلسات وجداول مستقلة (affiliates).
   الدخول بتوكن قصير العمر بيتخزّن مهشّر في السيرفر (كلمة السر ما بتتخزّنش في المتصفح خالص). */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z', TK = 'shr_af_tok';
  var D = null, TAB = 'home', CAT = null;
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fm(n) { return String(Math.round((Number(n) || 0) * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function tok() { try { return localStorage.getItem(TK) || ''; } catch (e) { return ''; } }
  function setTok(t) { try { if (t) localStorage.setItem(TK, t); else localStorage.removeItem(TK); } catch (e) {} }
  function rpc(fn, a) {
    return fetch(U + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: JSON.stringify(a || {}) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); });
  }
  function link(slug, code) { return location.origin + '/?t=' + encodeURIComponent(slug) + '&aff=' + encodeURIComponent(code); }
  var ER = { bad_phone: 'رقم الموبايل غلط.', bad_name: 'اكتب اسمك.', bad_pin: 'كلمة السر لازم 8 حروف أو أكتر.', bad_email: 'الإيميل مش مظبوط.', exists: 'الرقم ده مسجّل قبل كده. ادخل من «عندك حساب؟».', too_many: 'الطلبات كتير دلوقتي. جرّب بعد شوية.', signup_closed: 'التسجيل متوقف مؤقتًا. كلّمنا على واتساب.' };
  var SALE = { pending: 'قيد المراجعة', approved: 'معتمدة', paid: 'اتصرفت', rejected: 'مرفوضة', reversed: 'مستردة' };
  var SCOL = { pending: '#e0b000', approved: '#3fb27f', paid: '#6aa9ff', rejected: '#b36', reversed: '#e07a3a' };
  var ENR = { active: 'شغّال', pending: 'مستني موافقة التاجر', paused: 'موقوف من التاجر', blocked: 'محظور' };
  var FLG = { self: 'شراء لنفسك', velocity: 'طلبات كتير من نفس الزبون', repeat_buyer: 'زبون متكرر', high: 'قيمة عالية — بتتراجع', clawback: 'استرداد بعد إلغاء', device: 'نفس جهازك — بتتراجع', device_multi: 'جهاز مشترك بين أكتر من زبون — بتتراجع' };
  var PM = { vodafone_cash: 'فودافون كاش', instapay: 'إنستاباي', bank: 'تحويل بنكي', cash: 'كاش', '': '—' };

  function css() {
    if ($('afcss')) return; var s = document.createElement('style'); s.id = 'afcss';
    s.textContent = '.afc{border:1px solid var(--bd,#262b52);border-radius:14px;padding:12px;margin:10px 0;overflow-wrap:anywhere;background:var(--card,#141833)}.afr{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.afr .btn,.afr button{flex:1 1 130px;min-height:44px}'
      + '.afl{width:100%;direction:ltr;font-size:13px;padding:8px;border-radius:10px;border:1px solid var(--bd,#262b52);background:transparent;color:inherit}.afp{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px dashed var(--bd,#262b52);flex-wrap:wrap}'
      + '.afs{display:inline-block;padding:2px 9px;border-radius:99px;font-size:12px;border:1px solid currentColor;white-space:nowrap}.afk{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px;margin:10px 0}.afk>div{background:#0b0d1f;border:1px solid var(--bd,#262b52);border-radius:14px;padding:10px 12px}.afk b{font-size:21px;display:block}.afk span{font-size:12px;color:var(--mu,#a9aed6)}'
      + '.afbar{display:flex;align-items:flex-end;gap:3px;height:90px;margin:8px 0}.afbar i{flex:1;background:linear-gradient(#ecd488,#d4af37);border-radius:3px 3px 0 0;min-height:2px}.afn{background:#2a2410;border:1px solid #6b5a1a;border-radius:12px;padding:8px 12px;margin:8px 0;font-size:14px}'
      + '.afw{display:grid;gap:8px;margin-top:8px}.afw input,.afw select{padding:10px;border-radius:10px;border:1px solid var(--bd,#262b52);background:#0b0d1f;color:var(--tx,#eef0ff);font:inherit;width:100%}';
    document.head.appendChild(s);
  }
  function chip(st) { return '<span class="afs" style="color:' + (SCOL[st] || '#aaa') + '">' + esc(SALE[st] || st) + '</span>'; }
  function msg(t, ok) { var m = $('afMsg'); if (m) { m.textContent = t || ''; m.style.color = ok ? '#3fb27f' : ''; } }

  function showAuth() { try { document.documentElement.classList.remove('hasTok'); } catch (e) {} var a = $('auth'), d = $('dash'); if (a) a.hidden = false; if (d) d.hidden = true; var h = $('affApp'); if (h) h.innerHTML = ''; var hs = $('affHero'); if (hs) hs.hidden = false; }
  function load(then) {
    var t = tok(); if (!t) { showAuth(); return; }
    rpc('aff_me', { p_tok: t }).then(function (d) {
      if (!d || !d.ok) { setTok(''); D = null; showAuth(); return; }
      D = d; draw(); if (then) then();
    }).catch(function () { msg('مفيش اتصال دلوقتي. جرّب تاني.'); });
  }
  function doLogin(r, m) {
    if (r && r.ok && r.token) { setTok(r.token); D = r; draw(); return true; }
    if (m) m.textContent = r && r.why === 'locked' ? 'حاولت كتير غلط. استنى شوية وجرّب تاني.' : r && r.why === 'suspended' ? 'الحساب موقوف. كلّم الإدارة.' : 'الموبايل أو كلمة السر غلط.';
    return false;
  }
  function bindAuth() {
    var rf = $('rf'), lf = $('lf'), fw = $('fw');
    if (fw) fw.href = 'https://wa.me/201090809047?text=' + encodeURIComponent('نسيت كلمة سر حساب مسوّق المنتجات، عايز أرجّعها.');
    try { var q = new URLSearchParams(location.search).get('ref'); if (q && /^[A-Za-z0-9]{4,10}$/.test(q)) localStorage.setItem('shr_ref', q.toUpperCase()); } catch (e) {}
    if (rf) rf.onsubmit = function (e) {
      e.preventDefault(); var m = $('rm'), b = $('rs'); m.textContent = 'بنسجّلك...'; b.disabled = true;
      rpc('affiliate_register', { p_name: $('rn').value, p_phone: $('rp').value, p_pin: $('rw').value, p_email: $('re').value, p_channel: $('rc').value })
        .then(function (r) { b.disabled = false; if (doLogin(r, m)) { m.textContent = ''; rf.reset(); } })
        .catch(function (x) { b.disabled = false; m.textContent = ER[(x && x.message) || ''] || 'حصلت مشكلة. جرّب تاني أو كلّمنا واتساب.'; });
    };
    if (lf) lf.onsubmit = function (e) {
      e.preventDefault(); var m = $('lm'), b = $('ls'); m.textContent = '...'; b.disabled = true;
      rpc('affiliate_login', { p_phone: $('lp').value, p_pin: $('lw').value })
        .then(function (r) { b.disabled = false; if (doLogin(r, m)) { m.textContent = ''; lf.reset(); } })
        .catch(function () { b.disabled = false; m.textContent = 'حصلت مشكلة. جرّب تاني.'; });
    };
  }

  function draw() {
    css(); fpSet(); var a = $('auth'), d = $('dash'), hs = $('affHero'); if (a) a.hidden = true; if (hs) hs.hidden = true; if (!d) return; d.hidden = false;
    var me = D.me || {}, tabs = [['home', '🏠 الرئيسية'], ['stores', '🏪 التجار'], ['links', '🔗 لينكاتي'], ['tools', '🧰 أدواتي'], ['earn', '💰 أرباحي'], ['rank', '🏆 الترتيب'], ['notes', '🔔 إشعارات' + (Number(D.unread) > 0 ? ' (' + D.unread + ')' : '')], ['acc', '👤 حسابي']];
    d.innerHTML = '<h2 style="margin-top:0">أهلًا ' + esc(me.name) + ' 👋 ' + (me.trusted ? '<span class="afs" style="color:#d4af37">⭐ مسوّق موثوق</span>' : '') + '</h2><div id="afMsg" class="mu" role="status"></div>'
      + '<div class="ptabs" id="afTabs">' + tabs.map(function (t) { return '<button type="button" data-tab="' + t[0] + '" class="' + (TAB === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div><div id="afBody"></div>';
    body();
  }
  function body() {
    var b = $('afBody'); if (!b) return;
    [].forEach.call(document.querySelectorAll('#afTabs button'), function (x) { x.className = x.dataset.tab === TAB ? 'on' : ''; });
    if (TAB === 'home') b.innerHTML = vHome(); else if (TAB === 'stores') { b.innerHTML = vStores(); if (!CAT) loadCat(); } else if (TAB === 'links') b.innerHTML = vLinks(); else if (TAB === 'tools') { b.innerHTML = '<div class="afc mu">⏳</div>'; if (window.ShrAFPro) ShrAFPro.mount(b, D); } else if (TAB === 'earn') b.innerHTML = vEarn(); else if (TAB === 'rank') b.innerHTML = vRank(); else if (TAB === 'notes') b.innerHTML = vNotes(); else b.innerHTML = vAcc();
  }
  function vHome() {
    var T = D.totals || {}, en = D.enrolls || [], dl = D.daily || [], mx = 1, h = '';
    dl.forEach(function (x) { mx = Math.max(mx, Number(x.c) || 0); });
    var pend = en.filter(function (e) { return e.status === 'pending'; }).length, fl = (D.sales || []).filter(function (s) { return s.flag && (s.status === 'pending' || s.status === 'approved'); }).length;
    h += '<div class="afk"><div><b>' + fm(T.approved) + ' ج</b><span>معتمد وجاهز للصرف</span></div><div><b>' + fm(T.review) + ' ج</b><span>قيد المراجعة</span></div><div><b>' + fm(T.paid) + ' ج</b><span>اتصرف لحد دلوقتي</span></div><div><b>' + esc(T.orders || 0) + '</b><span>طلبات متسلّمة</span></div><div><b>' + fm(T.sales_value) + ' ج</b><span>قيمة مبيعاتك</span></div></div>';
    if (pend) h += '<div class="afn">⏳ عندك ' + pend + ' انضمام مستني موافقة التاجر. هتشتغل أول ما يوافق.</div>';
    if (fl) h += '<div class="afn">🔎 ' + fl + ' طلب تحت المراجعة الإضافية (النظام بيتأكد إنها مبيعات حقيقية).</div>';
    if (Number(T.reversed) > 0) h += '<div class="afn">↩️ ' + fm(T.reversed) + ' ج اتسحبت بسبب طلبات اتلغت بعد الصرف.</div>';
    h += '<div class="afc"><b>أرباحك آخر 30 يوم</b>' + (dl.length ? '<div class="afbar" aria-label="رسم الأرباح">' + dl.map(function (x) { return '<i title="' + esc(x.d) + ': ' + fm(x.c) + ' ج" style="height:' + Math.max(3, Math.round((Number(x.c) || 0) / mx * 100)) + '%"></i>'; }).join('') + '</div>' : '<p class="mu">لسه مفيش مبيعات. ابدأ من «🏪 التجار» وانضم لبرنامج.</p>') + '</div>';
    if (!en.length) h += '<div class="afc"><b>ابدأ في 3 خطوات</b><ol><li>اختار تاجر من «🏪 التجار» وانضم.</li><li>خد لينكك من «🔗 لينكاتي» وشاركه.</li><li>تابع أرباحك من «💰 أرباحي» واطلب صرفها.</li></ol></div>';
    else h += '<div class="afc"><b>🔥 أفكار تزوّد مبيعاتك</b><ul><li>شارك لينك <b>منتج بعينه</b> مش المتجر كله، نسبة التحويل أعلى.</li><li>استخدم زرار «شارك» واختار القناة، النظام بيسجّل مصدر كل زيارة.</li><li>راجع «📊 إحصائيات اللينكات» عشان تعرف أنهي قناة بتجيب طلبات.</li></ul></div>';
    return h;
  }
  function loadCat() {
    rpc('aff_catalog', {}).then(function (c) { CAT = Array.isArray(c) ? c : []; if (TAB === 'stores') $('afBody').innerHTML = vStores(); }).catch(function () { var b = $('afBody'); if (b && TAB === 'stores') b.innerHTML = '<div class="afc mu">مفيش اتصال.</div>'; });
  }
  function vStores() {
    if (!CAT) return '<div class="afc mu">⏳ بنحمّل التجار…</div>';
    if (!CAT.length) return '<div class="afc mu">مفيش تجار فاتحين برنامج عمولة لسه. ارجع تاني قريب.</div>';
    var mine = {}; (D.enrolls || []).forEach(function (e) { mine[e.slug] = e; });
    return CAT.map(function (x) {
      var e = mine[x.slug];
      return '<div class="afc"><b>' + esc(x.name) + '</b> <span class="afs">عمولة حتى ' + esc(x.pct) + '%</span><div class="mu">' + esc(x.products) + ' منتج · الصرف بعد ' + esc(x.hold_days) + ' يوم من التسليم' + (Number(x.min_payout) > 0 ? ' · أقل سحب ' + fm(x.min_payout) + ' ج' : '') + (x.approval === 'manual' ? ' · الانضمام بموافقة التاجر' : '') + (x.terms ? '<br>' + esc(x.terms) : '') + '</div>'
        + '<div class="afr">' + (e ? '<span class="afs" style="color:#3fb27f">✔ ' + esc(ENR[e.status] || e.status) + '</span>' : '<button class="btn" type="button" data-j="' + esc(x.slug) + '">✅ انضم وخد لينكك</button>') + '<button class="btn" type="button" data-p="' + esc(x.slug) + '">📦 المنتجات والنسب</button></div><div id="afx-' + esc(x.slug) + '"></div></div>';
    }).join('');
  }
  function vLinks() {
    var en = D.enrolls || []; if (!en.length) return '<div class="afc mu">انضم لتاجر الأول من «🏪 التجار» وهتلاقي لينكاتك هنا.</div>';
    return '<div class="afr"><button class="btn" type="button" id="afStat">📊 إحصائيات اللينكات (زيارات وطلبات)</button></div><div id="afStatBox"></div>' + en.map(function (e) {
      var l = link(e.slug, e.code), ok = e.status === 'active' && e.program_on;
      return '<div class="afc"><b>' + esc(e.name) + '</b> <span class="afs" style="color:' + (ok ? '#3fb27f' : '#e0b000') + '">' + esc(ok ? 'شغّال' : (ENR[e.status] || e.status) + (e.program_on ? '' : ' · البرنامج متوقف')) + '</span>'
        + '<div class="mu">كودك: <b dir="ltr">' + esc(e.code) + '</b> · عمولتك ' + esc(e.pct) + '%</div><input class="afl" readonly value="' + esc(l) + '">'
        + '<div class="afr"><button class="btn" type="button" data-c="' + esc(l) + '">📋 انسخ اللينك</button><button class="btn" type="button" data-sh="' + esc(e.slug) + '" data-code="' + esc(e.code) + '" data-nm="' + esc(e.name) + '">📤 شارك المتجر</button></div>'
        + '<div class="afr"><button class="btn" type="button" data-pl="' + esc(e.slug) + '" data-code="' + esc(e.code) + '">🛍️ منتجاتي ولينكاتها</button></div><div id="afpl-' + esc(e.slug) + '"></div></div>';
    }).join('');
  }
  function vEarn() {
    var en = D.enrolls || [], sl = D.sales || [], po = D.payouts || [], h = '';
    h += en.map(function (e) {
      var can = e.withdraw_on && e.status === 'active' && Number(e.approved) > 0 && !(Number(e.open_request) > 0);
      return '<div class="afc"><b>' + esc(e.name) + '</b>' + tierBox(e) + '<div class="afp"><span>طلبات متسلّمة</span><b>' + esc(e.orders) + '</b></div><div class="afp"><span>قيد المراجعة</span><b>' + fm(e.review) + ' ج</b></div><div class="afp"><span>معتمد (قابل للسحب)</span><b>' + fm(e.approved) + ' ج</b></div><div class="afp"><span>اتصرف</span><b>' + fm(e.paid) + ' ج</b></div>'
        + (Number(e.open_request) > 0 ? '<div class="afn">⏳ طلب سحب ' + fm(e.open_request) + ' ج مستني التاجر.</div>' : '')
        + (can ? '<div class="afr"><button class="btn" type="button" data-wd="' + esc(e.slug) + '" data-max="' + esc(e.approved) + '" data-min="' + esc(e.min_payout) + '">💸 اطلب صرف أرباحك</button></div><div id="afwd-' + esc(e.slug) + '"></div>' : '') + '</div>';
    }).join('') || '<div class="afc mu">مفيش انضمامات لسه.</div>';
    if (sl.length) h += '<h3>آخر الطلبات</h3><div class="afc">' + sl.map(function (s) { return '<div class="afp"><span>' + esc(s.store) + ' · #' + esc(s.ref) + '<br><span class="mu">' + esc(String(s.at || '').slice(0, 10)) + (s.flag ? ' · ' + esc(FLG[s.flag] || s.flag) : '') + '</span></span><span>' + fm(s.commission) + ' ج ' + chip(s.status) + '</span></div>'; }).join('') + '</div>';
    if (po.length) h += '<h3>دفعاتي</h3><div class="afc">' + po.map(function (p) { return '<div class="afp"><span>' + esc(p.store) + ' · ' + esc(String(p.at || '').slice(0, 10)) + '</span><span>' + fm(p.amount) + ' ج <span class="afs">' + esc({ requested: 'مستني', paid: 'اتصرفت', rejected: 'مرفوض' }[p.status] || p.status) + '</span></span></div>'; }).join('') + '</div>';
    h += stmtBox();
    return h;
  }

  function tierBox(e) {
    var h = '', t = e.tier || {};
    if (t.on) h += '<div class="afn">🏅 شريحتك الشهرية: <b>' + esc(t.name) + '</b>' + (Number(t.bonus) > 0 ? ' (+' + fm(t.bonus) + '٪ على عمولتك)' : '') + '<br><span class="mu">مبيعاتك الشهر ده: ' + fm(t.month_sales) + ' ج' + (t.next_name ? ' — فاضل ' + fm(Number(t.next_min) - Number(t.month_sales)) + ' ج وتوصل «' + esc(t.next_name) + '»' + (Number(t.next_bonus) > 0 ? ' (+' + fm(t.next_bonus) + '٪)' : '') : ' — وصلت لأعلى شريحة 🎉') + '</span></div>';
    if (Number(e.ref_disc) > 0 && e.status === 'active' && e.code) h += '<div class="afn">🎁 كود خصم لزباينك: <b dir="ltr">' + esc(e.code) + '</b> (خصم ' + fm(e.ref_disc) + '٪) <button class="btn" type="button" data-cpy="' + esc(e.code) + '" style="padding:4px 10px">نسخ</button><br><span class="mu">أي زبون يكتب الكود في السلة بياخد الخصم، وطلبه بيتنسب ليك.</span></div>';
    return h;
  }
  function stmtBox() {
    return '<h3>📄 كشوف الحساب</h3><div class="afc"><div class="afr">' + [['month', 'الشهر ده'], ['prev', 'الشهر اللي فات'], ['year', 'السنة دي'], ['tax', 'تقرير ضريبي (آخر 12 شهر)']].map(function (x) { return '<button class="btn" type="button" data-st="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="mu" style="margin-top:6px">بيفتح صفحة جاهزة للطباعة أو الحفظ PDF.</div></div>';
  }
  function activeEn() { return (D.enrolls || []).filter(function (e) { return e.status === 'active' && e.board_on !== false; }); }
  function vRank() {
    var en = activeEn(); if (!en.length) return '<div class="afc mu">الترتيب بيظهر لما تبقى مفعّل عند تاجر ولوحة الترتيب شغّالة عنده.</div>';
    setTimeout(loadRank, 0);
    return en.map(function (e) { return '<div class="afc" id="rk-' + esc(e.slug) + '"><b>🏆 ' + esc(e.name) + '</b><div class="mu">⏳</div></div>'; }).join('');
  }
  function rankHtml(e, r) {
    if (!r || !r.ok) return '<b>🏆 ' + esc(e.name) + '</b><div class="mu">مش متاح دلوقتي.</div>';
    if (r.off) return '<b>🏆 ' + esc(e.name) + '</b><div class="mu">التاجر قفل لوحة الترتيب.</div>';
    var med = ['🥇', '🥈', '🥉'], h = '<b>🏆 ' + esc(e.name) + '</b> <span class="mu">ترتيب شهر ' + esc(r.month) + '</span>';
    if (r.prize) h += '<div class="afn">🎁 الجايزة: ' + esc(r.prize) + '</div>';
    h += (r.top || []).map(function (x) { return '<div class="afp"' + (x.me ? ' style="background:#2a2410;border-radius:8px;padding:6px"' : '') + '><span>' + (med[x.rank - 1] || ('#' + esc(x.rank))) + ' ' + esc(x.name) + (x.me ? ' (إنت)' : '') + '</span><span>' + esc(x.orders) + ' طلب</span></div>'; }).join('') || '<div class="mu">مفيش مبيعات الشهر ده لسه.</div>';
    if (r.me && !(r.top || []).some(function (x) { return x.me; })) h += '<div class="afn">ترتيبك: <b>' + esc(r.me.rank) + '</b> من ' + esc(r.me.of) + ' — ' + esc(r.me.orders) + ' طلب</div>';
    return h;
  }
  function loadRank() {
    activeEn().forEach(function (e) {
      rpc('aff_board_me', { p_tok: tok(), p_slug: e.slug }).then(function (r) { var bx = $('rk-' + e.slug); if (bx) bx.innerHTML = rankHtml(e, r); }).catch(function () { var bx = $('rk-' + e.slug); if (bx) bx.innerHTML = '<b>🏆 ' + esc(e.name) + '</b><div class="mu">مفيش اتصال.</div>'; });
    });
  }
  function vNotes() { setTimeout(loadNotes, 0); return '<div class="afc" id="afNotes"><div class="mu">⏳</div></div>'; }
  function loadNotes() {
    rpc('aff_notes_list', { p_tok: tok() }).then(function (r) {
      var bx = $('afNotes'); if (!bx) return; var n = (r && r.notes) || [];
      bx.innerHTML = n.length ? n.map(function (x) { return '<div class="afp"' + (x.read ? '' : ' style="background:#2a2410;border-radius:8px;padding:6px"') + '><span><b>' + esc(x.title) + '</b><br><span class="mu">' + esc(x.body || '') + '</span></span><span class="mu">' + esc(String(x.at || '').slice(0, 10)) + '</span></div>'; }).join('') : '<div class="mu">مفيش إشعارات لسه. أول ما يتسجّل طلب بعمولتك أو يتحرّك طلب سحب هتلاقيه هنا.</div>';
      if (Number(D.unread) > 0) { rpc('aff_notes_read', { p_tok: tok() }).catch(function () {}); D.unread = 0; var tb = document.querySelector('#afTabs button[data-tab="notes"]'); if (tb) tb.textContent = '🔔 إشعارات'; }
    }).catch(function () { var bx = $('afNotes'); if (bx) bx.innerHTML = '<div class="mu">مفيش اتصال.</div>'; });
  }
  var FPD = 0;
  function shrFp() { try { var s = [navigator.userAgent, screen.width + 'x' + screen.height + 'x' + screen.colorDepth, navigator.language, (Intl.DateTimeFormat().resolvedOptions().timeZone || ''), navigator.hardwareConcurrency || '', navigator.platform || ''].join('|'); if (!window.crypto || !crypto.subtle) return Promise.resolve(null); return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) { return Array.from(new Uint8Array(b)).slice(0, 16).map(function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }).catch(function () { return null; }); } catch (e) { return Promise.resolve(null); } }
  function fpSet() { if (FPD) return; FPD = 1; shrFp().then(function (fp) { if (fp) rpc('aff_set_fp', { p_tok: tok(), p_fp: fp }).catch(function () {}); }); }
  function vAcc() {
    var m = D.me || {}, pm = m.payout_method || '';
    return '<div class="afc"><b>بياناتي</b><div class="afw"><input id="pa_n" maxlength="60" value="' + esc(m.name) + '" placeholder="الاسم" aria-label="الاسم"><input id="pa_e" type="email" maxlength="120" value="' + esc(m.email || '') + '" placeholder="الإيميل" aria-label="الإيميل"><input id="pa_c" maxlength="60" value="' + esc(m.channel || '') + '" placeholder="هتسوّق فين؟" aria-label="القناة">'
      + '<select id="pa_m" aria-label="طريقة استلام الأرباح"><option value="">طريقة استلام الأرباح</option>' + ['vodafone_cash', 'instapay', 'bank', 'cash'].map(function (k) { return '<option value="' + k + '"' + (pm === k ? ' selected' : '') + '>' + PM[k] + '</option>'; }).join('') + '</select><input id="pa_a" maxlength="60" value="' + esc(m.payout_account || '') + '" placeholder="رقم المحفظة أو الحساب" inputmode="tel" aria-label="رقم الحساب">'
      + '<button class="btn" type="button" id="paSave">💾 احفظ</button></div></div>'
      + '<div class="afc"><b>🔐 غيّر كلمة السر</b><div class="afw"><input id="pw_o" type="password" placeholder="كلمة السر الحالية" autocomplete="current-password"><input id="pw_n" type="password" placeholder="كلمة السر الجديدة (8 أو أكتر)" autocomplete="new-password" minlength="8"><button class="btn" type="button" id="pwSave">تغيير</button></div><p class="mu">بعد التغيير بتتقفل الأجهزة التانية تلقائيًا.</p></div>'
      + '<div class="afc"><div class="mu">رقم الموبايل: <b dir="ltr">' + esc(m.phone) + '</b> · مسجّل من ' + esc(String(m.since || '').slice(0, 10)) + '</div><div class="afr"><button class="btn" type="button" id="afOut">تسجيل خروج</button></div></div>';
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('button[data-tab],[data-j],[data-p],[data-c],[data-sh],[data-pl],[data-pc],[data-ps],[data-wd],#paSave,#pwSave,#afOut,#afStat,[data-wdgo],[data-cpy],[data-st]'); if (!t) return;
    var ds = t.dataset;
    if (ds.tab) { TAB = ds.tab; body(); return; }
    if (ds.cpy) { var cv = ds.cpy; (navigator.clipboard ? navigator.clipboard.writeText(cv) : Promise.reject()).then(function () { t.textContent = '✔ اتنسخ'; }, function () { t.textContent = cv; }); return; }
    if (ds.st) { if (!window.ShrStatement) { msg('أداة الكشوف لسه بتتحمّل. جرّب تاني.'); return; } msg('⏳ بنجهّز الكشف...', true); ShrStatement.runAff(ds.st, function (pr) { return rpc('aff_statement', { p_tok: tok(), p_from: pr.from, p_to: pr.to }); }, function () { msg('ما قدرناش نجهّز الكشف. جرّب تاني.'); }); setTimeout(function () { msg(''); }, 2500); return; }
    if (t.id === 'afOut') { rpc('affiliate_logout', { p_tok: tok() }).catch(function () {}); setTok(''); try { if (sba()) sba().auth.signOut({ scope: 'local' }); } catch (e) {} D = null; CAT = null; TAB = 'home'; showAuth(); window.scrollTo(0, 0); return; }
    if (t.id === 'afStat') { var bx0 = $('afStatBox'); bx0.innerHTML = '<div class="mu">⏳</div>'; rpc('aff_link_stats', { p_tok: tok(), p_days: 30 }).then(function (r) { var L = (r && r.links) || []; bx0.innerHTML = '<div class="afc"><b>آخر 30 يوم</b>' + (L.length ? L.map(function (x) { var s = Object.keys(x.by_src || {}).map(function (k) { return esc(k) + ': ' + esc(x.by_src[k]); }).join(' · '); return '<div class="afp"><span>' + esc(x.store) + '<br><span class="mu">' + (s || 'مفيش زيارات') + '</span></span><span>' + esc(x.visits) + ' زيارة · ' + esc(x.orders) + ' طلب</span></div>'; }).join('') : '<p class="mu">لسه مفيش بيانات.</p>') + '</div>'; }); return; }
    if (t.id === 'paSave') { rpc('aff_profile_save', { p_tok: tok(), p_profile: { name: $('pa_n').value, email: $('pa_e').value, channel: $('pa_c').value, payout_method: $('pa_m').value, payout_account: $('pa_a').value } }).then(function (r) { if (r && r.ok) { msg('اتحفظت ✔', true); load(); } else msg(r && r.why === 'bad_email' ? 'الإيميل مش مظبوط.' : 'مقدرناش نحفظ.'); }); return; }
    if (t.id === 'pwSave') { rpc('aff_change_pin', { p_tok: tok(), p_old: $('pw_o').value, p_new: $('pw_n').value }).then(function (r) { if (r && r.ok) { msg('اتغيّرت كلمة السر ✔', true); $('pw_o').value = ''; $('pw_n').value = ''; } else msg(r && r.why === 'wrong_old' ? 'كلمة السر الحالية غلط.' : r && r.why === 'bad_pin' ? 'الجديدة لازم 8 حروف أو أكتر.' : 'مقدرناش نغيّر.'); }); return; }
    if (ds.c) { try { navigator.clipboard.writeText(ds.c); t.textContent = '✔ اتنسخ'; } catch (e) { var i = t.parentNode.previousElementSibling; if (i && i.select) i.select(); } return; }
    if (ds.j) { t.disabled = true; rpc('aff_join', { p_tok: tok(), p_slug: ds.j }).then(function (r) { t.disabled = false; if (r && r.ok) { msg(r.status === 'pending' ? 'اتبعت طلب انضمامك ✔ مستني موافقة التاجر.' : 'اتم الانضمام ✔ لينكك جاهز في «🔗 لينكاتي».', true); load(); } else msg(r && r.why === 'bad' ? 'سجّل دخول تاني.' : r && r.why === 'noprogram' ? 'التاجر قفل البرنامج.' : 'مقدرناش ننضم دلوقتي.'); }).catch(function () { t.disabled = false; msg('مفيش اتصال.'); }); return; }
    if (ds.p) { var box = $('afx-' + ds.p); box.innerHTML = '<div class="mu">⏳</div>'; rpc('aff_products', { p_slug: ds.p }).then(function (l) { box.innerHTML = Array.isArray(l) && l.length ? l.map(function (p) { return '<div class="afp"><span>' + esc(p.name) + '</span><b>' + esc(p.pct) + '%</b></div>'; }).join('') : '<div class="mu">مفيش منتجات متاحة.</div>'; }); return; }
    if (ds.sh) { if (!window.ShrShare) { msg('أداة المشاركة لسه بتتحمّل. جرّب تاني.'); return; } ShrShare.open({ heading: 'شارك المتجر', title: ds.nm, text: '🛒 اطلب من ' + ds.nm + ' بسهولة', mk: function (src) { return ShrShare.storeLink(ds.sh, { aff: ds.code, src: src }); } }); return; }
    if (ds.pc || ds.ps) {
      var pr = (ds.pc || ds.ps).split('|'); if (!window.ShrShare) { msg('أداة المشاركة لسه بتتحمّل. جرّب تاني.'); return; }
      if (ds.pc) { ShrShare.copy(ShrShare.productLink(pr[0], pr[1], { aff: pr[2], src: 'copy' }), function (ok) { t.textContent = ok ? '✔ اتنسخ' : 'انسخ تاني'; }); return; }
      ShrShare.open({ heading: 'شارك المنتج', title: pr[3] || '', text: '🛒 ' + (pr[3] || '') + (pr[4] ? '\n' + pr[4] + ' ج' : ''), mk: function (src) { return ShrShare.productLink(pr[0], pr[1], { aff: pr[2], src: src }); } }); return;
    }
    if (ds.pl) {
      var bx = $('afpl-' + ds.pl), cd = ds.code, sl = ds.pl; if (bx.innerHTML) { bx.innerHTML = ''; return; } bx.innerHTML = '<div class="mu">⏳ بنحمّل المنتجات…</div>';
      rpc('aff_products', { p_slug: sl }).then(function (list) {
        if (!Array.isArray(list) || !list.length) { bx.innerHTML = '<div class="mu">مفيش منتجات متاحة.</div>'; return; }
        bx.innerHTML = '<div class="mu" style="margin:6px 0">كل منتج ليه لينك خاص بيك. أي طلب بيتسلّم من اللينك بتاخد عمولته.</div>' + list.map(function (p) {
          var est = p.price != null ? Math.round(Number(p.price) * Number(p.pct)) / 100 : null, d = esc(sl) + '|' + esc(p.id) + '|' + esc(cd) + '|' + esc(p.name) + '|' + (p.price != null ? esc(p.price) : '');
          return '<div class="afp"><span style="flex:1 1 100%"><b>' + esc(p.name) + '</b>' + (p.price != null ? ' · ' + fm(p.price) + ' ج' : '') + ' · عمولتك ' + esc(p.pct) + '%' + (est != null ? ' (≈ ' + fm(est) + ' ج للقطعة)' : '') + '</span><button class="btn" type="button" data-pc="' + d + '">📋 انسخ</button><button class="btn" type="button" data-ps="' + d + '">📤 شارك</button></div>';
        }).join('');
      }).catch(function () { bx.innerHTML = '<div class="mu">مفيش اتصال.</div>'; }); return;
    }
    if (ds.wd) {
      var wb = $('afwd-' + ds.wd), me = D.me || {}; if (wb.innerHTML) { wb.innerHTML = ''; return; }
      wb.innerHTML = '<div class="afw"><input id="wd_a" type="number" inputmode="decimal" min="' + esc(ds.min || 1) + '" max="' + esc(ds.max) + '" value="' + esc(ds.max) + '" aria-label="المبلغ"><select id="wd_m" aria-label="الطريقة">' + ['vodafone_cash', 'instapay', 'bank', 'cash'].map(function (k) { return '<option value="' + k + '"' + (me.payout_method === k ? ' selected' : '') + '>' + PM[k] + '</option>'; }).join('') + '</select><input id="wd_c" value="' + esc(me.payout_account || '') + '" placeholder="رقم المحفظة أو الحساب" aria-label="الحساب"><button class="btn" type="button" data-wdgo="' + esc(ds.wd) + '">إرسال الطلب للتاجر</button></div>'; return;
    }
    if (ds.wdgo) { t.disabled = true; rpc('aff_payout_request', { p_tok: tok(), p_slug: ds.wdgo, p_amount: Number($('wd_a').value), p_method: $('wd_m').value, p_account: $('wd_c').value }).then(function (r) { t.disabled = false; if (r && r.ok) { msg('اتبعت طلب الصرف للتاجر ✔', true); load(); } else msg({ amount: 'المبلغ أكبر من المتاح.', min: 'المبلغ أقل من الحد الأدنى (' + (r && r.min) + ' ج).', open_request: 'عندك طلب مستني بالفعل.', off: 'التاجر قافل طلبات الصرف.' }[r && r.why] || 'مقدرناش نبعت الطلب.'); }).catch(function () { t.disabled = false; msg('مفيش اتصال.'); }); }
  });


  /* ---------- Z.10.29.20 (ش-196): دخول/تسجيل بجوجل وفيسبوك لتطبيق المسوّقين ----------
     جلسة Supabase خاصة بالتطبيق (sb-shr-aff-auth-token) بتدفق PKCE: الكود بيتبدّل جوه المكتبة ومفيش توكن بيتقبل من الرابط خالص.
     بعد التبديل بنطلب توكن مسوّق قصير العمر من aff_oauth_login ونقفل جلسة Supabase المحلية فورًا. */
  var SBA = null;
  function sba() {
    if (SBA) return SBA; if (!window.supabase || !window.supabase.createClient) return null;
    SBA = window.supabase.createClient(U, K, { auth: { storageKey: 'sb-shr-aff-auth-token', flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storage: window.localStorage } });
    return SBA;
  }
  function socialBox() {
    var a = $('auth'); if (!a || $('afSoc') || !sba()) return;
    var d = document.createElement('div'); d.id = 'afSoc'; d.className = 'card';
    d.innerHTML = '<b>أو سجّل / ادخل بحساب:</b><div class="afr"><button type="button" class="btn" data-sp="google">🟢 جوجل</button><button type="button" class="btn alt" data-sp="facebook">🔵 فيسبوك</button></div><div id="afSocM" class="mu" role="status"></div>';
    var h = $('join'); if (h && h.parentNode === a) a.insertBefore(d, h.nextSibling); else a.insertBefore(d, a.firstChild);
    [].forEach.call(d.querySelectorAll('[data-sp]'), function (b) {
      b.onclick = function () {
        var m = $('afSocM'); m.textContent = 'بنفتحلك الدخول...'; b.disabled = true;
        sba().auth.signInWithOAuth({ provider: b.getAttribute('data-sp'), options: { redirectTo: location.origin + location.pathname } }).then(function (r) { if (r && r.error) { b.disabled = false; m.textContent = 'مقدرناش نفتح الدخول دلوقتي، جرّب تاني.'; } }).catch(function () { b.disabled = false; m.textContent = 'مقدرناش نفتح الدخول دلوقتي، جرّب تاني.'; });
      };
    });
  }
  var SOCERR = { exists: 'الرقم ده مسجّل قبل كده. ادخل بالموبايل وكلمة السر من «عندك حساب؟».', bad_phone: 'رقم الموبايل غلط.', bad_name: 'اكتب اسمك.', signup_closed: 'التسجيل متوقف مؤقتًا. كلّمنا على واتساب.', too_many: 'الطلبات كتير دلوقتي. جرّب بعد شوية.' };
  function oauthFinish() {
    var c = sba(); if (!c) return;
    c.auth.getSession().then(function (g) {
      var ss = g && g.data && g.data.session; if (!ss) return;
      try { if (/access_token=|refresh_token=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      var a = $('auth'); if (a) a.hidden = false;
      function ask(params, m) {
        return c.rpc('aff_oauth_login', params).then(function (x) {
          if (x.error) { var em = (x.error.message || ''); if (em.indexOf('exists') > -1 && params && params.p_phone) return linkForm(params.p_phone); if (m) m.textContent = SOCERR[em] || 'حصلت مشكلة، جرّب تاني.'; if (!m) msg('حصلت مشكلة في الدخول بالحساب، جرّب تاني.'); return; }
          var r = x.data;
          if (r && r.ok && r.token) { setTok(r.token); D = r; try { c.auth.signOut({ scope: 'local' }); } catch (e) {} draw(); return; }
          if (r && r.why === 'need_phone') return phoneForm(r.name || (ss.user && ss.user.user_metadata && ss.user.user_metadata.full_name) || '');
          if (r && r.why === 'suspended') { try { c.auth.signOut({ scope: 'local' }); } catch (e) {} if (m) m.textContent = 'الحساب موقوف. كلّم الإدارة.'; return; }
          if (m) m.textContent = 'مقدرناش ندخّلك، جرّب تاني.';
        });
      }
      function phoneForm(nm) {
        var box = $('afSoc') || (function () { var d = document.createElement('div'); d.id = 'afSoc'; d.className = 'card'; if (a) a.insertBefore(d, a.firstChild); return d; })();
        box.innerHTML = '<b>كمّل تسجيلك كمسوّق</b><p class="mu">محتاجين رقم موبايلك بس (مش هنبعتلك واتساب).</p><form id="afOf" class="fm"><input id="afOn" placeholder="الاسم" value="' + esc(nm) + '" required><input id="afOp" placeholder="رقم الموبايل" inputmode="tel" required><button class="btn" type="submit">سجّلني</button><button class="btn alt" type="button" id="afOx">إلغاء</button><div id="afOm" class="mu" role="status"></div></form>';
        $('afOx').onclick = function () { try { c.auth.signOut({ scope: 'local' }); } catch (e) {} box.remove(); socialBox(); };
        $('afOf').onsubmit = function (e) { e.preventDefault(); var m = $('afOm'); m.textContent = '...'; ask({ p_name: $('afOn').value, p_phone: $('afOp').value }, m); };
      }
      /* Z.10.29.23 (ش-215): الرقم مسجّل بحساب قديم ← نربط الحساب الاجتماعي بيه بعد إثبات الـPIN (aff_oauth_link) */
      function linkForm(ph) {
        var box = $('afSoc') || (function () { var d = document.createElement('div'); d.id = 'afSoc'; d.className = 'card'; if (a) a.insertBefore(d, a.firstChild); return d; })();
        box.innerHTML = '<b>الرقم ده عندنا قبل كده</b><p class="mu">اكتب كلمة السر (PIN) بتاعة حسابك القديم عشان نربط حسابك بجوجل/فيسبوك بيه.</p><form id="afLf" class="fm"><input id="afLp" type="password" placeholder="كلمة السر" autocomplete="current-password" required><button class="btn" type="submit">اربط الحساب</button><button class="btn alt" type="button" id="afLx">إلغاء</button><div id="afLm" class="mu" role="status"></div></form>';
        $('afLx').onclick = function () { try { c.auth.signOut({ scope: 'local' }); } catch (e) {} box.remove(); socialBox(); };
        $('afLf').onsubmit = function (e) {
          e.preventDefault(); var m = $('afLm'); m.textContent = '...';
          c.rpc('aff_oauth_link', { p_phone: ph, p_pin: $('afLp').value }).then(function (x) {
            var r = x && x.data;
            if (x && x.error) { m.textContent = /rate|limit|too_many/i.test(x.error.message || '') ? 'محاولات كتير. جرّب بعد شوية.' : 'حصلت مشكلة، جرّب تاني.'; return; }
            if (r && r.ok && r.token) { setTok(r.token); D = r; try { c.auth.signOut({ scope: 'local' }); } catch (e2) {} draw(); return; }
            m.textContent = ({ wrong: 'كلمة السر غلط.', suspended: 'الحساب موقوف. كلّم الإدارة.', already_linked: 'حسابك الاجتماعي مربوط بحساب مسوّق بالفعل.', linked_other: 'الرقم ده مربوط بحساب اجتماعي تاني. كلّمنا على واتساب.', bad_input: 'راجع الرقم وكلمة السر.' })[r && r.why] || 'مقدرناش نربط الحساب، جرّب تاني.';
          }).catch(function () { m.textContent = 'مفيش اتصال.'; });
        };
      }
      ask({}, null);
    }).catch(function () {});
  }
  function boot() {
    css(); bindAuth(); socialBox(); oauthFinish();
    var go = function () { try { var f = JSON.parse(localStorage.getItem('shr_flags') || '{}'); if (f && f.affiliate_signup === false) { var rf = $('rf'); if (rf) rf.parentNode.innerHTML = '<div class="mu">التسجيل متوقف مؤقتًا. كلّمنا على واتساب.</div>'; } } catch (e) {} load(); };
    go();
  }
  var FACTS_OFF = false; try { rpc('feat_public', { p_key: 'shiko_marketer_facts' }).then(function (v) { if (v === false) FACTS_OFF = true; }, function () {}); } catch (e) {}
  function facts() {
    if (FACTS_OFF) return {};
    var o = {}; try {
      if (!D) return { logged_in: false };
      var T = D.totals || {}, me = D.me || {}; o.logged_in = true; o.trusted = !!me.trusted; o.totals = {};
      Object.keys(T).slice(0, 14).forEach(function (k) { var v = T[k]; if (typeof v === 'number' || (typeof v === 'string' && v.length < 40)) o.totals[k] = v; });
      o.stores = (D.enrolls || []).length; o.pending_stores = (D.enrolls || []).filter(function (e) { return e && e.status && e.status !== 'active' && e.status !== 'approved'; }).length;
      o.payout_requests = (D.payouts || []).length; o.unread_notes = Number(D.unread) || 0; o.tab = TAB;
    } catch (e) {} return o;
  }
  window.ShrAF = { rpc: rpc, tok: tok, load: load, facts: facts };
  try { if (window.ShrTickets) ShrTickets.init({ p: 'aff', logged: function () { return !!tok(); }, call: function (n, a) { return rpc(n, Object.assign({ p_tok: tok() }, a || {})); } }); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
