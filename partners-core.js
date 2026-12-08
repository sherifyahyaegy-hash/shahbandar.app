/* partners-core.js — Z.10.29.8 (ش-110): المكتبة المشتركة بين تطبيقي المسوّقين (partners.html «شريك المنصة» وaff.html «مسوّق المنتجات»).
   فيها بس: الثوابت، rpc، الدخول والتسجيل بالموبايل وكلمة السر، الجلسة (sessionStorage: shr_mkp وshr_mk_tok)، التسجيل الخارجي، ومفتاح إيقاف التسجيل.
   كل صفحة بترسم لوحتها بنفسها وبتسجّل ShrMK.onAuth(function(d){...}) ثم ShrMK.start(). */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  var CB = [], LAST = null;
  function $(i) { return document.getElementById(i); }
  function rpc(f, a) { return fetch(U + '/rest/v1/rpc/' + f, { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: JSON.stringify(a || {}) }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fm(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function copy(t) { try { navigator.clipboard.writeText(t); } catch (e) { var i = document.createElement('input'); i.value = t; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove(); } }
  function err(r) { return r.json().then(function (j) { throw j; }); }
  function tok() { return window.__mkTok || ''; }
  function creds() { try { return JSON.parse(sessionStorage.getItem('shr_mkp') || localStorage.getItem('shr_mkp_t') || 'null'); } catch (e) { return null; } }
  function loggedIn() { return !!(tok() || creds()); }
  function emit(d) { LAST = d; CB.forEach(function (f) { try { f(d); } catch (e) { console.error(e); } }); }
  var ER = { bad_phone: 'رقم الموبايل غلط.', bad_name: 'اكتب اسمك.', bad_pin: 'كلمة السر لازم 6 حروف أو أكتر.', exists: 'الرقم ده مسجّل قبل كده. ادخل من «عندك حساب؟».', too_many: 'الطلبات كتير النهاردة. جرّب بكرة.' };
  function enter(phone, pin, m) {
    return rpc('marketer_login', { p_phone: phone, p_pin: pin }).then(function (r) { return r.ok ? r.json() : err(r); }).then(function (d) {
      if (!d || !d.ok) { m.textContent = d && d.why === 'locked' ? 'حاولت كتير غلط. استنى 15 دقيقة وجرّب تاني.' : 'الموبايل أو كلمة السر غلط.'; return false; }
      try { sessionStorage.setItem('shr_mkp', JSON.stringify({ p: phone, w: d.token || pin })); localStorage.setItem('shr_mk', JSON.stringify({ code: d.m.code })); } catch (e) {} try { if (d.token) localStorage.setItem('shr_mkp_t', JSON.stringify({ p: phone, w: d.token })); } catch (e) {}
      emit(d); return true;
    });
  }
  function logout() { try { if (window.__mkSignOut) window.__mkSignOut(); } catch (e) {} try { sessionStorage.removeItem('shr_mkp'); sessionStorage.removeItem('shr_mk_tok'); localStorage.removeItem('shr_mkp_t'); } catch (e) {} try { document.documentElement.classList.remove('hasTok', 'hasAcct'); } catch (e) {} LAST = null; var d = $('dash'), a = $('auth'); if (d) d.hidden = true; if (a) a.hidden = false; }
  function start() {
    try { var q = new URLSearchParams(location.search).get('ref'); if (q && /^[A-Za-z0-9]{4,10}$/.test(q)) localStorage.setItem('shr_ref', q.toUpperCase()); } catch (e) {}
    try { var f = JSON.parse(localStorage.getItem('shr_flags') || '{}'); if (f && f.marketer_signup === false) { var a = $('auth'); if (a) a.innerHTML = '<div class="card">التسجيل كمسوّق متوقف مؤقتًا. كلّمنا على واتساب.</div>'; } } catch (e) {}
    var fw = $('fw'); if (fw) fw.href = 'https://wa.me/201090809047?text=' + encodeURIComponent('نسيت كلمة سر حساب المسوّق، عايز أرجّعها.');
    var rf = $('rf'), lf = $('lf');
    if (rf) rf.onsubmit = function (e) {
      e.preventDefault(); var m = $('rm'), b = $('rs'); m.textContent = 'بنسجّلك...'; b.disabled = true;
      rpc('marketer_register', { p_name: $('rn').value, p_phone: $('rp').value, p_pin: $('rw').value, p_email: $('re').value, p_channel: $('rc').value, p_note: '' })
        .then(function (r) { return r.ok ? r.json() : err(r); }).then(function () { return enter($('rp').value, $('rw').value, m); })
        .then(function (ok) { if (ok) { m.textContent = ''; rf.reset(); } b.disabled = false; })
        .catch(function (x) { m.textContent = ER[(x && x.message) || ''] || 'حصلت مشكلة. جرّب تاني أو كلّمنا واتساب.'; b.disabled = false; });
    };
    if (lf) lf.onsubmit = function (e) {
      e.preventDefault(); var m = $('lm'), b = $('ls'); m.textContent = '...'; b.disabled = true;
      enter($('lp').value, $('lw').value, m).then(function (ok) { if (ok) m.textContent = ''; b.disabled = false; }).catch(function () { m.textContent = 'حصلت مشكلة. جرّب تاني.'; b.disabled = false; });
    };
    var sp = creds(); if (sp && $('lm')) enter(sp.p, sp.w, $('lm')).then(function (ok) { if (!ok) { try { localStorage.removeItem('shr_mkp_t'); sessionStorage.removeItem('shr_mkp'); document.documentElement.classList.remove('hasTok'); } catch (e) {} } }).catch(function () { document.documentElement.classList.remove('hasTok'); }); else document.documentElement.classList.remove('hasTok');
  }
  window.ShrMK = { U: U, K: K, $: $, rpc: rpc, esc: esc, fm: fm, copy: copy, enter: enter, logout: logout, loggedIn: loggedIn, tok: tok, creds: creds, onAuth: function (f) { CB.push(f); if (LAST) f(LAST); }, start: start };
})();
