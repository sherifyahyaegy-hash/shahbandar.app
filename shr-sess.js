/* shr-sess.js — Z.10.29.7: ترحيل تلقائي لجلسة الدخول القديمة (المفتاح الافتراضي sb-<ref>-auth-token) لمفتاح دور الصفحة، مرة واحدة، قبل ما Supabase يقرا الجلسة. بدل ما كل المستخدمين يسجّلوا دخول تاني. بتتنقل (مش بتتنسخ) عشان رمز التحديث ما يتستخدمش في مكانين. */
(function () {
  try {
    var P = location.pathname;
    var role = /(^|\/)(platform|check|home)(\.html)?\/?$/.test(P) ? 'tower'
      : /(^|\/)(admin|library|tools|tools-plus|start|lp|nour|lpm)(\.html)?\/?$/.test(P) ? 'merchant'
      : /(^|\/)(index)?(\.html)?\/?$/.test(P) ? 'store' : '';
    if (!role) return;
    var key = 'sb-shr-' + role + '-auth-token';
    if (localStorage.getItem(key)) return;
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (/^sb-[a-z0-9]{20}-auth-token$/.test(k)) {
        var v = localStorage.getItem(k);
        if (v && v.indexOf('access_token') > -1) { localStorage.setItem(key, v); localStorage.removeItem(k); try { sessionStorage.setItem('shr_sess_moved', role); } catch (e) {} }
        break;
      }
    }
  } catch (e) {}
})();

/* Z.10.29.14: (أ) رسالة مفهومة بدل «permission denied» التقنية لما الحفظ يحصل بعد انتهاء الجلسة أو الخروج.
   (ب) لو التاجر خرج من تبويب تاني، التبويب المفتوح (الأدوات/المكتبات/الهبوط) بيمسح الفورم ويعرض «انتهت الجلسة» بدل ما يفضل يعرض البيانات. */
(function () {
  try {
    var _al = window.alert;
    window.alert = function (m) {
      try { if (/permission denied|42501|row-level security|jwt expired|invalid jwt|not authorized|JWT/i.test(String(m))) m = 'انتهت الجلسة، ادخل تاني وبعدين احفظ.'; } catch (e) {}
      return _al.call(window, m);
    };
    var P = location.pathname;
    var guarded = /(^|\/)(tools|tools-plus|library|lpm)(\.html)?\/?$/.test(P);
    if (!guarded) return;
    window.addEventListener('storage', function (ev) {
      if (ev.key !== 'sb-shr-merchant-auth-token' || ev.newValue) return;
      if (document.getElementById('shrSessEnd')) return;
      try { [].forEach.call(document.querySelectorAll('input,textarea,select'), function (i) { try { if (i.type !== 'button' && i.type !== 'submit') i.value = ''; } catch (e) {} }); } catch (e) {}
      var d = document.createElement('div'); d.id = 'shrSessEnd';
      d.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#0d1220;color:#f3eedf;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;font:17px/1.8 system-ui,sans-serif;direction:rtl';
      d.innerHTML = '<div style="font-size:42px">🔒</div><b>انتهت الجلسة</b><div style="opacity:.8">خرجت من تبويب تاني. ادخل تاني عشان تكمّل.</div><a href="/admin.html" style="background:#d4af37;color:#1a1404;padding:12px 26px;border-radius:12px;font-weight:800;text-decoration:none">ادخل تاني</a>';
      document.body.appendChild(d);
    });
  } catch (e) {}
})();
