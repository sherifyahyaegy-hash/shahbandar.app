/* shr-linkstats.js — لوحة «أداء اللينكات» للتاجر (admin) وللمسوّق (aff). ش-125.
   التحويل تقديري: طلبات المنتج في الفترة ÷ زيارات لينكه. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function srcLine(o) { var a = []; for (var k in (o || {})) a.push(esc(k) + ' ' + o[k]); return a.join(' · ') || '—'; }
  function modal(html, reload) {
    var o = document.getElementById('shrLsBox'); if (o) o.remove();
    o = document.createElement('div'); o.id = 'shrLsBox';
    o.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9998;display:flex;align-items:center;justify-content:center;padding:12px';
    o.innerHTML = '<div style="background:var(--panel,#fff);color:var(--ink,#111);max-width:460px;width:100%;border-radius:14px;padding:14px;direction:rtl;font-family:inherit;max-height:90vh;overflow:auto">' +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>📊 أداء اللينكات</b><span><select id="shrLsD" style="padding:4px;border-radius:6px"><option value="7">7 أيام</option><option value="30" selected>30 يوم</option><option value="90">90 يوم</option></select> <button id="shrLsX" style="border:0;background:none;color:inherit;font-size:18px;cursor:pointer">✕</button></span></div><div id="shrLsB" style="margin-top:8px;font-size:13px">...</div></div>';
    document.body.appendChild(o);
    document.getElementById('shrLsX').onclick = function () { o.remove(); };
    document.getElementById('shrLsD').onchange = function () { reload(+this.value); };
    reload(30);
  }
  function merchant() {
    var tid = window.__shrTid && window.__shrTid(); if (!tid || !window.SB) return;
    modal('', async function (days) {
      var r = await window.SB.rpc('product_link_stats', { p_tenant: tid, p_days: days }), b = document.getElementById('shrLsB');
      if (r.error || !r.data) { b.textContent = 'مقدرتش أجيب الإحصائيات'; return; }
      var d = r.data, h = '<div>إجمالي الزيارات: <b>' + d.total_visits + '</b> · عمولات مسوّقين: <b>' + d.aff_sales + '</b></div><div style="margin:4px 0 8px;opacity:.8">حسب المصدر: ' + srcLine(d.by_src) + '</div>';
      if (!(d.products || []).length) h += '<div style="opacity:.7">لسه مفيش زيارات من لينكات منتجات. شارك لينك منتج من زر 🔗.</div>';
      else { h += '<table style="width:100%;border-collapse:collapse;font-size:12px"><tr><th style="text-align:start">المنتج</th><th>زيارات</th><th>طلبات</th><th>تحويل</th></tr>';
        d.products.forEach(function (p) { h += '<tr style="border-top:1px solid rgba(128,128,128,.25)"><td style="padding:4px 2px">' + esc(p.name || '—') + '<div style="opacity:.6;font-size:11px">' + srcLine(p.by_src) + '</div></td><td style="text-align:center">' + p.visits + '</td><td style="text-align:center">' + p.orders + '</td><td style="text-align:center">' + (p.conv_pct == null ? '—' : p.conv_pct + '%') + '</td></tr>'; });
        h += '</table><div style="opacity:.6;font-size:11px;margin-top:6px">التحويل تقديري: طلبات المنتج في الفترة ÷ زيارات لينكه.</div>'; }
      b.innerHTML = h;
    });
  }
  function marketer() {
    var c = ''; try { c = localStorage.getItem('shr_af_tok') || ''; } catch (e) { c = ''; }
    if (!c) return;
    modal('', async function (days) {
      var b = document.getElementById('shrLsB');
      try {
        var res = await fetch('https://wmrcjzakirjxudtovkfh.supabase.co/rest/v1/rpc/aff_link_stats', { method: 'POST', headers: { 'Content-Type': 'application/json', 'apikey': 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z' }, body: JSON.stringify({ p_tok: c, p_days: days }) });
        var d = await res.json();
        if (!d || !d.ok) { b.textContent = 'مقدرتش أجيب الإحصائيات'; return; }
        var h = ''; (d.links || []).forEach(function (l) { h += '<div style="border-top:1px solid rgba(128,128,128,.25);padding:6px 0"><b>' + esc(l.store) + '</b> <span dir="ltr">(' + esc(l.code) + ')</span><div>زيارات ' + l.visits + ' · طلبات ' + l.orders + '</div><div style="opacity:.7;font-size:12px">' + srcLine(l.by_src) + '</div></div>'; });
        b.innerHTML = h || '<div style="opacity:.7">لسه مفيش لينكات نشطة.</div>';
      } catch (e) { b.textContent = 'مقدرتش أجيب الإحصائيات'; }
    });
  }
  function mount() {
    var b = document.createElement('button'); b.textContent = '📊'; b.title = 'أداء اللينكات';
    b.style.cssText = 'position:fixed;bottom:60px;left:12px;z-index:900;width:38px;height:38px;border-radius:50%;border:1px solid #888;background:var(--panel,#fff);cursor:pointer;display:none';
    b.onclick = function () { (window.__shrTid && window.__shrTid()) ? merchant() : marketer(); };
    document.body.appendChild(b);
    setInterval(function () {
      var m = false; try { m = !!(window.__shrTid && window.__shrTid()); } catch (e) {}
      var k = false; try { k = !!localStorage.getItem('shr_af_tok'); } catch (e) {}
      b.style.display = (m || k) ? '' : 'none';
    }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
