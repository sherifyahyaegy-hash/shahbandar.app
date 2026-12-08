/* shr-safe.js — Z.10.29.11: حماية من حقن الصيغ (CSV/Excel Injection) وأدوات تصدير آمنة.
   أي خلية نص بتبدأ بـ = + - @ | % أو تاب/رجوع سطر (حتى بعد مسافات أو رموز مخفية أو الأشكال العريضة) بتتحوّل لنص صريح بإضافة ' قدامها،
   فمحدش يقدر يزرع معادلة في اسم زبون أو منتج أو ملاحظة وتتنفّذ لما التاجر يفتح الملف في إكسل. الأرقام الحقيقية بتفضل أرقام. */
(function (g) {
  'use strict';
  var BAD = /^[\s\u0000-\u0020\u00a0\u200b-\u200f\u202a-\u202e\u2060\ufeff]*[=+\-@|%\uff1d\uff0b\uff0d\uff20\t\r]/;
  var CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g;
  function cell(v) {
    if (v == null) return '';
    if (typeof v === 'number') return isFinite(v) ? v : '';
    if (typeof v === 'boolean') return v ? 'نعم' : 'لا';
    if (v instanceof Date) return v.toISOString();
    var s = String(v).replace(CTRL, '');
    return BAD.test(s) ? "'" + s : s;
  }
  function row(r) { return (r || []).map(cell); }
  function rows(a) { return (a || []).map(row); }
  function csvQ(c) { var s = String(c == null ? '' : c); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function csv(a) { return '\ufeff' + rows(a).map(function (r) { return r.map(csvQ).join(','); }).join('\r\n'); }
  function download(name, text, type) {
    var b = new Blob([text], { type: type || 'text/csv;charset=utf-8' }), u = URL.createObjectURL(b), a = document.createElement('a');
    a.href = u; a.download = String(name || 'export.csv').replace(/[^\w.\-\u0600-\u06ff]+/g, '_'); document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 800);
  }
  /* لـ XLSX.utils.aoa_to_sheet: بنعقّم المصفوفة ونجبر النوع نص */
  function aoa(a) { return rows(a); }
  function sheet(X, a) { var ws = X.utils.aoa_to_sheet(rows(a)); Object.keys(ws).forEach(function (k) { if (k[0] !== '!' && ws[k] && typeof ws[k].v === 'string') { ws[k].t = 's'; delete ws[k].f; } }); return ws; }
  /* لو حد عنده json_to_sheet: نعقّم القيم النصية */
  function objs(a) { return (a || []).map(function (o) { var r = {}; Object.keys(o || {}).forEach(function (k) { r[cell(k)] = cell(o[k]); }); return r; }); }
  g.ShrSafe = { cell: cell, row: row, rows: rows, csv: csv, download: download, aoa: aoa, sheet: sheet, objs: objs };
})(window);
