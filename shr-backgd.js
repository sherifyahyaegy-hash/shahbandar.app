/* shr-backgd.js — Z.10.29.12: حارس زرار الرجوع (موبايل/تطبيق منزّل) للمتجر والشركاء والمسوّقين.
   قبل: أول ضغطة رجوع كانت بتخرج من التطبيق. دلوقتي: الرجوع بيقفل النافذة المفتوحة، أو بيرجّعك للرئيسية من تبويب فرعي،
   ولو انت في الرئيسية بيظهر «اضغط رجوع تاني للخروج» وتاني ضغطة بتخرج. بيشتغل برّه الإطارات بس. */
(function () {
  'use strict';
  if (window.__shrBG) return; window.__shrBG = 1;
  try { if (window.top !== window.self) return; } catch (e) { return; }
  var armed = false, tm = null, H = [];
  window.ShrBackGuard = { add: function (f) { if (typeof f === 'function') H.push(f); } };
  function $(i) { return document.getElementById(i); }
  function unlock() { try { document.body.style.overflow = ''; } catch (e) {} }
  function handle() {
    for (var i = 0; i < H.length; i++) { try { if (H[i]()) return true; } catch (e) {} }
    var e1 = $('pdSheet'); if (e1) { if (window.ShrPD && ShrPD.close) ShrPD.close(); else { e1.remove(); unlock(); } return true; }
    var e2 = $('shrShare'); if (e2) { e2.remove(); return true; }
    var e3 = $('z8ov'); if (e3) { e3.remove(); unlock(); return true; }
    var e4 = document.querySelector('.sbn-vov,.shrE'); if (e4) { e4.remove(); return true; }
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
