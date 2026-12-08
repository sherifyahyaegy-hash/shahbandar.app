/* shr-tickets.js — Z.10.29.20 (ش-204): تذاكر دعم داخلية للمسوّقين (aff) والشركاء (partners): تصنيفات، «تذاكري»، ردود، إغلاق، وإشعار لما الإدارة ترد.
   الواتساب بقى آخر خيار جوه الشاشة. أي رابط واتساب للدعم بيتحوّل لتذكرة لما المستخدم يكون داخل. الإدارة بترد من البرج (صلاحية support). */
(function () {
  'use strict';
  if (window.ShrTickets) return;
  var CATS = [['login', '🔑', 'مشكلة دخول'], ['commission', '💰', 'عمولتي أو رصيدي'], ['payout', '🏦', 'سحب الأرباح'], ['merchant', '🏪', 'مشكلة تاجر أو منتج أو رابط'], ['tech', '🛠', 'مشكلة تقنية'], ['terms', '📜', 'سؤال عن الشروط'], ['materials', '🖼', 'مواد تسويق وصور'], ['rank', '🏆', 'ترقية المستوى'], ['account', '👤', 'تعديل بيانات حسابي'], ['report', '🚩', 'إبلاغ عن مخالفة'], ['suggestion', '💡', 'اقتراح'], ['other', '✉️', 'أخرى']];
  var ST = { open: ['مفتوحة', '#e0b000'], answered: ['تم الرد', '#3fb27f'], closed: ['مقفولة', '#8a90a8'] };
  var WA = 'https://wa.me/201090809047';
  var cfg = null, ov = null, pushed = false;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function css() {
    if (document.getElementById('tkCss')) return; var s = document.createElement('style'); s.id = 'tkCss';
    s.textContent = '#tkOv{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;direction:rtl}#tkOv .tk{background:var(--card,#141833);color:var(--fg,#eef1fa);width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px));font:15px/1.7 system-ui,Tahoma,sans-serif}' +
      '.tk h3{margin:0 0 8px;font-size:18px}.tk .x{float:left;background:transparent;border:0;color:inherit;font-size:22px;cursor:pointer}.tk .it{display:block;width:100%;text-align:right;background:rgba(128,128,128,.1);border:1px solid rgba(128,128,128,.25);border-radius:12px;padding:10px;margin:6px 0;color:inherit;font:inherit;cursor:pointer}.tk .it b{display:block}.tk .it small{opacity:.7}' +
      '.tk .st{display:inline-block;border:1px solid currentColor;border-radius:99px;padding:0 9px;font-size:12px;margin-inline-start:6px}.tk .dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff5d73;margin-inline-start:6px}' +
      '.tk .cs{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.tk .cs button{border:1px solid rgba(212,175,55,.45);background:transparent;color:inherit;border-radius:99px;padding:6px 12px;font:inherit;font-size:13px;cursor:pointer}.tk .cs button.on{background:#d4af37;color:#1a1a1a;font-weight:800}' +
      '.tk input,.tk textarea{width:100%;box-sizing:border-box;margin:6px 0;padding:11px;border-radius:10px;border:1px solid rgba(128,128,128,.4);background:rgba(128,128,128,.08);color:inherit;font:inherit}.tk textarea{min-height:110px;resize:vertical}' +
      '.tk .b{border:0;border-radius:11px;padding:11px 16px;background:linear-gradient(135deg,#ecd488,#d4af37);color:#1a1a1a;font:inherit;font-weight:800;cursor:pointer}.tk .b.a{background:transparent;border:1px solid rgba(212,175,55,.5);color:inherit;font-weight:600}.tk .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}' +
      '.tk .m{border-radius:14px;padding:9px 12px;margin:6px 0;max-width:90%;white-space:pre-wrap;overflow-wrap:anywhere}.tk .m.u{background:rgba(212,175,55,.16);margin-inline-start:auto}.tk .m.s{background:rgba(63,178,127,.18)}.tk .m small{display:block;opacity:.65;font-size:11px}.tk .er{color:#ff6b6b;font-size:13px;min-height:18px}.tk details{margin-top:12px;opacity:.9}';
    document.head.appendChild(s);
  }
  function ERR(e) { var m = (e && (e.message || e.hint)) || ''; return /bad_category/.test(m) ? 'اختار نوع التذكرة.' : /too_short/.test(m) ? 'اكتب موضوع وتفاصيل أكتر شوية.' : /too_many_open/.test(m) ? 'عندك 10 تذاكر مفتوحة. اقفل اللي خلصت الأول.' : /rate|too_many|limit/i.test(m) ? 'الطلبات كتير. جرّب بعد شوية.' : 'حصلت مشكلة، جرّب تاني.'; }
  function call(n, a) { return cfg.call(n, a || {}); }
  function ago(t) { try { return new Date(t).toLocaleString('ar-EG', { dateStyle: 'short', timeStyle: 'short' }); } catch (e) { return ''; } }
  function shell() { css(); if (!ov) { ov = document.createElement('div'); ov.id = 'tkOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.innerHTML = '<div class="tk" id="tkB"></div>'; ov.addEventListener('click', function (e) { if (e.target === ov) close(); }); document.body.appendChild(ov); try { history.pushState({ tk: 1 }, ''); pushed = true; } catch (e) {} } return document.getElementById('tkB'); }
  function close() { if (!ov) return; ov.remove(); ov = null; if (pushed) { pushed = false; try { if (history.state && history.state.tk) history.back(); } catch (e) {} } badge(); }
  window.addEventListener('popstate', function () { if (ov) { ov.remove(); ov = null; pushed = false; badge(); } });
  function foot() { return '<details><summary>لو الموضوع عاجل ومحدش رد عليك</summary><p class="mu">آخر خيار: <a href="' + WA + '" target="_blank" rel="noopener" style="color:#d4af37">كلّمنا على واتساب</a></p></details>'; }
  function list() {
    var b = shell(); b.innerHTML = '<button class="x" aria-label="إغلاق" id="tkX">✕</button><h3>🎫 تذاكري</h3><div id="tkL">بنحمّل...</div><div class="row"><button class="b" id="tkN">➕ تذكرة جديدة</button></div>' + foot();
    b.querySelector('#tkX').onclick = close; b.querySelector('#tkN').onclick = function () { form(); };
    call(cfg.p + '_ticket_list').then(function (d) {
      var L = b.querySelector('#tkL'); if (!L) return; if (!d || !d.ok) { L.textContent = 'ادخل بحسابك الأول عشان تشوف تذاكرك.'; return; }
      L.innerHTML = d.items.length ? d.items.map(function (t) { var c = CATS.filter(function (x) { return x[0] === t.category; })[0] || CATS[11], s = ST[t.status] || ST.open; return '<button class="it" data-id="' + esc(t.id) + '"><b>' + c[1] + ' ' + esc(t.subject) + (t.unread ? '<i class="dot"></i>' : '') + '</b><small>' + esc(c[2]) + ' · ' + ago(t.updated_at) + '</small><span class="st" style="color:' + s[1] + '">' + s[0] + '</span></button>'; }).join('') : '<p class="mu">مفيش تذاكر لسه. دوس «تذكرة جديدة» لو محتاج مساعدة.</p>';
      [].forEach.call(L.querySelectorAll('.it'), function (x) { x.onclick = function () { thread(x.getAttribute('data-id')); }; });
    }).catch(function () { var L = b.querySelector('#tkL'); if (L) L.textContent = 'مقدرناش نحمّل التذاكر.'; });
  }
  function form(pre) {
    pre = pre || {}; var b = shell(), cat = pre.cat || '';
    b.innerHTML = '<button class="x" id="tkX">✕</button><h3>➕ تذكرة جديدة</h3><b style="font-size:13px">إيه نوع مشكلتك؟</b><div class="cs" id="tkC">' + CATS.map(function (c) { return '<button type="button" data-c="' + c[0] + '"' + (c[0] === cat ? ' class="on"' : '') + '>' + c[1] + ' ' + c[2] + '</button>'; }).join('') + '</div><input id="tkS" maxlength="120" placeholder="عنوان قصير" value="' + esc(pre.subject || '') + '"><textarea id="tkT" maxlength="2000" placeholder="اشرح بالتفصيل (رقم الطلب أو اللينك لو موجود)">' + esc(pre.body || '') + '</textarea><div class="er" id="tkE"></div><div class="row"><button class="b" id="tkG">إرسال</button><button class="b a" id="tkBk">رجوع</button></div>' + foot();
    b.querySelector('#tkX').onclick = close; b.querySelector('#tkBk').onclick = list;
    [].forEach.call(b.querySelectorAll('#tkC button'), function (x) { x.onclick = function () { cat = x.getAttribute('data-c'); [].forEach.call(b.querySelectorAll('#tkC button'), function (y) { y.classList.toggle('on', y === x); }); }; });
    var go = b.querySelector('#tkG'); go.onclick = function () {
      var er = b.querySelector('#tkE'); if (!cat) { er.textContent = 'اختار نوع التذكرة.'; return; } go.disabled = true; er.textContent = '...';
      call(cfg.p + '_ticket_create', { p_cat: cat, p_subject: b.querySelector('#tkS').value, p_body: b.querySelector('#tkT').value }).then(function (d) { if (d && d.ok) { thread(d.id); } else { go.disabled = false; er.textContent = (d && d.why === 'auth') ? 'ادخل بحسابك الأول.' : ERR(d); } }).catch(function (e) { go.disabled = false; er.textContent = ERR(e); });
    };
  }
  function thread(id) {
    var b = shell(); b.innerHTML = '<button class="x" id="tkX">✕</button><h3>🎫 التذكرة</h3><div id="tkM">بنحمّل...</div>';
    b.querySelector('#tkX').onclick = close;
    call(cfg.p + '_ticket_get', { p_id: id }).then(function (d) {
      if (!d || !d.ok) { b.querySelector('#tkM').textContent = 'التذكرة مش موجودة.'; return; }
      var t = d.ticket, s = ST[t.status] || ST.open, c = CATS.filter(function (x) { return x[0] === t.category; })[0] || CATS[11];
      b.innerHTML = '<button class="x" id="tkX">✕</button><h3>' + c[1] + ' ' + esc(t.subject) + '</h3><div><span class="st" style="color:' + s[1] + '">' + s[0] + '</span> <small class="mu">' + esc(c[2]) + '</small></div>' + d.msgs.map(function (m) { return '<div class="m ' + (m.author === 'staff' ? 's' : 'u') + '"><small>' + (m.author === 'staff' ? esc(m.staff || 'فريق الدعم') : 'أنت') + ' · ' + ago(m.at) + '</small>' + esc(m.body) + '</div>'; }).join('') +
        (t.status === 'closed' ? '<p class="mu">التذكرة دي اتقفلت. لو لسه محتاج مساعدة افتح تذكرة جديدة.</p>' : '<textarea id="tkR" maxlength="2000" placeholder="اكتب ردك..."></textarea><div class="er" id="tkE"></div><div class="row"><button class="b" id="tkSend">إرسال الرد</button><button class="b a" id="tkCl">✔ المشكلة اتحلّت (إقفال)</button></div>') + '<div class="row"><button class="b a" id="tkBk">‹ تذاكري</button></div>' + foot();
      b.querySelector('#tkX').onclick = close; b.querySelector('#tkBk').onclick = list;
      var sd = b.querySelector('#tkSend'); if (sd) sd.onclick = function () { var er = b.querySelector('#tkE'); sd.disabled = true; call(cfg.p + '_ticket_reply', { p_id: id, p_body: b.querySelector('#tkR').value }).then(function (r) { if (r && r.ok) thread(id); else { sd.disabled = false; er.textContent = r && r.why === 'closed' ? 'التذكرة مقفولة.' : ERR(r); } }).catch(function (e) { sd.disabled = false; er.textContent = ERR(e); }); };
      var cl = b.querySelector('#tkCl'); if (cl) cl.onclick = function () { call(cfg.p + '_ticket_close', { p_id: id }).then(function () { thread(id); }); };
    }).catch(function () { var M = b.querySelector('#tkM'); if (M) M.textContent = 'مقدرناش نحمّل التذكرة.'; });
  }
  function badge() {
    if (!cfg || !cfg.logged()) return; var h = document.getElementById('tkBtn'); if (!h) return;
    call(cfg.p + '_ticket_list').then(function (d) { if (d && d.ok) h.innerHTML = '🎫 تذاكري' + (d.unread ? ' <span class="dot" style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff5d73"></span> <small>(' + d.unread + ' رد جديد)</small>' : ''); }).catch(function () {});
  }
  function mountBtn() {
    if (!cfg || document.getElementById('tkBtn')) return; var hl = document.getElementById('hlp'); if (!hl) return;
    var bt = document.createElement('button'); bt.id = 'tkBtn'; bt.type = 'button'; bt.className = 'btn'; bt.textContent = '🎫 تذاكري'; bt.onclick = function () { if (!cfg.logged()) { var w = document.createElement('div'); alert('ادخل بحسابك الأول عشان تفتح تذكرة.'); return; } list(); };
    hl.insertBefore(bt, hl.firstChild);
  }
  document.addEventListener('click', function (e) {
    if (!cfg) return; var a = e.target.closest && e.target.closest('a[href^="https://wa.me/201090809047"],a[href^="#shr-ticket"]'); if (!a) return;
    if (a.closest('#tkOv')) return; if (!cfg.logged()) return;
    e.preventDefault(); var w = a.getAttribute('data-w') || ''; var cat = /ترقية|مستوى/.test(w) ? 'rank' : /سحب/.test(w) ? 'payout' : /عمولة|رصيد/.test(w) ? 'commission' : /اقتراح/.test(w) ? 'suggestion' : /عطل|مشكلة/.test(w) ? 'tech' : '';
    form({ cat: cat, subject: w });
  }, true);
  window.ShrTickets = { init: function (c) { cfg = c; window.__tkOK = c.logged; mountBtn(); badge(); if (/#tickets/.test(location.hash)) setTimeout(function () { if (cfg.logged()) list(); }, 900); var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(mountBtn, 300); }).observe(document.body, { childList: true, subtree: true }); }, open: function () { if (cfg && cfg.logged()) list(); }, form: form };
})();
