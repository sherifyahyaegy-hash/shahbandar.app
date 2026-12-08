/* shr-mfa.js — تحقق ثنائي (TOTP) لحسابات برج التحكم (ش-27).
   بيتحمّل بعد سكربت البرج. الإنفاذ في السيرفر: private.mfa_ok() — أول ما الأدمن يفعّل التحقق، الدوال الإدارية بتطلب جلسة aal2. */
(function () {
  'use strict';
  function sb() { try { return SB; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // تسجيل الدخول: بعد كلمة السر لو الحساب عليه تحقق ثنائي، اطلب الكود
  window.doLogin = async function () {
    var c = sb(); if (!c) return;
    var u = document.getElementById('u').value.trim();
    if (/^[0-9+]+$/.test(u)) u = u.replace(/^\+/, '') + '@shahbander.app';
    var r = await c.auth.signInWithPassword({ email: u, password: document.getElementById('p').value });
    if (r.error) return alert('بيانات الدخول غلط');
    try {
      var a = await c.auth.mfa.getAuthenticatorAssuranceLevel();
      if (a.data && a.data.nextLevel === 'aal2' && a.data.currentLevel !== 'aal2') {
        var fl = await c.auth.mfa.listFactors();
        var f = fl.data && fl.data.totp && fl.data.totp[0];
        var ok = false;
        for (var i = 0; i < 3 && f && !ok; i++) {
          var code = prompt('🔐 اكتب كود التحقق من تطبيق المصادقة (6 أرقام)');
          if (code === null) break;
          var v = await c.auth.mfa.challengeAndVerify({ factorId: f.id, code: String(code).replace(/\s/g, '') });
          ok = !v.error;
          if (!ok) alert('الكود غلط');
        }
        if (!ok) { await c.auth.signOut(); return; }
      }
    } catch (e) { /* لو فشل الفحص نكمّل، والسيرفر هو اللي بيمنع */ }
    if (typeof load === 'function') load();
  };

  function modal(html) {
    var o = document.getElementById('shrMfaBox'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'shrMfaBox';
    o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px';
    o.innerHTML = '<div style="background:var(--card,#fff);color:var(--tx,#111);max-width:380px;width:100%;border-radius:14px;padding:18px;direction:rtl;font-family:inherit;max-height:90vh;overflow:auto">' + html +
      '<div style="margin-top:12px"><button id="shrMfaX" style="padding:8px 14px;border-radius:8px;border:1px solid #888;background:transparent;color:inherit;cursor:pointer">إغلاق</button></div></div>';
    document.body.appendChild(o);
    document.getElementById('shrMfaX').onclick = function () { o.remove(); };
    return o;
  }

  async function open() {
    var c = sb(); if (!c) return;
    var st = await c.rpc('my_mfa_state'); var s = st.data || {};
    if (s.enrolled) {
      var o = modal('<h3 style="margin:0 0 8px">🔐 التحقق الثنائي مفعّل</h3><p style="font-size:14px;opacity:.85">حسابك محمي بكود من تطبيق المصادقة. لو عايز تقفله لازم تكون داخل بالكود.</p><button id="shrMfaOff" style="padding:8px 14px;border-radius:8px;border:0;background:#c0392b;color:#fff;cursor:pointer">إيقاف التحقق الثنائي</button>');
      document.getElementById('shrMfaOff').onclick = async function () {
        if (!confirm('متأكد؟ الحساب هيبقى أقل أمانًا.')) return;
        var fl = await c.auth.mfa.listFactors(); var f = fl.data && fl.data.totp && fl.data.totp[0];
        if (!f) return;
        var r = await c.auth.mfa.unenroll({ factorId: f.id });
        alert(r.error ? ('ما اتقفلش: ' + r.error.message) : 'اتقفل'); o.remove();
      };
      return;
    }
    var e = await c.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'shahbander-' + Date.now() });
    if (e.error) return alert('تعذّر التفعيل: ' + e.error.message);
    var d = e.data;
    var o2 = modal('<h3 style="margin:0 0 8px">🔐 تفعيل التحقق الثنائي</h3><p style="font-size:13px;opacity:.85">1) افتح تطبيق مصادقة (Google Authenticator أو Microsoft Authenticator أو Authy) وامسح الكود.<br>2) اكتب الـ6 أرقام اللي بتظهر.</p>' +
      '<div style="text-align:center"><img alt="QR" src="' + esc(d.totp.qr_code) + '" style="width:180px;height:180px;background:#fff;padding:6px;border-radius:8px"></div>' +
      '<p style="font-size:12px;word-break:break-all;opacity:.8">أو اكتب المفتاح يدويًا: <b>' + esc(d.totp.secret) + '</b></p>' +
      '<input id="shrMfaC" inputmode="numeric" maxlength="6" placeholder="000000" style="width:100%;padding:10px;font-size:18px;text-align:center;border-radius:8px;border:1px solid #888;box-sizing:border-box"><br><button id="shrMfaV" style="margin-top:8px;padding:9px 16px;border-radius:8px;border:0;background:#1f8f4e;color:#fff;cursor:pointer">تأكيد وتفعيل</button>');
    document.getElementById('shrMfaV').onclick = async function () {
      var v = await c.auth.mfa.challengeAndVerify({ factorId: d.id, code: document.getElementById('shrMfaC').value.replace(/\s/g, '') });
      if (v.error) return alert('الكود غلط: ' + v.error.message);
      alert('اتفعّل ✅ من دلوقتي كل دخول بيحتاج كود.'); o2.remove();
    };
  }
  window.shrMfaOpen = open;

  /* Z.10.29.14: الزر العايم اتشال (كان بيغطي تبويب حسابي). التحقق الثنائي دلوقتي من تبويب 🧰 الأدوات وتبويب حسابي. */
  
})();
