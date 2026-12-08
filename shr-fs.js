/* Z.10.29: shr-fs.js — قراءة مفاتيح الميزات في أي صفحة (سلطة البرج العليا).
   ShrFS.on('مفتاح')  → true لو الميزة شغّالة وظاهرة (لو المفتاح مش موجود أو حصل خطأ = true، يعني مفيش حاجة بتتقفل بالغلط)
   ShrFS.merge(obj)   → دمج مفاتيح تاجر معيّن (من my_features) فوق الافتراضي
   ShrFS.ready        → Promise بيخلص لما المفاتيح تتحمّل (أو تفشل، من غير ما يعلّق أي حاجة)
   ShrFS.apply(root)  → بيخفي أي عنصر عليه data-feat="مفتاح" والميزة مقفولة
   الكاش في localStorage باسم shr_ff (5 دقايق)، فالصفحات الجاية بتقراه فورًا من غير انتظار. */
(function () {
  'use strict';
  if (window.ShrFS) return;
  var URL_ = 'https://wmrcjzakirjxudtovkfh.supabase.co', KEY = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z', LS = 'shr_ff', TTL = 5 * 60 * 1000;
  var F = {}, T = {};
  try { var c = JSON.parse(localStorage.getItem(LS) || 'null'); if (c && c.f && typeof c.f === 'object') F = c.f; } catch (e) {}
  function on(k) {
    try {
      var t = T[k]; if (t) return t.on !== false && t.show !== false;
      var f = F[k]; return !f || (f.on !== false && f.show !== false);
    } catch (e) { return true; }
  }
  function apply(root) {
    try {
      [].forEach.call((root || document).querySelectorAll('[data-feat]'), function (el) {
        var k = el.getAttribute('data-feat'); if (k) el.hidden = !on(k), el.style.display = on(k) ? '' : 'none';
      });
    } catch (e) {}
  }
  function merge(o) { try { if (o && typeof o === 'object') for (var k in o) T[k] = o[k]; apply(); } catch (e) {} }
  var fresh = false;
  try { var c2 = JSON.parse(localStorage.getItem(LS) || 'null'); fresh = !!(c2 && c2.t && Date.now() - c2.t < TTL); } catch (e) {}
  var ready = fresh ? Promise.resolve() : new Promise(function (res) {
    try {
      var done = false, tm = setTimeout(function () { if (!done) { done = true; res(); } }, 4000);
      fetch(URL_ + '/rest/v1/rpc/public_feature_flags', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: '{}' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { if (j && typeof j === 'object') { F = j; try { localStorage.setItem(LS, JSON.stringify({ t: Date.now(), f: j })); } catch (e) {} } })
        .catch(function () {})
        .then(function () { if (!done) { done = true; clearTimeout(tm); } res(); });
    } catch (e) { res(); }
  });
  ready.then(function () { apply(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(); });
  window.ShrFS = { on: on, merge: merge, ready: ready, apply: apply };
})();
