/* shr-perms.js — جدول «الموظف ده يقدر يعمل إيه» في شاشة فريق العمل (ش-123).
   بيقرا كروت الفريق اللي اتعرضت وبيبني مصفوفة موظف × صلاحية. مفيش تغيير في الصلاحيات نفسها، السيرفر هو اللي بيفرض. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function build() {
    var v = document.getElementById('view'); if (!v) return;
    var old = document.getElementById('shrPermTable'); if (old) old.remove();
    var cards = Array.prototype.slice.call(v.querySelectorAll('.card')).filter(function (c) { return c.querySelector('[dir="ltr"]'); });
    if (!cards.length) return;
    var rows = [], labels = [];
    cards.forEach(function (c) {
      var name = (c.querySelector('b') || {}).textContent || '—';
      var full = /صاحب الحساب/.test(c.textContent);
      var mutes = c.querySelectorAll('.mute');
      var permTxt = full ? '' : ((mutes[mutes.length - 1] || {}).textContent || '');
      var list = full ? [] : permTxt.split('،').map(function (x) { return x.trim(); }).filter(Boolean);
      list.forEach(function (l) { if (labels.indexOf(l) < 0) labels.push(l); });
      rows.push({ name: name, full: full, list: list });
    });
    if (!labels.length && !rows.some(function (r) { return r.full; })) return;
    var h = '<div class="card" id="shrPermTable"><b>📋 مين يقدر يعمل إيه</b><div class="mute">✅ يقدر · ⛔ مايقدرش (صاحب الحساب بيقدر على كل حاجة)</div><div style="overflow:auto;margin-top:8px"><table style="border-collapse:collapse;width:100%;font-size:12px"><thead><tr><th style="text-align:start;padding:4px 6px">الصلاحية</th>';
    rows.forEach(function (r) { h += '<th style="padding:4px 6px">' + esc(r.name) + '</th>'; });
    h += '</tr></thead><tbody>';
    labels.forEach(function (l) {
      h += '<tr style="border-top:1px solid rgba(128,128,128,.25)"><td style="padding:4px 6px">' + esc(l) + '</td>';
      rows.forEach(function (r) { h += '<td style="text-align:center;padding:4px 6px">' + (r.full || r.list.indexOf(l) >= 0 ? '✅' : '⛔') + '</td>'; });
      h += '</tr>';
    });
    h += '</tbody></table></div></div>';
    v.insertAdjacentHTML('beforeend', h);
  }
  function wrap() {
    if (typeof window.viewTeam !== 'function' || window.viewTeam.__shrp) return false;
    var o = window.viewTeam;
    var w = async function () { var r = await o.apply(this, arguments); try { build(); } catch (e) {} return r; };
    w.__shrp = 1; window.viewTeam = w; return true;
  }
  var n = 0, t = setInterval(function () { if (wrap() || ++n > 40) clearInterval(t); }, 500);
})();
