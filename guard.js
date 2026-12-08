/* guard.js — شاهبندر Z.7b
   0) R-42: شريط «في إصدار جديد» لكل الصفحات
   1) R-37: كشف وضع «سطح المكتب» في كروم وتنبيه واضح + زرار تصحيح اختياري
   2) R-39: شريط «نسخة تجربة» + noindex لو الموقع مش على العنوان الأساسي */
(function () {
  'use strict';
  var PROD = 'shahbander.app-souq.workers.dev';
  function gs(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ss(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function gl(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function sl(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---- كشف وضع سطح المكتب ---- */
  function info() {
    var sw = Math.min(screen.width || 0, screen.height || 0);
    var iw = Math.max(document.documentElement.clientWidth || 0, window.innerWidth || 0);
    var touch = (navigator.maxTouchPoints || 0) > 0;
    var coarse = false;
    try { coarse = window.matchMedia('(pointer:coarse)').matches; } catch (e) {}
    var uaMobile = /Mobi|Android.+Mobile|iPhone/i.test(navigator.userAgent || '');
    var small = sw > 0 && sw <= 600;
    var wide = iw >= 900 && iw > sw * 1.4;
    return { screenW: sw, pageW: iw, touch: touch, coarse: coarse, uaMobile: uaMobile, dpr: window.devicePixelRatio || 1,
      desktopMode: !!((touch || coarse) && small && wide && !uaMobile) };
  }
  window.__dmInfo = info;

  var zoomOn = false;
  function applyFix() {
    var i = info();
    if (!i.desktopMode && !zoomOn) return false;
    var z = Math.min(3, Math.max(1, i.pageW / i.screenW));
    document.documentElement.style.zoom = String(z);
    zoomOn = true; sl('dm_fix', '1');
    return true;
  }
  function undoFix() { document.documentElement.style.zoom = ''; zoomOn = false; sl('dm_fix', '0'); }

  function banner() {
    var i = info();
    if (!i.desktopMode || gs('dm_hide') === '1' || document.getElementById('dm-bn')) return;
    var b = document.createElement('div');
    b.id = 'dm-bn';
    b.setAttribute('role', 'alert');
    b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483000;background:#b45309;color:#fff;font:600 15px/1.6 system-ui,Tahoma,sans-serif;padding:10px 12px;text-align:center;direction:rtl;box-shadow:0 4px 18px #0006';
    b.innerHTML = '⚠️ متصفحك في وضع «سطح المكتب» فالتطبيق بيظهر صغير. افتح ⋮ في كروم وشيل علامة «موقع سطح المكتب».' +
      ' <button id="dm-fx" style="margin:6px 4px 0;padding:6px 12px;border:0;border-radius:8px;background:#fff;color:#7c2d12;font:inherit;cursor:pointer">جرّب تصحيح تلقائي</button>' +
      '<button id="dm-x" style="margin:6px 4px 0;padding:6px 12px;border:1px solid #fff;border-radius:8px;background:transparent;color:#fff;font:inherit;cursor:pointer">فهمت ✕</button>';
    document.body.appendChild(b);
    document.getElementById('dm-x').onclick = function () { ss('dm_hide', '1'); b.remove(); };
    document.getElementById('dm-fx').onclick = function () {
      if (zoomOn) { undoFix(); this.textContent = 'جرّب تصحيح تلقائي'; return; }
      if (applyFix()) { this.textContent = 'ألغي التصحيح'; }
    };
  }

  /* ---- شريط نسخة التجربة ---- */
  function stagingBar() {
    var h = location.hostname;
    if (!h || h === PROD || h === 'localhost' || h === '127.0.0.1') return;
    var m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow'; document.head.appendChild(m);
    var b = document.createElement('div');
    b.id = 'stg-bn';
    b.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:2147482000;background:#4c1d95;color:#fff;font:600 12px/1.5 system-ui,Tahoma,sans-serif;padding:4px 8px;text-align:center;direction:rtl;opacity:.92;pointer-events:none';
    b.textContent = '🧪 نسخة تجربة — مش للعملاء (قاعدة البيانات مشتركة، جرّب بحسابات تجريبية بس)';
    document.body.appendChild(b);
  }

  /* ---- R-42: تنبيه «في إصدار جديد» (كل الصفحات ما عدا البرج عنده تنبيهه الخاص) ----
     الفكرة: الصفحة بتفتكر رقم الإصدار وقت فتحها، ولو اتغيّر وهي مفتوحة بتظهر شريط «حدّث دلوقتي».
     مفيش رقم لازم يتعدّل هنا مع كل إصدار. */
  var v0 = null, shown = false;
  function getV() {
    return fetch('/VERSION.txt?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (t) { t = String(t || '').trim(); return (t && t.length < 64 && t.charAt(0) !== '<') ? t : null; })
      .catch(function () { return null; });
  }
  function updBar() {
    if (shown || document.getElementById('upd-bn')) return;
    shown = true;
    var b = document.createElement('div');
    b.id = 'upd-bn';
    b.setAttribute('role', 'status');
    b.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:2147482500;background:#0f766e;color:#fff;font:600 14px/1.6 system-ui,Tahoma,sans-serif;padding:9px 12px;text-align:center;direction:rtl;box-shadow:0 -4px 18px #0005';
    b.innerHTML = '🔄 في إصدار جديد من التطبيق. ' +
      '<button id="upd-go" style="margin:0 6px;padding:5px 12px;border:0;border-radius:8px;background:#fff;color:#0f766e;font:inherit;cursor:pointer">حدّث دلوقتي</button>' +
      '<button id="upd-x" style="padding:5px 12px;border:1px solid #fff;border-radius:8px;background:transparent;color:#fff;font:inherit;cursor:pointer">لاحقًا</button>';
    document.body.appendChild(b);
    document.getElementById('upd-x').onclick = function () { b.remove(); };
    document.getElementById('upd-go').onclick = function () {
      this.disabled = true; this.textContent = 'بيتحدّث…';
      var done = function () { location.reload(); };
      try {
        var ks = window.caches ? caches.keys() : Promise.resolve([]);
        ks.then(function (a) { return Promise.all(a.filter(function (k) { return k.indexOf('shahbander-shell') === 0; }).map(function (k) { return caches.delete(k); })); })
          .then(function () { return navigator.serviceWorker ? navigator.serviceWorker.getRegistration() : null; })
          .then(function (r) { return r ? r.update() : null; })
          .then(done, done);
      } catch (e) { done(); }
    };
  }
  function verTick() {
    if (typeof SHR_V !== 'undefined') return;
    getV().then(function (v) {
      if (!v) return;
      if (v0 === null) { v0 = v; return; }
      if (v !== v0) updBar();
    });
  }

  function boot() {
    try { stagingBar(); } catch (e) {}
    try { banner(); } catch (e) {}
    try { if (gl('dm_fix') === '1' && info().desktopMode) applyFix(); } catch (e) {}
    try { setTimeout(verTick, 2500); setInterval(verTick, 300000); document.addEventListener('visibilitychange', function () { if (!document.hidden) verTick(); }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.addEventListener('resize', function () { try { banner(); } catch (e) {} });
})();
