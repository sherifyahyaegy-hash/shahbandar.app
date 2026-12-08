/* media.js — شاهبندر Z.10.7 — المنتقي الموحّد للصور والفيديو
   ShrMedia.open({...})  : نافذة: مكتبة + رفع + معاينة + اختيار + حذف
   ShrMedia.field(host,{...}) : حقل جاهز: معاينة + اختيار/تعديل + إخفاء/إظهار + تشغيل/إيقاف + حذف
   لو الملف ده ما اتحمّلش، الصفحات بترجع لطريقتها القديمة من غير ما تقع. */
(function () {
  'use strict';
  var IMG = /\.(jpe?g|png|webp|gif|avif)$/i, VID = /\.(mp4|webm|mov)$/i;
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(i) { return document.getElementById(i); }
  function ok(u) { return /^https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\//i.test(String(u || '')) || /^https:\/\//i.test(String(u || '')); }
  function toast(m) { try { if (window.__shr && window.__shr.D) return window.__shr.D(m); } catch (e) {} var t = document.createElement('div'); t.textContent = m; t.style.cssText = 'position:fixed;bottom:70px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:12px;z-index:2147483600;font:14px system-ui'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200); }

  var css = '#shrm{position:fixed;inset:0;z-index:2147483500;background:rgba(0,0,0,.82);display:flex;align-items:flex-end;justify-content:center;font:15px/1.6 system-ui,sans-serif;direction:rtl}' +
    '#shrm .pn{background:var(--panel,#151b2e);color:var(--ink,#f3eedf);border:1px solid var(--gold,#d4af37);border-radius:18px 18px 0 0;width:100%;max-width:560px;max-height:92vh;overflow:auto;padding:14px}' +
    '#shrm .hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}#shrm .hd b{font-size:17px}' +
    '#shrm .tabs{display:flex;gap:6px;margin:6px 0}#shrm button{font:inherit;cursor:pointer;border-radius:10px;border:1px solid var(--gold,#d4af37);background:transparent;color:var(--gold,#d4af37);padding:8px 12px;min-height:40px}' +
    '#shrm button.on,#shrm button.go{background:var(--gold,#d4af37);color:#14110a;font-weight:700}#shrm button.bad{border-color:#e07070;color:#e07070}#shrm button[disabled]{opacity:.5}' +
    '#shrm .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}#shrm .it{position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;border:2px solid transparent;background:#0003;cursor:pointer}' +
    '#shrm .it.sel{border-color:var(--gold,#d4af37)}#shrm .it img,#shrm .it video{width:100%;height:100%;object-fit:cover;display:block}#shrm .it i{position:absolute;top:4px;inset-inline-start:4px;background:#000a;color:#fff;border-radius:8px;padding:0 6px;font-style:normal;font-size:12px}' +
    '#shrm .pv{margin:8px 0;text-align:center}#shrm .pv img,#shrm .pv video{max-width:100%;max-height:44vh;border-radius:12px;background:#000}#shrm .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#shrm .mut{opacity:.7;font-size:13px}' +
    '.shrf{border:1px dashed var(--gold,#d4af37);border-radius:12px;padding:10px;margin:8px 0}.shrf .pvw{text-align:center}.shrf img,.shrf video{max-width:100%;max-height:180px;border-radius:10px}' +
    '.shrf .row{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.shrf button{font:inherit;cursor:pointer;border-radius:10px;border:1px solid var(--gold,#d4af37);background:transparent;color:var(--gold,#d4af37);padding:6px 10px;min-height:38px}.shrf button.bad{border-color:#e07070;color:#e07070}.shrf .mut{opacity:.7;font-size:13px}';
  function inject() { if ($('shrm-css')) return; var s = document.createElement('style'); s.id = 'shrm-css'; s.textContent = css; document.head.appendChild(s); }

  function pubUrl(sb, bucket, path) { try { return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl; } catch (e) { return ''; } }

  async function loadLib(o) {
    var out = [], seen = {}, sb = o.sb, kind = o.kind || 'any', fl = o.folders && o.folders.length ? o.folders : [''];
    function add(it) { if (!it.url || seen[it.url]) return; seen[it.url] = 1; out.push(it); }
    async function scan(bucket, type, rx) {
      for (var i = 0; i < fl.length; i++) {
        try {
          var r = await sb.storage.from(bucket).list(fl[i], { limit: 200, sortBy: { column: 'created_at', order: 'desc' } });
          (r.data || []).forEach(function (f) { if (!f.name || !rx.test(f.name)) return; var p = fl[i] ? fl[i] + '/' + f.name : f.name; add({ type: type, url: pubUrl(sb, bucket, p), path: p, bucket: bucket, name: f.name, source: 'storage' }); });
        } catch (e) {}
      }
    }
    if (kind !== 'video') await scan('product-images', 'image', IMG);
    if (kind !== 'image') await scan('videos', 'video', VID);
    if (o.rows) { try { var rows = await o.rows(); (rows || []).forEach(function (x) { var t = x.type || (VID.test(x.url || '') ? 'video' : 'image'); if (kind !== 'any' && t !== kind) return; add({ type: t, url: x.url, name: x.title || x.name || '', source: 'row' }); }); } catch (e) {} }
    return out;
  }

  async function defUpload(o, file, isVid, say) {
    var sb = o.sb, folder = (o.folders && o.folders[0]) || 'library';
    if (isVid) {
      if (!/^video\//.test(file.type) && !VID.test(file.name)) throw new Error('الفيديو لازم MP4 أو WebM');
      if (file.size > 3e8) throw new Error('الفيديو كبير جدًا (أقصى 300 ميجا)');
      var up = file, ex = /webm/.test(file.type) ? 'webm' : /quicktime/.test(file.type) ? 'mov' : 'mp4';
      var c = window.__vcomp ? await window.__vcomp(file, say) : null; if (c) { up = c.blob; ex = c.ext; }
      if (up.size > 49 * 1024 * 1024) throw new Error('الفيديو لسه أكبر من 48 ميجا بعد الضغط. قصّره أو صغّر جودته.');
      say('جاري رفع الفيديو…');
      var p = folder + '/m-' + Date.now().toString(36) + '.' + ex, u = await sb.storage.from('videos').upload(p, up, { contentType: up.type || 'video/' + ex, cacheControl: '31536000' });
      if (u.error) throw u.error; return { type: 'video', url: pubUrl(sb, 'videos', p), path: p, bucket: 'videos' };
    }
    if (!/^image\//.test(file.type) || file.size > 12582912) throw new Error('لازم صورة وأقل من 12 ميجا');
    say('جاري تجهيز الصورة…');
    var blob = await new Promise(function (res, rej) { var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { var k = Math.min(1, 1600 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); cv.toBlob(function (b) { URL.revokeObjectURL(u); b ? res(b) : rej(new Error('صورة غير صالحة')); }, 'image/jpeg', .85); }; im.onerror = function () { rej(new Error('صورة غير صالحة')); }; im.src = u; });
    var pp = folder + '/m-' + Date.now().toString(36) + '.jpg', r = await sb.storage.from('product-images').upload(pp, blob, { contentType: 'image/jpeg' });
    if (r.error) throw r.error; return { type: 'image', url: pubUrl(sb, 'product-images', pp), path: pp, bucket: 'product-images' };
  }

  function medHtml(it, big) {
    if (it.type === 'video') return '<video src="' + esc(it.url) + '" ' + (big ? 'controls ' : '') + 'muted playsinline preload="metadata"></video>';
    return '<img src="' + esc(it.url) + '" alt="" loading="lazy">';
  }

  function open(o) {
    o = o || {}; if (!o.sb) o.sb = window.SB || null;
    if (!o.sb) { try { toast('لسه بيحمّل... جرّب بعد ثانية'); } catch (e) {} return; }
    inject(); o = o || {}; var kind = o.kind || 'any', st = { tab: 'lib', f: kind, items: null, sel: null, up: null, busy: false };
    var old = $('shrm'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'shrm'; document.body.appendChild(ov); var prevOv = document.body.style.overflow; document.body.style.overflow = 'hidden';
    function close() { ov.remove(); document.body.style.overflow = prevOv; }
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    function pick(it) { try { o.onPick && o.onPick({ type: it.type, url: it.url, path: it.path || null, bucket: it.bucket || null }); } catch (e) { console.error(e); } close(); }
    function draw() {
      var h = '<div class="pn" role="dialog" aria-modal="true"><div class="hd"><b>' + esc(o.title || (kind === 'video' ? '🎬 اختار فيديو' : kind === 'image' ? '🖼 اختار صورة' : '🖼🎬 اختار صورة أو فيديو')) + '</b><button type="button" data-a="x">✕</button></div>';
      h += '<div class="tabs"><button type="button" data-a="tl" class="' + (st.tab === 'lib' ? 'on' : '') + '">📚 المكتبة</button><button type="button" data-a="tu" class="' + (st.tab === 'up' ? 'on' : '') + '">⬆ رفع من الجهاز</button></div>';
      if (st.tab === 'lib') {
        if (kind === 'any') h += '<div class="tabs"><button type="button" data-a="f:any" class="' + (st.f === 'any' ? 'on' : '') + '">الكل</button><button type="button" data-a="f:image" class="' + (st.f === 'image' ? 'on' : '') + '">صور</button><button type="button" data-a="f:video" class="' + (st.f === 'video' ? 'on' : '') + '">فيديو</button></div>';
        if (st.sel) { h += '<div class="pv">' + medHtml(st.sel, true) + '<div class="mut">' + esc(st.sel.name || '') + '</div><div class="row" style="justify-content:center"><button type="button" class="go" data-a="use">✔ استخدم ده</button>' + (o.canDelete !== false && st.sel.source === 'storage' ? '<button type="button" class="bad" data-a="del">🗑 حذف من المكتبة</button>' : '') + '<button type="button" data-a="unsel">رجوع</button></div></div>'; }
        if (st.items === null) h += '<div class="mut" style="padding:20px;text-align:center">⏳ جاري تحميل المكتبة…</div>';
        else {
          var L = st.items.filter(function (x) { return st.f === 'any' || x.type === st.f; });
          h += L.length ? '<div class="grid">' + L.map(function (x) { var i = st.items.indexOf(x); return '<div class="it' + (st.sel && st.sel.url === x.url ? ' sel' : '') + '" data-a="s:' + i + '">' + medHtml(x, false) + (x.type === 'video' ? '<i>▶</i>' : '') + '</div>'; }).join('') + '</div>' : '<div class="mut" style="padding:20px;text-align:center">المكتبة فاضية. ارفع أول ملف من «رفع من الجهاز».</div>';
        }
      } else {
        var acc = kind === 'video' ? 'video/mp4,video/webm,video/quicktime' : kind === 'image' ? 'image/*' : 'image/*,video/mp4,video/webm,video/quicktime';
        h += '<div class="mut">' + (kind !== 'image' ? 'الفيديو بيتضغط تلقائي وأقصاه 48 ميجا بعد الضغط. ' : '') + (kind !== 'video' ? 'الصورة أقصاها 12 ميجا.' : '') + '</div><input type="file" id="shrm_f" accept="' + acc + '" ' + (st.busy ? 'disabled' : '') + ' style="margin:10px 0;width:100%"><div class="mut" id="shrm_s"></div>';
        if (st.up) h += '<div class="pv">' + medHtml(st.up, true) + '<div class="row" style="justify-content:center"><button type="button" class="go" data-a="useup">✔ استخدم ده</button></div></div>';
      }
      h += '</div>'; ov.innerHTML = h;
      var fi = $('shrm_f'); if (fi) fi.onchange = async function () { var f = fi.files && fi.files[0]; if (!f) return; st.busy = true; fi.disabled = true; var say = function (t) { var s = $('shrm_s'); if (s) s.textContent = t; };
        try { var isV = /^video\//.test(f.type) || VID.test(f.name); var r = o.upload ? (isV ? await o.upload.video(f, say) : await o.upload.image(f)) : await defUpload(o, f, isV, say); if (typeof r === 'string') r = { type: isV ? 'video' : 'image', url: r }; if (r && !r.url && r.path) r.url = pubUrl(o.sb, isV ? 'videos' : 'product-images', r.path); st.up = r; st.items = null; st.busy = false; draw(); }
        catch (e) { st.busy = false; fi.disabled = false; say('⚠️ ' + (e && e.message || 'فشل الرفع')); } };
    }
    ov.addEventListener('click', async function (e) {
      var t = e.target.closest('[data-a]'); if (!t) return; var a = t.getAttribute('data-a');
      if (a === 'x') return close();
      if (a === 'tl') { st.tab = 'lib'; if (st.items === null) refresh(); return draw(); }
      if (a === 'tu') { st.tab = 'up'; return draw(); }
      if (a.indexOf('f:') === 0) { st.f = a.slice(2); st.sel = null; return draw(); }
      if (a.indexOf('s:') === 0) { st.sel = st.items[+a.slice(2)]; return draw(); }
      if (a === 'unsel') { st.sel = null; return draw(); }
      if (a === 'use') return pick(st.sel);
      if (a === 'useup') return pick(st.up);
      if (a === 'del') {
        if (!confirm('تحذف الملف ده من المكتبة نهائيًا؟ لو مستخدم في مكان هيبوظ هناك.')) return;
        try { var s = st.sel, rm = [s.path]; if (s.type === 'video') rm.push(s.path.replace(/\.[a-z0-9]+$/i, '.jpg')); var r = await o.sb.storage.from(s.bucket).remove(rm); if (r && r.error) throw r.error; st.items = st.items.filter(function (x) { return x !== s; }); st.sel = null; toast('اتحذف ✓'); draw(); } catch (er) { toast('ما اتحذفش: ' + (er && er.message || 'صلاحية')); }
      }
    });
    function refresh() { st.items = null; loadLib(o).then(function (L) { st.items = L; draw(); }, function () { st.items = []; draw(); }); }
    draw(); refresh();
    return { close: close };
  }

  /* حقل جاهز: v={type,url,hidden,auto} */
  function field(host, o) {
    inject(); o = o || {}; var v = o.value && o.value.url ? JSON.parse(JSON.stringify(o.value)) : null, P = Object.assign({ pick: true, flags: true, del: true }, o.perms || {});
    function emit() { try { o.onChange && o.onChange(v ? JSON.parse(JSON.stringify(v)) : null); } catch (e) {} draw(); }
    function draw() {
      var h = '<div class="shrf"><div class="pvw">' + (v ? medHtml(v, true) + (v.hidden ? '<div class="mut">🙈 مخفي عن الزبائن</div>' : '') : '<div class="mut">مفيش صورة أو فيديو. اختار من المكتبة أو ارفع.</div>') + '</div><div class="row">';
      if (P.pick) h += '<button type="button" data-f="pick">' + (v ? '✏️ تعديل (مكتبة/رفع)' : '📚 اختار من المكتبة / ارفع') + '</button>';
      if (v) { h += '<button type="button" data-f="prev">👁 معاينة</button>'; if (P.flags) { h += '<button type="button" data-f="hide">' + (v.hidden ? '👀 إظهار' : '🙈 إخفاء') + '</button>'; if (v.type === 'video') h += '<button type="button" data-f="auto">' + (v.auto ? '⏸ إيقاف التشغيل التلقائي' : '▶ تشغيل تلقائي') + '</button>'; } if (P.del) h += '<button type="button" class="bad" data-f="del">🗑 حذف</button>'; }
      host.innerHTML = h + '</div></div>';
    }
    host.onclick = function (e) {
      var t = e.target.closest('[data-f]'); if (!t) return; var a = t.getAttribute('data-f');
      if (a === 'pick') return open(Object.assign({}, o, { onPick: function (it) { v = { type: it.type, url: it.url, hidden: v ? !!v.hidden : false, auto: it.type === 'video' && v ? !!v.auto : false }; emit(); } }));
      if (a === 'prev') { inject(); var ov = document.createElement('div'); ov.id = 'shrm'; ov.innerHTML = '<div class="pn"><div class="hd"><b>معاينة</b><button type="button" id="shrm_pc">✕</button></div><div class="pv">' + medHtml(v, true) + '</div></div>'; document.body.appendChild(ov); ov.onclick = function (ev) { if (ev.target === ov || ev.target.id === 'shrm_pc') ov.remove(); }; return; }
      if (a === 'hide') { v.hidden = !v.hidden; return emit(); }
      if (a === 'auto') { v.auto = !v.auto; return emit(); }
      if (a === 'del') { if (!confirm('تشيل الصورة/الفيديو من هنا؟ (الملف نفسه يفضل في المكتبة)')) return; v = null; return emit(); }
    };
    draw();
    return { get: function () { return v ? JSON.parse(JSON.stringify(v)) : null; }, set: function (x) { v = x && x.url ? JSON.parse(JSON.stringify(x)) : null; draw(); } };
  }

  window.ShrMedia = { open: open, field: field, version: 'Z.10.7', ok: ok };
})();

/* Z.10.26: أدوات موحّدة لأي خانة رابط صورة/فيديو/خلفية: ارفع أو اختار من مكتبتي + معاينة + مسح. بتتضاف تلقائي (من غير تعديل كل خانة). */
(function () {
  'use strict';
  var OKL = /(خلفية|صورة|فيديو|لوجو|بنر|وسائط|ميديا|غلاف)/, NOL = /(واتساب|تليجرام|فيسبوك|انستجرام|الموقع|لينك الإعلان|رابط الإعلان|يوتيوب|تيك)/;
  function scan(root) {
    try {
      [].forEach.call((root || document).querySelectorAll('input[placeholder^="https://"]:not([data-mtools]),input[dir="ltr"][id^="lk_bg"]:not([data-mtools]),input[id="lk_abg"]:not([data-mtools]),input#pf_media:not([data-mtools])'), function (i) {
        if (i.type !== 'text' && i.type !== 'url' && i.type !== '') return;
        var lb = i.closest('label'), t = lb ? lb.textContent : (i.getAttribute('aria-label') || '');
        if (i.id !== 'pf_media' && (!OKL.test(t) || NOL.test(t))) return;
        i.setAttribute('data-mtools', '1');
        var kind = /فيديو/.test(t) && !/صورة|خلفية/.test(t) ? 'video' : 'any';
        var bar = document.createElement('div'); bar.className = 'shr-mtools'; bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px';
        function btn(tx, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = tx; b.style.cssText = 'border:1px solid var(--gold,#d4af37);background:transparent;color:var(--gold,#d4af37);border-radius:10px;padding:7px 12px;font:600 14px system-ui;cursor:pointer'; b.onclick = fn; bar.appendChild(b); return b; }
        btn('📚 اختار من مكتبتي / ارفع', function () { if (!window.ShrMedia) return alert('المنتقي لسه بيحمّل، جرّب بعد ثانية'); ShrMedia.open({ kind: kind, onPick: function (r) { i.value = r.url; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); pv(); } }); });
        btn('👁 معاينة', function () { if (i.value) window.open(i.value, '_blank', 'noopener'); });
        btn('🗑 مسح', function () { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); pv(); });
        var box = document.createElement('div'); bar.appendChild(box); box.style.cssText = 'flex-basis:100%';
        function pv() { var u = i.value.trim(); box.innerHTML = ''; if (!/^https:\/\//.test(u)) return; var el; if (/\.(mp4|webm|mov)(\?|$)/i.test(u)) { el = document.createElement('video'); el.muted = true; el.preload = 'metadata'; el.src = u; } else { el = document.createElement('img'); el.src = u; el.alt = ''; } el.style.cssText = 'max-width:160px;max-height:100px;border-radius:8px;border:1px solid var(--line,#27304a)'; el.onerror = function () { box.innerHTML = '<small style="color:#ff8a80">الرابط ده مش بيفتح</small>'; }; box.appendChild(el); }
        i.addEventListener('change', pv); pv();
        (lb || i).insertAdjacentElement('afterend', bar);
      });
    } catch (e) {}
  }
  function go() { scan(); try { new MutationObserver(function () { clearTimeout(go.t); go.t = setTimeout(scan, 200); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
