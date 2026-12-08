/* shr-embed.js — Z.10.29.15 (أُضيف: أزرار تشغيل/صوت للفيديو الصامت، غلاف poster وزر ▶، كشف الإطار المحجوب، mount/ctrl). أصله Z.10.29.12: محوّل روابط الوسائط الخارجية لإطارات آمنة (مصدر واحد لكل الصفحات).
   المسموح: يوتيوب (nocookie) وفيميو وتيك توك وفيسبوك وانستجرام وخرائط جوجل ودرايف وسبوتيفاي ورابط mp4/webm مباشر.
   أي رابط خارج القايمة بيترفض وقت الحفظ (validate). لو الإطار اتحجب: زرار «افتح في تبويب جديد» دايمًا موجود.
   الرجوع (زرار الموبايل) بيقفل النافذة بس من غير ما يرجّع الصفحة كلها (history.pushState). */
(function () {
  'use strict';
  if (window.ShrEmbed) return;
  var HINT = 'يوتيوب أو فيميو أو تيك توك أو فيسبوك أو انستجرام أو رابط mp4 مباشر (وخرائط جوجل ودرايف وسبوتيفاي)';
  var MP4 = /\.(mp4|webm|ogg|mov)(\?|#|$)/i;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function url(u) { try { var x = new URL(String(u || '').trim()); return /^https?:$/.test(x.protocol) ? x : null; } catch (e) { return null; } }
  function host(x) { return x.hostname.toLowerCase().replace(/^(www\.|m\.|mobile\.|web\.|music\.)/, ''); }
  function seg(x) { return x.pathname.split('/').filter(Boolean); }

  /* parse: يرجّع {k:'iframe'|'video'|'link', src, h (ارتفاع الموبايل), r (نسبة)، p (اسم المنصة)، open} أو null لو الرابط خارج القايمة */
  function parse(u) {
    var x = url(u); if (!x) return null; var h = host(x), s = seg(x), m, q = x.searchParams, raw = x.href;
    if (MP4.test(x.pathname + x.search)) return x.protocol === 'https:' ? { k: 'video', src: raw, p: 'فيديو مباشر', open: raw } : { k: 'link', p: 'فيديو مباشر (http غير آمن)', open: raw };
    /* يوتيوب: watch / youtu.be / shorts / live / embed / v / موبايل */
    if (h === 'youtube.com' || h === 'youtube-nocookie.com' || h === 'youtu.be') {
      var id = '';
      if (h === 'youtu.be') id = s[0] || '';
      else if (s[0] === 'watch') id = q.get('v') || '';
      else if (/^(shorts|live|embed|v)$/.test(s[0] || '')) id = s[1] || '';
      if (/^[A-Za-z0-9_-]{11}$/.test(id)) {
        var shorts = s[0] === 'shorts';
        return { k: 'iframe', p: 'يوتيوب', src: 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&playsinline=1', r: shorts ? '9/16' : '16/9', h: shorts ? 640 : 0, open: 'https://www.youtube.com/watch?v=' + id };
      }
      return { k: 'link', p: 'يوتيوب', open: raw };
    }
    /* فيميو */
    if (h === 'vimeo.com' || h === 'player.vimeo.com') {
      var vid = '', hash = q.get('h') || '';
      for (var i = 0; i < s.length; i++) { if (/^\d{6,}$/.test(s[i])) { vid = s[i]; if (/^[a-f0-9]{8,}$/i.test(s[i + 1] || '')) hash = s[i + 1]; break; } }
      if (vid) return { k: 'iframe', p: 'فيميو', src: 'https://player.vimeo.com/video/' + vid + (hash ? '?h=' + hash : ''), r: '16/9', open: 'https://vimeo.com/' + vid };
      return { k: 'link', p: 'فيميو', open: raw };
    }
    /* دايلي موشن */
    if (h === 'dailymotion.com' || h === 'dai.ly') {
      var dm = h === 'dai.ly' ? s[0] : (s[0] === 'video' ? s[1] : ''); dm = String(dm || '').split('_')[0];
      if (/^[a-z0-9]{5,}$/i.test(dm)) return { k: 'iframe', p: 'دايلي موشن', src: 'https://www.dailymotion.com/embed/video/' + dm, r: '16/9', open: 'https://www.dailymotion.com/video/' + dm };
      return { k: 'link', p: 'دايلي موشن', open: raw };
    }
    /* إكس (تويتر): تغريدة واحدة */
    if (h === 'x.com' || h === 'twitter.com') {
      var si2 = s.indexOf('status'); var tw = si2 > -1 ? s[si2 + 1] : '';
      if (/^\d{6,}$/.test(tw || '')) return { k: 'iframe', p: 'إكس', src: 'https://platform.twitter.com/embed/Tweet.html?id=' + tw + '&dnt=true', r: '', h: 560, open: raw };
      return { k: 'link', p: 'إكس', open: raw };
    }
    /* تيك توك: الرابط الطويل بس (القصير vm/vt محتاج فك تحويل من السيرفر) */
    if (h === 'tiktok.com') {
      var ti = s.indexOf('video'); var tid = ti > -1 ? s[ti + 1] : '';
      if (/^\d{8,}$/.test(tid || '')) return { k: 'iframe', p: 'تيك توك', src: 'https://www.tiktok.com/embed/v2/' + tid, r: '9/16', h: 740, open: raw };
      return { k: 'link', p: 'تيك توك', open: raw, short: true };
    }
    if (h === 'vm.tiktok.com' || h === 'vt.tiktok.com') return { k: 'link', p: 'تيك توك', open: raw, short: true };
    /* فيسبوك */
    if (h === 'facebook.com' || h === 'fb.watch' || h === 'fb.com') {
      var isVid = h === 'fb.watch' || /\/(videos|reel|watch)\b/.test(x.pathname) || x.pathname.indexOf('/watch') === 0;
      if (s[0] === 'plugins' || s[0] === 'sharer') return { k: 'link', p: 'فيسبوك', open: raw };
      var base = isVid ? 'https://www.facebook.com/plugins/video.php' : 'https://www.facebook.com/plugins/post.php';
      return { k: 'iframe', p: 'فيسبوك', src: base + '?href=' + encodeURIComponent(raw) + '&show_text=false&width=560', r: isVid ? '16/9' : '', h: isVid ? 0 : 640, open: raw };
    }
    /* انستجرام */
    if (h === 'instagram.com' || h === 'instagr.am') {
      var kind = s[0], code = s[1];
      if (/^(p|reel|reels|tv)$/.test(kind || '') && /^[\w-]{5,}$/.test(code || '')) return { k: 'iframe', p: 'انستجرام', src: 'https://www.instagram.com/' + (kind === 'reels' ? 'reel' : kind) + '/' + code + '/embed/', r: '', h: 760, open: raw };
      return { k: 'link', p: 'انستجرام', open: raw };
    }
    /* خرائط جوجل: embed بس يتعرض جوه إطار، والباقي (روابط عادية ومختصرة) بيتفتح في تبويب */
    if ((h === 'google.com' || h === 'maps.google.com') && s[0] === 'maps' && s[1] === 'embed') return { k: 'iframe', p: 'خريطة', src: raw, r: '4/3', h: 420, open: raw };
    if (h === 'maps.app.goo.gl' || h === 'goo.gl' || (/^(google\.com|maps\.google\.com)$/.test(h) && s[0] === 'maps')) return { k: 'link', p: 'خريطة', open: raw };
    /* درايف ومستندات جوجل */
    if (h === 'drive.google.com') {
      var di = s.indexOf('d'); var fid = di > -1 ? s[di + 1] : (q.get('id') || '');
      if (/^[\w-]{10,}$/.test(fid || '')) return { k: 'iframe', p: 'درايف', src: 'https://drive.google.com/file/d/' + fid + '/preview', r: '4/3', h: 520, open: 'https://drive.google.com/file/d/' + fid + '/view' };
      return { k: 'link', p: 'درايف', open: raw };
    }
    if (h === 'docs.google.com') {
      var dd = s.indexOf('d'); var did = dd > -1 ? s[dd + 1] : '';
      if (/^(document|spreadsheets|presentation|forms)$/.test(s[0] || '') && /^[\w-]{10,}$/.test(did || '') && s[0] !== 'forms') return { k: 'iframe', p: 'مستند', src: 'https://docs.google.com/' + s[0] + '/d/' + did + '/preview', r: '4/3', h: 520, open: raw };
      return { k: 'link', p: 'مستند', open: raw };
    }
    /* سبوتيفاي */
    if (h === 'open.spotify.com') {
      var si = /^(intl-\w+)$/.test(s[0] || '') ? 1 : 0, st = s[si], sid = s[si + 1];
      if (/^(track|album|playlist|episode|show|artist)$/.test(st || '') && /^[A-Za-z0-9]{10,}$/.test(sid || '')) return { k: 'iframe', p: 'سبوتيفاي', src: 'https://open.spotify.com/embed/' + st + '/' + sid, r: '', h: st === 'track' || st === 'episode' ? 152 : 352, open: raw };
      return { k: 'link', p: 'سبوتيفاي', open: raw };
    }
    return null;
  }
  function validate(u) {
    u = String(u || '').trim(); if (!u) return { ok: true, empty: true };
    var x = url(u); if (!x) return { ok: false, why: 'الرابط لازم يبدأ بـ https://' };
    if (x.protocol !== 'https:' && !MP4.test(x.pathname)) return { ok: false, why: 'الرابط لازم يبدأ بـ https://' };
    var p = parse(u);
    if (!p) return { ok: false, why: 'الرابط ده مش مسموح. المسموح: ' + HINT + '.' };
    if (p.short) return { ok: true, warn: 'رابط تيك توك المختصر هيتفتح في تبويب جديد. للعرض جوه الصفحة استخدم الرابط الطويل (tiktok.com/@اسم/video/رقم).' };
    return { ok: true, p: p.p };
  }
  function css() {
    if (document.getElementById('shrEmbCss')) return; var s = document.createElement('style'); s.id = 'shrEmbCss';
    s.textContent = '.shrE{position:fixed;inset:0;z-index:99990;background:rgba(0,0,0,.9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px;direction:rtl}'
      + '.shrE .w{width:100%;max-width:640px;max-height:80vh;background:#000;border-radius:12px;overflow:hidden;display:flex}.shrE iframe,.shrE video{width:100%;height:100%;border:0;background:#000;flex:1}'
      + '.shrE b{color:#fff;text-align:center}.shrE .bt{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}.shrE button,.shrE a.o{padding:11px 22px;min-height:44px;border-radius:999px;border:0;background:#fff;color:#111;font-weight:800;font-size:15px;text-decoration:none;display:inline-flex;align-items:center;font-family:inherit;cursor:pointer}.shrE a.o{background:#ffd34d}'
      + '.shrE .nt{color:#ddd;font-size:13px;text-align:center;max-width:560px}'
      + '.shrV{position:relative;display:block;border-radius:12px;overflow:hidden;background:#000}.shrV video{display:block;width:100%}'
      + '.shrV .shrB{position:absolute;bottom:8px;inset-inline-end:8px;display:flex;gap:6px;z-index:2}.shrV .shrB button{min-width:40px;height:40px;border-radius:999px;border:0;background:rgba(0,0,0,.6);color:#fff;font-size:18px;line-height:1;cursor:pointer;padding:0 10px;font-family:inherit}'
      + '.shrC{position:relative;display:block;width:100%;border:0;padding:0;border-radius:12px;overflow:hidden;background:#000 center/cover no-repeat;cursor:pointer;min-height:160px;font-family:inherit}.shrC i{position:absolute;inset:0;margin:auto;width:64px;height:64px;border-radius:50%;background:rgba(0,0,0,.65);color:#fff;font-style:normal;font-size:28px;display:flex;align-items:center;justify-content:center}.shrC b{position:absolute;bottom:8px;inset-inline-start:10px;color:#fff;font-size:12px;background:rgba(0,0,0,.55);padding:3px 8px;border-radius:999px}'
      + '.shrNt{font-size:12px;opacity:.8;margin-top:4px}';
    document.head.appendChild(s);
  }
  /* html: إطار/فيديو جاهز كنص (لاستخدامه جوه صفحات الهبوط والمعاينة)، فيه زرار فتح في تبويب */
  function html(u, o) {
    o = o || {}; var p = parse(u); if (!p) return '';
    var op = '<a class="shrEo" style="display:inline-block;margin-top:6px;font-size:13px" href="' + esc(p.open || u) + '" target="_blank" rel="noopener noreferrer">↗ افتح في تبويب جديد</a>';
    if (p.k === 'video') {
      /* Z.10.29.15: خيارات للفيديو المباشر: poster (غلاف)، muted/loop/autoplay (صامت متكرر)، fit (cover|contain)، lazy، #t=0.1 عشان أول فريم ما يطلعش أسود على iOS.
         الفيديو الصامت المتكرر/التلقائي بياخد زراري تشغيل/إيقاف وصوت (ctrl:false يشيلهم). */
      var vs = p.src + (p.src.indexOf('#') > -1 ? '' : '#t=0.1');
      var auto = !!(o.autoplay || o.loop || o.muted);
      var withCtrl = auto && o.ctrl !== false;
      var vtag = '<video ' + (o.controls === false || withCtrl ? '' : 'controls ') + 'preload="' + (o.lazy === false ? 'auto' : 'metadata') + '" playsinline webkit-playsinline ' + (o.autoplay ? 'autoplay ' : '') + (o.muted || o.autoplay ? 'muted ' : '') + (o.loop ? 'loop ' : '') + (o.poster ? 'poster="' + esc(o.poster) + '" ' : '') + 'style="width:100%;' + (withCtrl ? '' : 'border-radius:12px;') + 'background:#000;object-fit:' + (o.fit === 'cover' ? 'cover' : 'contain') + '" src="' + esc(vs) + '"></video>';
      if (!withCtrl) return vtag;
      return '<span class="shrV" data-shrv="1">' + vtag + '<span class="shrB"><button type="button" data-shrv-pp="1" aria-label="تشغيل / إيقاف">' + (o.autoplay ? '⏸' : '▶') + '</button><button type="button" data-shrv-mu="1" aria-label="الصوت">🔇</button></span></span>';
    }
    if (p.k === 'link') return '<a class="shrEo" href="' + esc(p.open) + '" target="_blank" rel="noopener noreferrer">↗ افتح ' + esc(p.p) + ' في تبويب جديد</a>';
    /* غلاف + زر ▶: الإطار ما بيتحمّلش غير بالضغط (أخف وأسرع وبيحمي من تحميل منصات كتير في صفحة واحدة) */
    if (o.poster && o.cover !== false) {
      return '<button type="button" class="shrC" data-shrc="' + esc(u) + '" data-t="' + esc(o.title || '') + '" style="background-image:url(\'' + esc(String(o.poster).replace(/['"\\()]/g, '')) + '\')" aria-label="تشغيل الفيديو"><i>▶</i><b>' + esc(p.p) + '</b></button><div>' + op + '</div>';
    }
    var st = 'width:100%;border:0;border-radius:12px;background:#000;' + (p.h ? 'height:' + p.h + 'px;' : 'aspect-ratio:' + (p.r || '16/9') + ';');
    return '<iframe data-shre="1" src="' + esc(p.src) + '" style="' + st + '" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="' + esc(o.title || p.p) + '"></iframe><div class="shrNt" hidden>لو الفيديو مش ظاهر، استخدم «افتح في تبويب جديد».</div><div>' + op + '</div>';
  }
  /* play: نافذة منبثقة. الرجوع بيقفلها بس. لو الرابط مش مسموح بيتفتح في تبويب بدل ما يتحجب */
  function play(u, title) {
    u = String(u || ''); var p = parse(u);
    if (!p || p.k === 'link') { var x = url(u); if (x) window.open((p && p.open) || x.href, '_blank', 'noopener'); return; }
    css(); var o = document.createElement('div'); o.className = 'shrE';
    var inner;
    if (p.k === 'video') inner = '<video controls autoplay playsinline src="' + esc(p.src) + '"></video>';
    else inner = '<iframe src="' + esc(p.src + (/youtube|vimeo/.test(p.src) ? (p.src.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1' : '')) + '" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="' + esc(title || p.p) + '"></iframe>';
    var ws = p.k === 'iframe' && p.h ? 'height:min(' + p.h + 'px,80vh);max-width:' + (p.h > 600 ? 420 : 640) + 'px' : 'aspect-ratio:' + (p.r || '16/9');
    o.innerHTML = '<div class="w" style="' + ws + '">' + inner + '</div>' + (title ? '<b>' + esc(title) + '</b>' : '')
      + '<div class="nt" id="shrEnt" hidden>لو الفيديو مش بيظهر، افتحه من الزرار.</div>'
      + '<div class="bt"><a class="o" href="' + esc(p.open || p.src) + '" target="_blank" rel="noopener noreferrer">↗ افتح في تبويب جديد</a><button type="button" data-x="1">إغلاق ✕</button></div>';
    var pushed = false, closed = false;
    function close(fromPop) {
      if (closed) return; closed = true; var v = o.querySelector('video'); if (v) { try { v.pause(); } catch (e) {} }
      o.remove(); document.removeEventListener('keydown', kd); window.removeEventListener('popstate', pop);
      if (pushed && !fromPop) { try { history.back(); } catch (e) {} }
    }
    function pop() { close(true); }
    function kd(e) { if (e.key === 'Escape') close(); }
    o.addEventListener('click', function (e) { if (e.target === o || (e.target.closest && e.target.closest('[data-x]'))) close(); });
    document.addEventListener('keydown', kd);
    try { history.pushState({ shrEmb: 1 }, ''); pushed = true; window.addEventListener('popstate', pop); } catch (e) {}
    document.body.appendChild(o);
    if (p.k === 'iframe') setTimeout(function () { var n = document.getElementById('shrEnt'); if (n && !closed) n.hidden = false; }, 5000);
  }
  /* hook: اربط حقل لينك بتحقق وقت الحفظ. يرجّع نص الخطأ أو '' لو سليم */
  function check(u) { var v = validate(u); return v.ok ? '' : v.why; }
  /* mount: بيفعّل الأزرار (تشغيل/صوت)، الأغلفة، وكشف الإطار المحجوب. بيشتغل تلقائيًا على أي عنصر يتضاف للصفحة. */
  function watch(f) {
    if (f.__shrW) return; f.__shrW = 1; var loaded = false;
    f.addEventListener('load', function () { loaded = true; });
    setTimeout(function () { if (!loaded && f.isConnected) { var n = f.nextElementSibling; if (n && n.className === 'shrNt') n.hidden = false; } }, 6000);
  }
  function scan(root) {
    try { css(); (root || document).querySelectorAll('iframe[data-shre]').forEach(watch); } catch (e) {}
  }
  function mount(root) { scan(root); }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var c = t.closest('[data-shrc]');
    if (c) {
      e.preventDefault(); var h = html(c.getAttribute('data-shrc'), { title: c.getAttribute('data-t') || '', cover: false });
      if (h) { var d = document.createElement('div'); d.innerHTML = h; var ifr = d.querySelector('iframe'); if (ifr) { var s = ifr.getAttribute('src'); if (/youtube|vimeo|dailymotion/.test(s)) ifr.setAttribute('src', s + (s.indexOf('?') > -1 ? '&' : '?') + 'autoplay=1'); } c.outerHTML = d.innerHTML; scan(document); }
      return;
    }
    var pp = t.closest('[data-shrv-pp]'), mu = t.closest('[data-shrv-mu]');
    if (pp || mu) {
      e.preventDefault(); e.stopPropagation(); var w = (pp || mu).closest('[data-shrv]'), v = w && w.querySelector('video'); if (!v) return;
      if (pp) { if (v.paused) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); pp.textContent = '⏸'; } else { v.pause(); pp.textContent = '▶'; } }
      else { v.muted = !v.muted; mu.textContent = v.muted ? '🔇' : '🔊'; if (!v.muted && v.paused) { var p2 = v.play(); if (p2 && p2.catch) p2.catch(function () {}); } }
    }
  }, true);
  try {
    if (window.MutationObserver) new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes && ms[i].addedNodes.length) { scan(document); break; } }).observe(document.documentElement, { childList: true, subtree: true });
    if (document.readyState !== 'loading') scan(document); else document.addEventListener('DOMContentLoaded', function () { scan(document); });
  } catch (e) {}
  /* معاينة حية جوه المحررات: أي حقل لينك فيديو (f_video وmf_vu وvf_u وmb_u وupU) بيظهر تحته معاينة أو سبب الرفض وهو بيكتب */
  var PV = '#f_video,#mf_vu,#vf_u,#mb_u,#upU,[data-shrprev]', pvT = 0;
  function pvDraw(inp) {
    var v = String(inp.value || '').trim(), box = inp.__shrPv;
    if (!box) { box = inp.__shrPv = document.createElement('div'); box.className = 'shrNt'; box.style.cssText = 'margin:6px 0;max-width:420px'; inp.parentNode.insertBefore(box, inp.nextSibling); }
    if (!v) { box.innerHTML = ''; return; }
    var r = validate(v);
    if (!r.ok) { box.innerHTML = '<span style="color:#c0392b">' + esc(r.why) + '</span>'; return; }
    box.innerHTML = '<div style="margin-bottom:4px">✔ ' + esc(r.p || 'فيديو') + '</div>' + (html(v, { title: 'معاينة', cover: false }) || '');
    scan(box);
  }
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.matches || !t.matches(PV)) return;
    clearTimeout(pvT); pvT = setTimeout(function () { try { pvDraw(t); } catch (x) {} }, 400);
  }, true);
  /* ctrl: يضيف زراري التشغيل/الصوت لفيديو خلفية موجود أصلًا في الصفحة (بدون ما نغيّر مصدره) */
  function ctrl(v) {
    if (!v || v.__shrC || !v.parentNode) return; v.__shrC = 1; css();
    var w = document.createElement('span'); w.className = 'shrV'; w.setAttribute('data-shrv', '1'); v.parentNode.insertBefore(w, v); w.appendChild(v);
    var b = document.createElement('span'); b.className = 'shrB'; b.innerHTML = '<button type="button" data-shrv-pp="1" aria-label="تشغيل / إيقاف">' + (v.paused ? '▶' : '⏸') + '</button><button type="button" data-shrv-mu="1" aria-label="الصوت">' + (v.muted ? '🔇' : '🔊') + '</button>'; w.appendChild(b);
  }
  /* Z.10.29.16 (ش-178): فيديو خلفية صامت متكرر: مباشر أو يوتيوب. غير كده بيرجّع '' (مش مناسب كخلفية) */
  function bg(u) {
    var p = parse(u); if (!p) return '';
    if (p.k === 'video') return '<video muted loop autoplay playsinline preload="auto" src="' + esc(p.src) + '" style="width:100%;height:100%;object-fit:cover"></video>';
    if (p.k === 'iframe' && /youtube-nocookie\.com\/embed\//.test(p.src)) { var m = /embed\/([A-Za-z0-9_-]{11})/.exec(p.src); if (!m) return ''; return '<iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '?autoplay=1&mute=1&loop=1&playlist=' + m[1] + '&controls=0&playsinline=1&rel=0&modestbranding=1" allow="autoplay" tabindex="-1" aria-hidden="true" style="position:absolute;top:50%;left:50%;width:177.78vh;min-width:100%;height:56.25vw;min-height:100%;transform:translate(-50%,-50%);border:0;pointer-events:none"></iframe>'; }
    return '';
  }
  window.ShrEmbed = { bg: bg, parse: parse, validate: validate, check: check, html: html, play: play, mount: mount, ctrl: ctrl, hint: HINT, esc: esc, ver: 'Z.10.29.16' };
})();
