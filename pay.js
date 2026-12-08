/* pay.js — شاهبندر Z.10.26: الدفع والاشتراك للتاجر (إثبات تحويل + ضمان استرداد) + شريط أدوات صورة المنتج. بيشتغل فوق window.SB من لوحة التاجر. */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z', CFG = null;
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { var t = document.createElement('div'); t.textContent = m; t.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:12px;z-index:2147483647;font:14px system-ui;max-width:90%;text-align:center'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4500); }
  function cfg() { if (CFG) return Promise.resolve(CFG); return fetch(U + '/rest/v1/rpc/public_pay_cfg', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.json(); }).then(function (j) { CFG = j; return j; }); }
  function me() { var sb = window.SB; if (!sb) return Promise.resolve(null); return sb.auth.getSession().then(function (u) { u = u && u.data && u.data.session && u.data.session.user; if (!u) return null; return sb.from('tenant_members').select('tenant_id,role,tenants(name,slug,status,trial_ends_at,created_at)').eq('user_id', u.id).eq('role', 'owner').limit(1).then(function (r) { return r.data && r.data[0] || null; }); }).catch(function () { return null; }); }
  function daysLeft(t) { if (!t || !t.trial_ends_at) return null; return Math.ceil((new Date(t.trial_ends_at) - Date.now()) / 864e5); }
  var ST = { pending: '⏳ بنراجعه', confirmed: '✅ اتفعّل', rejected: '❌ اترفض' };
  function open() {
    Promise.all([cfg(), me()]).then(function (a) {
      var c = a[0], m = a[1];
      if (!m) return toast('ادخل بحساب التاجر الأول.');
      var t = m.tenants || {}, dl = daysLeft(t), ov = document.createElement('div'); ov.id = 'shrPay';
      ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.85);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font:15px/1.7 system-ui';
      var plans = (c.plans || []).map(function (p) { return '<option value="' + esc(p.plan) + '">' + esc(p.name) + ' — ' + p.monthly + ' ج/شهر · ' + p.yearly + ' ج/سنة</option>'; }).join('');
      var meth = (c.methods || []).map(function (x, i) { return '<label style="display:block;border:1px solid #27304a;border-radius:12px;padding:10px;margin:6px 0"><input type="radio" name="pm" value="' + esc(x.label) + '"' + (i ? '' : ' checked') + '> <b>' + esc(x.label) + '</b><div style="opacity:.85">الحساب/الرقم: <b dir="ltr">' + esc(x.account || '') + '</b></div><div style="opacity:.7;font-size:13px">' + esc(x.instructions || '') + '</div></label>'; }).join('') || '<p>مفيش طرق دفع متاحة دلوقتي، كلّم الإدارة.</p>';
      ov.innerHTML = '<div style="background:#151b2e;color:#f3eedf;width:100%;max-width:520px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:18px;border-top:2px solid #d4af37"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:19px">💳 الاشتراك والدفع</b><button id="pyx" style="background:none;border:0;color:#fff;font-size:24px;cursor:pointer">✕</button></div>' +
        '<p style="margin:6px 0">' + (dl != null && t.status === 'trial' ? (dl > 0 ? '🎁 باقي <b>' + dl + '</b> يوم من تجربتك المجانية. تقدر تجرّب من غير دفع.' : '⏰ تجربتك خلصت.') : 'حالة حسابك: <b>' + esc(t.status || '') + '</b>') + '</p>' +
        '<div style="background:#0d1220;border:1px solid #2d6a4f;border-radius:12px;padding:10px;margin:8px 0">🛡️ <b>ضمان الاسترداد:</b> لو التجربة ما عجبتكش، تسترد فلوسك كاملة خلال <b>' + (c.refund_days || 30) + ' يوم</b> من غير أسباب.</div>' +
        '<label>الباقة<select id="pyp" style="width:100%;padding:11px;border-radius:10px;background:#0d1220;color:#fff;border:1px solid #27304a">' + plans + '</select></label>' +
        '<label>المدة<select id="pyd" style="width:100%;padding:11px;border-radius:10px;background:#0d1220;color:#fff;border:1px solid #27304a;margin-top:8px"><option value="monthly">شهري</option><option value="yearly">سنوي (توفير)</option></select></label>' +
        '<div style="margin-top:10px"><b>1) حوّل المبلغ بإحدى الطرق دي:</b>' + meth + '</div>' +
        '<div style="margin-top:10px"><b>2) ابعت إثبات التحويل:</b><input id="pyr" placeholder="رقم العملية (اختياري لو هترفع صورة)" style="width:100%;padding:11px;border-radius:10px;background:#0d1220;color:#fff;border:1px solid #27304a;margin-top:6px;box-sizing:border-box">' +
        '<div style="display:flex;gap:6px;margin-top:6px"><button type="button" id="pyi" style="flex:1;padding:10px;border-radius:10px;border:1px solid #d4af37;background:none;color:#d4af37;font-weight:700;cursor:pointer">📸 ارفع صورة التحويل</button></div><div id="pyv"></div><input id="pyu" type="hidden"></div>' +
        '<textarea id="pyn" placeholder="ملاحظات (اختياري)" rows="2" style="width:100%;padding:11px;border-radius:10px;background:#0d1220;color:#fff;border:1px solid #27304a;margin-top:8px;box-sizing:border-box"></textarea>' +
        '<button id="pys" style="width:100%;margin-top:10px;padding:15px;border:0;border-radius:14px;background:linear-gradient(135deg,#d4af37,#ecd488);color:#1a1404;font:800 17px system-ui;cursor:pointer">✅ أرسل الإثبات</button><div id="pyl" style="margin-top:12px"></div></div>';
      document.body.appendChild(ov);
      ov.onclick = function (e) { if (e.target === ov) ov.remove(); }; $('pyx').onclick = function () { ov.remove(); };
      $('pyi').onclick = function () { if (!window.ShrMedia) return toast('المنتقي لسه بيحمّل'); ShrMedia.open({ sb: window.SB, folders: [m.tenant_id], kind: 'image', canDelete: false, title: '📸 صورة التحويل', onPick: function (r) { $('pyu').value = r.url; $('pyv').innerHTML = '<img src="' + esc(r.url) + '" style="max-width:140px;border-radius:8px;margin-top:6px">'; } }); };
      function list() { window.SB.rpc('my_payment_proofs', { p_tenant: m.tenant_id }).then(function (r) { var d = r.data || []; $('pyl').innerHTML = d.length ? '<b>إثباتاتك:</b>' + d.map(function (x) { return '<div style="border-top:1px solid #27304a;padding:6px 0">' + (ST[x.status] || x.status) + ' · ' + esc(x.plan) + ' · ' + x.amount + ' ج · ' + new Date(x.created_at).toLocaleDateString('ar-EG') + (x.admin_note ? '<div style="opacity:.7">' + esc(x.admin_note) + '</div>' : '') + '</div>'; }).join('') : ''; }); }
      list();
      var rf = document.createElement('div'); rf.style.cssText = 'margin-top:12px;border-top:1px solid #27304a;padding-top:10px'; rf.innerHTML = '<button id="pyrf" type="button" style="width:100%;padding:12px;border-radius:12px;border:1px solid #c0392b;background:none;color:#ff8a80;font-weight:700;cursor:pointer">↩️ طلب استرداد (خلال ' + (c.refund_days || 30) + ' يوم من الدفع)</button><div id="pyrl" style="margin-top:8px"></div>'; $('pyl').parentNode.appendChild(rf);
      function rlist() { window.SB.rpc('my_refund_requests', { p_tenant: m.tenant_id }).then(function (r) { var d = r.data || []; $('pyrl').innerHTML = d.map(function (x) { return '<div style="opacity:.9">' + ({ requested: '⏳ طلب الاسترداد بيتراجع', approved: '✅ اتوافق على الاسترداد', rejected: '❌ اترفض' }[x.status] || x.status) + ' · ' + x.amount + ' ج' + (x.admin_note ? ' — ' + esc(x.admin_note) : '') + '</div>'; }).join(''); }); }
      rlist();
      $('pyrf').onclick = function () { var why = prompt('سبب الاسترداد (اختياري):'); if (why === null) return; window.SB.rpc('submit_refund_request', { p_tenant: m.tenant_id, p_reason: why || '' }).then(function (r) { var x = r.data; if (r.error) return toast('ما اتبعتش: ' + r.error.message); if (x && x.ok) { toast('وصل طلب الاسترداد ✔ هنراجعه ونرد عليك.'); rlist(); } else toast(x && x.why === 'dup' ? 'طلبت الاسترداد قبل كده.' : 'مفيش دفعة مؤكدة خلال فترة الاسترداد (' + ((x && x.days) || (c.refund_days || 30)) + ' يوم).'); }); };
      $('pys').onclick = function () {
        var plan = $('pyp').value, per = $('pyd').value, p = (c.plans || []).filter(function (x) { return x.plan === plan; })[0] || {}, amt = per === 'yearly' ? p.yearly : p.monthly, pm = document.querySelector('input[name=pm]:checked');
        if (!$('pyr').value.trim() && !$('pyu').value) return toast('اكتب رقم العملية أو ارفع صورة التحويل.');
        $('pys').disabled = true;
        window.SB.rpc('submit_payment_proof', { p_tenant: m.tenant_id, p_plan: plan, p_period: per, p_amount: amt || 0, p_method: pm ? pm.value : '', p_ref: $('pyr').value.trim(), p_url: $('pyu').value, p_note: $('pyn').value.trim() }).then(function (r) { $('pys').disabled = false; if (r.error) return toast('ما اتبعتش: ' + (r.error.message || '')); toast('وصل الإثبات ✔ هنراجعه ونفعّل اشتراكك.'); $('pyr').value = ''; $('pyu').value = ''; $('pyv').innerHTML = ''; list(); });
      };
    });
  }
  window.ShrPay = { open: open };
  /* Z.10.27: زرار الدفع ما بقاش عايم. بقى زرار «💳 الاشتراك» جوه شريط الهيدر جنب «💬 الدعم». */
  var PAYM = null;
  function fab() {
    var sup = $('supTop'); if (!sup || $('shrPayBtn') || !window.SB) return;
    function put(m) {
      if (!m || $('shrPayBtn')) return; var sp = $('supTop'); if (!sp) return;
      var dl = daysLeft(m.tenants), b = document.createElement('button'); b.id = 'shrPayBtn'; b.type = 'button'; b.className = 'ghost';
      b.style.cssText = 'color:var(--gold);font-weight:700;white-space:nowrap';
      b.textContent = '💳 ' + (m.tenants && m.tenants.status === 'trial' && dl != null && dl >= 0 ? 'اشترك (' + dl + ' يوم)' : 'الاشتراك');
      b.onclick = open; sp.parentNode.insertBefore(b, sp);
      if (location.hash === '#pay' && !put.done) { put.done = 1; open(); }
    }
    if (PAYM) return put(PAYM);
    window.SB.auth.getSession().then(function (s) {
      if (!s || !s.data || !s.data.session) return;
      me().then(function (m) { PAYM = m; put(m); });
    }).catch(function () {});
  }
  /* شريط أدوات صورة المنتج: معاينة كبيرة + إخفاء/إظهار المنتج كله */
  function proTools() {
    var im = $('f_img'); if (!im || $('f_tools')) return; var bar = document.createElement('div'); bar.id = 'f_tools'; bar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:6px 0';
    function b(t, f) { var x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.className = 'btn line sm'; x.onclick = f; bar.appendChild(x); }
    b('🔍 معاينة كبيرة', function () { var p = $('f_prev'); if (p && p.src && !p.hidden) window.open(p.src, '_blank', 'noopener'); else toast('مفيش صورة لسه.'); });
    b('🙈 إخفاء/إظهار المنتج', function () { var a = $('f_act'); if (a) { a.checked = !a.checked; toast(a.checked ? 'المنتج هيظهر للزباين (احفظ)' : 'المنتج هيتخفي عن الزباين (احفظ)'); } });
    b('🔄 استبدال من الجهاز', function () { im.click(); });
    b('🗑 شيل الصورة نهائيًا', function () { var p = $('f_prev'); window.__rmImg = true; window.__pickImg = null; if (p) { p.hidden = true; p.removeAttribute('src'); } try { im.value = ''; } catch (e) {} toast('الصورة هتتشال لما تضغط «حفظ». تقدر ترفع غيرها قبل الحفظ.'); });
    im.addEventListener('change', function () { window.__rmImg = null; });
    (im.closest('.row') || im.parentNode).insertAdjacentElement('afterend', bar);
  }

  function welcome(m) {
    try {
      var t = m.tenants || {}, key = 'shr_welcomed_' + m.tenant_id; if (localStorage.getItem(key)) return;
      if (!t.created_at || Date.now() - new Date(t.created_at) > 30 * 6e4) return; localStorage.setItem(key, '1');
      var L = location.origin + '/?t=' + t.slug, ov = document.createElement('div'); ov.style.cssText = 'position:fixed;inset:0;z-index:2147482500;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;direction:rtl;padding:14px;font:15px/1.7 system-ui';
      ov.innerHTML = '<div style="background:#151b2e;color:#f3eedf;max-width:440px;width:100%;border:1px solid #d4af37;border-radius:20px;padding:18px;max-height:92vh;overflow:auto"><b style="font-size:20px">🎉 حسابك جاهز يا ' + esc(t.name) + '!</b><p>اتعمللك متجر ولوحة تحكم أوتوماتيك. الواتساب اختياري، ومش لازم تكلم حد عشان تبدأ.</p><div style="background:#0d1220;border-radius:12px;padding:10px;margin:8px 0"><div class="mu">🔗 لينك متجرك (شاركه مع زباينك):</div><input readonly value="' + esc(L) + '" dir="ltr" style="width:100%;padding:9px;border-radius:8px;background:#151b2e;color:#fff;border:1px solid #27304a;box-sizing:border-box"><button id="wc" type="button" style="margin-top:6px;padding:9px 14px;border:0;border-radius:10px;background:#d4af37;color:#1a1404;font-weight:800;cursor:pointer">نسخ اللينك</button></div><div style="background:#0d1220;border-radius:12px;padding:10px;margin:8px 0">🔐 دخولك لوحتك بنفس الإيميل/الموبايل وكلمة السر اللي كتبتها. تقدر تغيّرها من الإعدادات في أي وقت.</div><button id="wi" type="button" style="width:100%;padding:15px;border:0;border-radius:14px;background:linear-gradient(135deg,#d4af37,#ecd488);color:#1a1404;font:800 17px system-ui;cursor:pointer">📲 نزّل تطبيق لوحة التاجر</button><button id="wx" type="button" style="width:100%;margin-top:8px;padding:11px;border:1px solid #27304a;border-radius:12px;background:none;color:#fff;cursor:pointer">كمّل في المتصفح</button></div>';
      document.body.appendChild(ov);
      $('wc').onclick = function () { try { navigator.clipboard.writeText(L); } catch (e) {} this.textContent = 'اتنسخ ✔'; };
      $('wx').onclick = function () { ov.remove(); };
      $('wi').onclick = function () { ov.remove(); var ib = document.getElementById('instBtn'); if (ib) ib.click(); else if (window.ShrPWA && ShrPWA.prompt) ShrPWA.prompt(); else toast('اضغط زرار «📲 ثبّت» فوق.'); };
    } catch (e) {}
  }

  /* Z.10.27: التنبيه ما بقاش شريط عايم. بيظهر كارت عادي أعلى الصفحة (#setupHost) ويتقفل بـ✕. */
  var NMSG = null, NKEY = '';
  function nudgeShow() {
    if (!NMSG || $('shrNudge')) return; var host = $('setupHost'); if (!host) return;
    var b = document.createElement('div'); b.id = 'shrNudge'; b.className = 'card'; b.style.cssText = 'display:flex;gap:8px;align-items:center;border-color:var(--gold)';
    b.innerHTML = '<span style="flex:1">' + esc(NMSG) + '</span><button type="button" class="ghost" aria-label="إغلاق">✕</button>';
    b.querySelector('button').onclick = function () { try { localStorage.setItem(NKEY, String(Date.now())); } catch (e) {} NMSG = null; b.remove(); };
    host.appendChild(b);
  }
  function nudge(m) {
    try {
      if (!window.SB) return; NKEY = 'shr_nudge_' + m.tenant_id; var last = +localStorage.getItem(NKEY) || 0; if (Date.now() - last < 3 * 864e5) return;
      window.SB.rpc('invite_commission_report', { p_tenant: m.tenant_id }).then(function (r) {
        var d = r && r.data; if (!d || d.feature_off) return; var inv = 0; (d.inviters || []).forEach(function (x) { inv += Number(x.invited) || 0; });
        NMSG = !d.enabled ? '📈 فعّل «ادعُ صاحبك»: كل زبون يجيبلك زبون جديد بنقاط، ومن غير ما تدفع إعلان. من «أدوات إضافية» في الإعدادات.' : (inv === 0 ? '🤝 «ادعُ صاحبك» شغّالة عندك بس لسه مفيش مدعوين. شارك لينك متجرك وقول للزباين يفتحوا كارت الدعوة.' : '');
        nudgeShow();
      });
    } catch (e) {}
  }
  function tick() { fab(); nudgeShow(); proTools(); /* Z.10.29.14: كانت بتتجرّب مرة واحدة قبل التسجيل (فتفشل وتتقفل للأبد) فشاشة «حسابك جاهز» ما كانتش بتظهر بعد التسجيل. دلوقتي بتعاود كل ثانيتين لحد ما يتلاقي مالك. */
    if (!tick.done && !tick.busy && window.SB && Date.now() - (tick.t || 0) > 2000) { tick.busy = 1; tick.t = Date.now(); me().then(function (m) { tick.busy = 0; if (m) { tick.done = 1; welcome(m); setTimeout(function () { nudge(m); }, 4000); } }, function () { tick.busy = 0; }); } }
  document.addEventListener('DOMContentLoaded', function () { setTimeout(tick, 800); var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(tick, 400); }).observe(document.body, { childList: true, subtree: true }); });
})();
