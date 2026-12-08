/* shr-manifest.js — Z.10.29.12: هوية متجر التاجر في التطبيق المنزّل (اسم المتجر + لوجو مربع) بدل اسم وأيقونة المنصة.
   بيجيب اسم المتجر ولوجوه المربع من tenant_public بالـslug (طلب واحد بيتخزّن ساعة)، وبيبني manifest مؤقت (blob) من manifest-app الأصلي
   ويبدّل <link rel=manifest> وapple-touch-icon والعنوان. لو أي حاجة فشلت: التطبيق بيفضل بهوية المنصة زي ما هو (من غير كسر).
   من غير purpose:maskable لأن لوجو التاجر ممكن يتقص. */
(function () {
  'use strict';
  var SB = 'https://wmrcjzakirjxudtovkfh.supabase.co', KEY = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
  var slug = ''; try { slug = (new URLSearchParams(location.search).get('t') || '').toLowerCase().replace(/[^a-z0-9-]/g, ''); } catch (e) {}
  if (!slug) return;
  var CK = 'shr_mf_' + slug, now = Date.now();
  function pub(p) { return SB + '/storage/v1/object/public/product-images/' + String(p).split('/').map(encodeURIComponent).join('/'); }
  function get() {
    try { var c = JSON.parse(localStorage.getItem(CK) || 'null'); if (c && now - c.t < 3600e3) return Promise.resolve(c.d); } catch (e) {}
    return fetch(SB + '/rest/v1/rpc/tenant_public', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: slug }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.name) { var o = { name: d.name, name_en: d.name_en, sq: d.logo_square_path || '', logo: d.logo_path || '' }; try { localStorage.setItem(CK, JSON.stringify({ t: now, d: o })); } catch (e) {} return o; } return null; });
  }
  function link(rel, href, extra) { var l = document.querySelector('link[rel="' + rel + '"]'); if (!l) { l = document.createElement('link'); l.rel = rel; document.head.appendChild(l); } if (extra) for (var k in extra) l.setAttribute(k, extra[k]); l.href = href; return l; }
  function meta(n, v) { var m = document.querySelector('meta[name="' + n + '"]'); if (!m) { m = document.createElement('meta'); m.name = n; document.head.appendChild(m); } m.content = v; }
  get().then(function (t) {
    if (!t || !t.name) return;
    var nm = String(t.name).trim(), short = nm.length > 12 ? nm.slice(0, 12) : nm;
    try { if (!/\?/.test(document.title) || true) document.title = nm; meta('application-name', nm); meta('apple-mobile-web-app-title', short); } catch (e) {}
    var ic = t.sq ? pub(t.sq) : '';
    if (ic) { try { link('apple-touch-icon', ic); } catch (e) {} }
    var mf = document.querySelector('link[rel="manifest"]'); var base = mf ? mf.href : new URL('manifest-app.webmanifest', location.href).href;
    return fetch(base).then(function (r) { return r.json(); }).then(function (m) {
      var o = location.origin, st = o + '/shop.html?app=1&t=' + encodeURIComponent(slug);
      m.name = nm; m.short_name = short; m.id = o + '/shop.html?t=' + encodeURIComponent(slug); m.start_url = st; m.scope = o + '/shop';
      if (ic) m.icons = [{ src: ic, sizes: '512x512', type: 'image/png', purpose: 'any' }, { src: ic, sizes: '192x192', type: 'image/png', purpose: 'any' }];
      else (m.icons || []).forEach(function (i) { if (i.src && !/^https?:/.test(i.src)) i.src = new URL(i.src, o + '/').href; });
      (m.shortcuts || []).forEach(function (s) { if (s.url && !/^https?:/.test(s.url)) s.url = new URL(s.url, o + '/').href; });
      var u = URL.createObjectURL(new Blob([JSON.stringify(m)], { type: 'application/manifest+json' }));
      link('manifest', u);
    });
  }).catch(function () {});
})();
