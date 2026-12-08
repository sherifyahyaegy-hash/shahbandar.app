/* shr-track.js — تسجيل زيارة لينك منتج/متجر (مصدر المشاركة وكود المسوّق) لإحصائيات ش-125. بيشتغل بس لو في pr أو utm_source أو aff في اللينك. */
(function () {
  'use strict';
  try {
    var q = new URLSearchParams(location.search), pr = q.get('pr') || '', src = q.get('utm_source') || '', aff = q.get('aff') || '';
    if (!pr && !src && !aff) return;
    var slug = q.get('t') || (window.SHR_SITE && window.SHR_SITE.DEFAULT_STORE) || '';
    if (!slug) return;
    var sid; try { sid = localStorage.getItem('shr_sid'); if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('shr_sid', sid); } } catch (e) { sid = ''; }
    fetch('https://wmrcjzakirjxudtovkfh.supabase.co/rest/v1/rpc/product_link_track', {
      method: 'POST', keepalive: true,
      headers: { 'Content-Type': 'application/json', 'apikey': 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z' },
      body: JSON.stringify({ p_slug: slug, p_pr: pr, p_src: src, p_aff: aff, p_sid: sid })
    }).catch(function () {});
  } catch (e) { /* ما نكسرش المتجر */ }
})();
