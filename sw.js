// sw.js — شاهبندر Z.10.28 (تحسينات البرج وشيكو 3D ومركز التطبيقات المتوسّع) — Z.10.27 (إشعار الضغط ما بيخطفش تطبيق شغّال) — Z.10.26 (Z.10.24 قبلها) (Z.10.23 قبلها) (أضاف الموقع ومركز التطبيقات) — أصله Z.10.7: إشعارات Push (VAPID) + شبكة أولًا (التحديثات تظهر فورًا) + نسخة محفوظة تشتغل لما النت يقطع
var V = 'shahbander-shell-z1029025';
var RT = 'shahbander-rt-v1';
var SHELL = ['./', 'home.html', 'apps.html', 'pwa.js', 'manifest-site.webmanifest', 'logo.svg', 'index.html', 'admin.html', 'platform.html', 'install.html', 'start.html', 'nour.html', 'library.html', 'vendor-supabase.js',
  'tools.html', 'tools-plus.html', 'tools-pro.js', 'tools-pro2.js', 'aff-pro.js', 'agent.html', 'market.html', 'icon-market-512.png', 'icon-market-192.png', 'manifest-market.webmanifest', 'shr-tickets.js', 'shr-devwatch.js', 'shr-err.js', 'shr-tokens.css', 'shr-dock.js', 'shr-gate.js', 'back.js', 'shr-embed.js', 'shr-backgd.js', 'shr-manifest.js', '404.html', 'shiko.js', 'guard.js', 'media.js', 'manifest-app.webmanifest', 'manifest-admin.webmanifest', 'manifest-tower.webmanifest',
  'status.html', 'shr-forcepw.js', 'affiliate-kit.js', 'tower-plus.js', 'shr-fs.js', 'shiko-page.js', 'aff-app.js', 'shr-safe.js', 'partners-insights.js', 'partners-core.js', 'aff.html', 'shr-keep.js', 'shr-ver.js', 'shr-share.js', 'shr-pd.js', 'shr-sess.js', 'shop.html', 'lpm.html', 'manifest-lpm.webmanifest', 'manifest-app.webmanifest', 'manifest-aff.webmanifest', 'shr-fold.js', 'shiko-3d.js', 'apps.json', 'manifest-library.webmanifest', 'manifest-tools.webmanifest', 'manifest-lab.webmanifest', 'icon-library-192.png', 'icon-library-512.png', 'icon-tools-192.png', 'icon-tools-512.png', 'icon-lab-192.png', 'icon-lab-512.png', 'icon-app-192.png', 'icon-app-512.png', 'icon-site-192.png', 'icon-site-512.png', 'icon-admin-192.png', 'icon-admin-512.png', 'icon-tower-192.png', 'icon-tower-512.png', 'partners.html', 'manifest-partner.webmanifest', 'icon-partner-192.png', 'icon-partner-512.png', 'lpapp.html', 'manifest-lpapp.webmanifest', 'icon-lp-192.png', 'icon-lp-512.png', 'pay.js', 'cfg.js', 'tower-extra.js', 'partners-plus.js', 'manifest-hub.webmanifest', 'icon-hub-192.png', 'icon-hub-512.png'];

// الرد اللي جاي بعد تحويل (redirect) مينفعش يتخزن زي ما هو لصفحات التصفح، فبنعمله نسخة نضيفة
function clean(res) {
  if (!res.redirected) return Promise.resolve(res);
  return res.clone().blob().then(function (b) {
    return new Response(b, { status: 200, statusText: 'OK', headers: res.headers });
  });
}

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) {
    return Promise.all(SHELL.map(function (u) {
      return fetch(u, { cache: 'reload' }).then(function (r) {
        if (r && r.ok) return clean(r).then(function (x) { return c.put(u, x); });
      }).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V && k !== RT; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function netFirst(req) {
  var isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') > -1;
  var net = fetch(req).then(function (r) {
    if (r && r.ok) {
      clean(r.clone()).then(function (x) { return caches.open(V).then(function (c) { return c.put(req, x); }); }).catch(function () {});
    }
    return r;
  });
  var p = isNav ? Promise.race([net, new Promise(function (_, rej) { setTimeout(rej, 6000); })]) : net;
  return p.catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (m) {
      if (m) return m;
      return net.catch(function () { return Response.error(); });
    });
  });
}

function swr(req) {
  return caches.open(RT).then(function (c) {
    return c.match(req).then(function (m) {
      var f = fetch(req).then(function (r) {
        if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone());
        return r;
      }).catch(function () { return m || Response.error(); });
      return m || f;
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.headers.get('range')) return;
  var u = new URL(req.url);
  if (u.origin === location.origin && u.pathname.slice(-12) === 'VERSION.txt') { e.respondWith(fetch(req, { cache: 'no-store' }).catch(function () { return Response.error(); })); return; }
  if (u.origin === location.origin && u.pathname.indexOf('/o/') === 0) { return; }
  if (u.origin === location.origin) { e.respondWith(netFirst(req)); return; }
  var h = u.hostname;
  var st = h === 'cdn.jsdelivr.net' || h === 'fonts.googleapis.com' || h === 'fonts.gstatic.com' ||
    (h.slice(-12) === '.supabase.co' && u.pathname.indexOf('/storage/v1/object/public/') === 0 && u.pathname.indexOf('/object/public/videos/') < 0);
  if (st) e.respondWith(swr(req));
});

// ===== Z.8: إشعارات Push =====
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { try { d = { title: 'شاهبندر', body: e.data.text() }; } catch (y) {} }
  var title = d.title || 'شاهبندر';
  var opt = {
    body: d.body || '',
    icon: d.icon || 'icon-app-192.png',
    badge: 'icon-app-192.png',
    tag: d.tag || undefined,
    renotify: !!d.tag,
    dir: 'rtl',
    lang: 'ar',
    data: { url: d.url || './', id: d.id || null }
  };
  e.waitUntil(self.registration.showNotification(title, opt));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || './';
  var target = new URL(url, self.location.origin).href;
  /* Z.10.27: بنركّز على نافذة مفتوحة على نفس الصفحة بس. لو مفيش، بنفتح نافذة جديدة. كده إشعار مش بيحوّل تطبيق شغّال لصفحة تانية. */
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cl) {
    var tp = new URL(target).pathname;
    for (var i = 0; i < cl.length; i++) {
      var c = cl[i];
      try {
        var cu = new URL(c.url);
        if (cu.origin === self.location.origin && cu.pathname === tp && 'focus' in c) return c.focus();
      } catch (x) {}
    }
    return self.clients.openWindow ? self.clients.openWindow(target) : null;
  }));
});

self.addEventListener('pushsubscriptionchange', function (e) {
  // لو المتصفح جدّد الاشتراك، التطبيق بيعيد التسجيل تلقائي عند أول فتح
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (cl) { cl.forEach(function (c) { c.postMessage({ type: 'push-resub' }); }); }));
});
