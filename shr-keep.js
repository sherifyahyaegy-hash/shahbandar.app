/* shr-keep.js — Z.10.29.4: بيحفظ اللي اتكتب في الحقول قبل تبديل اللغة (اللي بيعمل إعادة تحميل) ويرجّعه بعدها. من غير كلمات المرور والملفات. */
(function () {
  'use strict';
  var K = 'shr_keep_v1', SKIP = /^(password|file|hidden|submit|button|reset|image)$/;
  function fields() { return [].slice.call(document.querySelectorAll('input,textarea,select')).filter(function (el) { return !SKIP.test((el.type || '').toLowerCase()); }); }
  function keys() {
    var cnt = {}, out = [];
    fields().forEach(function (el) {
      var ty = (el.type || el.tagName).toLowerCase(), k;
      if (el.id) k = '#' + el.id; else if (el.name) k = 'n:' + el.name; else if (el.getAttribute('data-pn')) k = 'pn:' + el.getAttribute('data-pn'); else { cnt[ty] = (cnt[ty] || 0) + 1; k = ty + '#' + cnt[ty]; }
      out.push({ el: el, k: k + '|' + ty });
    });
    return out;
  }
  function save() {
    try {
      var o = { p: location.pathname, t: Date.now(), v: {}, c: {} };
      keys().forEach(function (x) {
        var ty = (x.el.type || '').toLowerCase();
        if (ty === 'checkbox' || ty === 'radio') { if (x.el.checked) o.c[x.k] = 1; } else if (x.el.value) o.v[x.k] = x.el.value;
      });
      if (Object.keys(o.v).length || Object.keys(o.c).length) sessionStorage.setItem(K, JSON.stringify(o));
    } catch (e) {}
  }
  function restore() {
    try {
      var raw = sessionStorage.getItem(K); if (!raw) return;
      var o = JSON.parse(raw);
      if (o.p !== location.pathname || Date.now() - o.t > 60000) { sessionStorage.removeItem(K); return; }
      var tries = 0, iv = setInterval(function () {
        tries++; var n = 0;
        keys().forEach(function (x) {
          var ty = (x.el.type || '').toLowerCase();
          if (ty === 'checkbox' || ty === 'radio') { if (o.c[x.k] && !x.el.checked) { x.el.checked = true; n++; } }
          else if (o.v[x.k] != null && !x.el.value) { x.el.value = o.v[x.k]; try { x.el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {} n++; }
        });
        if (n > 0 || tries > 25) { clearInterval(iv); try { sessionStorage.removeItem(K); } catch (e) {} }
      }, 300);
    } catch (e) {}
  }
  window.ShrKeep = { save: save, restore: restore };
  restore();
})();
