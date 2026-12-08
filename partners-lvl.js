/* partners-lvl.js — Z.10.29.13 (ش-147): تبويب 🏅 المستويات في تطبيق شريك المنصة: مستواك الحالي والجاي بالإحالات، وكشوف حساب شهرية/ضريبية للطباعة أو PDF. */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rpc(f, a) { return fetch(U + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: JSON.stringify(a || {}) }).then(function (r) { return r.ok ? r.json() : Promise.reject(r); }); }
  function creds() { try { return JSON.parse(sessionStorage.getItem('shr_mkp') || localStorage.getItem('shr_mkp_t') || 'null'); } catch (e) { return null; } }
  var done = 0;
  function draw(d) {
    var b = $('lv2'); if (!b || !d || !d.ok) return;
    var cur = d.level, nx = d.next, h = '<b>🏅 مستواك: ' + esc(cur ? cur.name : '—') + '</b>' + (cur ? ' <span class="mu">(عمولة ' + esc(cur.pct) + '٪)</span>' : '');
    h += '<div class="mu" style="margin:4px 0">إحالاتك: <b>' + esc(d.refs) + '</b>' + (nx ? ' — فاضل ' + esc(Math.max(0, Number(nx.min) - Number(d.refs))) + ' إحالة وتوصل «' + esc(nx.name) + '» (' + esc(nx.pct) + '٪)' : ' — وصلت لأعلى مستوى 🎉') + '</div>';
    if (nx) { var p = Math.min(100, Math.round(Number(d.refs) / Math.max(1, Number(nx.min)) * 100)); h += '<div style="height:8px;background:#333;border-radius:6px;overflow:hidden"><div style="height:8px;width:' + p + '%;background:#d4af37"></div></div>'; }
    h += '<h3 style="margin:14px 0 6px">📄 كشوف الحساب</h3><div style="display:flex;gap:6px;flex-wrap:wrap">' + [['month', 'الشهر ده'], ['prev', 'الشهر اللي فات'], ['year', 'السنة دي'], ['tax', 'تقرير ضريبي (آخر 12 شهر)']].map(function (x) { return '<button class="btn" type="button" data-pst="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="mu" style="margin-top:6px">بيفتح صفحة جاهزة للطباعة أو الحفظ PDF.</div>';
    b.innerHTML = h;
  }
  function load() {
    var c = creds(); if (!c || done) return; done = 1;
    rpc('marketer_overview', { p_phone: c.p, p_pin: c.w }).then(draw).catch(function () { done = 0; });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-pst]'); if (!t) return;
    var c = creds(); if (!c || !window.ShrStatement) return;
    ShrStatement.runPartner(t.dataset.pst, function (pr) { return rpc('marketer_statement', { p_phone: c.p, p_pin: c.w, p_from: pr.from, p_to: pr.to }); }, function () { alert('ما قدرناش نجهّز الكشف. جرّب تاني.'); });
  });
  var n = 0, iv = setInterval(function () { load(); if (done || ++n > 40) clearInterval(iv); }, 800);
})();
