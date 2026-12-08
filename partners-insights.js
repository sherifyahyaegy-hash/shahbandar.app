/* partners-insights.js — Z.10.29.11: تبويب «📈 أدائي» لشريك المنصة (مستقل تمامًا عن تطبيق مسوّق المنتجات). */
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fm(n) { return String(Math.round((Number(n) || 0) * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function bar(d, k) { var mx = 1; d.forEach(function (x) { mx = Math.max(mx, Number(x[k]) || 0); }); return '<div style="display:flex;align-items:flex-end;gap:3px;height:80px;margin:8px 0">' + d.map(function (x) { return '<i title="' + esc(x.d) + ': ' + fm(x[k]) + '" style="flex:1;min-height:2px;border-radius:3px 3px 0 0;background:linear-gradient(#ecd488,#d4af37);height:' + Math.max(3, Math.round((Number(x[k]) || 0) / mx * 100)) + '%"></i>'; }).join('') + '</div>'; }
  var busy = false, last = 0;
  function load() {
    var M = window.ShrMK; if (!M || !M.creds || busy || Date.now() - last < 4000) return; var c = M.creds(); if (!c) return; busy = true;
    M.rpc('marketer_insights', { p_phone: c.p, p_pin: c.w }).then(function (r) {
      busy = false; last = Date.now(); var b = $('insBody'); if (!b) return;
      if (!r || !r.ok) { b.innerHTML = '<div class="mu">سجّل دخول الأول.</div>'; return; }
      var bs = r.by_status || {}, st = function (k) { return bs[k] ? fm(bs[k].amount) : '0'; };
      b.innerHTML = '<b>أداءك آخر 30 يوم</b><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:10px 0">'
        + [['إحالات 30 يوم', r.refs_30], ['إجمالي الإحالات', r.refs_total], ['عمولات معلّقة', st('pending') + ' ج'], ['معتمدة', st('approved') + ' ج'], ['اتصرفت', st('paid') + ' ج'], ['متوسط العمولة لكل تاجر', fm(r.avg_per_store) + ' ج']].map(function (x) { return '<div class="card" style="margin:0"><b style="font-size:19px">' + esc(x[1]) + '</b><div class="mu">' + esc(x[0]) + '</div></div>'; }).join('') + '</div>'
        + (r.next_release ? '<div class="card" style="margin:6px 0">⏳ أقرب عمولة هتبقى متاحة في <b>' + esc(String(r.next_release).slice(0, 10)) + '</b></div>' : '')
        + '<h3>الإحالات يوميًا</h3>' + ((r.daily_refs || []).length ? bar(r.daily_refs, 'n') : '<div class="mu">لسه مفيش إحالات في آخر 30 يوم. ابعت لينكك لتجار جداد.</div>')
        + '<h3>العمولات يوميًا</h3>' + ((r.daily_comm || []).length ? bar(r.daily_comm, 'c') : '<div class="mu">لسه مفيش عمولات.</div>')
        + '<h3>التجار اللي جبتهم</h3>' + ((r.stores || []).length ? r.stores.map(function (s) { return '<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px dashed var(--bd,#262b52)"><span>' + esc(s.name) + '<div class="mu">من ' + esc(String(s.since || '').slice(0, 10)) + '</div></span><b>' + fm(s.commissions) + ' ج</b></div>'; }).join('') : '<div class="mu">لسه مفيش.</div>')
        + '<p class="mu">💡 كل تاجر بيشترك جديد من لينكك بيزوّد العمولة. ركّز على تجار بيشتغلوا بكميات كبيرة (جملة) لأن عمولتك نسبة من اشتراكهم وتجديداتهم.</p>';
    }).catch(function () { busy = false; });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#ptabs [data-pg="ins"]'); if (b) { last = 0; setTimeout(load, 50); } });
  if (window.ShrMK && ShrMK.onAuth) ShrMK.onAuth(function () { last = 0; });
})();
