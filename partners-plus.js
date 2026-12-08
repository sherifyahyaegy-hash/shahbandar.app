/* partners-plus.js — شاهبندر Z.10.26: إضافات تطبيق «شريك الشاهبندر»: دخول جوجل/فيسبوك، مستوى المسوّق، سحب المستحقات، طلبات للإدارة، تكملة الحساب، وتحكم البرج في الشكل (partner_ui). */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fm(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  var TOK = ''; try { TOK = sessionStorage.getItem('shr_mk_tok') || ''; } catch (e) {}
  function creds() { try { return JSON.parse(sessionStorage.getItem('shr_mkp') || 'null'); } catch (e) { return null; } }
  function rpc(fn, a) { return fetch(U + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + (TOK || K), 'Content-Type': 'application/json' }, body: JSON.stringify(a || {}) }).then(function (r) { return r.json(); }); }
  function mk(fn, a) { var c = creds(); a = a || {}; a.p_phone = TOK ? null : (c && c.p) || null; a.p_pin = TOK ? null : (c && c.w) || null; return rpc(fn, a); }
  var ACC = { buttons: 0 };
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
    var ru = encodeURIComponent(location.origin + location.pathname);
    d.innerHTML = '<b>أو ادخل / سجّل بحساب:</b><div style="display:flex;gap:8px;margin-top:8px"><a class="btn" style="flex:1;text-align:center" href="' + U + '/auth/v1/authorize?provider=google&redirect_to=' + ru + '">🟢 جوجل</a><a class="btn alt" style="flex:1;text-align:center" href="' + U + '/auth/v1/authorize?provider=facebook&redirect_to=' + ru + '">🔵 فيسبوك</a></div><div id="soc_m" class="mu"></div>';
    a.insertBefore(d, a.firstChild);
  }
  function jwt(t) { try { return JSON.parse(decodeURIComponent(escape(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return {}; } }
  function socialReturn() {
    var h = location.hash || '';
    if (/access_token=/.test(h)) { var q = new URLSearchParams(h.slice(1)), t = q.get('access_token'); if (t) { TOK = t; try { sessionStorage.setItem('shr_mk_tok', t); } catch (e) {} try { history.replaceState(null, '', location.pathname); } catch (e) {} } }
    if (!TOK) return;
    rpc('marketer_me').then(function (d) {
      if (d && d.ok) { try { sessionStorage.removeItem('shr_mkp'); } catch (e) {} window.__mkDraw(d); return; }
      if (d && d.why === 'none') {
        var a = $('auth'); if (!a) return; var nm = (jwt(TOK).user_metadata || {}).full_name || '';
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
    (TOK ? rpc('marketer_me') : mk('marketer_overview')).then(function (o) {
      if (!o || !o.ok || d.querySelector('.plus')) return;
      var w = document.createElement('div'); w.innerHTML = build(o); var lo = $('lo').parentNode; lo.parentNode.insertBefore(w.firstChild, lo); wire(o);
    });
  }
  function go() { social(); socialReturn(); aug(); var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { social(); aug(); }, 250); }).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
