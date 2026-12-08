/* shr-permhide.js — Z.10.29.13 (ش-123): إخفاء أقسام الإعدادات والأدوات اللي الموظف مالوش صلاحيتها (بنفس مفتاح السيرفر بالظبط).
   السيرفر بيمنع فعلًا (chk_perm بمفتاح حرفي)، ودي طبقة شكل بس عشان الموظف ما يشوفش زراير هتفشل. بتشتغل في admin.html وفي tools/tools-plus (iframe من نفس الدومين). */
(function () {
  'use strict';
  var MAP = [
    [/طرق الدفع/, 'payments'],
    [/شحن|الشحن|المحافظات/, 'shipping'],
    [/كوبون/, 'coupons'],
    [/أسعار جماعي|التسعير الجماعي/, 'pricing'],
    [/النقاط|عمولات دعوة/, 'points'],
    [/عمولة المسوّقين|المسوّقين بالعمولة/, 'affiliate']
  ];
  function perm() {
    try { var z = window.__zp || (window.parent && window.parent !== window && window.parent.__zp); return z && z.perm ? z.perm : null; } catch (e) { return null; }
  }
  function css() {
    if (document.getElementById('shrPhCss')) return;
    var s = document.createElement('style'); s.id = 'shrPhCss'; s.textContent = '.shr-ph{display:none!important}'; document.head.appendChild(s);
  }
  function run() {
    var pm = perm(); if (!pm || pm.full) return;
    var have = pm.perms || []; css();
    [].forEach.call(document.querySelectorAll('h2,h3'), function (h) {
      if (h.dataset.ph) return; h.dataset.ph = '1';
      var tx = h.textContent || '';
      for (var i = 0; i < MAP.length; i++) {
        if (MAP[i][0].test(tx)) {
          if (have.indexOf(MAP[i][1]) === -1) { var c = h.closest('.card') || h.parentElement; if (c && c.id !== 'view' && c.id !== 'app') c.classList.add('shr-ph'); }
          break;
        }
      }
    });
  }
  var tm = 0;
  function sched() { clearTimeout(tm); tm = setTimeout(run, 120); }
  function boot() { run(); try { new MutationObserver(sched).observe(document.body, { childList: true, subtree: true }); } catch (e) {} setTimeout(run, 1500); setTimeout(run, 4000); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
