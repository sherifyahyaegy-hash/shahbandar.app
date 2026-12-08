/* pwa.js — شاهبندر Z.10.27 (الشريحة العايمة اتشالت) — Z.10.26 — مساعد تنزيل التطبيقات (مشترك بين الموقع وصفحات الهبوط ومركز التطبيقات)
   - بيلقط زرار التنزيل بتاع كروم ويربطه بأي زرار فيه [data-install]
   - لو الصفحة مفيهاش زرار، بيعمل شريحة صغيرة تحت
   - آيفون: بيشرح الخطوات. أندرويد من غير زرار: بيشرح السبب المحتمل
   window.ShrPWA = { prompt(), ready(), standalone(), diag() } */
(function () {
  'use strict';
  if (!window.ShrFS && !window.__shrNoFS) { try { var _s = document.createElement('script'); _s.src = '/shr-fs.js'; document.head.appendChild(_s); } catch (e) {} }
  var ev = null, shown = false, done = false;
  function std() { try { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; } catch (e) { return false; } }
  function ios() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function btns() { return [].slice.call(document.querySelectorAll('[data-install]')); }
  function reveal() { btns().forEach(function (b) { b.hidden = false; }); }
  function sheet(html) {
    var o = document.createElement('div');
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font:15px/1.8 system-ui,Tahoma,sans-serif';
    o.innerHTML = '<div style="background:#151b2e;color:#f3eedf;border:1px solid #d4af37;border-bottom:0;border-radius:20px 20px 0 0;width:100%;max-width:560px;max-height:85vh;overflow:auto;padding:18px 18px 28px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:18px;color:#ecd488">تنزيل التطبيق</b><button type="button" aria-label="إغلاق" style="background:none;border:0;color:inherit;font-size:22px;cursor:pointer">✕</button></div>' + html + '</div>';
    o.addEventListener('click', function (e) { if (e.target === o || e.target.tagName === 'BUTTON') o.remove(); });
    document.body.appendChild(o);
  }
  function help() {
    if (std()) { sheet('<p>التطبيق ده شغّال فعلًا كتطبيق على موبايلك ✔</p>'); return; }
    if (ios()) {
      sheet('<ol style="padding-inline-start:20px;margin:0"><li>افتح الصفحة في <b>سفاري</b> (مش من جوه فيسبوك أو واتساب).</li><li>دوس على زرار المشاركة (المربع اللي فيه سهم لفوق).</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b> ثم <b>إضافة</b>.</li></ol>');
      return;
    }
    sheet('<p>لو زرار التنزيل ما ظهرش، جرّب بالترتيب:</p><ol style="padding-inline-start:20px;margin:0"><li>افتح الرابط في <b>كروم العادي</b> (مش التصفح الخفي، ومش من جوه تطبيق تاني).</li><li>دوس على النقط التلاتة فوق، واختار <b>«تثبيت التطبيق»</b>.</li><li>لو الرسالة بتقول «متنزّل قبل كده»: امسح التطبيق القديم من الشاشة الرئيسية، وافتح <b>chrome://webapks</b> في كروم وتأكد إنه مش موجود، وبعدها ثبّت تاني.</li><li>ثبّت التطبيقات بالترتيب: <b>البرج، لوحة التاجر، الموقع، المتجر آخر واحد</b> (لأن المتجر نطاقه أوسع).</li></ol>');
  }
  function inapp() { return /FBAN|FBAV|FB_IAB|Instagram|Messenger|Snapchat|Telegram|WhatsApp|TikTok|Line\/|Twitter|; wv\)/i.test(navigator.userAgent); }
  function openChrome() { var u = location.href; if (/android/i.test(navigator.userAgent)) location.href = 'intent://' + u.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(u) + ';end'; else { try { navigator.clipboard.writeText(u); } catch (e) {} } }
  window.ShrOpenChrome = openChrome;
  function waitEv(ms) { return new Promise(function (res) { var t = 0, i = setInterval(function () { t += 150; if (ev || t >= ms) { clearInterval(i); res(); } }, 150); }); }
  function prompt() {
    if (window.ShrFS && !ShrFS.on('one_tap_install')) { help(); return Promise.resolve(); }
    return (ev ? Promise.resolve() : waitEv(2500)).then(function () {
      if (ev) { var e = ev; ev = null; e.prompt(); return e.userChoice.then(function (c) { if (c && c.outcome === 'accepted') done = true; }).catch(function () {}); }
      if (!std() && !ios() && inapp()) { sheet('<p>إنت فاتح من جوه تطبيق (فيسبوك أو واتساب..)، والتنزيل مش بيشتغل من هنا.</p><button type="button" id="shrOC" style="width:100%;background:#d4af37;color:#1a1404;border:0;border-radius:14px;padding:16px;font:800 19px system-ui;cursor:pointer">🌐 افتح في كروم وكمّل التنزيل</button>'); var b = document.getElementById('shrOC'); if (b) b.onclick = openChrome; return; }
      help();
    });
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ev = e; reveal(); chip(); });
  window.addEventListener('appinstalled', function () { done = true; ev = null; btns().forEach(function (b) { b.hidden = true; }); var c = document.getElementById('shrPwaChip'); if (c) c.remove(); var bb = document.getElementById('shrInstBar'); if (bb) bb.remove(); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-install]'); if (b) { e.preventDefault(); prompt(); } });
  /* Z.10.27: مفيش شريحة عايمة دايمة. لو الصفحة اتفتحت بـ ?install=1 (من مركز التطبيقات) بتظهر نافذة محترمة فيها زرار تنزيل كبير، وتتقفل بـ ✕. غير كده التنزيل من مركز التطبيقات أو من أي زرار [data-install]. */
  function chip() {
    if ((window.ShrFS && !ShrFS.on('one_tap_install')) || shown || std() || done || !/[?&]install=1/.test(location.search)) return;
    shown = true;
    var c = document.createElement('div'); c.id = 'shrPwaChip'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true');
    c.style.cssText = 'position:fixed;inset:0;z-index:2147482000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.65);padding:16px;direction:rtl;font:16px/1.7 system-ui,Tahoma,sans-serif';
    c.innerHTML = '<div style="background:#151b2e;color:#f3eedf;border:1px solid #d4af37;border-radius:20px;max-width:420px;width:100%;padding:20px;text-align:center"><div style="font-size:42px">📲</div><b style="font-size:19px;color:#ecd488">ثبّت التطبيق على موبايلك</b><p style="opacity:.85;margin:8px 0 14px">هيظهر على الشاشة الرئيسية ويفتح لوحده كتطبيق مستقل.</p><button type="button" data-install style="width:100%;background:#d4af37;color:#1a1404;border:0;border-radius:14px;padding:15px;font:800 18px system-ui;cursor:pointer">📲 نزّل التطبيق</button><button type="button" data-x style="margin-top:10px;background:none;border:0;color:#a9b1c6;font:600 14px system-ui;cursor:pointer;padding:8px 14px">مش دلوقتي</button></div>';
    c.querySelector('[data-x]').onclick = function () { c.remove(); };
    c.addEventListener('click', function (e) { if (e.target === c) c.remove(); });
    document.body.appendChild(c);
  }
  function forceChip() { try { if (!std() && !done && /[?&]install=1/.test(location.search) && !document.getElementById('shrPwaChip')) { shown = false; chip(); } } catch (e) {} }
  function init() {
    setTimeout(forceChip, 600);
    try { if (!document.querySelector('link[rel="manifest"]')) { var l = document.createElement('link'); l.rel = 'manifest'; l.href = '/manifest-site.webmanifest'; document.head.appendChild(l); } if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (e) {}
    if (std()) { btns().forEach(function (b) { b.hidden = true; }); return; }
    btns().forEach(function (b) { b.hidden = false; });
    bar();
  }
  /* Z.10.29.7: شريط تنزيل واضح وثابت المكان (أول الصفحة، مش عايم) في كل تطبيق، من غير ما نستنى حدث كروم ومن غير النقط التلاتة. بيشتغل دايمًا: لو كروم جاهز بيطلع نافذة التنزيل، لو لا بيشرح الخطوات. */
  function bar() {
    try {
      if (std() || done || document.getElementById('shrInstBar') || window.__shrNoBar) return;
      if (/(^|\/)apps(\.html)?$/.test(location.pathname)) return;
      if (!document.querySelector('link[rel="manifest"]')) return;
      var d = document.createElement('div'); d.id = 'shrInstBar';
      d.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:10px;direction:rtl;background:#151b2e;border-bottom:1px solid #d4af37;padding:8px 12px;font:600 14px system-ui,Tahoma,sans-serif;color:#f3eedf;position:relative;z-index:50';
      d.innerHTML = '<span style="opacity:.85">ثبّت التطبيق على موبايلك</span><button type="button" data-install style="background:#d4af37;color:#1a1404;border:0;border-radius:10px;padding:9px 16px;font:800 15px system-ui,Tahoma,sans-serif;cursor:pointer;min-height:40px">📲 نزّل التطبيق</button>';
      document.body.insertBefore(d, document.body.firstChild);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.ShrPWA = {
    prompt: prompt, ready: function () { return !!ev; }, standalone: std,
    diag: function () { return { standalone: std(), ios: ios(), promptReady: !!ev, ua: navigator.userAgent, sw: 'serviceWorker' in navigator }; }
  };
})();

/* Z.10.29.6: منع السحب للتحديث العرضي في التطبيق المنزّل */
(function(){try{if((window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone||/[?&]app=1/.test(location.search)){var st=document.createElement('style');st.textContent='html,body{overscroll-behavior-y:contain}';document.head.appendChild(st)}}catch(e){}})();
