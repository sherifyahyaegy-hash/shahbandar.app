/* shr-statement.js — Z.10.29.13 (ش-144): كشوف حساب قابلة للطباعة/الحفظ PDF للمسوّق وللتاجر + تقرير ضريبي للعمولات.
   مفيش مكتبات: بنبني صفحة HTML نظيفة (A4، RTL) ونفتحها في تبويب جديد (أو iframe لو الـpopup اتمنع) ونطلب الطباعة. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fm(n) { return String(Math.round((Number(n) || 0) * 100) / 100).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function d2(d) { var m = d.getMonth() + 1, x = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (x < 10 ? '0' : '') + x; }
  var SALE = { pending: 'قيد المراجعة', approved: 'معتمدة', paid: 'اتصرفت', rejected: 'مرفوضة', reversed: 'مستردة' };
  var PAY = { requested: 'مستني', approved: 'معتمد', paid: 'اتصرفت', rejected: 'مرفوض' };

  function period(kind) {
    var t = new Date(), a, b = t, label;
    if (kind === 'prev') { a = new Date(t.getFullYear(), t.getMonth() - 1, 1); b = new Date(t.getFullYear(), t.getMonth(), 0); label = 'الشهر اللي فات'; }
    else if (kind === 'year') { a = new Date(t.getFullYear(), 0, 1); label = 'السنة دي'; }
    else if (kind === 'tax') { a = new Date(t.getFullYear() - 1, t.getMonth(), t.getDate() + 1); label = 'آخر 12 شهر (تقرير ضريبي)'; }
    else { a = new Date(t.getFullYear(), t.getMonth(), 1); label = 'الشهر ده'; }
    return { from: d2(a), to: d2(b), label: label, kind: kind || 'month' };
  }

  function table(cols, rows, foot) {
    if (!rows.length) return '<div class="mu">مفيش بيانات في الفترة دي.</div>';
    return '<table><thead><tr>' + cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>'
      + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('')
      + '</tbody>' + (foot ? '<tfoot><tr>' + foot.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table>';
  }

  function page(title, who, pr, kpis, sections) {
    var css = '@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font-family:Tahoma,"Segoe UI",Arial,sans-serif;color:#111;margin:0;padding:18px;line-height:1.6;font-size:13px}'
      + 'h1{font-size:20px;margin:0 0 2px}h2{font-size:15px;margin:18px 0 6px;border-bottom:2px solid #d4af37;padding-bottom:3px}.mu{color:#666;font-size:12px}'
      + '.hd{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;border-bottom:3px solid #111;padding-bottom:8px;margin-bottom:10px}'
      + '.k{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.k div{border:1px solid #bbb;border-radius:8px;padding:6px 8px}.k b{display:block;font-size:15px}'
      + 'table{width:100%;border-collapse:collapse;margin:4px 0}th,td{border:1px solid #ccc;padding:4px 6px;text-align:right}th{background:#f1ecd6}tfoot td{font-weight:700;background:#f7f7f7}'
      + '.ft{margin-top:16px;font-size:11px;color:#666;border-top:1px dashed #aaa;padding-top:6px}.bar{position:sticky;top:0;background:#fff7d6;border:1px solid #d4af37;padding:8px;margin:-18px -18px 12px;text-align:center}'
      + '@media print{.bar{display:none}body{padding:0}}';
    return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>' + css + '</style></head><body>'
      + '<div class="bar">للحفظ PDF: اضغط «طباعة» واختار «حفظ كـ PDF». <button onclick="window.print()" style="padding:4px 14px">🖨 طباعة</button></div>'
      + '<div class="hd"><div><h1>' + esc(title) + '</h1><div class="mu">' + esc(pr.label) + ' — من ' + esc(pr.from) + ' إلى ' + esc(pr.to) + '</div></div><div style="text-align:left"><b>' + esc(who.name || '') + '</b><div class="mu">' + esc(who.sub || '') + '</div></div></div>'
      + '<div class="k">' + kpis.map(function (k) { return '<div><span class="mu">' + esc(k[0]) + '</span><b>' + esc(k[1]) + '</b></div>'; }).join('') + '</div>'
      + sections.join('')
      + '<div class="ft">صدر من «الشاهبندر» بتاريخ ' + esc(new Date().toLocaleString('ar-EG')) + '. الكشف ده للمراجعة والمطابقة وبيحسب العمولات المسجّلة على المنصة، وما هوش فاتورة ضريبية ولا إقرار رسمي. المبالغ بالجنيه المصري.</div>'
      + '</body></html>';
  }

  function sum(a, f) { var t = 0; (a || []).forEach(function (x) { t += Number(f(x)) || 0; }); return t; }

  function htmlAff(d, pr) {
    var tax = pr.kind === 'tax', rows = d.rows || [], pay = d.payouts || [], mo = d.months || [];
    var live = rows.filter(function (r) { return r.status !== 'rejected' && r.status !== 'reversed'; });
    var kp = [['عدد الطلبات', live.length], ['قيمة المبيعات', fm(sum(live, function (r) { return r.base; })) + ' ج'], ['إجمالي العمولات', fm(sum(live, function (r) { return r.commission; })) + ' ج'],
      [tax ? 'إجمالي المدفوع فعليًا' : 'اللي اتصرف', fm(sum(rows.filter(function (r) { return r.status === 'paid'; }), function (r) { return r.commission; })) + ' ج']];
    var sec = ['<h2>ملخص شهري</h2>' + table(['الشهر', 'طلبات', 'مبيعات', 'عمولات', 'اتصرف'], mo.map(function (m) { return [m.m, m.orders, fm(m.sales), fm(m.commission), fm(m.paid)]; }),
      ['الإجمالي', sum(mo, function (m) { return m.orders; }), fm(sum(mo, function (m) { return m.sales; })), fm(sum(mo, function (m) { return m.commission; })), fm(sum(mo, function (m) { return m.paid; }))])];
    if (!tax) {
      sec.push('<h2>تفاصيل العمولات</h2>' + table(['التاريخ', 'المتجر', 'الطلب', 'القيمة', 'العمولة', 'الحالة'], rows.map(function (r) { return [String(r.at || '').slice(0, 10), r.store, '#' + r.ref, fm(r.base), fm(r.commission), SALE[r.status] || r.status]; })));
    }
    sec.push('<h2>الدفعات وطلبات السحب</h2>' + table(['التاريخ', 'المتجر', 'المبلغ', 'الحالة'], pay.map(function (p) { return [String(p.at || '').slice(0, 10), p.store, fm(p.amount), PAY[p.status] || p.status]; })));
    return page(tax ? 'تقرير ضريبي — عمولات التسويق' : 'كشف حساب مسوّق', { name: (d.who || {}).name, sub: (d.who || {}).phone }, pr, kp, sec);
  }

  function htmlMerchant(d, pr) {
    var tax = pr.kind === 'tax', by = d.by_aff || [], mo = d.months || [], pay = d.payouts || [];
    var kp = [['مسوّقين نشطين', by.length], ['قيمة المبيعات', fm(sum(by, function (r) { return r.sales; })) + ' ج'], ['إجمالي العمولات', fm(sum(by, function (r) { return r.commission; })) + ' ج'], ['اتصرف فعليًا', fm(sum(by, function (r) { return r.paid; })) + ' ج']];
    var sec = ['<h2>ملخص شهري</h2>' + table(['الشهر', 'طلبات', 'مبيعات', 'عمولات', 'اتصرف'], mo.map(function (m) { return [m.m, m.orders, fm(m.sales), fm(m.commission), fm(m.paid)]; }),
      ['الإجمالي', sum(mo, function (m) { return m.orders; }), fm(sum(mo, function (m) { return m.sales; })), fm(sum(mo, function (m) { return m.commission; })), fm(sum(mo, function (m) { return m.paid; }))]),
      '<h2>' + (tax ? 'العمولات المدفوعة لكل مسوّق (للخصم والمراجعة الضريبية)' : 'لكل مسوّق') + '</h2>' + table(['المسوّق', 'الموبايل', 'طلبات', 'مبيعات', 'عمولات', 'اتصرف'], by.map(function (r) { return [r.name, r.phone, r.orders, fm(r.sales), fm(r.commission), fm(r.paid)]; }),
        ['الإجمالي', '', sum(by, function (r) { return r.orders; }), fm(sum(by, function (r) { return r.sales; })), fm(sum(by, function (r) { return r.commission; })), fm(sum(by, function (r) { return r.paid; }))])];
    sec.push('<h2>الدفعات وطلبات السحب</h2>' + table(['التاريخ', 'المسوّق', 'المبلغ', 'الحالة'], pay.map(function (p) { return [String(p.at || '').slice(0, 10), p.name, fm(p.amount), PAY[p.status] || p.status]; })));
    return page(tax ? 'تقرير ضريبي — عمولات المسوّقين' : 'كشف عمولات المسوّقين', { name: d.store, sub: 'برنامج التسويق بالعمولة' }, pr, kp, sec);
  }

  function htmlPartner(d, pr) {
    var tax = pr.kind === 'tax', rows = d.rows || [], pay = d.payouts || [], mo = d.months || [];
    var live = rows.filter(function (r) { return r.status !== 'void'; });
    var kp = [['عدد الإحالات المحسوبة', live.length], ['قيمة الاشتراكات', fm(sum(live, function (r) { return r.base; })) + ' ج'], ['إجمالي العمولات', fm(sum(live, function (r) { return r.amount; })) + ' ج'], [tax ? 'إجمالي المدفوع فعليًا' : 'اللي اتصرف', fm(sum(rows.filter(function (r) { return r.status === 'paid'; }), function (r) { return r.amount; })) + ' ج']];
    var lv = d.level ? ('مستواك: ' + (d.level.name || '') + ' (' + (d.level.pct || 0) + '٪) — إحالات: ' + (d.refs || 0)) : '';
    var sec = [(lv ? '<div class="mu">' + esc(lv) + '</div>' : '') + '<h2>ملخص شهري</h2>' + table(['الشهر', 'عمليات', 'اشتراكات', 'عمولات', 'اتصرف'], mo.map(function (m) { return [m.m, m.orders, fm(m.base), fm(m.amount), fm(m.paid)]; }),
      ['الإجمالي', sum(mo, function (m) { return m.orders; }), fm(sum(mo, function (m) { return m.base; })), fm(sum(mo, function (m) { return m.amount; })), fm(sum(mo, function (m) { return m.paid; }))])];
    if (!tax) sec.push('<h2>تفاصيل العمولات</h2>' + table(['التاريخ', 'العميل', 'القيمة', 'النسبة', 'العمولة', 'الحالة'], rows.map(function (r) { return [String(r.at || '').slice(0, 10), r.client, fm(r.base), r.pct + '٪', fm(r.amount), ({ pending: 'قيد المراجعة', approved: 'معتمدة', paid: 'اتصرفت', void: 'ملغية' })[r.status] || r.status]; })));
    sec.push('<h2>الدفعات وطلبات السحب</h2>' + table(['التاريخ', 'المبلغ', 'الحالة'], pay.map(function (p) { return [String(p.at || '').slice(0, 10), fm(p.amount), PAY[p.status] || p.status]; })));
    return page(tax ? 'تقرير ضريبي — عمولات شريك المنصة' : 'كشف حساب شريك المنصة', { name: (d.who || {}).name, sub: (d.who || {}).phone + ' · كود ' + ((d.who || {}).code || '') }, pr, kp, sec);
  }

  function openHtml(html) {
    var w = null;
    try { w = window.open('', '_blank'); } catch (e) {}
    if (w && w.document) { w.document.open(); w.document.write(html); w.document.close(); try { w.focus(); } catch (e) {} return true; }
    try {
      var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff;z-index:2147483000';
      document.body.appendChild(f); f.contentDocument.open(); f.contentDocument.write(html + '<script>0<\/script>'); f.contentDocument.close();
      var x = document.createElement('button'); x.textContent = '✕ إغلاق'; x.style.cssText = 'position:fixed;top:8px;left:8px;z-index:2147483001;padding:8px 14px'; x.onclick = function () { f.remove(); x.remove(); }; document.body.appendChild(x);
      return true;
    } catch (e) { return false; }
  }

  window.ShrStatement = {
    period: period,
    // fetcher(pr) => Promise(data). بيتفتح التبويب فورًا (جوه ضغطة المستخدم) عشان الـpopup ما يتمنعش.
    runAff: function (kind, fetcher, onErr) { var pr = period(kind); fetcher(pr).then(function (d) { if (!d || d.ok === false) throw new Error('x'); openHtml(htmlAff(d, pr)); }).catch(function () { if (onErr) onErr(); }); },
    runMerchant: function (kind, fetcher, onErr) { var pr = period(kind); fetcher(pr).then(function (d) { if (!d || d.ok === false) throw new Error('x'); openHtml(htmlMerchant(d, pr)); }).catch(function () { if (onErr) onErr(); }); },
    runPartner: function (kind, fetcher, onErr) { var pr = period(kind); fetcher(pr).then(function (d) { if (!d || d.ok === false) throw new Error('x'); openHtml(htmlPartner(d, pr)); }).catch(function () { if (onErr) onErr(); }); },
    htmlAff: htmlAff, htmlMerchant: htmlMerchant, htmlPartner: htmlPartner
  };
})();
