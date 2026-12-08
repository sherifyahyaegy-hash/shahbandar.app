/* cfg.js — شاهبندر Z.10.26: بيقرا إعدادات المنصة العامة (مدة التجربة، الاسترداد، صلاحيات التطبيقات) ويعمّمها على النصوص والصفحات من غير تعديل كل مكان. */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z', KEY = 'shr_pay_cfg_v1';
  function load() {
    try { var c = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.t < 600000) return Promise.resolve(c.d); } catch (e) {}
    return fetch(U + '/rest/v1/rpc/public_pay_cfg', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: '{}' }).then(function (r) { return r.json(); }).then(function (d) { try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} return d; });
  }
  window.ShrCfg = { load: load };
  function ar(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function apply(c) {
    var n = parseInt(c.trial_days, 10);
    if (n && n !== 7) {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), t, list = [];
      while ((t = w.nextNode())) { if (/(^|\s)(7|٧)\s*(أيام|يوم)/.test(t.nodeValue) && !/SCRIPT|STYLE|TEXTAREA/.test(t.parentNode.nodeName)) list.push(t); }
      list.forEach(function (x) { x.nodeValue = x.nodeValue.replace(/(^|\s)7(\s*)(أيام|يوم)/g, '$1' + n + '$2' + (n > 10 ? 'يوم' : 'أيام')).replace(/(^|\s)٧(\s*)(أيام|يوم)/g, '$1' + ar(n) + '$2' + (n > 10 ? 'يوم' : 'أيام')); });
    }
    var a = c.apps || {};
    ['tower', 'admin', 'site', 'store', 'partner'].forEach(function (k) { if (a[k] && a[k].on === false) { [].forEach.call(document.querySelectorAll('[data-app="' + k + '"]'), function (e) { e.style.display = 'none'; }); } });
  }
  function go() { load().then(apply).catch(function () {}); var t; try { new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { load().then(apply).catch(function () {}); }, 600); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
