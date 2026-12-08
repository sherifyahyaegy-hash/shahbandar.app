/* shr-gate.js — Z.10.29.20 (ش-195): بوابة دخول جوه الصفحة نفسها (المكتبة والأدوات) بدل رسالة واقفة.
   البرج يدخل بجلسته (sb-shr-tower-auth-token) والتاجر بجلسته (sb-shr-merchant-auth-token)، والدخول يفضل في نفس التطبيق من غير قفزة.
   الاستخدام: ShrGate.need({url,key,sb,mount,done(client,role)}). لو فيه جلسة تاجر أو برج بيكمّل فورًا، وإلا بيرسم فورم. */
(function () {
  'use strict';
  if (window.ShrGate) return;
  var KEYS = { merchant: 'sb-shr-merchant-auth-token', tower: 'sb-shr-tower-auth-token' };
  function mk(o, role) { return window.supabase.createClient(o.url, o.key, { auth: { storageKey: KEYS[role], persistSession: true, autoRefreshToken: true, storage: window.localStorage } }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function css() {
    if (document.getElementById('shrGateCss')) return;
    var s = document.createElement('style'); s.id = 'shrGateCss';
    s.textContent = '.shrGate{max-width:420px;margin:24px auto;padding:18px;border:1px solid rgba(212,175,55,.35);border-radius:16px;background:rgba(255,255,255,.04);font-family:inherit;direction:rtl;text-align:right}' +
      '.shrGate h3{margin:0 0 6px;font-size:18px}.shrGate p{margin:0 0 12px;font-size:13px;opacity:.8;line-height:1.7}' +
      '.shrGate .tb{display:flex;gap:8px;margin-bottom:12px}.shrGate .tb button{flex:1;padding:10px;border-radius:10px;border:1px solid rgba(212,175,55,.4);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}' +
      '.shrGate .tb button.on{background:#d4af37;color:#1a1a1a}.shrGate input{width:100%;box-sizing:border-box;margin:0 0 10px;padding:12px;border-radius:10px;border:1px solid rgba(128,128,128,.4);background:rgba(255,255,255,.06);color:inherit;font:inherit}' +
      '.shrGate .go{width:100%;padding:12px;border:0;border-radius:10px;background:#d4af37;color:#1a1a1a;font:inherit;font-weight:800;cursor:pointer}.shrGate .er{color:#ff6b6b;font-size:13px;min-height:18px;margin:6px 0}';
    document.head.appendChild(s);
  }
  function ident(v) { v = String(v || '').trim(); return /^[0-9+]+$/.test(v) ? v.replace(/^\+/, '') + '@shahbander.app' : v; }
  async function has(c) { try { var r = await c.auth.getSession(); return !!(r && r.data && r.data.session); } catch (e) { return false; } }
  window.ShrGate = {
    need: async function (o) {
      var m = o.sb || mk(o, 'merchant');
      if (await has(m)) return o.done(m, 'merchant');
      var t = o.only === 'merchant' ? null : mk(o, 'tower');
      if (t && await has(t)) return o.done(t, 'tower');
      css();
      var box = typeof o.mount === 'string' ? document.querySelector(o.mount) : o.mount;
      var role = 'merchant';
      box.innerHTML = '<div class="shrGate"><h3>🔐 تسجيل الدخول</h3><p>ادخل هنا بحسابك وهتكمّل في نفس الصفحة، من غير ما تروح تطبيق تاني.</p>' +
        (o.only === 'merchant' ? '' : '<div class="tb"><button type="button" data-r="merchant" class="on">تاجر / موظف</button><button type="button" data-r="tower">البرج</button></div>') +
        '<input id="sgU" autocomplete="username" inputmode="email" placeholder="الإيميل أو رقم الموبايل"><input id="sgP" type="password" autocomplete="current-password" placeholder="الباسورد">' +
        '<div class="er" id="sgE"></div><button type="button" class="go" id="sgG">دخول</button></div>';
      box.querySelectorAll('.tb button').forEach(function (b) { b.onclick = function () { role = b.getAttribute('data-r'); box.querySelectorAll('.tb button').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
      var busy = false;
      async function go() {
        if (busy) return; var u = ident(box.querySelector('#sgU').value), p = box.querySelector('#sgP').value, er = box.querySelector('#sgE');
        if (!u || !p) { er.textContent = 'اكتب الإيميل أو الموبايل والباسورد.'; return; }
        busy = true; er.textContent = 'بندخّلك...';
        var c = role === 'tower' ? t : m;
        try { var r = await c.auth.signInWithPassword({ email: u, password: p }); busy = false; if (r.error) { er.textContent = 'بيانات الدخول غلط.'; return; } box.innerHTML = ''; o.done(c, role); }
        catch (e) { busy = false; er.textContent = 'حصلت مشكلة في الاتصال، جرّب تاني.'; }
      }
      box.querySelector('#sgG').onclick = go;
      box.querySelector('#sgP').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    }
  };
})();
