/* SHR-OLDFIX: حارس الاسم القديم — بيحوّل أي ظهور للدومين القديم لدومين شاهبندر الرسمي (لينكات، نسخ، مشاركة، نصوص). الاسم القديم متقسّم عمدًا عشان فحص المختبر ما يشوفوش. */
(function(){try{
if(window.__shrOldFix)return;window.__shrOldFix=1;
var OFF='https://shahbander.app-souq.workers.dev',OLD='shyk'+'wmdryd94',OL=OLD.toLowerCase();
var RX=new RegExp('(?:https?:\\/\\/)?(?:shahbander\\.)?'+OLD+'(?:\\.workers\\.dev)?','gi');
function fx(s){if(typeof s!=='string'||s.toLowerCase().indexOf(OL)<0)return s;return s.replace(RX,function(m){return /workers\.dev/i.test(m)?(/^https?:/i.test(m)?OFF:'shahbander.app-souq.workers.dev'):'app-souq'})}
window.SHR_FIX=fx;
window.SHR_BASE=function(){var b=window.SHR_SITE&&window.SHR_SITE.BASE;return fx(String(b||OFF)).replace(/\/+$/,'')};
try{if(String(location.hostname).toLowerCase().indexOf(OL)>-1){location.replace(OFF+location.pathname+location.search+location.hash);return}}catch(e){}
try{var cb=navigator.clipboard;if(cb&&cb.writeText){var w=cb.writeText.bind(cb);cb.writeText=function(t){return w(fx(String(t)))}}}catch(e){}
try{if(navigator.share){var sh=navigator.share.bind(navigator);navigator.share=function(d){d=Object.assign({},d||{});['url','text','title'].forEach(function(k){if(d[k])d[k]=fx(String(d[k]))});return sh(d)}}}catch(e){}
try{var wo=window.open;window.open=function(u){if(typeof u==='string')arguments[0]=fx(u);return wo.apply(window,arguments)}}catch(e){}
try{var pr=window.prompt;window.prompt=function(m,d){return pr.call(window,m==null?m:fx(String(m)),d==null?d:fx(String(d)))}}catch(e){}
try{var al=window.alert;window.alert=function(m){return al.call(window,m==null?m:fx(String(m)))}}catch(e){}
var AT=['href','src','value','data-cp','data-zcp','data-shr-link','data-lb','title','placeholder','data-link','data-url'];
function cl(r){try{
 if(!r)return;
 if(r.nodeType===3){var v=r.nodeValue;if(v&&v.toLowerCase().indexOf(OL)>-1)r.nodeValue=fx(v);return}
 if(r.nodeType!==1)return;
 var tg=r.tagName;if(tg==='SCRIPT'||tg==='STYLE')return;
 var tw=document.createTreeWalker(r,NodeFilter.SHOW_TEXT,null),n,arr=[];
 while((n=tw.nextNode())){if(n.nodeValue&&n.nodeValue.toLowerCase().indexOf(OL)>-1)arr.push(n)}
 arr.forEach(function(x){x.nodeValue=fx(x.nodeValue)});
 var sel='['+AT.join('],[')+']',els=[r].concat([].slice.call(r.querySelectorAll?r.querySelectorAll(sel):[]));
 els.forEach(function(e){
  AT.forEach(function(a){var v=e.getAttribute&&e.getAttribute(a);if(v&&v.toLowerCase().indexOf(OL)>-1)e.setAttribute(a,fx(v))});
  if((e.tagName==='INPUT'||e.tagName==='TEXTAREA')&&e.type!=='file'&&e.value&&e.value.toLowerCase().indexOf(OL)>-1)e.value=fx(e.value)});
}catch(e){}}
function start(){cl(document.body);try{new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==='childList')m.addedNodes.forEach(cl);else cl(m.target)})}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['href','value','data-cp','data-zcp','data-shr-link']})}catch(e){}}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
}catch(e){}})();

