/* shr-forcepw.js — شاهبندر Z.10.28 — تغيير كلمة المرور المؤقتة عند أول دخول.
   لما الإدارة تدّي مستخدم كلمة مرور مؤقتة (من البرج ← إعدادات ← 🔑 كلمة مرور مؤقتة)، بيتعلّم حسابه must_change.
   أول ما يفتح أي تطبيق (لوحة التاجر / البرج / المتجر) بيظهرله شاشة لازم يختار فيها كلمة مرور جديدة قبل ما يكمل. */
(function () {
  'use strict';
  var U = 'https://wmrcjzakirjxudtovkfh.supabase.co', K = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z', shown = false;
  function cl() { try { if (window.SB && window.SB.auth) return window.SB; } catch (e) {} try { if (window.supabase && window.supabase.createClient) return window.__shrFP || (window.__shrFP = window.supabase.createClient(U, K, { auth: { storageKey: (/(platform|check)/.test(location.pathname) ? 'sb-shr-tower-auth-token' : 'sb-shr-merchant-auth-token') } })); } catch (e) {} return null; }
  function show(c) {
    if (shown || document.getElementById('shrFP')) return; shown = true;
    var o = document.createElement('div'); o.id = 'shrFP';
    o.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:rgba(5,8,20,.96);display:flex;align-items:center;justify-content:center;direction:rtl;font:15px/1.7 system-ui;padding:16px;color:#f3eedf';
    o.innerHTML = '<div style="background:#151b2e;border:1px solid #d4af37;border-radius:18px;padding:18px;max-width:420px;width:100%"><b style="font-size:19px">🔑 اختار كلمة مرور جديدة</b><div style="opacity:.8;font-size:13px;margin:6px 0 10px">كلمة المرور اللي معاك مؤقتة. اختار كلمة مرور خاصة بيك (8 حروف على الأقل) عشان تكمّل.</div><input id="fp1" type="password" autocomplete="new-password" placeholder="كلمة المرور الجديدة" style="width:100%;padding:11px;border-radius:10px;border:1px solid #27304a;background:#0d1220;color:#fff;margin:4px 0;font:inherit"><input id="fp2" type="password" autocomplete="new-password" placeholder="أكّدها" style="width:100%;padding:11px;border-radius:10px;border:1px solid #27304a;background:#0d1220;color:#fff;margin:4px 0;font:inherit"><div id="fpm" style="color:#ff8a8a;min-height:22px;font-size:13px"></div><button id="fpok" type="button" style="width:100%;padding:12px;border-radius:12px;border:0;background:#d4af37;color:#14110a;font:inherit;font-weight:700;cursor:pointer">حفظ ومتابعة</button><button id="fpout" type="button" style="width:100%;padding:10px;margin-top:6px;border-radius:12px;border:1px solid #27304a;background:transparent;color:inherit;font:inherit;cursor:pointer">خروج</button></div>';
    document.body.appendChild(o);
    document.getElementById('fpout').onclick = function () { try { c.auth.signOut().then(function () { location.reload(); }); } catch (e) { location.reload(); } };
    document.getElementById('fpok').onclick = async function () {
      var a = document.getElementById('fp1').value, b = document.getElementById('fp2').value, m = document.getElementById('fpm');
      if (a.length < 8) { m.textContent = 'كلمة المرور لازم 8 حروف على الأقل'; return; } if (a !== b) { m.textContent = 'الكلمتين مش متطابقين'; return; }
      this.disabled = true; var r = await c.auth.updateUser({ password: a, data: { must_change: false } }); this.disabled = false;
      if (r.error) { m.textContent = 'ما اتحفظتش: ' + (r.error.message || ''); return; } o.remove(); shown = false;
    };
  }
  function run() { var c = cl(); if (!c) return; c.auth.getSession().then(function (r) { var u = r && r.data && r.data.session && r.data.session.user; if (u && u.user_metadata && u.user_metadata.must_change === true) show(c); }).catch(function () {}); }
  function start() { run(); setTimeout(run, 2500); setTimeout(run, 7000); try { var c = cl(); if (c) c.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_IN' || ev === 'USER_UPDATED') setTimeout(run, 400); }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
