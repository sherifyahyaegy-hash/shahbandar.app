/* Z.10.29.23 (ش-217): تنبيه دخول أدمن من جهاز جديد.
   بعد دخول البرج بيبعت بصمة الجهاز (معرّف عشوائي محلي) لـadmin_device_seen؛ السيرفر بيحفظ hash بس،
   ولو الجهاز جديد على أدمن عنده أجهزة قبل كده بيبعت إنذار تيليجرام وبيسجّل في audit_log. */
(function () {
  'use strict';
  var KEY = 'shr_dev_id', done = {}, tries = 0, timer = null;
  function devId() {
    try {
      var v = localStorage.getItem(KEY);
      if (!v || v.length < 16) {
        var a = new Uint8Array(24); (window.crypto || window.msCrypto).getRandomValues(a);
        v = Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
        localStorage.setItem(KEY, v);
      }
      return v;
    } catch (e) { return null; }
  }
  function label() {
    var u = navigator.userAgent || '', os = /Android/i.test(u) ? 'Android' : /iPhone|iPad|iPod/i.test(u) ? 'iOS' : /Windows/i.test(u) ? 'Windows' : /Mac OS/i.test(u) ? 'Mac' : /Linux/i.test(u) ? 'Linux' : 'جهاز';
    var br = /Edg\//i.test(u) ? 'Edge' : /OPR\//i.test(u) ? 'Opera' : /Firefox/i.test(u) ? 'Firefox' : /Chrome|CriOS/i.test(u) ? 'Chrome' : /Safari/i.test(u) ? 'Safari' : 'متصفح';
    return os + ' · ' + br;
  }
  function tick() {
    if (++tries > 400) { clearInterval(timer); return; }
    var SB = window.SB; if (!SB || !SB.auth || !SB.rpc) return;
    SB.auth.getSession().then(function (r) {
      var s = r && r.data && r.data.session, id = devId();
      if (!s || !id || done[s.user.id]) return;
      done[s.user.id] = 1;
      return SB.rpc('admin_device_seen', { p_fp: id, p_label: label() }).then(function (x) {
        if (x && x.error) delete done[s.user.id];
      });
    }).catch(function () {});
  }
  timer = setInterval(tick, 3000); setTimeout(tick, 800);
})();