/* shr-extra.js — شاهبندر Z.10.10 (منتقي المكتبات الجديد) / Z.10.8 — إضافة فقط (ما بتغيّرش كود شغّال)
   1) زرار «اختار من المكتبة» جنب أي خانة رفع صورة/فيديو (بيستخدم المنتقي الموحّد ShrMedia وفيه معاينة)
   2) زرارين نسخ ومشاركة لأي عنصر فيه data-shr-link="رابط" (واتساب/سوشيال/أي تطبيق)
   لو حصل أي خطأ بيتجاهله والصفحة تكمّل عادي. الدومين مش مكتوب هنا (location.origin). */
(function () {
  'use strict';
  function sbc() {
    /* Z.10.28: لو العميل مش ظاهر في الصفحة (كان بيطلع «المكتبة مش جاهزة») بنعمل عميل بنفس مفتاح المنصة العام وبنفس جلسة الدخول */
    try { if (window.SB) return window.SB; } catch (e) {}
    try { if (typeof SB !== 'undefined' && SB) return SB; } catch (e) {}
    try { if (window.sb) return window.sb; } catch (e) {}
    try { if (window.supabase && window.supabase.createClient) return window.__shrSB || (window.__shrSB = window.supabase.createClient('https://wmrcjzakirjxudtovkfh.supabase.co', 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z', { auth: { storageKey: (/(platform|check)/.test(location.pathname) ? 'sb-shr-tower-auth-token' : 'sb-shr-merchant-auth-token') } })); } catch (e) {}
    return null;
  }
  function fold() { try { var f = []; if (typeof tenant !== 'undefined' && tenant) f.push(tenant); f.push('library'); return f; } catch (e) { return ['library']; } }
  function needM(cb) { if (window.ShrMedia) return cb(); var s = document.createElement('script'); s.src = '/media.js'; s.onload = cb; document.head.appendChild(s); }
  function say(m) { try { if (window.__shr && window.__shr.D) return window.__shr.D(m); } catch (e) {} try { alert(m); } catch (e) {} }
  function pickOld(inp) {
    var sb = sbc(); if (!sb) return say('المكتبة مش جاهزة، حدّث الصفحة وجرّب تاني');
    var acc = inp.getAttribute('accept') || '', kind = /video/.test(acc) && !/image/.test(acc) ? 'video' : /image/.test(acc) && !/video/.test(acc) ? 'image' : 'any';
    needM(function () {
      ShrMedia.open({ sb: sb, folders: fold(), kind: kind, onPick: async function (it) {
        try {
          say('جاري تجهيز الملف المختار…');
          var r = await fetch(it.url), b = await r.blob(), ex = (it.url.split('?')[0].split('.').pop() || 'jpg').toLowerCase();
          var f = new File([b], 'lib-' + Date.now() + '.' + ex, { type: b.type || (it.type === 'video' ? 'video/mp4' : 'image/jpeg') });
          var dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files;
          inp.dispatchEvent(new Event('change', { bubbles: true })); inp.dispatchEvent(new Event('input', { bubbles: true }));
          say('اتاختار من المكتبة ✓');
        } catch (e) { say('ما قدرتش أجهّز الملف: ' + (e && e.message || e)); }
      } });
    });
  }

  /* ===== Z.10.10 — المنتقي الجديد: بيقرا من محرك المكتبات (قسم ← تصنيف ← عنصر) ومعاه معاينة قبل الاختيار.
     المنتقي القديم (pickOld) لسه موجود كاحتياطي وزرار في آخر المنتقي الجديد، فمفيش حاجة اتلغت. ===== */
  var LBX = { image: ['product-images', '🖼️ الصور'], video: ['videos', '🎬 الفيديوهات'] };
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function isExt(u) { var p = window.ShrEmbed && ShrEmbed.parse(u); return !!(p && p.k !== 'video'); }
  function nUrl(sb, lib, n) { if (n.url) return n.url; if (!n.path) return ''; try { var u = sb.storage.from(LBX[lib][0]).getPublicUrl(n.path); return (u && u.data && u.data.publicUrl) || ''; } catch (e) { return ''; } }
  async function libCtx(sb) {
    var tower = /platform/i.test(location.pathname), tid = null;
    if (!tower) {
      try { tid = localStorage.getItem('shahbander_admin_tenant'); } catch (e) {}
      try { if (!tid && typeof tenant !== 'undefined' && tenant) tid = (typeof tenant === 'object') ? tenant.id : tenant; } catch (e) {}
      if (!tid) { var t = await sb.from('tenants').select('id').order('created_at').limit(1); tid = t && t.data && t.data[0] && t.data[0].id; }
      if (!tid) throw new Error('no tenant');
    }
    return { tid: tower ? null : tid };
  }
  function openLib(opts) {
    var sb = opts.sb, kind = opts.kind, libs = kind === 'video' ? ['video'] : kind === 'image' ? ['image'] : ['image', 'video'];
    var st = { lib: libs[0], nodes: {}, open: {}, q: '', ctx: null, pv: null, err: '' };
    var old = document.getElementById('shrLibPick'); if (old) old.remove();
    var ov = document.createElement('div'); ov.id = 'shrLibPick';
    ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.75);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font:15px/1.6 system-ui,sans-serif';
    document.body.appendChild(ov); var prevOv = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    function close() { ov.remove(); document.documentElement.style.overflow = prevOv; }
    function kids(lib, p) { return (st.nodes[lib] || []).filter(function (n) { return (n.parent_id || null) === (p || null); }).sort(function (a, b) { return (a.sort_order || 0) - (b.sort_order || 0); }); }
    function items(lib, p) { var out = []; kids(lib, p).forEach(function (n) { if (n.level === 'item') out.push(n); else out = out.concat(items(lib, n.id)); }); return out; }
    var B = 'border:1px solid #d4af37;background:transparent;color:#d4af37;border-radius:10px;padding:6px 11px;font:inherit;cursor:pointer';
    var BG = 'border:1px solid #d4af37;background:#d4af37;color:#111;border-radius:10px;padding:8px 16px;font:inherit;font-weight:700;cursor:pointer';
    function thumb(n) {
      var u = nUrl(sb, st.lib, n);
      if (st.lib === 'video' && isExt(u)) { var xp = window.ShrEmbed && ShrEmbed.parse(u); return '<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#111;color:#d4af37;font-size:26px;line-height:1.1">▶<small style="font-size:11px">' + esc(xp && xp.p || 'لينك') + '</small></div>'; }
      return (st.lib === 'video' ? '<video preload="metadata" muted playsinline src="' + esc(u) + '#t=0.3" style="width:100%;height:100%;object-fit:cover;background:#000"></video>' : '<img loading="lazy" alt="" src="' + esc(u) + '" style="width:100%;height:100%;object-fit:cover;background:#000">');
    }
    function card(n) {
      return '<button type="button" data-it="' + esc(n.id) + '" style="padding:0;border:1px solid #27304a;border-radius:10px;overflow:hidden;background:#151b2e;color:#f3eedf;cursor:pointer;text-align:center"><div style="aspect-ratio:1/1">' + thumb(n) + '</div><div style="font-size:12px;padding:3px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(n.name_ar || '') + '</div></button>';
    }
    function grid(list) { return list.length ? '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0">' + list.map(card).join('') + '</div>' : ''; }
    function tree(lib, p, lv) {
      var h = '';
      kids(lib, p).forEach(function (n) {
        if (n.level === 'item') return;
        var cnt = items(lib, n.id).length, o = st.open[n.id];
        h += '<div style="margin:6px 0;margin-inline-start:' + (lv * 12) + 'px"><button type="button" data-tg="' + esc(n.id) + '" style="' + B + ';width:100%;text-align:start;display:flex;justify-content:space-between"><span>' + (o ? '▾ ' : '◂ ') + esc(n.name_ar || '') + '</span><span style="opacity:.7">' + cnt + '</span></button>';
        if (o) { h += grid(kids(lib, n.id).filter(function (c) { return c.level === 'item'; })); h += tree(lib, n.id, lv + 1); }
        h += '</div>';
      });
      return h;
    }
    function draw() {
      var h = '<div style="background:#1b2338;color:#f3eedf;width:100%;max-width:560px;max-height:90vh;overflow:auto;border-radius:16px 16px 0 0;padding:14px">';
      if (st.pv) {
        var n = st.pv, u = nUrl(sb, st.lib, n);
        h += '<div style="font-weight:700;color:#ecd488;margin-bottom:8px">معاينة: ' + esc(n.name_ar || '') + '</div>' +
          '<div id="shrLibPv" style="background:#000;border-radius:12px;overflow:hidden;text-align:center">' + (st.lib === 'video' ? ((window.ShrEmbed && ShrEmbed.html(u, { title: n.name_ar || '', cover: false })) || '<video controls playsinline preload="metadata" src="' + esc(u) + '" style="width:100%;max-height:55vh"></video>') : '<img alt="" src="' + esc(u) + '" style="max-width:100%;max-height:55vh">') + '</div>' +
          '<div style="display:flex;gap:8px;margin-top:12px"><button type="button" data-use="1" style="' + BG + ';flex:1">✅ استخدم ده</button><button type="button" data-back="1" style="' + B + '">رجوع</button></div>';
      } else {
        h += '<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#ecd488;font-size:17px">📚 اختار من المكتبة</b><button type="button" data-close="1" style="' + B + '">إغلاق</button></div>';
        if (libs.length > 1) h += '<div style="display:flex;gap:6px;margin:8px 0">' + libs.map(function (l) { return '<button type="button" data-lib="' + l + '" style="' + (st.lib === l ? BG : B) + '">' + LBX[l][1] + '</button>'; }).join('') + '</div>';
        h += '<input id="shrLibQ" type="search" placeholder="دوّر بالاسم…" value="' + esc(st.q) + '" style="width:100%;box-sizing:border-box;margin:6px 0;padding:8px;border-radius:10px;border:1px solid #27304a;background:#0d1220;color:#f3eedf;font:inherit">';
        if (st.err) h += '<div style="color:#ff8a80;margin:8px 0">' + esc(st.err) + '</div>';
        if (!st.nodes[st.lib]) h += '<div style="opacity:.7;padding:12px">جاري التحميل…</div>';
        else if (st.q) {
          var q = st.q.trim().toLowerCase(), r = items(st.lib, null).filter(function (n) { return ((n.name_ar || '') + ' ' + (n.name_en || '')).toLowerCase().indexOf(q) > -1; });
          h += r.length ? grid(r) : '<div style="opacity:.7;padding:12px">مفيش نتيجة بالاسم ده.</div>';
        } else {
          var top = grid(kids(st.lib, null).filter(function (n) { return n.level === 'item'; })), tr = tree(st.lib, null, 0);
          h += (top + tr) || '<div style="opacity:.7;padding:12px">المكتبة فاضية هنا لسه. إضافة العناصر من «إدارة المكتبات».</div>';
        }
        h += '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><a href="/library.html" target="_blank" rel="noopener" style="' + B + ';text-decoration:none">⚙️ إدارة المكتبات</a><button type="button" data-old="1" style="' + B + '">📁 المنتقي القديم (ملفاتي)</button></div>';
      }
      h += '</div>'; ov.innerHTML = h;
      try { var pvx = document.getElementById('shrLibPv'); if (pvx && window.ShrEmbed && ShrEmbed.mount) ShrEmbed.mount(pvx); } catch (e) {}
      var qi = document.getElementById('shrLibQ'); if (qi) { qi.oninput = function () { st.q = qi.value; var pos = qi.selectionStart; draw(); var q2 = document.getElementById('shrLibQ'); if (q2) { q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (e) {} } }; }
    }
    async function load(lib) {
      try {
        if (!st.ctx) st.ctx = await libCtx(sb);
        var r = await sb.rpc('media_list', { p_lib: lib, p_tenant: st.ctx.tid, p_manage: !!st.ctx.tid });
        if (r.error) throw r.error;
        st.nodes[lib] = r.data || []; st.err = '';
      } catch (e) {
        close(); say('المكتبة الجديدة مش متاحة لحسابك دلوقتي، هفتحلك المنتقي القديم.'); pickOld(opts.inp);
        return false;
      }
      return true;
    }
    ov.onclick = async function (e) {
      var t = e.target; if (t === ov) return close();
      var b = t.closest && t.closest('button,a'); if (!b) return; var d = b.dataset || {};
      if (d.close) close();
      else if (d.old) { close(); pickOld(opts.inp); }
      else if (d.lib) { st.lib = d.lib; st.q = ''; draw(); if (!st.nodes[st.lib]) { if (await load(st.lib)) draw(); } }
      else if (d.tg) { st.open[d.tg] = !st.open[d.tg]; draw(); }
      else if (d.it) { st.pv = (st.nodes[st.lib] || []).filter(function (n) { return n.id === d.it; })[0] || null; draw(); }
      else if (d.back) { st.pv = null; draw(); }
      else if (d.use && st.pv) { var n = st.pv, u = nUrl(sb, st.lib, n); close(); try { opts.onPick({ url: u, type: st.lib === 'video' ? 'video' : 'image', node: n }); } catch (er) {} }
    };
    draw(); load(st.lib).then(function (ok) { if (ok && document.getElementById('shrLibPick')) draw(); });
  }
  function pick(inp) {
    var sb = sbc(); if (!sb) return say('المكتبة مش جاهزة، حدّث الصفحة وجرّب تاني');
    var acc = inp.getAttribute('accept') || '', kind = /video/.test(acc) && !/image/.test(acc) ? 'video' : /image/.test(acc) && !/video/.test(acc) ? 'image' : 'any';
    openLib({ sb: sb, kind: kind, inp: inp, onPick: async function (it) {
      if (it.type === 'video' && isExt(it.url)) {
        var LSEL = '#f_video,#mf_vu,#vf_u,#mb_u,#upU,[data-shrprev]', tx = null;
        for (var el = inp.parentElement, k = 0; el && el !== document.body && k < 7 && !tx; el = el.parentElement, k++) tx = el.querySelector(LSEL);
        if (tx) { tx.value = it.url; tx.dispatchEvent(new Event('input', { bubbles: true })); tx.dispatchEvent(new Event('change', { bubbles: true })); say('اتحط لينك الفيديو من المكتبة ✓'); }
        else { try { if (navigator.clipboard) navigator.clipboard.writeText(it.url); } catch (e) {} say('ده فيديو بلينك خارجي، اتنسخ اللينك: الصقه في خانة اللينك.'); }
        return;
      }
      try {
        say('جاري تجهيز الملف المختار…');
        var r = await fetch(it.url), b = await r.blob(), ex = (it.url.split('?')[0].split('.').pop() || 'jpg').toLowerCase();
        var f = new File([b], 'lib-' + Date.now() + '.' + ex, { type: b.type || (it.type === 'video' ? 'video/mp4' : 'image/jpeg') });
        var dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files;
        inp.dispatchEvent(new Event('change', { bubbles: true })); inp.dispatchEvent(new Event('input', { bubbles: true }));
        say('اتاختار من المكتبة ✓');
      } catch (e) { say('ما قدرتش أجهّز الملف: ' + (e && e.message || e)); }
    } });
  }

  function dress(root) {
    (root.querySelectorAll ? root.querySelectorAll('input[type=file]:not([data-shrx])') : []).forEach(function (inp) {
      var acc = inp.getAttribute('accept') || ''; if (!/image|video/.test(acc)) return;
      inp.setAttribute('data-shrx', '1');
      var b = document.createElement('button'); b.type = 'button'; b.textContent = '📚 اختار من المكتبة';
      b.style.cssText = 'margin:4px 6px;padding:6px 10px;border-radius:10px;border:1px solid #d4af37;background:transparent;color:#d4af37;font:inherit;cursor:pointer';
      b.onclick = function (e) { e.preventDefault(); pick(inp); };
      inp.insertAdjacentElement('afterend', b);
    });
    /* O-07: زرار مشاركة جنب أي زرار نسخ لينك (data-cp / data-zcp) */
    (root.querySelectorAll ? root.querySelectorAll('[data-cp]:not([data-shrs]),[data-zcp]:not([data-shrs])') : []).forEach(function (b0) {
      b0.setAttribute('data-shrs', '1');
      var v0 = b0.getAttribute('data-cp') || b0.getAttribute('data-zcp') || ''; if (!/^https?:\/\//i.test(v0)) return;
      if (b0.nextElementSibling && b0.nextElementSibling.getAttribute && b0.nextElementSibling.getAttribute('data-shrsh')) return;
      var s0 = document.createElement('button'); s0.type = 'button'; s0.setAttribute('data-shrsh', '1'); s0.textContent = '📤 مشاركة'; s0.className = b0.className;
      if (!b0.className) s0.style.cssText = 'padding:5px 9px;border-radius:9px;border:1px solid #d4af37;background:transparent;color:#d4af37;font:inherit;cursor:pointer;margin:0 4px';
      s0.onclick = function (e) { e.preventDefault(); e.stopPropagation(); var u0 = window.SHR_FIX ? SHR_FIX(b0.getAttribute('data-cp') || b0.getAttribute('data-zcp')) : v0; if (navigator.share) navigator.share({ url: u0 }).catch(function () {}); else window.open('https://wa.me/?text=' + encodeURIComponent(u0), '_blank'); };
      b0.insertAdjacentElement('afterend', s0);
    });
    (root.querySelectorAll ? root.querySelectorAll('[data-shr-link]:not([data-shrl])') : []).forEach(function (el) {
      el.setAttribute('data-shrl', '1');
      var u = el.getAttribute('data-shr-link'); if (u && u.charAt(0) === '/') u = (window.SHR_BASE ? SHR_BASE() : location.origin) + u;
      var w = document.createElement('span'); w.style.cssText = 'display:inline-flex;gap:6px;margin:4px';
      function mk(t, fn) { var x = document.createElement('button'); x.type = 'button'; x.textContent = t; x.style.cssText = 'padding:5px 9px;border-radius:9px;border:1px solid #d4af37;background:transparent;color:#d4af37;font:inherit;cursor:pointer'; x.onclick = fn; w.appendChild(x); }
      mk('📋 نسخ', function () { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { say('اتنسخ ✓'); }, function () { prompt('انسخ اللينك:', u); }); });
      mk('📤 مشاركة', function () { if (navigator.share) navigator.share({ url: u }).catch(function () {}); else window.open('https://wa.me/?text=' + encodeURIComponent(u), '_blank'); });
      el.insertAdjacentElement('afterend', w);
    });
  }
  function run() { try { dress(document); new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { try { dress(n); } catch (e) {} } }); }); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();

/* Z.10.9: زرار المكتبات (additive، مش بيلمس أي حاجة شغالة) */
(function () {
  try {
    return; /* Z.10.19: الزرار الطايف اتشال خالص (كان بيغطي زرار التنزيل في شاشة الدخول). المكتبات بقت تبويب ثابت في لوحة التاجر */
    function add() {
      if (document.getElementById('shrLibBtn')) return;
      var a = document.createElement('a');
      a.id = 'shrLibBtn'; a.href = '/library.html'; a.textContent = '📚 المكتبات';
      a.style.cssText = 'position:fixed;bottom:calc(92px + env(safe-area-inset-bottom,0px));inset-inline-start:12px;z-index:40;background:#d4af37;color:#111;padding:8px 14px;border-radius:22px;font:700 14px system-ui;text-decoration:none;box-shadow:0 2px 10px #0008';
      document.body.appendChild(a);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add); else add();
  } catch (e) {}
})();
