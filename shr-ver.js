/* shr-ver.js — Z.10.29.9: رقم النسخة بيتقرا من VERSION.txt لوحده (مكان واحد للتعديل).
   أي عنصر فيه data-shrver بيتملى برقم النسخة. لو الملف مش متاح بيفضل الفاضي (مفيش حاجة بتتكسر). */
(function () {
  'use strict';
  var V = '';
  function fill() {
    if (!V) return;
    var els = document.querySelectorAll('[data-shrver]');
    for (var i = 0; i < els.length; i++) { if (els[i].textContent !== V) els[i].textContent = V; }
  }
  function load() {
    try {
      fetch('/VERSION.txt?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
        var p = String(t || '').trim().split(/\s+/);
        if (/^Z\.[\d.]+$/.test(p[0] || '')) { V = p[0] + (p[1] ? ' \u00b7 ' + p[1] : ''); fill(); }
      }).catch(function () {});
    } catch (e) {}
  }
  load();
  try { new MutationObserver(fill).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
})();
