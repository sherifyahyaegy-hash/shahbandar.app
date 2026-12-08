/* shr-share.js — Z.10.29.9: أدوات مشاركة موحّدة (متجر وتاجر ومسوّق).
   ShrShare.productLink(slug, productId, {aff, src}) → لينك المنتج (بيتبني من BASE في site-config.js)
   ShrShare.open({title, text, url, mk}) → شيت مشاركة: واتساب/تيليجرام/فيسبوك/إكس/رسالة/إيميل/نسخ/مشاركة الجهاز
   mk(src) اختياري: بيرجّع اللينك موسوم بمصدر المشاركة (utm_source) لتتبع الأداء. */
(function () {
  'use strict';
  var W = window;
  function base() { return String((W.SHR_SITE && W.SHR_SITE.BASE) || location.origin).replace(/\/+$/, ''); }
  function productLink(slug, pid, o) {
    o = o || {};
    var u = base() + '/?t=' + encodeURIComponent(slug) + '&pr=' + encodeURIComponent(pid);
    if (o.aff) u += '&aff=' + encodeURIComponent(o.aff);
    if (o.src) u += '&utm_source=' + encodeURIComponent(o.src) + '&utm_medium=share';
    return u;
  }
  function storeLink(slug, o) {
    o = o || {};
    var u = base() + '/?t=' + encodeURIComponent(slug);
    if (o.aff) u += '&aff=' + encodeURIComponent(o.aff);
    if (o.src) u += '&utm_source=' + encodeURIComponent(o.src) + '&utm_medium=share';
    return u;
  }
  function shortLink(u) {
    try {
      var x = new URL(u, location.href), t = x.searchParams.get('t'), pr = x.searchParams.get('pr');
      if (!t) return u;
      var aff = String(x.searchParams.get('aff') || '').toUpperCase().replace(/[^A-Z0-9\-]/g, '').slice(0, 20);
      var src = String(x.searchParams.get('utm_source') || '').replace(/[^A-Za-z0-9_\-]/g, '').slice(0, 30);
      var out = base() + '/s/' + encodeURIComponent(t) + (pr ? '/' + encodeURIComponent(pr) : '');
      if (aff) return out + '/a/' + aff + (src ? '/u/' + src : '');
      var q = []; ['utm_source', 'utm_medium'].forEach(function (k) { var v = x.searchParams.get(k); if (v) q.push(k + '=' + encodeURIComponent(v)); });
      return out + (q.length ? '?' + q.join('&') : '');
    } catch (e) { return u; }
  }
  function loadQR(cb) {
    if (W.qrcode) return cb(true);
    var s = document.createElement('script'); s.src = 'vendor-qr.js';
    s.onload = function () { cb(!!W.qrcode); }; s.onerror = function () { cb(false); }; document.head.appendChild(s);
  }
  function showQR(u, title) {
    loadQR(function (ok) {
      if (!ok) return toast('تعذّر تحميل مولّد QR');
      var q = W.qrcode(0, 'M'); q.addData(u); q.make();
      var svg = q.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
      var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:100002;background:rgba(5,8,16,.85);display:flex;align-items:center;justify-content:center;padding:16px';
      o.innerHTML = '<div style="background:#fff;color:#111;border-radius:16px;padding:16px;max-width:320px;width:100%;text-align:center;direction:rtl;font-family:inherit"><div style="font-weight:700;margin-bottom:8px;font-size:14px">' + String(title || '').replace(/[<>&"]/g, '') + '</div><div style="width:240px;height:240px;margin:0 auto">' + svg + '</div><div style="font-size:11px;opacity:.7;margin-top:8px;word-break:break-all;direction:ltr">' + u.replace(/[<>&"]/g, '') + '</div><button type="button" data-dl style="margin-top:10px;padding:8px 14px;border-radius:8px;border:0;background:#1f8f4e;color:#fff;cursor:pointer">⬇️ حفظ الصورة</button> <button type="button" data-cl style="margin-top:10px;padding:8px 14px;border-radius:8px;border:1px solid #888;background:#fff;color:#111;cursor:pointer">إغلاق</button></div>';
      document.body.appendChild(o);
      o.onclick = function (e) {
        if (e.target === o || e.target.closest('[data-cl]')) { o.remove(); return; }
        if (e.target.closest('[data-dl]')) {
          try {
            var blob = new Blob([svg], { type: 'image/svg+xml' }), a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = 'qr.svg'; document.body.appendChild(a); a.click(); a.remove();
          } catch (e2) { toast('مقدرتش أحفظ'); }
        }
      };
    });
  }
  function banner(u, title, sub) {
    loadQR(function (ok) {
      if (!ok) return toast('تعذّر تحميل مولّد QR');
      try {
        var q = W.qrcode(0, 'M'); q.addData(u); q.make();
        var S = 1080, c = document.createElement('canvas'); c.width = S; c.height = S; var x = c.getContext('2d');
        var g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#0d1220'); g.addColorStop(1, '#1d2b4f'); x.fillStyle = g; x.fillRect(0, 0, S, S);
        x.strokeStyle = '#d4af37'; x.lineWidth = 8; x.strokeRect(30, 30, S - 60, S - 60);
        x.direction = 'rtl'; x.textAlign = 'center'; x.fillStyle = '#d4af37'; x.font = '700 54px sans-serif'; x.fillText(String(sub || 'اطلب دلوقتي'), S / 2, 160);
        x.fillStyle = '#fff'; x.font = '700 86px sans-serif';
        var words = String(title || '').split(' '), line = '', y = 330, lines = 0;
        for (var i = 0; i < words.length && lines < 3; i++) { var t = line ? line + ' ' + words[i] : words[i]; if (x.measureText(t).width > S - 200 && line) { x.fillText(line, S / 2, y); y += 110; lines++; line = words[i]; } else line = t; }
        if (line && lines < 3) x.fillText(line, S / 2, y);
        var n = q.getModuleCount(), cs = Math.floor(430 / n), side = cs * n, ox = (S - side) / 2, oy = 520;
        x.fillStyle = '#fff'; x.fillRect(ox - 24, oy - 24, side + 48, side + 48); x.fillStyle = '#000';
        for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(ox + k * cs, oy + r * cs, cs, cs);
        x.fillStyle = '#d4af37'; x.font = '600 40px sans-serif'; x.fillText('امسح الكود وأطلب', S / 2, S - 70);
        c.toBlob(function (bl) { var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'banner.png'; document.body.appendChild(a); a.click(); a.remove(); toast('اتحفظ البانر ✓'); }, 'image/png');
      } catch (e) { toast('مقدرتش أعمل البانر'); }
    });
  }

  /* ش-93 (Z.10.29.19): بانر بصورة المنتج — o: {u: اللينك, title, price, img: رابط الصورة, store, code, sub} بينزّل PNG أو يشاركه */
  function productBanner(o) {
    o = o || {};
    loadQR(function (ok) {
      if (!ok) return toast('تعذّر تحميل مولّد QR');
      function draw(im) {
        try {
          var q = W.qrcode(0, 'M'); q.addData(String(o.u || '')); q.make();
          var S = 1080, c = document.createElement('canvas'); c.width = S; c.height = S; var x = c.getContext('2d');
          var g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#0d1220'); g.addColorStop(1, '#1d2b4f'); x.fillStyle = g; x.fillRect(0, 0, S, S);
          x.strokeStyle = '#d4af37'; x.lineWidth = 8; x.strokeRect(24, 24, S - 48, S - 48);
          x.direction = 'rtl'; x.textAlign = 'center';
          x.fillStyle = '#d4af37'; x.font = '700 46px sans-serif'; x.fillText(String(o.store || o.sub || 'اطلب دلوقتي').slice(0, 40), S / 2, 100);
          var top = 130, ih = 470;
          x.fillStyle = '#fff'; x.fillRect(S / 2 - 250, top, 500, ih);
          if (im) { var r = Math.min(480 / im.width, (ih - 10) / im.height), w = im.width * r, h = im.height * r; x.drawImage(im, S / 2 - w / 2, top + (ih - h) / 2, w, h); }
          else { x.fillStyle = '#d4af37'; x.font = '700 120px sans-serif'; x.fillText('🛍', S / 2, top + ih / 2 + 40); }
          x.fillStyle = '#fff'; x.font = '700 62px sans-serif';
          var words = String(o.title || '').split(' '), line = '', y = top + ih + 85, lines = 0;
          for (var i = 0; i < words.length && lines < 2; i++) { var t = line ? line + ' ' + words[i] : words[i]; if (x.measureText(t).width > S - 160 && line) { x.fillText(line, S / 2, y); y += 74; lines++; line = words[i]; } else line = t; }
          if (line && lines < 2) { x.fillText(line, S / 2, y); y += 74; }
          if (o.price != null && o.price !== '') { x.fillStyle = '#d4af37'; x.font = '800 70px sans-serif'; x.fillText(o.price + ' ج', S / 2, y + 10); }
          var n = q.getModuleCount(), cs = Math.max(2, Math.floor(210 / n)), side = cs * n, ox = 70, oy = S - side - 70;
          x.fillStyle = '#fff'; x.fillRect(ox - 12, oy - 12, side + 24, side + 24); x.fillStyle = '#000';
          for (var rr = 0; rr < n; rr++) for (var k = 0; k < n; k++) if (q.isDark(rr, k)) x.fillRect(ox + k * cs, oy + rr * cs, cs, cs);
          x.fillStyle = '#d4af37'; x.font = '600 36px sans-serif'; x.textAlign = 'right'; x.fillText('امسح الكود وأطلب', S - 70, S - 120);
          if (o.code) { x.fillStyle = '#fff'; x.font = '700 40px sans-serif'; x.fillText('كود: ' + String(o.code).slice(0, 20), S - 70, S - 70); }
          c.toBlob(function (bl) {
            if (!bl) return toast('مقدرتش أعمل البانر');
            var f; try { f = new File([bl], 'product-banner.png', { type: 'image/png' }); } catch (e) { f = null; }
            if (f && navigator.canShare && navigator.canShare({ files: [f] }) && o.share) { navigator.share({ files: [f], text: String(o.title || '') }).catch(function () {}); return; }
            var a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'product-banner.png'; document.body.appendChild(a); a.click(); a.remove(); toast('اتحفظ البانر ✓');
          }, 'image/png');
        } catch (e) { toast('مقدرتش أعمل البانر'); }
      }
      if (!o.img) return draw(null);
      var im = new Image(); im.crossOrigin = 'anonymous'; var done = false;
      im.onload = function () { if (!done) { done = true; draw(im); } };
      im.onerror = function () { if (!done) { done = true; draw(null); } };
      setTimeout(function () { if (!done) { done = true; draw(null); } }, 8000);
      im.src = o.img;
    });
  }
  function copy(txt, done) {
    function fb() {
      try { var t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); done(true); } catch (e) { done(false); }
    }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(function () { done(true); }, fb); return; } } catch (e) {}
    fb();
  }
  function toast(m) {
    var t = document.getElementById('shrShareToast');
    if (!t) { t = document.createElement('div'); t.id = 'shrShareToast'; t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:100001;background:#222;color:#fff;padding:9px 16px;border-radius:20px;font:600 13px sans-serif;max-width:90vw;text-align:center'; document.body.appendChild(t); }
    t.textContent = m; t.style.display = 'block'; clearTimeout(t._h); t._h = setTimeout(function () { t.style.display = 'none'; }, 2200);
  }
  var CH = [
    ['whatsapp', 'واتساب', function (u, t) { return 'https://wa.me/?text=' + encodeURIComponent(t + '\n' + u); }],
    ['telegram', 'تيليجرام', function (u, t) { return 'https://t.me/share/url?url=' + encodeURIComponent(u) + '&text=' + encodeURIComponent(t); }],
    ['facebook', 'فيسبوك', function (u) { return 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(u); }],
    ['x', 'إكس', function (u, t) { return 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(u); }],
    ['sms', 'رسالة', function (u, t) { return 'sms:?&body=' + encodeURIComponent(t + '\n' + u); }],
    ['email', 'إيميل', function (u, t) { return 'mailto:?subject=' + encodeURIComponent(t) + '&body=' + encodeURIComponent(t + '\n' + u); }]
  ];
  function open(o) {
    o = o || {};
    var old = document.getElementById('shrShare'); if (old) old.remove();
    var url0 = o.url || (o.mk ? o.mk('') : location.href), title = o.title || '', text = o.text || title;
    function U(src) { return o.mk ? o.mk(src) : url0; }
    var w = document.createElement('div'); w.id = 'shrShare';
    w.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(5,8,16,.72);display:flex;align-items:flex-end;direction:rtl';
    var btn = 'style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px;border-radius:12px;border:1px solid var(--line,#27304a);background:var(--panel-2,#1b2338);color:var(--ink,#f3eedf);font:600 12px sans-serif;cursor:pointer"';
    var html = '<div style="width:100%;max-width:520px;margin:0 auto;background:var(--panel,#151b2e);color:var(--ink,#f3eedf);border-radius:20px 20px 0 0;border-top:1px solid var(--gold,#d4af37);padding:16px 16px calc(18px + env(safe-area-inset-bottom,0px));font-family:inherit">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:16px">' + (o.heading || 'مشاركة') + '</b><button type="button" data-x style="background:none;border:0;color:inherit;font-size:20px;cursor:pointer">✕</button></div>' +
      '<div style="font-size:13px;opacity:.8;margin-bottom:8px;word-break:break-word">' + String(title).replace(/[<>&]/g, '') + '</div>' +
      '<input readonly dir="ltr" value="' + U('copy').replace(/"/g, '&quot;') + '" style="width:100%;padding:9px;border-radius:10px;border:1px solid var(--line,#27304a);background:var(--night,#0d1220);color:inherit;font-size:12px;margin-bottom:10px">' +
      '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">' +
      '<button type="button" data-c="copy" ' + btn + '><span style="font-size:20px">🔗</span>نسخ اللينك</button>' +
      (navigator.share ? '<button type="button" data-c="native" ' + btn + '><span style="font-size:20px">📤</span>مشاركة</button>' : '') +
      '<button type=\"button\" data-c=\"short\" ' + btn + '><span style=\"font-size:20px\">✂️</span>لينك مختصر</button>' +
      '<button type=\"button\" data-c=\"banner\" ' + btn + '><span style=\"font-size:20px\">🖼️</span>بانر جاهز</button>' +
      '<button type=\"button\" data-c=\"qr\" ' + btn + '><span style=\"font-size:20px\">▦</span>QR</button>' +
      '<button type=\"button\" data-c=\"msg\" ' + btn + '><span style=\"font-size:20px\">📝</span>رسالة جاهزة</button>' +
      CH.map(function (c) { return '<button type="button" data-c="' + c[0] + '" ' + btn + '><span style="font-size:20px">' + ({ whatsapp: '🟢', telegram: '✈️', facebook: '📘', x: '✖️', sms: '💬', email: '✉️' })[c[0]] + '</span>' + c[1] + '</button>'; }).join('') +
      '</div>' + (o.note ? '<div style="font-size:12px;opacity:.7;margin-top:10px">' + String(o.note).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }) + '</div>' : '') + '</div>';
    w.innerHTML = html; document.body.appendChild(w);
    w.onclick = function (e) {
      if (e.target === w || e.target.closest('[data-x]')) { w.remove(); return; }
      var b = e.target.closest('[data-c]'); if (!b) return;
      var c = b.getAttribute('data-c');
      if (c === 'copy') { copy(U('copy'), function (ok) { toast(ok ? 'اتنسخ اللينك ✓' : 'مقدرتش أنسخ'); }); return; }
      if (c === 'banner') { banner(shortLink(U('banner')), title, o.heading); return; }
      if (c === 'short') { copy(shortLink(U('short')), function (ok) { toast(ok ? 'اتنسخ اللينك المختصر ✓' : 'مقدرتش أنسخ'); }); return; }
      if (c === 'qr') { showQR(shortLink(U('qr')), title); return; }
      if (c === 'msg') { copy((text || title) + '\n' + shortLink(U('msg')), function (ok) { toast(ok ? 'اتنسخت الرسالة ✓' : 'مقدرتش أنسخ'); }); return; }
      if (c === 'native') { try { navigator.share({ title: title, text: text, url: U('native') }).catch(function () {}); } catch (e2) {} return; }
      for (var i = 0; i < CH.length; i++) if (CH[i][0] === c) { var l = CH[i][2](U(c), text); if (c === 'sms' || c === 'email') location.href = l; else window.open(l, '_blank', 'noopener'); return; }
    };
  }
  W.ShrShare = { productBanner: productBanner, shortLink: shortLink, qr: showQR, productLink: productLink, storeLink: storeLink, open: open, copy: copy, toast: toast };
})();
