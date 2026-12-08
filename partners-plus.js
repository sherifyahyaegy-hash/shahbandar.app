/* partners-plus.js — شاهبندر Z.10.26: إضافات تطبيق «شريك الشاهبندر»: دخول جوجل/فيسبوك، مستوى المسوّق، سحب المستحقات، طلبات للإدارة، تكملة الحساب، وتحكم البرج في الشكل (partner_ui). */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fm(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  /* Z.10.29.20 (ش-200): جلسة المسوّق بعد جوجل/فيسبوك بقت جلسة Supabase حقيقية (PKCE) بتتجدد لوحدها ومخزّنة بمفتاح الدور sb-shr-partner-auth-token،
     وأي توكن جاي من الرابط (#access_token أو refresh_token) بيتمسح ومابيتقبلش. التوكن الحالي في الذاكرة بس (window.__mkTok) ومفيش sessionStorage. */
  try { if (/(^|[#&])(access_token|refresh_token|provider_token)=/.test(location.hash || '')) history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  try { sessionStorage.removeItem('shr_mk_tok'); } catch (e) {}
  var SBP = null;
  try { if (window.supabase && window.supabase.createClient) SBP = window.supabase.createClient(U, K, { auth: { storageKey: 'sb-shr-partner-auth-token', flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, storage: window.localStorage } }); } catch (e) {}
  window.__mkTok = '';
  function syncTok(sess) { window.__mkTok = (sess && sess.access_token) || ''; }
  if (SBP) SBP.auth.onAuthStateChange(function (ev, sess) { syncTok(sess); });
  window.__mkSignOut = function () { try { if (SBP) SBP.auth.signOut({ scope: 'local' }); } catch (e) {} window.__mkTok = ''; };
  function creds() { try { return JSON.parse(sessionStorage.getItem('shr_mkp') || 'null'); } catch (e) { return null; } }
  function rpc(fn, a) { return fetch(U + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + (window.__mkTok || K), 'Content-Type': 'application/json' }, body: JSON.stringify(a || {}) }).then(function (r) { return r.json(); }); }
  function mk(fn, a) { var c = creds(); a = a || {}; a.p_phone = window.__mkTok ? null : (c && c.p) || null; a.p_pin = window.__mkTok ? null : (c && c.w) || null; return rpc(fn, a); }
  var ACC = { buttons: 0 };
  try { if (window.ShrTickets) ShrTickets.init({ p: 'mk', logged: function () { return !!window.__mkTok || !!creds(); }, call: function (n, a) { return mk(n, a); } }); } catch (e) {}
  /* ---------- تحكم البرج في الشكل ---------- */
  function ui(c) {
    var p = (c && c.partner) || {}, r = document.documentElement.style;
    var T = { emerald: ['#3ddc97', '#04251a'], royal: ['#7aa2ff', '#0b1230'], gold: ['', ''] }[p.theme || 'gold'];
    if (T && T[0]) r.setProperty('--gd', T[0]);
    var top = document.querySelector('main > .mu');
    if (p.notice && top && !$('pnotice')) { var n = document.createElement('div'); n.id = 'pnotice'; n.className = 'card'; n.style.cssText = 'border-color:var(--gd);font-weight:700'; n.textContent = '📢 ' + p.notice; top.insertAdjacentElement('afterend', n); }
    if (p.banner && !$('pbanner')) { var im = document.createElement('img'); im.id = 'pbanner'; im.src = p.banner; im.alt = ''; im.style.cssText = 'width:100%;border-radius:14px;margin:8px 0;display:block'; (top || document.body).insertAdjacentElement('afterend', im); }
    if (p.video && !$('pvideo')) { var v = document.createElement('video'); v.id = 'pvideo'; v.src = p.video; v.controls = true; v.muted = true; v.playsInline = true; v.style.cssText = 'width:100%;border-radius:14px;margin:8px 0;display:block'; (top || document.body).insertAdjacentElement('afterend', v); }
    if (p.bg && !$('pbg')) { var b = document.createElement(/\.(mp4|webm)(\?|$)/i.test(p.bg) ? 'video' : 'div'); b.id = 'pbg'; if (b.tagName === 'VIDEO') { b.src = p.bg; b.autoplay = true; b.muted = true; b.loop = true; b.playsInline = true; b.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;object-fit:cover;opacity:.25;z-index:-1'; } else b.style.cssText = 'position:fixed;inset:0;background:url("' + p.bg.replace(/"/g, '') + '") center/cover;opacity:.25;z-index:-1'; document.body.appendChild(b); }
    var t = p.tabs || {}; ['guide', 'warn', 'tpl', 'lvl', 'help'].forEach(function (k) { if (t[k] === false) { var bt = document.querySelector('#ptabs [data-pg="' + k + '"]'); if (bt) bt.style.display = 'none'; } });
    ACC.noPay = t.pay === false;
  }
  fetch(U + '/rest/v1/rpc/public_pay_cfg', { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.json(); }).then(ui).catch(function () {});
  /* ---------- دخول جوجل / فيسبوك ---------- */
  function social() {
    var a = $('auth'); if (!a || $('socl')) return;
    var d = document.createElement('div'); d.id = 'socl'; d.className = 'card';
    d.innerHTML = '<b>أو ادخل / سجّل بحساب:</b><div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn" style="flex:1" data-sp="google">🟢 جوجل</button><button type="button" class="btn alt" style="flex:1" data-sp="facebook">🔵 فيسبوك</button></div><div id="soc_m" class="mu"></div>';
    [].forEach.call(d.querySelectorAll('[data-sp]'), function (b) { b.onclick = function () { var m = $('soc_m'); if (!SBP) { m.textContent = 'مقدرناش نفتح الدخول دلوقتي، حدّث الصفحة وجرّب.'; return; } m.textContent = 'بنفتحلك الدخول...'; b.disabled = true; SBP.auth.signInWithOAuth({ provider: b.getAttribute('data-sp'), options: { redirectTo: location.origin + location.pathname } }).then(function (r) { if (r && r.error) { b.disabled = false; m.textContent = 'مقدرناش نفتح الدخول دلوقتي، جرّب تاني.'; } }).catch(function () { b.disabled = false; m.textContent = 'مقدرناش نفتح الدخول دلوقتي، جرّب تاني.'; }); }; });
    a.insertBefore(d, a.firstChild);
  }
  function jwt(t) { try { return JSON.parse(decodeURIComponent(escape(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return {}; } }
  function socialReturn() {
    if (!SBP) return;
    SBP.auth.getSession().then(function (g) { syncTok(g && g.data && g.data.session); finishSocial(); }).catch(function () {});
  }
  function finishSocial() {
    if (!window.__mkTok) return;
    rpc('marketer_me').then(function (d) {
      if (d && d.ok) { try { sessionStorage.removeItem('shr_mkp'); } catch (e) {} window.__mkDraw(d); return; }
      if (d && d.why === 'none') {
        var a = $('auth'); if (!a) return; var nm = (jwt(window.__mkTok).user_metadata || {}).full_name || '';
        a.innerHTML = '<div class="card"><b>كمّل تسجيلك كمسوّق</b><p class="mu">محتاجين رقم موبايلك بس، ومن غير واتساب.</p><form id="osf" class="fm"><input id="osn" placeholder="الاسم" value="' + esc(nm) + '" required><input id="osp" placeholder="رقم الموبايل" inputmode="tel" required><button class="btn" type="submit">سجّلني</button><div id="osm" class="mu"></div></form></div>';
        $('osf').onsubmit = function (e) { e.preventDefault(); $('osm').textContent = '...'; rpc('marketer_oauth_register', { p_name: $('osn').value, p_phone: $('osp').value, p_note: '' }).then(function (x) { if (x && x.ok) location.reload(); else $('osm').textContent = ({ exists: 'الرقم ده مسجّل قبل كده.', bad_phone: 'رقم الموبايل غلط.', bad_name: 'اكتب اسمك.' }[x && x.message] || 'حصلت مشكلة، جرّب تاني.'); }); };
      }
    });
  }
  /* ---------- إضافات لوحة المسوّق ---------- */
  var MSG = { min: 'المبلغ أقل من الحد الأدنى للصرف.', balance: 'المبلغ أكبر من رصيدك المتاح.', account: 'اكتب طريقة ورقم/حساب الاستلام.', open: 'عندك طلب سحب مفتوح لسه.', inactive: 'حسابك لسه قيد المراجعة. السحب بعد الاعتماد.', short: 'اكتب تفاصيل أكتر.', many: 'عندك طلبات مفتوحة كتير، استنى ردنا.', bad: 'سجّل دخول تاني.' };
  var KIND = { upgrade: '⬆️ ترقية مستوى', complaint: '📣 شكوى', suggestion: '💡 اقتراح', bug: '🛠 عطل' }, ST = { open: '⏳ مفتوح', done: '✅ اتنفّذ', rejected: '❌ مرفوض', requested: '⏳ مستني', paid: '✅ اتصرف' };
  function field(id, ph, v, t) { return '<input id="' + id + '" placeholder="' + ph + '" value="' + esc(v || '') + '"' + (t ? ' type="' + t + '"' : '') + ' style="width:100%;margin:4px 0">'; }
  function build(o) {
    var p = o.profile || {}, cur = o.level, nx = o.next, pct = 100, done = ['city', 'social', 'bio', 'payout_method', 'payout_account'].filter(function (k) { return p[k]; }).length + (o.m.email ? 1 : 0);
    if (nx && cur) pct = Math.max(5, Math.min(100, Math.round(((o.refs - cur.min) / Math.max(1, nx.min - cur.min)) * 100)));
    var h = '<div class="plus">';
    h += '<h3>🏅 مستواك</h3><div class="card" style="margin:0"><b>' + esc(cur ? cur.name : '—') + '</b> · عمولتك ' + esc(cur ? cur.pct : o.m.pct) + '%' + (nx ? '<div class="mu">فاضل ' + Math.max(0, nx.min - o.refs) + ' تاجر للمستوى «' + esc(nx.name) + '» (' + esc(nx.pct) + '%)</div><div style="height:8px;background:var(--bd);border-radius:6px;margin-top:6px"><div style="height:8px;width:' + pct + '%;background:var(--gd);border-radius:6px"></div></div>' : '<div class="mu">وصلت لأعلى مستوى 🎉</div>') + '</div>';
    if (!ACC.noPay) {
      h += '<h3>💰 سحب المستحقات</h3><div class="card" style="margin:0"><div>المتاح للسحب: <b>' + fm(o.available) + ' ج.م</b> <span class="mu">(الحد الأدنى ' + fm(o.min_payout) + ' ج.م)</span></div>' +
        '<select id="pm_m" style="width:100%;margin:6px 0"><option>فودافون كاش</option><option>إنستاباي</option><option>تحويل بنكي</option><option>أخرى</option></select>' + field('pm_a', 'رقم/حساب الاستلام', p.payout_account) + field('pm_x', 'المبلغ', o.available > 0 ? Math.floor(o.available) : '', 'number') + '<button class="btn" id="pm_b" type="button">اطلب السحب</button><div id="pm_r" class="mu"></div>' +
        (o.payouts && o.payouts.length ? o.payouts.map(function (x) { return '<div class="mu" style="border-top:1px solid var(--bd);padding:5px 0">' + (ST[x.status] || x.status) + ' · ' + fm(x.amount) + ' ج · ' + esc(x.method) + ' · ' + new Date(x.created_at).toLocaleDateString('ar-EG') + (x.admin_note ? ' — ' + esc(x.admin_note) : '') + '</div>'; }).join('') : '') + '</div>';
    }
    h += '<h3>📝 كلّم الإدارة</h3><div class="card" style="margin:0"><select id="rq_k" style="width:100%"><option value="upgrade">⬆️ طلب ترقية مستوى</option><option value="complaint">📣 شكوى</option><option value="suggestion">💡 اقتراح</option><option value="bug">🛠 إبلاغ عن عطل</option></select><textarea id="rq_t" rows="3" placeholder="اكتب التفاصيل" style="width:100%;margin:6px 0"></textarea><button class="btn" id="rq_b" type="button">إرسال</button><div id="rq_r" class="mu"></div>' +
      (o.requests && o.requests.length ? o.requests.map(function (x) { return '<div class="mu" style="border-top:1px solid var(--bd);padding:5px 0">' + (KIND[x.kind] || x.kind) + ' · ' + (ST[x.status] || x.status) + ' · ' + esc(x.body.slice(0, 60)) + (x.admin_note ? '<br>↳ ' + esc(x.admin_note) : '') + '</div>'; }).join('') : '') + '</div>';
    h += '<h3>👤 حسابي <span class="mu">(اكتمل ' + Math.round(done / 6 * 100) + '%)</span></h3><div class="card" style="margin:0">' + field('pf_e', 'الإيميل', o.m.email, 'email') + field('pf_c', 'المدينة', p.city) + field('pf_s', 'لينك صفحتك أو قناتك', p.social) + field('pf_b', 'نبذة عنك', p.bio) + field('pf_pm', 'طريقة استلام الأرباح', p.payout_method) + field('pf_pa', 'رقم/حساب الاستلام', p.payout_account) + '<button class="btn" id="pf_x" type="button">حفظ</button><div id="pf_r" class="mu"></div></div></div>';
    return h;
  }
  function wire(o) {
    var b;
    if ((b = $('pm_b'))) b.onclick = function () { $('pm_r').textContent = '...'; mk('marketer_payout_request', { p_amount: Number($('pm_x').value), p_method: $('pm_m').value, p_account: $('pm_a').value }).then(function (x) { if (x && x.ok) { $('pm_r').textContent = 'وصل طلب السحب ✔ هنراجعه ونصرفه.'; refresh(); } else $('pm_r').textContent = MSG[x && x.why] || 'حصلت مشكلة.'; }); };
    $('rq_b').onclick = function () { $('rq_r').textContent = '...'; mk('marketer_request_submit', { p_kind: $('rq_k').value, p_body: $('rq_t').value }).then(function (x) { if (x && x.ok) { $('rq_r').textContent = 'وصل ✔ هنرد عليك هنا.'; $('rq_t').value = ''; refresh(); } else $('rq_r').textContent = MSG[x && x.why] || 'حصلت مشكلة.'; }); };
    $('pf_x').onclick = function () { $('pf_r').textContent = '...'; mk('marketer_profile_save', { p_profile: { email: $('pf_e').value, city: $('pf_c').value, social: $('pf_s').value, bio: $('pf_b').value, payout_method: $('pf_pm').value, payout_account: $('pf_pa').value } }).then(function (x) { $('pf_r').textContent = x && x.ok ? 'اتحفظ ✔' : 'حصلت مشكلة.'; }); };
  }
  function refresh() { var d = $('dash'); if (d) { var p = d.querySelector('.plus'); if (p) p.remove(); } aug(); }
  function aug() {
    if (window.__shrAppAff) return;
    var d = $('dash'); if (!d || d.hidden || !$('lo') || d.querySelector('.plus')) return;
    (window.__mkTok ? rpc('marketer_me') : mk('marketer_overview')).then(function (o) {
      if (!o || !o.ok || d.querySelector('.plus')) return;
      var w = document.createElement('div'); w.innerHTML = build(o); var lo = $('lo').parentNode; lo.parentNode.insertBefore(w.firstChild, lo); wire(o);
    });
  }

  /* Z.10.29.20 (ش-202): «شوف كل المجالات» بتفتح باقي المجالات جوه التطبيق نفسه من بيانات المنصة (site_content: بلوك 'fields')، من غير قفزة لموقع المنصة. أي مجال بيتزوّد في المنصة بيظهر هنا تلقائي. */
  var FLD = null;
  function loadFields() {
    if (FLD) return Promise.resolve(FLD);
    return fetch(U + '/rest/v1/rpc/site_content_get', { method: 'POST', headers: { apikey: K, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_key: 'home' }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { var out = []; ((d && d.sections) || []).forEach(function (x) { if (x && x.type === 'fields' && Array.isArray(x.items)) out = out.concat(x.items); }); FLD = out; return out; }).catch(function () { return []; });
  }
  function fields() {
    var pg = $('pg-tpl'); if (!pg) return; var a = pg.querySelector('a.btn[href*="wizard"]'); if (!a || a.__f) return; a.__f = 1; a.removeAttribute('href'); a.setAttribute('role', 'button'); a.style.cursor = 'pointer';
    var box = document.createElement('div'); box.id = 'fldAll'; box.hidden = true; a.parentNode.parentNode.appendChild(box);
    a.onclick = function (e) {
      e.preventDefault();
      if (!box.hidden) { box.hidden = true; a.textContent = 'شوف كل المجالات'; return; }
      a.textContent = 'بنحمّل المجالات...';
      loadFields().then(function (its) {
        a.textContent = 'إخفاء المجالات'; box.hidden = false;
        if (!its.length) { box.innerHTML = '<p class="mu">مقدرناش نحمّل المجالات دلوقتي، جرّب تاني بعد شوية.</p>'; return; }
        box.innerHTML = '<input id="fldQ" placeholder="دوّر على مجال (' + its.length + ' مجال)" style="width:100%;margin:8px 0;padding:10px;border-radius:10px;border:1px solid var(--bd,#444);background:transparent;color:inherit"><div id="fldL"></div>';
        function paint(q) { var L = $('fldL'); L.innerHTML = its.filter(function (i) { return !q || ((i.t || '') + ' ' + (i.d || '') + ' ' + (i.smp || '')).indexOf(q) >= 0; }).map(function (i) { return '<div class="card" style="margin:6px 0"><b>' + esc(i.i || '') + ' ' + esc(i.t || '') + '</b>' + (i.d ? '<div class="mu">' + esc(i.d) + '</div>' : '') + (i.smp ? '<div class="mu" style="font-size:12px">' + esc(i.smp) + '</div>' : '') + '</div>'; }).join('') || '<p class="mu">مفيش مجال بالاسم ده. لو تاجرك في مجال مش موجود، برضه يقدر يسجّل ويكتب مجاله.</p>'; }
        paint(''); $('fldQ').oninput = function () { paint(this.value.trim()); };
      });
    };
  }
  function go() { social(); socialReturn(); aug(); fields(); var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { social(); aug(); fields(); }, 250); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
