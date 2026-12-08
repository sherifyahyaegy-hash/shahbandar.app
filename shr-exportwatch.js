/* shr-exportwatch.js — Z.10.29.13 (ش-32): تدقيق أي تنزيل ملف كبير (CSV/JSON/نص ≥ 50 ك.ب) من صفحات التاجر والبرج.
   بيسجّل في audit_log (اسم الصفحة والحجم ومين) ويبعت تنبيه تيليجرام للإدارة لو الملف ≥ 3 ميجا. مش بيقرا محتوى الملف ولا بيعطّل التنزيل. */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  function tok() {
    var ks = ['sb-shr-tower-auth-token', 'sb-shr-merchant-auth-token', 'sb-shr-store-auth-token'];
    for (var i = 0; i < ks.length; i++) {
      try { var v = JSON.parse(localStorage.getItem(ks[i]) || 'null'); if (v && v.access_token) return v.access_token; } catch (e) {}
    }
    return '';
  }
  function report(o) {
    var t = tok(); if (!t) return;
    try {
      fetch(U + '/rest/v1/rpc/audit_export', { method: 'POST', keepalive: true,
        headers: { apikey: K, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_name: String(location.pathname || '').slice(0, 60), p_bytes: o.size, p_type: String(o.type || '').slice(0, 40) }) }).catch(function () {});
    } catch (e) {}
  }
  try {
    var oc = URL.createObjectURL;
    URL.createObjectURL = function (o) {
      try { if (typeof Blob !== 'undefined' && o instanceof Blob && o.size >= 50000 && /csv|json|plain|sheet|excel/i.test(o.type || '')) report(o); } catch (e) {}
      return oc.apply(this, arguments);
    };
  } catch (e) {}
})();
