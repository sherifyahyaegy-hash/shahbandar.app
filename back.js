/* back.js — شاهبندر Z.10.27 (Z.10.25 قبلها: شريط رجوع ثابت وزرار عايم — اتشالوا بطلب أشيكو).
   Z.10.27: مفيش شريط ذهبي ثابت فوق ولا زرار عايم. الرجوع بقى (أ) سهم أيقونة بس في شريط عنوان رفيع جوه الإطار الداخلي،
   (ب) رابط صغير هادي «‹ رجوع» أول الصفحة الفرعية (مش ثابت، بيمشي مع التمرير)، (ج) في البرج نفس الرابط الهادي أعلى الشاشة الفرعية بس.
   لوحة التاجر ما فيهاش رجوع تاني: التبويبات موجودة دايمًا.
   الوصف القديم: 
   1) ShrFrame.open(url,title): بيفتح أي صفحة (المكتبات، الأدوات، المختبر) جوه نفس التطبيق في إطار كامل فيه زرار «رجوع».
      السبب: التطبيقات المنزّلة (البرج / لوحة التاجر) نطاقها ضيق، فأي صفحة برّه النطاق كانت بتتفتح في تطبيق تاني (المتجر) من غير رجوع.
   2) أي صفحة فرعية بتاخد شريط «رجوع» ثابت فوق (ما عدا الصفحات الرئيسية ولو الصفحة جوه إطار).
   3) البرج: زرار رجوع عايم لأي شاشة فرعية. لوحة التاجر: شريط رجوع للتبويب اللي قبله.
   لو الملف ده ما اتحمّلش، الصفحات بتشتغل زي ما هي. مفتاح البرج: back_nav (من site_flags). */
