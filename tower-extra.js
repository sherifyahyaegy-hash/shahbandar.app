/* tower-extra.js — شاهبندر Z.10.26: أدوات البرج الجديدة: إثباتات الدفع، فحص تلاعب المسوّقين، الإعدادات (مدة التجربة، الاسترداد، صلاحيات مركز التطبيقات). بتشتغل على window.SB. */
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { var t = document.createElement('div'); t.textContent = m; t.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:12px;z-index:2147483647;font:14px system-ui;max-width:90%;text-align:center'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4000); }
  function panel(title, html) {
    var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.85);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font:15px/1.7 system-ui';
    o.innerHTML = '<div style="background:#151b2e;color:#f3eedf;width:100%;max-width:640px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:16px;border-top:2px solid #d4af37"><div style="display:flex;justify-content:space-between"><b style="font-size:18px">' + title + '</b><button class="tx" style="background:none;border:0;color:#fff;font-size:24px;cursor:pointer">✕</button></div><div class="tb"></div></div>';
    o.querySelector('.tb').innerHTML = html; document.body.appendChild(o);
    o.onclick = function (e) { if (e.target === o || e.target.classList.contains('tx')) o.remove(); }; return o;
  }
  var BS = 'border:0;border-radius:10px;padding:8px 14px;font:700 14px system-ui;cursor:pointer;';
  function proofs() {
    window.SB.rpc('admin_payment_proofs', { p_status: 'pending' }).then(function (r) {
      if (r.error) return toast('مفيش صلاحية: ' + r.error.message);
      var d = r.data || [], o = panel('💳 إثباتات الدفع (' + d.length + ' مستني)', d.length ? d.map(function (x) {
        return '<div style="border:1px solid #27304a;border-radius:12px;padding:10px;margin:8px 0" data-id="' + x.id + '"><b>' + esc(x.tenant_name) + '</b> <small>(' + esc(x.slug) + ')</small><div>' + esc(x.plan) + ' · ' + (x.period === 'yearly' ? 'سنوي' : 'شهري') + ' · <b>' + x.amount + ' ج</b> · ' + esc(x.method || '') + '</div><div>رقم العملية: <b dir="ltr">' + esc(x.ref_no || '—') + '</b></div>' + (x.proof_url ? '<a href="' + esc(x.proof_url) + '" target="_blank" rel="noopener" style="color:#ecd488">🖼 شوف إثبات التحويل</a>' : '') + (x.note ? '<div style="opacity:.8">' + esc(x.note) + '</div>' : '') + '<div style="margin-top:8px;display:flex;gap:8px"><button class="ok" style="' + BS + 'background:#2d6a4f;color:#fff">✅ أكّد وفعّل</button><button class="no" style="' + BS + 'background:#7a2e2e;color:#fff">❌ ارفض</button></div></div>';
      }).join('') : '<p>مفيش إثباتات مستنية ✔</p>');
      o.onclick = (function (prev) { return function (e) { prev(e); var b = e.target.closest('button.ok,button.no'); if (!b) return; var card = b.closest('[data-id]'), ok = b.classList.contains('ok'), note = ok ? null : prompt('سبب الرفض (هيظهر للتاجر):') || ''; window.SB.rpc('admin_payment_proof_decide', { p_id: card.dataset.id, p_ok: ok, p_note: note }).then(function (r2) { if (r2.error) return toast('فشل: ' + r2.error.message); toast(ok ? 'اتفعّل الاشتراك ✔' : 'اترفض'); card.remove(); }); }; })(o.onclick);
    });
  }
  function risk() {
    Promise.all([window.SB.rpc('admin_marketer_risk2'), window.SB.rpc('admin_aff_overview')]).then(function (rr) {
      var r2 = rr[0], ov = rr[1] && rr[1].data;
      if (r2.error) return window.SB.rpc('admin_marketer_risk').then(function (r) { oldRisk(r); });
      var d = r2.data || [];
      var ovH = ov ? '<div style="border:1px solid #2a6f97;border-radius:12px;padding:10px;margin:8px 0"><b>🛍 أفيليت المنتجات</b><div>برامج مفتوحة: <b>' + ov.programs + '</b> · انضمامات: <b>' + ov.enrolls + '</b> · طلبات: <b>' + ov.sales + '</b></div><div>مستحق عند التجار: <b>' + ov.pending + ' ج</b> · اتصرف: <b>' + ov.paid + ' ج</b></div></div>' : '';
      panel('🛡 فحص تلاعب المسوّقين (ذكي: 13 إشارة موزونة)', ovH + (d.length ? d.map(function (x) {
        var c = x.score >= 70 ? '#c0392b' : x.score >= 40 ? '#e67e22' : x.score >= 15 ? '#d4a017' : '#2d6a4f';
        return '<div style="border:1px solid ' + c + ';border-radius:12px;padding:10px;margin:8px 0"><b>' + esc(x.name) + '</b> <small>' + esc(x.code) + ' · ' + esc(x.status) + '</small>' +
          '<div>تجّار: <b>' + x.refs + '</b> · مدفوع: <b>' + x.paid + '</b> · الخطر: <b style="color:' + c + '">' + x.score + '/100 (' + esc(x.level) + ')</b></div>' +
          ((x.signals || []).map(function (s) { return '<div>⚠️ ' + esc(s.t) + ' <small style="opacity:.6">(+' + s.w + ')</small></div>'; }).join('') || '<div style="opacity:.7">نضيف حاليًا ✔</div>') +
          '<div style="margin-top:4px;opacity:.85">👉 ' + esc(x.action) + '</div></div>';
      }).join('') : '<p>مفيش مسوّقين لسه.</p>') + '<button id="rkAi" class="btn" type="button" style="margin-top:8px">🧠 تحليل شيكو الذكي (Gemini)</button><div id="rkAiOut" style="white-space:pre-wrap;margin-top:8px;line-height:1.8"></div>');
      setTimeout(function () {
        var b = document.getElementById('rkAi'); if (!b) return;
        b.onclick = function () {
          var out = document.getElementById('rkAiOut'); b.disabled = true; out.textContent = '⏳ شيكو بيحلل بيانات المسوّقين…';
          var brief = d.slice(0, 15).map(function (x) { return { name: x.name, refs: x.refs, paid: x.paid, score: x.score, level: x.level, signals: (x.signals || []).map(function (s) { return s.t; }) }; });
          fetch('https://wmrcjzakirjxudtovkfh.supabase.co/functions/v1/shiko-ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'chat', ctx: 'admin', lang: 'ar', ch: 'boy', store: 'برج شاهبندر', text: 'حلّل بيانات مخاطر المسوّقين دي كخبير مكافحة احتيال. لكل مسوّق درجته 40 فأكتر: اذكر أخطر نمط مشتبه، واقترح إجراء محدد (إيقاف الصرف أو مراجعة يدوية أو مراقبة) وسؤال واحد تتحقق منه. بالعامية المصرية وباختصار. ما تألفش أي رقم مش موجود في البيانات. لو كلهم سليمين قول كده.', facts: { marketers_risk: brief } }) })
            .then(function (r) { return r.json(); }).then(function (j) { out.textContent = (j && j.ok && j.say) ? j.say : 'التحليل الذكي مش متاح دلوقتي (مفتاح Gemini أو الحد اليومي). الدرجات والإشارات اللي فوق شغالة عادي.'; b.disabled = false; })
            .catch(function () { out.textContent = 'مفيش اتصال بالتحليل الذكي دلوقتي.'; b.disabled = false; });
        };
      }, 0);
    });
  }
  function oldRisk(r) {
    if (r.error) return toast('مفيش صلاحية: ' + r.error.message);
    var d = r.data || []; panel('🛡 فحص تلاعب المسوّقين', d.length ? d.map(function (x) { var c = x.score >= 50 ? '#c0392b' : x.score > 0 ? '#d4a017' : '#2d6a4f'; return '<div style="border:1px solid ' + c + ';border-radius:12px;padding:10px;margin:8px 0"><b>' + esc(x.name) + '</b> <small>' + esc(x.code) + ' · ' + esc(x.status) + '</small><div>تجّار: <b>' + x.refs + '</b> · مدفوع: <b>' + x.paid + '</b> · درجة الخطر: <b style="color:' + c + '">' + x.score + '</b></div>' + ((x.flags || []).map(function (f) { return '<div>⚠️ ' + esc(f) + '</div>'; }).join('') || '<div style="opacity:.7">نضيف حاليًا ✔</div>') + '</div>'; }).join('') : '<p>مفيش مسوّقين لسه.</p>');
  }
  var APPS = [['tower', '🗼 برج التحكم'], ['admin', '🧾 لوحة التاجر'], ['site', '🏛 موقع المنصة'], ['store', '🛒 متجر الزبون'], ['partner', '🤝 شريك الشاهبندر'], ['lp', '📄 صفحات الشاهبندر']], ROLES = [['public', 'الكل'], ['merchant', 'تاجر'], ['marketer', 'مسوّق'], ['admin', 'إدارة']], DEF = { tower: ['admin'], admin: ['merchant', 'admin'] };
  function settings() {
    fetch('https://wmrcjzakirjxudtovkfh.supabase.co/rest/v1/rpc/public_pay_cfg', { method: 'POST', headers: { apikey: 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z', 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.json(); }).then(function (c) {
      var a = c.apps || {}, o = panel('⚙️ إعدادات المنصة', '<label>🎁 مدة التجربة المجانية (أيام)<input id="xt" type="number" min="1" max="365" value="' + (c.trial_days || 7) + '" style="width:100%;padding:10px;border-radius:10px;background:#0d1220;color:#fff;border:1px solid #27304a"></label><small style="opacity:.7">بتتطبق على التسجيلات الجديدة، وبتمدّ التجارب الجارية لو المدة الجديدة أطول.</small><label style="display:block;margin-top:10px">🛡 مدة ضمان الاسترداد (أيام)<input id="xr" type="number" min="1" max="365" value="' + (c.refund_days || 30) + '" style="width:100%;padding:10px;border-radius:10px;background:#0d1220;color:#fff;border:1px solid #27304a"></label><b style="display:block;margin-top:12px">🧰 مين يظهرله إيه في مركز التطبيقات؟</b>' + APPS.map(function (p) { var ap = a[p[0]] || {}, rl = ap.roles || DEF[p[0]] || ['public']; return '<div style="padding:6px 0;border-top:1px solid #27304a"><label><input type="checkbox" data-app="' + p[0] + '"' + (ap.on === false ? '' : ' checked') + '> <b>' + p[1] + '</b></label><div style="font-size:13px;opacity:.9">يظهر لـ: ' + ROLES.map(function (r) { return '<label style="margin-inline-end:8px"><input type="checkbox" data-rl="' + p[0] + ':' + r[0] + '"' + (rl.indexOf(r[0]) > -1 ? ' checked' : '') + '> ' + r[1] + '</label>'; }).join('') + '</div></div>'; }).join('') + '<button id="xs" style="' + BS + 'background:#d4af37;color:#1a1404;width:100%;margin-top:10px;padding:13px">💾 احفظ</button>');
      o.querySelector('#xs').onclick = function () {
        var apps = {}; [].forEach.call(o.querySelectorAll('[data-app]'), function (i) { apps[i.dataset.app] = { on: i.checked, roles: [].filter.call(o.querySelectorAll('[data-rl^="' + i.dataset.app + ':"]'), function (x) { return x.checked; }).map(function (x) { return x.dataset.rl.split(':')[1]; }) }; });
        Promise.all([window.SB.rpc('admin_set_cfg', { p_key: 'trial_days', p_value: $('xt').value }), window.SB.rpc('admin_set_cfg', { p_key: 'refund_days', p_value: $('xr').value }), window.SB.rpc('admin_set_cfg', { p_key: 'apps_cfg', p_value: JSON.stringify(apps) })]).then(function (rs) { var e = rs.filter(function (x) { return x.error; })[0]; toast(e ? 'فشل: ' + e.error.message : 'اتحفظ ✔ واتعمّم'); });
      };
    });
  }

  /* ===== Z.10.26 د3: المسوّقين — طلبات وسحب ومظهر التطبيق ===== */
  var KIND = { upgrade: '⬆️ ترقية', complaint: '📣 شكوى', suggestion: '💡 اقتراح', bug: '🛠 عطل' };
  function mkPanel() {
    var o = panel('🤝 تطبيق المسوّقين', '<div style="display:flex;gap:6px;margin-bottom:10px"><button data-t="rq" style="' + BS + 'background:#d4af37;color:#1a1404">📝 طلبات</button><button data-t="po" style="' + BS + 'background:#27304a;color:#fff">💰 سحب</button><button data-t="ui" style="' + BS + 'background:#27304a;color:#fff">🎨 المظهر</button><button data-t="pin" style="' + BS + 'background:#27304a;color:#fff">🔑 باسورد</button></div><div id="mkb"></div>');
    var B = o.querySelector('#mkb');
    function rq() {
      window.SB.rpc('admin_marketer_requests', { p_status: 'open' }).then(function (r) {
        if (r.error) { B.innerHTML = '<p>مفيش صلاحية.</p>'; return; } var d = r.data || [];
        B.innerHTML = d.length ? d.map(function (x) { return '<div data-id="' + x.id + '" style="border:1px solid #27304a;border-radius:12px;padding:10px;margin:8px 0"><b>' + esc(x.name) + '</b> <small>' + esc(x.code) + ' · ' + esc(x.phone) + '</small><div>' + (KIND[x.kind] || x.kind) + '</div><div style="opacity:.9">' + esc(x.body) + '</div><input placeholder="رد للمسوّق (اختياري)" style="width:100%;margin:6px 0;padding:8px;border-radius:8px;background:#0d1220;color:#fff;border:1px solid #27304a"><button class="ok" style="' + BS + 'background:#2d6a4f;color:#fff">✅ اتنفّذ</button> <button class="no" style="' + BS + 'background:#7a2e2e;color:#fff">❌ رفض</button></div>'; }).join('') : '<p>مفيش طلبات مفتوحة ✔</p>';
      });
    }
    function po() {
      window.SB.rpc('admin_marketer_payouts', { p_status: 'requested' }).then(function (r) {
        if (r.error) { B.innerHTML = '<p>مفيش صلاحية.</p>'; return; } var d = r.data || [];
        B.innerHTML = d.length ? d.map(function (x) { return '<div data-id="' + x.id + '" data-po="1" style="border:1px solid #27304a;border-radius:12px;padding:10px;margin:8px 0"><b>' + esc(x.name) + '</b> <small>' + esc(x.code) + '</small><div>💰 <b>' + x.amount + ' ج</b> · ' + esc(x.method) + ' · <b dir="ltr">' + esc(x.account) + '</b></div><button class="ok" style="' + BS + 'background:#2d6a4f;color:#fff">✅ اتصرف</button> <button class="no" style="' + BS + 'background:#7a2e2e;color:#fff">❌ رفض</button></div>'; }).join('') : '<p>مفيش طلبات سحب ✔</p>';
      });
    }
    function uiTab() {
      fetch('https://wmrcjzakirjxudtovkfh.supabase.co/rest/v1/rpc/public_pay_cfg', { method: 'POST', headers: { apikey: 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z', 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.json(); }).then(function (c) {
        var p = c.partner || {}, t = p.tabs || {}, TB = [['guide', '📘 إرشادات'], ['warn', '⚠️ تحذيرات'], ['tpl', '🧩 قوالب'], ['lvl', '🏅 مستويات'], ['help', '🛟 الإدارة'], ['pay', '💰 السحب']];
        function inp(id, lb, v) { return '<label style="display:block;margin:6px 0">' + lb + '<input id="' + id + '" value="' + esc(v || '') + '" placeholder="https://..." style="width:100%;padding:9px;border-radius:8px;background:#0d1220;color:#fff;border:1px solid #27304a"></label>'; }
        B.innerHTML = '<label style="display:block">📢 إعلان أعلى الصفحة<input id="u_n" value="' + esc(p.notice || '') + '" style="width:100%;padding:9px;border-radius:8px;background:#0d1220;color:#fff;border:1px solid #27304a"></label>' + inp('u_b', '🖼 رابط صورة بنر', p.banner) + inp('u_v', '🎬 رابط فيديو', p.video) + inp('u_g', '🌄 رابط خلفية (صورة أو فيديو)', p.bg) + '<label style="display:block;margin:6px 0">🎨 الثيم<select id="u_t" style="width:100%;padding:9px;border-radius:8px;background:#0d1220;color:#fff"><option value="gold">ذهبي</option><option value="emerald">زمردي</option><option value="royal">ملكي أزرق</option></select></label><b>التبويبات الظاهرة:</b>' + TB.map(function (x) { return '<label style="display:block"><input type="checkbox" data-tb="' + x[0] + '"' + (t[x[0]] === false ? '' : ' checked') + '> ' + x[1] + '</label>'; }).join('') + '<button id="u_s" style="' + BS + 'background:#d4af37;color:#1a1404;width:100%;margin-top:10px;padding:13px">💾 احفظ</button>';
        B.querySelector('#u_t').value = p.theme || 'gold';
        B.querySelector('#u_s').onclick = function () { var tabs = {}; [].forEach.call(B.querySelectorAll('[data-tb]'), function (i) { tabs[i.dataset.tb] = i.checked; }); window.SB.rpc('admin_set_cfg', { p_key: 'partner_ui', p_value: JSON.stringify({ notice: B.querySelector('#u_n').value, banner: B.querySelector('#u_b').value, video: B.querySelector('#u_v').value, bg: B.querySelector('#u_g').value, theme: B.querySelector('#u_t').value, tabs: tabs }) }).then(function (r2) { toast(r2.error ? 'فشل: ' + r2.error.message : 'اتحفظ ✔'); }); };
      });
    }
    o.querySelector('[data-t]').parentNode.onclick = function (e) { var b = e.target.closest('button[data-t]'); if (!b) return; [].forEach.call(this.querySelectorAll('button'), function (x) { x.style.background = '#27304a'; x.style.color = '#fff'; }); b.style.background = '#d4af37'; b.style.color = '#1a1404'; ({ rq: rq, po: po, ui: uiTab, pin: pinTab })[b.dataset.t](); };

    function pinTab() {
      B.innerHTML = '<p>لو مسوّق نسي كلمة السر: اكتب رقمه وكلمة سر جديدة (6 حروف أو أكتر) وابعتهاله.</p><input id="pn_p" placeholder="رقم موبايل المسوّق" inputmode="tel" style="width:100%;padding:9px;border-radius:8px;background:#0d1220;color:#fff;border:1px solid #27304a;margin:4px 0"><input id="pn_w" placeholder="كلمة السر الجديدة" style="width:100%;padding:9px;border-radius:8px;background:#0d1220;color:#fff;border:1px solid #27304a;margin:4px 0"><button id="pn_s" style="' + BS + 'background:#d4af37;color:#1a1404;width:100%;padding:12px">تعيين</button>';
      B.querySelector('#pn_s').onclick = function () { window.SB.rpc('admin_marketer_set_pin', { p_phone: B.querySelector('#pn_p').value, p_pin: B.querySelector('#pn_w').value }).then(function (r) { toast(r.error ? (/not_found/.test(r.error.message) ? 'الرقم ده مش مسوّق' : 'فشل: ' + r.error.message) : 'اتغيّرت ✔ ابعتها للمسوّق'); }); };
    }
    B.onclick = function (e) {
      var b = e.target.closest('button.ok,button.no'); if (!b) return; var c = b.closest('[data-id]'), ok = b.classList.contains('ok'), note = (c.querySelector('input') || {}).value || '';
      if (c.dataset.po) { if (!ok) note = prompt('سبب الرفض:') || ''; window.SB.rpc('admin_marketer_payout_decide', { p_id: c.dataset.id, p_ok: ok, p_note: note }).then(function (r) { if (r.error) return toast('فشل: ' + r.error.message); toast('تم ✔'); c.remove(); }); }
      else window.SB.rpc('admin_marketer_request_decide', { p_id: c.dataset.id, p_status: ok ? 'done' : 'rejected', p_note: note }).then(function (r) { if (r.error) return toast('فشل: ' + r.error.message); toast('تم ✔'); c.remove(); });
    };
    rq();
  }

  function lpPanel() {
    window.SB.rpc('admin_lp_pages').then(function (r) {
      if (r.error) return toast('مفيش صلاحية: ' + r.error.message);
      fetch('https://wmrcjzakirjxudtovkfh.supabase.co/rest/v1/rpc/public_pay_cfg', { method: 'POST', headers: { apikey: 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z', 'Content-Type': 'application/json' }, body: '{}' }).then(function (x) { return x.json(); }).then(function (c) {
        var p = c.lpapp || {}, pages = r.data || [];
        function inp(id, lb, v) { return '<label style="display:block;margin:6px 0">' + lb + '<input id="' + id + '" value="' + esc(v || '') + '" placeholder="https://..." style="width:100%;padding:9px;border-radius:8px;background:#0d1220;color:#fff;border:1px solid #27304a"></label>'; }
        var o = panel('📄 تطبيق صفحات الهبوط', '<b>الصفحات (شغّال / مخفي):</b>' + pages.map(function (g) { return '<label style="display:block;padding:4px 0"><input type="checkbox" data-pk="' + esc(g.key) + '"' + (g.state === 'off' ? '' : ' checked') + (g.key === 'main' ? ' disabled' : '') + '> ' + esc(g.label || g.key) + ' <small style="opacity:.6">(' + esc(g.key) + ')</small></label>'; }).join('') + '<hr style="border-color:#27304a"><label style="display:block">📢 إعلان أعلى التطبيق<input id="l_n" value="' + esc(p.notice || '') + '" style="width:100%;padding:9px;border-radius:8px;background:#0d1220;color:#fff;border:1px solid #27304a"></label>' + inp('l_b', '🖼 رابط بنر', p.banner) + inp('l_v', '🎬 رابط فيديو', p.video) + inp('l_g', '🌄 رابط خلفية', p.bg) + '<label style="display:block;margin:6px 0">🎨 الثيم<select id="l_t" style="width:100%;padding:9px;border-radius:8px;background:#0d1220;color:#fff"><option value="gold">ذهبي</option><option value="emerald">زمردي</option><option value="royal">ملكي أزرق</option></select></label><button id="l_s" style="' + BS + 'background:#d4af37;color:#1a1404;width:100%;margin-top:10px;padding:13px">💾 احفظ</button><p style="opacity:.7;font-size:13px">أي صفحة هبوط جديدة بتتعمل من الإعدادات بتظهر في التطبيق لوحدها.</p>');
        o.querySelector('#l_t').value = p.theme || 'gold';
        [].forEach.call(o.querySelectorAll('[data-pk]'), function (i) { i.onchange = function () { window.SB.rpc('admin_lp_page_state', { p_key: i.dataset.pk, p_state: i.checked ? 'on' : 'off' }).then(function (z) { toast(z.error ? 'فشل: ' + z.error.message : 'اتحفظ ✔'); }); }; });
        o.querySelector('#l_s').onclick = function () { window.SB.rpc('admin_set_cfg', { p_key: 'lpapp_ui', p_value: JSON.stringify({ notice: o.querySelector('#l_n').value, banner: o.querySelector('#l_b').value, video: o.querySelector('#l_v').value, bg: o.querySelector('#l_g').value, theme: o.querySelector('#l_t').value }) }).then(function (z) { toast(z.error ? 'فشل: ' + z.error.message : 'اتحفظ ✔'); }); };
      });
    });
  }

  function refunds() {
    window.SB.rpc('admin_refunds', { p_status: 'requested' }).then(function (r) {
      if (r.error) return toast('مفيش صلاحية: ' + r.error.message); var d = r.data || [];
      var o = panel('↩️ طلبات الاسترداد (' + d.length + ')', d.length ? d.map(function (x) { return '<div data-id="' + x.id + '" style="border:1px solid #27304a;border-radius:12px;padding:10px;margin:8px 0"><b>' + esc(x.tenant_name) + '</b> <small>' + esc(x.slug) + '</small><div>💰 ' + x.amount + ' ج</div><div style="opacity:.85">' + esc(x.reason || '—') + '</div><input placeholder="ملاحظة (اختياري)" style="width:100%;margin:6px 0;padding:8px;border-radius:8px;background:#0d1220;color:#fff;border:1px solid #27304a"><button class="ok" style="' + BS + 'background:#2d6a4f;color:#fff">✅ وافق (حوّل الفلوس)</button> <button class="no" style="' + BS + 'background:#7a2e2e;color:#fff">❌ ارفض</button></div>'; }).join('') : '<p>مفيش طلبات ✔</p>');
      o.addEventListener('click', function (e) { var b = e.target.closest('button.ok,button.no'); if (!b) return; var c = b.closest('[data-id]'); window.SB.rpc('admin_refund_decide', { p_id: c.dataset.id, p_ok: b.classList.contains('ok'), p_note: c.querySelector('input').value }).then(function (z) { if (z.error) return toast('فشل: ' + z.error.message); toast('تم ✔'); c.remove(); }); });
    });
  }

  /* ===== نسيت الباسورد للبرج + شاشة باسورد جديد ===== */
  function towerForgot() {
    var u = $('u'), p = $('p'); if (!u || !p || $('xfp')) return; var card = p.closest('.c') || p.parentNode;
    var b = document.createElement('button'); b.id = 'xfp'; b.type = 'button'; b.textContent = '🔑 نسيت الباسورد؟'; b.style.cssText = 'display:block;margin:10px auto 0;background:none;border:0;color:#ecd488;text-decoration:underline;font:600 15px system-ui;cursor:pointer';
    b.onclick = function () { var v = (u.value || '').trim(); if (v.indexOf('@') > 0 && !/@shahbander\.app$/i.test(v)) { window.SB.auth.resetPasswordForEmail(v, { redirectTo: location.origin + '/platform.html' }).then(function (r) { toast(r.error ? 'استنى دقيقة وجرّب تاني.' : 'لو الإيميل ده مسجّل هيوصله رابط خلال دقيقة (شوف السبام).'); }); } else toast('اكتب إيميل حساب الأدمن في الخانة الأولى. لو حسابك بموبايل، حدّد باسورد جديد من Supabase ← Authentication ← Users.'); };
    card.appendChild(b);
  }
  function towerRecovery() {
    if (towerRecovery.d || !window.SB) return; towerRecovery.d = 1;
    window.SB.auth.onAuthStateChange(function (ev) {
      if (ev !== 'PASSWORD_RECOVERY') return; var o = panel('🔑 باسورد جديد', '<input id="rcp" type="password" dir="ltr" placeholder="6 حروف على الأقل" style="width:100%;padding:11px;border-radius:10px;background:#0d1220;color:#fff;border:1px solid #27304a;box-sizing:border-box"><button id="rcb" style="' + BS + 'background:#d4af37;color:#1a1404;width:100%;margin-top:10px;padding:13px">حفظ</button>');
      o.querySelector('#rcb').onclick = function () { var v = o.querySelector('#rcp').value; if (v.length < 6) return toast('6 حروف على الأقل'); window.SB.auth.updateUser({ password: v }).then(function (r) { if (r.error) return toast('ما اتغيّرش: ' + r.error.message); o.remove(); toast('الباسورد اتغيّر ✔'); }); };
    });
  }

  /* Z.10.29.7 (ش-64 + عدّاد إعادات ش-07): لوحة صحة شيكو من shiko_ai_log عبر admin_shiko_health */
  function shikoHealth(hours) {
    if (window.ShrFS && !window.ShrFS.on('shiko_health')) return toast('لوحة صحة شيكو موقوفة من مصفوفة الميزات');
    var h = typeof hours === 'number' ? hours : 24;
    window.SB.rpc('admin_shiko_health', { p_hours: h }).then(function (r) {
      if (r.error) return toast('مفيش صلاحية: ' + r.error.message);
      var d = r.data || {}, old = document.getElementById('xshp'); if (old) old.remove();
      function card(t, v, bad) { return '<div style="flex:1;min-width:120px;border:1px solid ' + (bad ? '#ff8a80' : '#27304a') + ';border-radius:12px;padding:10px;text-align:center"><div style="opacity:.7;font-size:12px">' + t + '</div><b style="font-size:20px;color:' + (bad ? '#ff8a80' : '#ecd488') + '">' + v + '</b></div>'; }
      var hb = [24, 168, 720].map(function (x) { return '<button type="button" data-h="' + x + '" style="' + BS + 'background:' + (x === h ? '#d4af37' : '#27304a') + ';color:' + (x === h ? '#1a1404' : '#fff') + ';margin-inline-end:6px">' + (x === 24 ? 'آخر 24 ساعة' : x === 168 ? '7 أيام' : '30 يوم') + '</button>'; }).join('');
      var bm = (d.by_model || []).map(function (m) { return '<tr><td>' + esc(m.model) + '</td><td>' + m.n + '</td><td>' + m.ok + '</td><td>' + m.avg_ms + ' ms</td></tr>'; }).join('') || '<tr><td colspan="4" style="opacity:.6">لسه مفيش بيانات</td></tr>';
      var bc = (d.by_ctx || []).map(function (m) { return '<tr><td>' + esc(m.ctx) + '</td><td>' + m.n + '</td><td>' + m.fail + '</td></tr>'; }).join('') || '<tr><td colspan="3" style="opacity:.6">—</td></tr>';
      var lf = (d.last_fail || []).map(function (m) { return '<div style="border-bottom:1px solid #27304a;padding:6px 0;font-size:13px"><b>' + esc(m.mode) + '/' + esc(m.ctx || '-') + '</b> · ' + (m.attempts || 1) + ' محاولة · ' + (m.ms || 0) + ' ms<br><span style="opacity:.75;word-break:break-all">' + esc(m.why || '') + '</span><br><small style="opacity:.55">' + esc(String(m.created_at || '').replace('T', ' ').slice(0, 19)) + '</small></div>'; }).join('') || '<div style="opacity:.6">مفيش فشل مسجّل ✔</div>';
      var o = panel('🤖 صحة شيكو', '<div style="margin:8px 0">' + hb + '</div><div style="display:flex;flex-wrap:wrap;gap:8px">' + card('الطلبات', d.total || 0) + card('نسبة الفشل', (d.fail_pct || 0) + '%', (d.fail_pct || 0) >= 10) + card('إعادات المحاولة', d.retries || 0, (d.retries || 0) > (d.total || 0)) + card('مخرجات رديئة اتلغت', d.bad_outputs || 0) + card('متوسط الزمن', (d.avg_ms || 0) + ' ms') + card('أبطأ 5٪', (d.p95_ms || 0) + ' ms') + '</div><h4 style="margin:14px 0 4px;color:#ecd488">حسب الموديل</h4><table style="width:100%;font-size:13px;text-align:right"><tr style="opacity:.6"><td>الموديل</td><td>طلبات</td><td>نجح</td><td>زمن</td></tr>' + bm + '</table><h4 style="margin:14px 0 4px;color:#ecd488">حسب السياق</h4><table style="width:100%;font-size:13px;text-align:right"><tr style="opacity:.6"><td>السياق</td><td>طلبات</td><td>فشل</td></tr>' + bc + '</table><h4 style="margin:14px 0 4px;color:#ecd488">آخر 10 أعطال</h4>' + lf);
      o.id = 'xshp'; o.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-h]'); if (b) { o.remove(); shikoHealth(+b.getAttribute('data-h')); } });
    });
  }

  /* Z.10.29.17 (ش-59/60/61/62/68): استهلاك شيكو + حدود الباقات + قائمة الموديلات وthinkingBudget + التقييم + الأسئلة بلا إجابة */
  function shikoUsage(host) {
    if (window.ShrFS && !window.ShrFS.on('shiko_health')) return toast('لوحة شيكو موقوفة من مصفوفة الميزات');
    var R = window.SB.rpc.bind(window.SB);
    Promise.all([R('admin_shiko_usage', { p_days: 7 }), R('admin_shiko_feedback', { p_days: 14 }), R('admin_shiko_unanswered', { p_days: 30, p_limit: 30 }), R('admin_shiko_models_get')]).then(function (a) {
      var err = a.map(function (x) { return x.error; }).filter(Boolean)[0]; if (err) return toast('مفيش صلاحية: ' + err.message);
      var u = a[0].data || {}, f = a[1].data || {}, un = a[2].data || [], mo = a[3].data || {}, old = host ? null : document.getElementById('xshup'); if (old) old.remove();
      function card(t, v, bad) { return '<div style="flex:1;min-width:110px;border:1px solid ' + (bad ? '#ff8a80' : '#27304a') + ';border-radius:12px;padding:8px;text-align:center"><div style="opacity:.7;font-size:12px">' + t + '</div><b style="font-size:19px;color:' + (bad ? '#ff8a80' : '#ecd488') + '">' + v + '</b></div>'; }
      function inp(id, v, w) { return '<input id="' + id + '" value="' + esc(v) + '" style="background:#0f1424;color:#fff;border:1px solid #27304a;border-radius:8px;padding:6px;width:' + (w || '100%') + '">'; }
      var td = u.today || {}, bd = (u.by_day || []).map(function (x) { return '<tr><td>' + esc(x.day) + '</td><td>' + x.chat + '</td><td>' + x.tts + '</td><td>' + x.stt + '</td><td style="color:' + (x.fail ? '#ff8a80' : 'inherit') + '">' + x.fail + '</td></tr>'; }).join('') || '<tr><td colspan="5" style="opacity:.6">—</td></tr>';
      var tt = (u.top_tenants || []).map(function (x) { return '<tr><td>' + esc(x.name || x.slug) + '</td><td>' + x.n + '</td><td>' + x.fail + '</td><td>' + (x.day_cap == null ? '—' : x.day_cap) + '</td></tr>'; }).join('') || '<tr><td colspan="4" style="opacity:.6">—</td></tr>';
      var pc = (u.plan_caps || []).map(function (x) { return '<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><span style="flex:1">' + esc(x.plan) + '</span>' + inp('xcap_' + esc(x.plan), x.shiko_day, '90px') + '<button type="button" data-cap="' + esc(x.plan) + '" style="' + BS + '">حفظ</button></div>'; }).join('');
      var ld = (f.last_down || []).map(function (x) { return '<div style="border-bottom:1px solid #27304a;padding:5px 0;font-size:13px"><b>' + esc(x.tenant_slug || '-') + '</b>/' + esc(x.ctx || '') + ': ' + esc(x.q) + '<br><span style="opacity:.65">' + esc(String(x.a || '').slice(0, 140)) + '</span></div>'; }).join('') || '<div style="opacity:.6">مفيش 👎 ✔</div>';
      var ul = un.map(function (x) { return '<div style="border-bottom:1px solid #27304a;padding:5px 0;font-size:13px">' + esc(x.q) + ' <span style="opacity:.6">(' + x.n + ' مرة · ' + esc(x.tenant_slug || '-') + ')</span></div>'; }).join('') || '<div style="opacity:.6">مفيش أسئلة معلّقة ✔</div>';
      var html = '<div style="display:flex;flex-wrap:wrap;gap:8px">' + card('محادثات اليوم', (td.chat || 0) + ' / ' + (td.chat_limit || 0)) + card('صوت اليوم', (td.tts || 0) + ' / ' + (td.tts_limit || 0)) + card('محجوب/فاشل', u.blocked_hits || 0, (u.blocked_hits || 0) > 20) + card('👍', f.up || 0) + card('👎', f.down || 0, (f.down || 0) > (f.up || 0)) + '</div>'
        + '<h4 style="margin:12px 0 4px;color:#ecd488">آخر ' + (u.days || 7) + ' أيام</h4><table style="width:100%;font-size:13px;text-align:right"><tr style="opacity:.6"><td>اليوم</td><td>شات</td><td>صوت</td><td>تحويل صوت</td><td>فشل</td></tr>' + bd + '</table>'
        + '<h4 style="margin:12px 0 4px;color:#ecd488">الاستهلاك حسب الدور (آخر ' + (u.days || 7) + ' أيام)</h4><table style="width:100%;font-size:13px;text-align:right"><tr style="opacity:.6"><td>الدور</td><td>طلبات</td><td>فشل</td><td>متوسط الوقت</td></tr>' + ((u.by_ctx || []).map(function (x) { var N = { store: '🛒 زباين المتاجر', landing: '📄 صفحات الهبوط', platform: '🌐 زوّار المنصة', marketer: '📣 المسوّقين', admin: '🧑‍💼 التجار (اللوحة)', tower: '🗼 البرج والدعم', voice: '🔊 صوت (نطق/تحويل)' }; return '<tr><td>' + esc(N[x.ctx] || x.ctx) + '</td><td>' + x.n + '</td><td style="color:' + (x.fail ? '#ff8a80' : 'inherit') + '">' + x.fail + '</td><td>' + (x.avg_ms == null ? '—' : x.avg_ms + ' ms') + '</td></tr>'; }).join('') || '<tr><td colspan="4" style="opacity:.6">—</td></tr>') + '</table>'
        + '<h4 style="margin:12px 0 4px;color:#ecd488">أكتر التجار استهلاكًا</h4><table style="width:100%;font-size:13px;text-align:right"><tr style="opacity:.6"><td>التاجر</td><td>طلبات</td><td>فشل</td><td>حد اليوم</td></tr>' + tt + '</table>'
        + '<h4 style="margin:12px 0 4px;color:#ecd488">حد شيكو اليومي لكل باقة (٢٠ → ١٠٠٠٠٠)</h4>' + pc
        + '<h4 style="margin:12px 0 4px;color:#ecd488">الموديلات والتفكير</h4><div style="font-size:12px;opacity:.7;margin-bottom:4px">اسم موديل أو أكتر مفصولين بفاصلة، بالترتيب (الأول أولًا). فاضي = الافتراضي. التفكير 0 = بدون (أسرع وأرخص)، حتى 2048.</div>'
        + ['chat', 'tts', 'stt', 'vision'].map(function (k) { return '<div style="margin:4px 0"><label style="font-size:12px;opacity:.8">' + k + '</label>' + inp('xmd_' + k, (mo[k] || []).join(', ')) + '</div>'; }).join('')
        + '<div style="margin:4px 0"><label style="font-size:12px;opacity:.8">thinkingBudget</label>' + inp('xmd_think', mo.think == null ? '' : mo.think, '110px') + '</div><button type="button" id="xmd_save" style="' + BS + '">حفظ الموديلات</button>'
        + '<h4 style="margin:12px 0 4px;color:#ecd488">آخر ردود اتقيّمت 👎</h4>' + ld
        + '<h4 style="margin:12px 0 4px;color:#ecd488">أسئلة بلا إجابة (آخر 30 يوم)</h4>' + ul;
      var o; if (host) { host.innerHTML = html; o = host; } else { o = panel('📊 استهلاك شيكو', html); o.id = 'xshup'; }
      o.addEventListener('click', function (e) {
        var c = e.target.closest && e.target.closest('[data-cap]');
        if (c) { var pl = c.getAttribute('data-cap'), v = +(o.querySelector('#xcap_' + pl) || {}).value; R('admin_shiko_plan_cap_set', { p_plan: pl, p_cap: v }).then(function (r) { toast(r.error ? 'ما اتحفظش: ' + r.error.message : 'اتحفظ ✔'); }); return; }
        if (e.target && e.target.id === 'xmd_save') {
          var p = {}; ['chat', 'tts', 'stt', 'vision'].forEach(function (k) { var v = (o.querySelector('#xmd_' + k).value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); if (v.length) p[k] = v; });
          var th = (o.querySelector('#xmd_think').value || '').trim(); if (th !== '') p.think = +th;
          R('admin_shiko_models_set', { p: p }).then(function (r) { toast(r.error ? 'ما اتحفظش: ' + r.error.message : 'اتحفظ ✔ (بيسري على الطلب الجاي)'); });
        }
      });
    });
  }
  /* Z.10.29.18 (ش-88): إعلان يظهر في status.html (فاضي = يتشال) */
  async function statusNotice() {
    var cur = ''; try { var g = await window.SB.rpc('admin_settings_get'); cur = (g.data && g.data.status_notice) || ''; } catch (e) {}
    var v = prompt('نص إعلان حالة المنصة (بيظهر في صفحة status). سيبه فاضي لإزالته:', cur); if (v === null) return;
    var r = await window.SB.rpc('admin_settings_set', { p_key: 'status_notice', p_value: v });
    toast(r.error ? 'تعذّر الحفظ: ' + r.error.message : (v.trim() ? 'اتنشر الإعلان ✓' : 'اتشال الإعلان ✓'));
  }

  /* Z.10.29.20 (ش-201): تغيير اسم تطبيق السوق الموحّد من البرج (مكان واحد): الاسم والعبارة بيظهروا في السوق ومركز التطبيقات وبيتحدّث اسم التطبيق المنزّل */
  async function marketName() {
    var cur = {}; try { var g = await window.SB.rpc('admin_settings_get'); cur = g.data || {}; } catch (e) {}
    var n = prompt('اسم تطبيق السوق (مثال: سوق شاهبندر / شاهبندر السوق). سيبه فاضي للرجوع للاسم الافتراضي «سوق شاهبندر»:', cur.market_name || ''); if (n === null) return;
    var t = prompt('العبارة تحت الاسم (اختياري):', cur.market_tagline || ''); if (t === null) return;
    var r1 = await window.SB.rpc('admin_settings_set', { p_key: 'market_name', p_value: n });
    var r2 = await window.SB.rpc('admin_settings_set', { p_key: 'market_tagline', p_value: t });
    var er = r1.error || r2.error; toast(er ? 'تعذّر الحفظ: ' + er.message : 'اتحفظ اسم السوق ✓ (بيظهر فورًا، والتطبيق المنزّل بياخد الاسم عند فتحه التالي)');
  }

  /* Z.10.29.20 (ش-204): صندوق تذاكر المسوّقين والشركاء في البرج (صلاحية support): فلترة بالحالة والتصنيف والبحث، ردّ، إقفال، إعادة فتح */
  var TKC = { login: 'مشكلة دخول', commission: 'عمولتي أو رصيدي', payout: 'سحب الأرباح', merchant: 'مشكلة تاجر/منتج/رابط', tech: 'مشكلة تقنية', terms: 'شروط', materials: 'مواد تسويق', rank: 'ترقية مستوى', account: 'بيانات حساب', report: 'إبلاغ مخالفة', suggestion: 'اقتراح', other: 'أخرى' };
  var TKS = { open: 'مفتوحة', answered: 'تم الرد', closed: 'مقفولة' };
  var TKP = { urgent: ['🔥 عاجل', '#ff5d5d'], high: ['⬆️ مهم', '#f0a030'], normal: ['', ''], low: ['⬇️ بسيط', '#8aa0c0'] };
  function prioBadge(p) { var x = TKP[p]; if (!x || !x[0]) return ''; return '<span style="display:inline-block;margin:0 4px;padding:1px 8px;border-radius:99px;font-size:11px;font-weight:800;color:#111;background:' + x[1] + '">' + x[0] + '</span>'; }
  var ASK = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  async function ticketAssist(kind, id, box, ta) {
    box.textContent = '🤖 شيكو بيقرا التذكرة...';
    try {
      var ss = await window.SB.auth.getSession(), tk = ss && ss.data && ss.data.session && ss.data.session.access_token;
      if (!tk) { box.textContent = 'لازم تسجّل دخول الأول.'; return; }
      var r = await fetch('https://wmrcjzakirjxudtovkfh.supabase.co/functions/v1/shiko-assist', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ASK, Authorization: 'Bearer ' + tk }, body: JSON.stringify({ kind: kind, id: id }) });
      var j = null; try { j = await r.json(); } catch (e) {}
      if (!j || !j.ok) { box.textContent = j && j.why === 'forbidden' ? 'مفيش عندك صلاحية الدعم.' : j && j.why === 'rate' ? 'كتير أوي، استنى دقيقة.' : j && j.why === 'feature_off' ? 'المساعد مقفول من مصفوفة الميزات.' : 'شيكو مش متاح دلوقتي. جرّب تاني.'; return; }
      box.innerHTML = '<div style="background:#1b2440;border-radius:12px;padding:9px;margin:6px 0"><b>🧠 الملخص:</b> ' + esc(j.summary) + (j.missing && j.missing.length ? '<div style="margin-top:4px"><b>اتأكد من:</b> ' + j.missing.map(esc).join(' · ') + '</div>' : '') + '<div style="margin-top:6px;white-space:pre-wrap;overflow-wrap:anywhere;background:#0f1526;border-radius:10px;padding:8px">' + esc(j.reply) + '</div><div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap"><button type="button" id="xtUse">✍️ حط الرد في الخانة (تعدّله وتبعته بنفسك)</button></div><small style="opacity:.65">اقتراح آلي: راجعه قبل الإرسال، شيكو مش بيبعت حاجة لوحده.</small></div>';
      var u = box.querySelector('#xtUse'); if (u) u.onclick = function () { ta.value = j.reply; ta.focus(); };
    } catch (e) { box.textContent = 'تعذّر الاتصال.'; }
  }
  function ticketsInbox() {
    var st = 'open', ct = '', q = '';
    var o = panel('🎫 تذاكر المسوّقين والشركاء', '<div id="xtkH"></div><div id="xtkL">بيتحمّل...</div>');
    function head(cn) {
      var H = o.querySelector('#xtkH'); if (!H) return;
      H.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><select id="xtS" style="padding:7px;border-radius:9px"><option value="open">مفتوحة (' + (cn.open || 0) + ')</option><option value="answered">تم الرد (' + (cn.answered || 0) + ')</option><option value="closed">مقفولة (' + (cn.closed || 0) + ')</option><option value="all">الكل</option></select><select id="xtC" style="padding:7px;border-radius:9px"><option value="">كل التصنيفات</option>' + Object.keys(TKC).map(function (k) { return '<option value="' + k + '">' + TKC[k] + '</option>'; }).join('') + '</select><input id="xtQ" placeholder="بحث بالاسم أو الموبايل أو الموضوع" style="flex:1;min-width:140px;padding:7px;border-radius:9px"></div>';
      H.querySelector('#xtS').value = st; H.querySelector('#xtC').value = ct; H.querySelector('#xtQ').value = q;
      H.querySelector('#xtS').onchange = function () { st = this.value; load(); }; H.querySelector('#xtC').onchange = function () { ct = this.value; load(); };
      var tm; H.querySelector('#xtQ').oninput = function () { var v = this.value; clearTimeout(tm); tm = setTimeout(function () { q = v.trim(); load(); }, 350); };
    }
    async function load() {
      var L = o.querySelector('#xtkL'); if (!L) return; L.textContent = 'بيتحمّل...';
      var r = await window.SB.rpc('admin_mkt_tickets_list', { p_status: st, p_cat: ct || null, p_q: q || null });
      if (r.error) { L.textContent = /admin_only|42501/.test(r.error.message + (r.error.code || '')) ? 'مفيش عندك صلاحية الدعم (support).' : 'تعذّر التحميل: ' + r.error.message; return; }
      var d = r.data; if (!o.querySelector('#xtS')) head(d.counts || {});
      L.innerHTML = (d.items || []).map(function (t) { return '<div class="xti" data-id="' + t.id + '" style="border:1px solid #2b3556;border-radius:12px;padding:9px;margin:6px 0;cursor:pointer"><b>' + (t.unread ? '🔴 ' : '') + prioBadge(t.prio) + esc(t.subject) + '</b><div style="opacity:.75;font-size:12px">' + (t.type === 'aff' ? 'مسوّق منتجات' : 'شريك') + ' · ' + esc(t.name || '') + ' · ' + esc(t.phone || '') + ' · ' + (TKC[t.category] || t.category) + ' · ' + (TKS[t.status] || t.status) + '</div></div>'; }).join('') || '<p style="opacity:.7">مفيش تذاكر بالفلتر ده.</p>';
      [].forEach.call(L.querySelectorAll('.xti'), function (x) { x.onclick = function () { thread(x.getAttribute('data-id')); }; });
    }
    async function thread(id) {
      var L = o.querySelector('#xtkL'); L.textContent = 'بيتحمّل...';
      var r = await window.SB.rpc('admin_mkt_ticket_get', { p_id: id }); if (r.error || !r.data || !r.data.ok) { L.textContent = 'تعذّر فتح التذكرة.'; return; }
      var t = r.data.ticket;
      L.innerHTML = '<button id="xtB" style="margin-bottom:8px">‹ رجوع للقايمة</button><div><b>' + esc(t.subject) + '</b></div><div style="opacity:.75;font-size:12px;margin-bottom:6px">' + (t.type === 'aff' ? 'مسوّق منتجات' : 'شريك') + ' · ' + esc(t.name || '') + ' · ' + esc(t.phone || '') + ' · ' + (TKC[t.category] || '') + ' · ' + (TKS[t.status] || '') + '</div>' +
        '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:4px 0">' + prioBadge(t.prio) + '<select id="xtP" style="padding:5px;border-radius:8px"><option value="">الأولوية…</option><option value="urgent">🔥 عاجل</option><option value="high">⬆️ مهم</option><option value="normal">عادي</option><option value="low">⬇️ بسيط</option></select>' + (r.data.ai === false ? '' : '<button type="button" id="xtAIb">🤖 اقترح رد</button>') + '</div><div id="xtAI"></div>' +
        r.data.msgs.map(function (m) { return '<div style="background:' + (m.author === 'staff' ? '#16372a' : '#2a2410') + ';border-radius:12px;padding:8px 10px;margin:5px 0;white-space:pre-wrap;overflow-wrap:anywhere"><small style="opacity:.65;display:block">' + (m.author === 'staff' ? 'الدعم' : 'العميل') + ' · ' + new Date(m.at).toLocaleString('ar-EG') + '</small>' + esc(m.body) + '</div>'; }).join('') +
        '<textarea id="xtR" maxlength="2000" placeholder="ردّك..." style="width:100%;box-sizing:border-box;min-height:90px;margin-top:6px;border-radius:10px;padding:8px"></textarea><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><button id="xtSend">إرسال الرد</button><button id="xtSC">إرسال وإقفال</button>' + (t.status === 'closed' ? '<button id="xtRe">إعادة فتح</button>' : '<button id="xtCl">إقفال بدون رد</button>') + '</div><div id="xtM" style="min-height:18px;color:#ff8a8a"></div>';
      L.querySelector('#xtB').onclick = load;
      var pp = L.querySelector('#xtP'); if (pp) pp.onchange = async function () { if (!this.value) return; var rp = await window.SB.rpc('admin_mkt_ticket_prio', { p_id: id, p_prio: this.value }); if (rp.error) { toast('تعذّر تغيير الأولوية'); return; } toast('اتغيّرت الأولوية ✓'); thread(id); };
      var ab = L.querySelector('#xtAIb'); if (ab) ab.onclick = function () { ticketAssist('mkt', id, L.querySelector('#xtAI'), L.querySelector('#xtR')); };
      async function send(close) { var v = L.querySelector('#xtR').value; var rr = await window.SB.rpc('admin_mkt_ticket_reply', { p_id: id, p_body: v, p_close: close }); if (rr.error) { L.querySelector('#xtM').textContent = /too_short/.test(rr.error.message) ? 'اكتب ردّ.' : rr.error.message; return; } toast('اتبعت الرد ✓'); thread(id); }
      L.querySelector('#xtSend').onclick = function () { send(false); }; L.querySelector('#xtSC').onclick = function () { send(true); };
      var cl = L.querySelector('#xtCl'); if (cl) cl.onclick = async function () { await window.SB.rpc('admin_mkt_ticket_set', { p_id: id, p_status: 'closed' }); thread(id); };
      var re = L.querySelector('#xtRe'); if (re) re.onclick = async function () { await window.SB.rpc('admin_mkt_ticket_set', { p_id: id, p_status: 'open' }); thread(id); };
    }
    load();
  }
  /* Z.10.29.20 (ش-197): لوحة استهلاك شيكو بقت كارت مطوي جوه صفحة شيكو في البرج (بعد الدخول بس)، بيتفتح أول مرة */
  function usageCard() {
    var A = document.getElementById('A') || document.getElementById('app') || document.getElementById('a'); if (!A || document.getElementById('xshuCard') || !window.SB) return;
    var d = document.createElement('details'); d.id = 'xshuCard'; d.className = 'c'; d.style.cssText = 'margin:8px 0';
    var seen = false; try { seen = sessionStorage.getItem('shr_xshu_seen') === '1'; } catch (e) {}
    d.innerHTML = '<summary style="cursor:pointer;font-weight:800">📊 استهلاك شيكو</summary><div id="xshuBody" style="margin-top:8px"><div style="opacity:.6">بيتحمّل...</div></div>';
    var loaded = false;
    function load() { if (loaded) return; loaded = true; shikoUsage(d.querySelector('#xshuBody')); }
    d.addEventListener('toggle', function () { try { sessionStorage.setItem('shr_xshu_seen', '1'); } catch (e) {} if (d.open) load(); });
    var first = A.querySelector('.c'); if (first && first.parentNode === A) A.insertBefore(d, first.nextSibling); else A.appendChild(d);
    if (!seen) d.open = true;
  }
  function hookShiko() {
    if (window.__xshuHooked || typeof window.showShiko !== 'function') return; window.__xshuHooked = 1;
    var orig = window.showShiko; window.showShiko = async function () { var r = await orig.apply(this, arguments); try { if (!window.ShrFS || window.ShrFS.on('shiko_health')) usageCard(); } catch (e) {} return r; };
  }
  /* ش-244 (Z.10.29.22): قمع السوق — مشاهدة ← سلة ← تسليم للمتجر */
  function marketFunnel() {
    var o = panel('📈 قمع السوق', '<div id="xmfL">بيتحمّل...</div>');
    window.SB.rpc('admin_market_funnel', { p_days: 7 }).then(function (r) {
      var L = o.querySelector('#xmfL'); if (!L) return;
      if (r.error) { L.textContent = /admin_only|42501/.test(r.error.message + (r.error.code || '')) ? 'مفيش عندك صلاحية النظام (system).' : 'تعذّر التحميل.'; return; }
      var d = r.data || {}, t = d.totals || {}, esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
      var pc = function (a, b) { return b ? Math.round(100 * a / b) + '%' : '—'; };
      var h = '<div style="margin-bottom:10px">آخر ' + esc(d.days) + ' يوم: 👁 ' + esc(t.view || 0) + ' مشاهدة ← 🛒 ' + esc(t.cart || 0) + ' سلة (' + pc(t.cart, t.view) + ') ← 🏪 ' + esc(t.handoff || 0) + ' تسليم للمتجر (' + pc(t.handoff, t.cart) + ')</div>';
      var st = d.stores || [];
      h += st.length ? st.map(function (x) { return '<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(128,128,128,.2)"><span>' + esc(x.store) + '</span><span>👁' + esc(x.view) + ' · 🛒' + esc(x.cart) + ' · 🏪' + esc(x.handoff) + '</span></div>'; }).join('') : '<div>مفيش بيانات لسه (السوق لازم يتفعّل لتاجر ويتزار).</div>';
      L.innerHTML = h;
    });
  }
  /* ش-213 (Z.10.29.21): صحة التطبيقات — أخطاء الجافاسكربت المجمّعة من الأجهزة (shr-err.js → app_err_log) بسقف */
  function appHealth() {
    var days = 7, app = '';
    var o = panel('🩺 صحة التطبيقات', '<div id="xahH"></div><div id="xahL">بيتحمّل...</div>');
    async function load() {
      var L = o.querySelector('#xahL'); if (!L) return; L.textContent = 'بيتحمّل...';
      var r = await window.SB.rpc('admin_app_health', { p_days: days, p_app: app || null });
      if (r.error) { L.textContent = /admin_only|42501/.test(r.error.message + (r.error.code || '')) ? 'مفيش عندك صلاحية النظام (system).' : 'تعذّر التحميل: ' + r.error.message; return; }
      var d = r.data || {}, t = d.totals || {}, H = o.querySelector('#xahH');
      H.innerHTML = '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><select id="xaD" style="padding:7px;border-radius:9px"><option value="1">آخر يوم</option><option value="7">آخر 7 أيام</option><option value="30">آخر 30 يوم</option><option value="90">آخر 90 يوم</option></select><select id="xaA" style="padding:7px;border-radius:9px"><option value="">كل التطبيقات</option>' + (d.by_app || []).map(function (a) { return '<option value="' + esc(a.app) + '">' + esc(a.app) + ' (' + a.n + ')</option>'; }).join('') + '</select><button id="xaC" style="padding:7px 12px;border-radius:9px">🧹 امسح المحلول</button></div>'
        + '<div style="display:flex;gap:8px;flex-wrap:wrap;font-size:13px;margin:4px 0"><span>أنواع مفتوحة: <b>' + (t.open || 0) + '</b></span><span>مرّات: <b>' + (t.events || 0) + '</b></span><span>أجهزة تقريبًا: <b>' + (t.devices || 0) + '</b></span>' + ((d.by_ver || []).length ? '<span>النسخ: ' + d.by_ver.map(function (v) { return esc(v.ver) + ' ×' + v.n; }).join(' · ') + '</span>' : '') + '</div>';
      H.querySelector('#xaD').value = String(days); H.querySelector('#xaA').value = app;
      H.querySelector('#xaD').onchange = function () { days = +this.value; load(); }; H.querySelector('#xaA').onchange = function () { app = this.value; load(); };
      H.querySelector('#xaC').onclick = async function () { if (!confirm('هيتمسح كل اللي اتعلّم محلول. متأكد؟')) return; var c = await window.SB.rpc('admin_app_health_clear', { p_days: 0 }); toast(c.error ? 'فشل: ' + c.error.message : 'اتمسح ' + c.data); load(); };
      L.innerHTML = (d.items || []).map(function (x) { return '<div style="border:1px solid #2b3556;border-radius:12px;padding:9px;margin:6px 0;' + (x.resolved ? 'opacity:.55' : '') + '"><b style="word-break:break-word">' + esc(x.msg) + '</b><div style="opacity:.8;font-size:12px;word-break:break-all">' + esc(x.app) + ' · ' + esc(x.page || '') + (x.src ? ' · ' + esc(x.src.split('/').pop()) + (x.line ? ':' + x.line : '') : '') + (x.ver ? ' · ' + esc(x.ver) : '') + '</div><div style="font-size:12px;margin-top:3px">×' + x.n + ' · ~' + x.devs + ' جهاز · آخر مرة ' + esc(String(x.last).replace('T', ' ').slice(0, 16)) + ' <button data-fp="' + esc(x.fp) + '" data-r="' + (x.resolved ? 0 : 1) + '" style="margin-inline-start:8px;padding:3px 10px;border-radius:8px">' + (x.resolved ? '↩️ افتحه' : '✅ اتحلّ') + '</button></div></div>'; }).join('') || '<p style="opacity:.7">مفيش أخطاء متسجّلة في الفترة دي 🎉 (لو لسه جديد، الأخطاء بتتجمّع من الأجهزة بعد ما تتحمّل النسخة الجديدة).</p>';
      [].forEach.call(L.querySelectorAll('button[data-fp]'), function (b) { b.onclick = async function () { var q = await window.SB.rpc('admin_app_health_set', { p_fp: b.dataset.fp, p_resolved: b.dataset.r === '1' }); if (q.error) return toast('فشل: ' + q.error.message); load(); }; });
    }
    load();
  }
  function add() {
    var row = document.querySelector('.hd .row'); if (!row || $('xpay') || !window.SB) return;
    function b(id, t, tt, f) { var x = document.createElement('button'); x.id = id; x.textContent = t; x.title = tt; x.style.display = $('hbtn') ? $('hbtn').style.display : 'none'; x.onclick = f; row.insertBefore(x, row.firstChild); return x; }
    b('xset', '⚙️', 'إعدادات المنصة', settings); b('xmk', '🤝', 'تطبيق المسوّقين', mkPanel); b('xlp', '📄', 'تطبيق صفحات الهبوط', lpPanel); b('xrf', '↩️', 'طلبات الاسترداد', refunds); b('xrisk', '🛡', 'فحص تلاعب المسوّقين', risk); b('xpay', '💳', 'إثباتات الدفع', proofs); b('xsh', '🤖', 'صحة شيكو', shikoHealth); b('xnt', '📢', 'إعلان حالة المنصة', statusNotice); b('xmkt', '🏷', 'اسم تطبيق السوق', marketName); b('xtk', '🎫', 'تذاكر المسوّقين والشركاء', ticketsInbox); b('xah', '🩺', 'صحة التطبيقات', appHealth); b('xmf', '📈', 'قمع السوق', marketFunnel);
  }
  function sync() { var on = $('hbtn') && $('hbtn').style.display !== 'none'; ['xpay', 'xrisk', 'xset', 'xmk', 'xlp', 'xrf', 'xsh', 'xnt', 'xmkt', 'xtk', 'xah', 'xmf'].forEach(function (i) { var e = $(i); if (e) e.style.display = on ? '' : 'none'; }); }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(add, 600); setInterval(function () { hookShiko(); add(); sync(); towerForgot(); towerRecovery(); }, 1200); });
})();
