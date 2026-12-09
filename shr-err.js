/* shr-err.js — شاهبندر Z.10.29.21 (ش-213): بيجمّع أخطاء الجافاسكربت من الأجهزة ويبعتها مجمّعة (app_err_log) بسقف.
   السقف: 5 أخطاء لكل فتحة صفحة، 30 في اليوم لكل جهاز، 5 في الطلب الواحد، والسيرفر بيحدّد 40 طلب/10 دقايق لكل IP و3000 نوع خطأ إجمالًا.
   ما بيبعتش أي بيانات شخصية: الرسالة والملف والسطر والنسخة واسم الصفحة (من غير ?query) بس. وبيتجاهل ضجيج الشبكة. */
(function () {
  'use strict'; if (window.__shrErr) return; window.__shrErr = 1;
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  var Q = [], N = 0, T = 0, SEEN = {}, DAYK = 'shr_err_day';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function app() { return (location.pathname.replace(/^\/+/, '').replace(/\.html$/, '').split('/')[0] || 'index').slice(0, 24); }
  function ver() { return String(ls('shr_ver_i') || '').split(/\s/)[0].slice(0, 24); }
  function noise(m) { return /ResizeObserver loop|^Script error\.?$|Failed to fetch|NetworkError|Load failed|AbortError|aborted|chrome-extension|moz-extension|Non-Error promise rejection|ChunkLoadError|The user aborted|Network request failed/i.test(m); }
  function hash(s) { var h = 5381, i = s.length; while (i) h = (h * 33) ^ s.charCodeAt(--i); return (h >>> 0).toString(36); }
  function dayOk() { var d = new Date().toISOString().slice(0, 10), o = {}; try { o = JSON.parse(ls(DAYK) || '{}'); } catch (e) {} if (o.d !== d) o = { d: d, n: 0, seen: o.seen || {} }; if (o.n >= 30) return null; o.n++; ls(DAYK, JSON.stringify(o)); return o; }
  function add(m, s, l) {
    try {
      m = String(m == null ? '' : (m.message || m)).slice(0, 300); if (!m || noise(m) || N >= 5) return;
      var key = hash(m + '|' + (s || '') + '|' + (l || 0)); if (SEEN[key]) return; SEEN[key] = 1;
      var o = dayOk(); if (!o) return; N++;
      var firstOnDevice = !(o.seen && o.seen[key]); if (firstOnDevice) { o.seen = o.seen || {}; var ks = Object.keys(o.seen); if (ks.length > 80) delete o.seen[ks[0]]; o.seen[key] = 1; ls(DAYK, JSON.stringify(o)); }
      Q.push({ m: m, a: app(), p: location.pathname, s: String(s || '').split('?')[0].slice(0, 160), l: l || 0, v: ver(), d: firstOnDevice ? 1 : 0 });
      clearTimeout(T); T = setTimeout(flush, 2500);
    } catch (e) {}
  }
  function flush() {
    if (!Q.length || !window.fetch) return; var b = Q.splice(0, 5);
    try { fetch(U + '/rest/v1/rpc/app_err_log', { method: 'POST', keepalive: true, headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_items: b }) }).catch(function () {}); } catch (e) {}
  }
  window.addEventListener('error', function (e) { if (e && e.target && e.target !== window) return; add(e.message, e.filename, e.lineno); });
  window.addEventListener('unhandledrejection', function (e) { var r = e && e.reason; add('promise: ' + (r && (r.message || r.toString && r.toString()) || r), (r && r.stack && String(r.stack).split('\n')[1]) || '', 0); });
  window.addEventListener('pagehide', flush);
  window.shrErr = { report: function (m, s) { add(m, s || 'manual', 0); }, _q: function () { return Q; } };
})();