(function () {
  'use strict';
  if (window.__shrBackLoaded) return; window.__shrBackLoaded = 1;
  var EMB = false; try { EMB = window.top !== window.self; } catch (e) { EMB = true; }
  var P = (location.pathname.split('/').pop() || 'index.html').toLowerCase(); if (P.indexOf('.') < 0) P += '.html'; /* Z.10.28: Cloudflare بيشيل .html من العنوان (/platform بدل /platform.html) فالصفحة كانت بتتعرف غلط وزرار الرجوع بيطلع للموقع */
  var ROOTS = { 'platform.html': 1, 'admin.html': 1, 'index.html': 1, 'home.html': 1, 'start.html': 1, 'lp.html': 1, 'lpapp.html': 1, 'lpm.html': 1, 'shop.html': 1, 'apps.html': 1, 'aff.html': 1, 'partners.html': 1, '': 1 }; /* Z.10.29.12: مراكز التطبيقات والمسوّقين والشركاء جذور (ليها تنقّلها وحارس الرجوع بتاعها)، فمفيهاش شريط «رجوع» للرئيسية العامة */
  var MAP = { tower: 'platform.html', platform: 'platform.html', admin: 'admin.html', site: 'home.html', home: 'home.html', apps: 'apps.html', shop: 'shop.html', aff: 'aff.html', partners: 'partners.html' };
  function $(i) { return document.getElementById(i); }
  function el(t, a, k) { var e = document.createElement(t); if (a) for (var n in a) { if (n === 'text') e.textContent = a[n]; else if (n.slice(0, 2) === 'on') e.addEventListener(n.slice(2), a[n]); else e.setAttribute(n, a[n]); } (k || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }); return e; }
  function css() {
    if ($('shrBackCss')) return;
    var s = el('style', { id: 'shrBackCss' });
    s.textContent = '.shrCrumb{display:inline-flex;align-items:center;gap:6px;margin:10px 12px 2px;padding:5px 12px 5px 10px;border-radius:999px;border:1px solid rgba(212,175,55,.35);background:transparent;color:#d4af37;font:600 13px system-ui,Tahoma,sans-serif;cursor:pointer;direction:rtl;min-height:34px}' +
      '.shrCrumb:hover{background:rgba(212,175,55,.1)}.shrCrumb:focus-visible{outline:2px solid #ecd488;outline-offset:2px}.shrCrumb i{font-style:normal;font-size:18px;line-height:1}' +
      '#shrFrm{position:fixed;inset:0;z-index:2147483200;background:#0d1220;display:flex;flex-direction:column;direction:rtl}#shrFrm iframe{flex:1;width:100%;border:0;background:#0d1220}' +
      '.shrAppBar{display:flex;align-items:center;gap:6px;min-height:48px;padding:0 6px;padding-top:env(safe-area-inset-top,0px);background:#0d1220;color:#f3eedf;border-bottom:1px solid #27304a;font:600 15px system-ui,Tahoma,sans-serif;direction:rtl}' +
      '.shrAppBar button{width:44px;height:44px;border:0;background:transparent;color:#d4af37;font-size:26px;line-height:1;cursor:pointer;border-radius:12px}.shrAppBar button:hover{background:rgba(212,175,55,.12)}.shrAppBar span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
    document.head.appendChild(s);
  }

  /* ---------- 1) الإطار الداخلي ---------- */
  var frames = [];
  function closeFrame() {
    var f = frames.pop(); if (!f) return;
    try { f.node.remove(); } catch (e) {}
    if (!frames.length) document.documentElement.style.overflow = '';
  }
  function openFrame(url, title) {
    if (EMB) { location.href = url; return; }
    css();
    var u = String(url || ''); u += (u.indexOf('?') > -1 ? '&' : '?') + 'embed=1';
    var ov = el('div', { id: 'shrFrm', role: 'dialog', 'aria-modal': 'true' }), ifr = el('iframe', { src: u, title: title || '', allow: 'clipboard-write; fullscreen' });
    var bar = el('div', { 'class': 'shrAppBar' }, [el('button', { type: 'button', text: '›', title: 'رجوع', 'aria-label': 'رجوع', onclick: function () { try { history.back(); } catch (e) { closeFrame(); } } }), el('span', { text: title || '' })]);
    ov.appendChild(bar); ov.appendChild(ifr); document.body.appendChild(ov);
    document.documentElement.style.overflow = 'hidden';
    frames.push({ node: ov });
    try { history.pushState({ shrf: frames.length }, ''); } catch (e) {}
  }

  /* Z.10.29.14: حارس تجمّد الصفحة: لو html فضلت overflow:hidden من غير إطار مفتوح نفكّها */
  setInterval(function () { try { var h = document.documentElement, o = document.body; if (!frames.length && !document.getElementById('shrFrm')) { if (h.style.overflow === 'hidden') h.style.overflow = ''; if (o && o.style.overflow === 'hidden' && !document.querySelector('#pdSheet,#z8ov,.modal,[role=dialog]')) o.style.overflow = ''; } } catch (e) {} }, 1500);

  /* Z.10.29.14: زرار «خروج» بيشتغل حتى لو طبقة تانية (المكتبة/شريط عايم) غطّت الترويسة: الضغطة اللي وقعت على مكانه بتتحسب عليه */
  document.addEventListener('click', function (ev) {
    try {
      var lo = document.getElementById('logout'); if (!lo || lo.contains(ev.target) || ev.target.closest('#shrFrm,[role=dialog],.sheet,.panel,.modal')) return;
      var r = lo.getBoundingClientRect(); if (!r.width || !r.height) return;
      if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) { ev.preventDefault(); ev.stopPropagation(); lo.click(); }
    } catch (e) {}
  }, true);
  var __pop = null; /* بيتعيّن في البرج/اللوحة */
  /* Z.10.29.20 (ش-203): البرج ولوحة التاجر: آخر خطوة رجوع بتوصّل لبداية التطبيق، وبعدها «اضغط رجوع تاني للخروج» بدل ما يخرج من أول ضغطة. */
  var armedX = false, tmX = null, GUARD = !EMB && (P === 'platform.html' || P === 'admin.html');
  function toastX(m) { var o = $('shrBgX'); if (o) o.remove(); o = el('div', { id: 'shrBgX', text: m }); o.style.cssText = 'position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:#222;color:#fff;padding:11px 20px;border-radius:999px;font:600 14px system-ui,Tahoma,sans-serif;z-index:2147483600;direction:rtl;box-shadow:0 6px 20px #0008'; document.body.appendChild(o); setTimeout(function () { try { o.remove(); } catch (e) {} }, 2200); }
  if (GUARD) { try { if (!(history.state && history.state.shrG != null)) { history.replaceState(Object.assign({}, history.state || {}, { shrG: 0 }), ''); history.pushState({ shrG: 1 }, ''); } } catch (e) { GUARD = false; } }
  window.addEventListener('popstate', function (ev) {
    if (frames.length) { closeFrame(); return; }
    var st = ev && ev.state;
    if (GUARD && st && st.shrG === 0) {
      if (!armedX) { armedX = true; toastX('اضغط رجوع تاني للخروج'); try { history.pushState({ shrG: 1 }, ''); } catch (e) {} clearTimeout(tmX); tmX = setTimeout(function () { armedX = false; }, 2500); return; }
      armedX = false; try { history.back(); } catch (e) {} return;
    }
    if (__pop) { try { __pop(); } catch (e) {} }
  });
  window.ShrFrame = { open: openFrame, close: closeFrame, depth: function () { return frames.length; } };

  /* ---------- 2) الصفحات الفرعية ---------- */
  function subBar() {
    if (EMB || ROOTS[P] || $('shrSubBar')) return;
    var q = new URLSearchParams(location.search), from = q.get('from'), t = null;
    function go() {
      if (from && MAP[from]) { location.href = MAP[from]; return; }
      var ok = false; try { var r = document.referrer; if (r) { var x = new URL(r); ok = x.origin === location.origin && x.pathname !== location.pathname; } } catch (e) {}
      if (ok && history.length > 1) { history.back(); return; }
      /* Z.10.29.12: الوجهة الاحتياطية حسب الدور الموجود على الجهاز (برج / تاجر) مش ثابتة: المكتبات بتتفتح من الاتنين */
      var tw = false, mc = false; try { tw = !!localStorage.getItem('sb-shr-tower-auth-token'); mc = !!localStorage.getItem('sb-shr-merchant-auth-token'); } catch (e) {}
      var dest = /^check/.test(P) ? 'platform.html' : /^tools/.test(P) ? 'admin.html' : /^library/.test(P) ? (mc || !tw ? 'admin.html' : 'platform.html') : /^install/.test(P) ? 'apps.html' : 'home.html';
      location.href = dest;
    }
    css();
    var title = (document.title || '').split('—')[0].trim();
    var b = el('button', { id: 'shrSubBar', type: 'button', 'class': 'shrCrumb', title: title, 'aria-label': 'رجوع', onclick: go }, [el('i', { text: '›' }), 'رجوع']);
    document.body.insertBefore(b, document.body.firstChild);
  }

  /* ---------- 3) البرج: رجوع جوه نفس التطبيق (Z.10.28) ----------
     كل ما تروح تبويب بنسجّل اللي قبله. «رجوع» (الزرار أو زرار الموبايل) بيرجّعك للخطوة اللي قبلها جوه البرج،
     وآخر رجوع بيوصّلك للصفحة الافتراضية (العملاء). مفيش أي رجوع بيطلّعك من البرج للموقع. */
  var TW_DEF = 'clients';
  function tower() {
    var A = $('app'); if (!A || $('shrTb')) return;
    css();
    var root = null, stack = [], lastTab = null, popping = false;
    function curTab() { try { return typeof TAB !== 'undefined' ? TAB : null; } catch (e) { return null; } }
    function kids() { return [].filter.call(A.children, function (c) { return c.id !== 'shrTb'; }); }
    function sig() { var h = kids().map(function (c) { return c.outerHTML; }).join(''); return h.length + '|' + h.slice(0, 140); }
    function explicit() { var f = kids()[0]; return f && f.tagName === 'BUTTON' && /رجوع/.test(f.textContent || '') ? f : null; }
    var og = window.go;
    function goTab(t) { popping = true; try { return og.call(window, t); } finally { popping = false; } }
    function stepBack() {
      var x = explicit(); if (x) { x.click(); return true; }
      if (root != null && sig() !== root) { /* شاشة فرعية جوه تبويب: رجّع جذر التبويب */ goTab(curTab() || TW_DEF); return true; }
      if (stack.length) { var p = stack.pop(); lastTab = p; goTab(p); return true; }
      if (curTab() && curTab() !== TW_DEF) { lastTab = TW_DEF; goTab(TW_DEF); return true; }
      return false;
    }
    var btn = el('button', { id: 'shrTb', 'class': 'shrCrumb', type: 'button', 'aria-label': 'رجوع' }, [el('i', { text: '›' }), 'رجوع']);
    btn.onclick = function () {
      var x = explicit(); if (x) { x.click(); return; }
      if (stack.length && history.state && history.state.shrT) { try { history.back(); return; } catch (e) {} }
      if (!stepBack()) goTab(TW_DEF);
    };
    function upd() {
      var show = !explicit() && ((root != null && sig() !== root) || stack.length > 0 || (curTab() && curTab() !== TW_DEF));
      if (show) { if (btn.parentNode !== A || A.firstChild !== btn) A.insertBefore(btn, A.firstChild); } else if (btn.parentNode) btn.remove();
    }
    if (typeof og === 'function') {
      window.go = function (t) {
        var nt = t || curTab();
        if (!popping && lastTab && nt && nt !== lastTab) { stack.push(lastTab); if (stack.length > 25) stack.shift(); try { history.pushState({ shrT: 1 }, ''); } catch (e) {} }
        lastTab = nt || lastTab;
        var r = og.apply(this, arguments);
        Promise.resolve(r).then(function () { setTimeout(function () { root = sig(); upd(); }, 80); });
        return r;
      };
    }
    __pop = function () { if (!stepBack()) { /* خلصت الخطوات: الرجوع الجاي بيخرج من التطبيق زي أي تطبيق */ } setTimeout(upd, 120); };
    var tm = null; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(upd, 120); }).observe(A, { childList: true });
    setTimeout(function () { if (root == null) { root = sig(); lastTab = curTab() || lastTab; upd(); } }, 2500);
  }

  /* ---------- 4) لوحة التاجر ---------- */
  function admin() {
    /* Z.10.28: رجوع جوه لوحة التاجر: بنسجّل التبويبات اللي زرتها، والرجوع (زرار الموبايل) بيرجّعك للتبويب اللي قبله،
       وآخر رجوع بيوصّلك للتبويب الافتراضي اللي اللوحة بتفتح عليه. مفيش خروج للموقع. */
    var stack = [], def = null, popping = false;
    function tabsEl() { return $('tabs'); }
    function activeTab() { var t = tabsEl(); var b = t && t.querySelector('[data-tab].on'); return b ? b.getAttribute('data-tab') : null; }
    function clickTab(k) { var t = tabsEl(); var b = t && t.querySelector('[data-tab="' + k + '"]'); if (b) { popping = true; try { b.click(); } finally { setTimeout(function () { popping = false; }, 60); } return true; } return false; }
    setTimeout(function () { def = activeTab() || def; }, 2500);
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('#tabs [data-tab]'); if (!b || popping) return;
      var cur = activeTab(), nx = b.getAttribute('data-tab');
      if (!def && cur) def = cur;
      if (cur && nx && cur !== nx) { stack.push(cur); if (stack.length > 25) stack.shift(); try { history.pushState({ shrA: 1 }, ''); } catch (x) {} }
    }, true);
    __pop = function () {
      while (stack.length) { var p = stack.pop(); if (clickTab(p)) return; }
      var c = activeTab(); if (def && c && c !== def) clickTab(def);
    };
    var ab = el('button', { id: 'shrAb', 'class': 'shrCrumb', type: 'button', 'aria-label': 'رجوع' }, [el('i', { text: '›' }), 'رجوع']);
    ab.onclick = function () { if (history.state && history.state.shrA) history.back(); else __pop(); setTimeout(updA, 150); };
    function updA() {
      var m = document.querySelector('main.wrap'); css();
      var show = m && (stack.length > 0 || (def && activeTab() && activeTab() !== def));
      if (show) { if (ab.parentNode !== m || m.firstChild !== ab) m.insertBefore(ab, m.firstChild); } else if (ab.parentNode) ab.remove();
    }
    document.addEventListener('click', function () { setTimeout(updA, 200); }, false);
    setInterval(updA, 1500);
    window.ShrAdminBack = function () { if (history.state && history.state.shrA) history.back(); else if (stack.length || (def && activeTab() !== def)) __pop(); };
  }


  if (EMB) document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/^(\.\/|\/)?(admin|platform)\.html(#.*)?$/.test(h) && (/رجوع|لوحة/.test(a.textContent) || a.classList.contains('back'))) {
      e.preventDefault(); try { window.parent.history.back(); } catch (x) { try { window.parent.ShrFrame.close(); } catch (y) {} }
    }
  }, true);

  /* مفاتيح البرج للموقع (site_flags) — بتتحمّل وبتتخزّن 10 دقايق وبتبلّغ الصفحة بحدث shrflags */
  (function () {
    var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
    try { var c = JSON.parse(localStorage.getItem('shr_flags') || 'null'); if (c) window.SHR_FLAGS = c; } catch (e) {}
    var at = 0; try { at = +localStorage.getItem('shr_flags_at') || 0; } catch (e) {}
    if (Date.now() - at < 600000 && window.SHR_FLAGS) return;
    fetch(U + '/rest/v1/rpc/site_flags', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || typeof j !== 'object') return;
        var ch = JSON.stringify(j) !== JSON.stringify(window.SHR_FLAGS || {}); window.SHR_FLAGS = j;
        try { localStorage.setItem('shr_flags', JSON.stringify(j)); localStorage.setItem('shr_flags_at', String(Date.now())); } catch (e) {}
        if (ch) { try { window.dispatchEvent(new Event('shrflags')); } catch (e) {} }
      }).catch(function () {});
  })();
  function flagOff(k) { var f = window.SHR_FLAGS || {}; return f[k] === false; }

  function boot() {
    if (flagOff('back_nav')) return;
    if (P === 'platform.html') tower();
    else if (P === 'admin.html') admin();
    else subBar();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
