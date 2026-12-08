/* shr-backgd.js — Z.10.29.12: حارس زرار الرجوع (موبايل/تطبيق منزّل) للمتجر والشركاء والمسوّقين.
   قبل: أول ضغطة رجوع كانت بتخرج من التطبيق. دلوقتي: الرجوع بيقفل النافذة المفتوحة، أو بيرجّعك للرئيسية من تبويب فرعي،
   ولو انت في الرئيسية بيظهر «اضغط رجوع تاني للخروج» وتاني ضغطة بتخرج. بيشتغل برّه الإطارات بس. */
(function () {
  'use strict';
  if (window.__shrBG) return; window.__shrBG = 1;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var armed = false, tm = null, H = [], STEPS = [], INT = false;
  /* Z.10.29.20 (ش-203): حارس رجوع موحّد لكل التطبيقات. (أ) كل تبديل تبويب بيتسجّل خطوة والرجوع بيرجّع الخطوة اللي قبلها، (ب) آخر خطوة = بداية التطبيق، (ج) في بداية التطبيق «اضغط رجوع تاني للخروج»،
     (د) أي رابط class="xapp" بيودّي لتطبيق تاني: بيتخفي جوه التطبيق المنزّل، وفي المتصفح بيرجّع خطوة لو جاي من نفس الموقع. الصفحات الفرعية في المتصفح العادي بتفضل برجوع المتصفح الطبيعي. */
  var SA = false; try { SA = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) {}
  var PG = (location.pathname.split('/').pop() || 'index.html').toLowerCase().replace(/\.html$/, '');
  var APPROOT = { index: 1, shop: 1, aff: 1, apps: 1, lpm: 1, partners: 1, home: 1, lp: 1, lpapp: 1, market: 1, start: 1, '': 1 };
  if (!SA && !APPROOT[PG]) { window.ShrBackGuard = window.ShrBackGuard || { add: function () {} }; }
  try { var st0 = document.createElement('style'); st0.textContent = 'html.shrSA a.xapp,html.shrSA .xapp{display:none!important}'; document.head.appendChild(st0); if (SA) document.documentElement.classList.add('shrSA'); } catch (e) {}
  var SELC = '.ptabs button,#tabs button,.tabs button,.tb,[role=tab],button[data-v],[data-tab],[data-pg],.nav button[data-v]';
  function activeOf(b) { var p = b.parentNode; if (!p) return null; var a = p.querySelector(':scope > .on, :scope > .active, :scope > [aria-selected=true]'); return a; }
  document.addEventListener('click', function (e) {
    try {
      var x = e.target.closest && e.target.closest('a.xapp'); if (x && !SA && document.referrer && history.length > 1) { try { if (new URL(document.referrer).origin === location.origin) { e.preventDefault(); history.back(); return; } } catch (z) {} }
      if (INT) return; var b = e.target.closest && e.target.closest(SELC); if (!b || b.id === 'up' || b.disabled) return;
      var cur = activeOf(b); if (cur && cur !== b) { STEPS.push(cur); if (STEPS.length > 25) STEPS.shift(); }
    } catch (x2) {}
  }, true);
  window.ShrBackGuard = { add: function (f) { if (typeof f === 'function') H.push(f); } };
  function $(i) { return document.getElementById(i); }
  function unlock() { try { document.body.style.overflow = ''; } catch (e) {} }
  function handle() {
    for (var i = 0; i < H.length; i++) { try { if (H[i]()) return true; } catch (e) {} }
    var e1 = $('pdSheet'); if (e1) { if (window.ShrPD && ShrPD.close) ShrPD.close(); else { e1.remove(); unlock(); } return true; }
    var e2 = $('shrShare'); if (e2) { e2.remove(); return true; }
    var e3 = $('z8ov'); if (e3) { e3.remove(); unlock(); return true; }
    var e4 = document.querySelector('.sbn-vov,.shrE'); if (e4) { e4.remove(); return true; }
    while (STEPS.length) { var pv = STEPS.pop(); if (pv && document.contains(pv) && !pv.classList.contains('on')) { INT = true; try { pv.click(); } finally { setTimeout(function () { INT = false; }, 60); } try { window.scrollTo(0, 0); } catch (e) {} return true; } }
    var pt = document.querySelector('.ptabs button.on');
    if (pt) {
      var k = pt.dataset.pg || pt.dataset.tab;
      if (k && k !== 'home') { var hb = document.querySelector('.ptabs button[data-pg="home"],.ptabs button[data-tab="home"]'); if (hb) { hb.click(); window.scrollTo(0, 0); return true; } }
    }
    return false;
  }
  function toast(m) {
    var o = $('shrBgT'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'shrBgT'; o.textContent = m;
    o.style.cssText = 'position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:#222;color:#fff;padding:11px 20px;border-radius:999px;font:600 14px system-ui,Tahoma,sans-serif;z-index:99999;direction:rtl;box-shadow:0 6px 20px #0008';
    document.body.appendChild(o); setTimeout(function () { try { o.remove(); } catch (e) {} }, 2200);
  }
  if (!SA && !APPROOT[PG]) return;
  try {
    if (!(history.state && history.state.shrG)) { history.replaceState(Object.assign({}, history.state || {}, { shrG: 0 }), ''); history.pushState({ shrG: 1 }, ''); }
  } catch (e) { return; }
  window.addEventListener('popstate', function (ev) {
    var s = ev.state; if (s && s.shrG === 1) return; /* لسه فوق الحارس (مثلًا قفل نافذة الفيديو) */
    if (handle()) { try { history.pushState({ shrG: 1 }, ''); } catch (e) {} return; }
    if (!armed) { armed = true; toast('اضغط رجوع تاني للخروج'); try { history.pushState({ shrG: 1 }, ''); } catch (e) {} clearTimeout(tm); tm = setTimeout(function () { armed = false; }, 2500); return; }
    armed = false; try { history.back(); } catch (e) {}
  });
})();
