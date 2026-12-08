/* tower-plus.js — شاهبندر Z.10.28 — تحسينات البرج (إضافة فقط، بتلفّ الدوال الموجودة ومابتلغيش حاجة)
   1) العملاء ملمومين (أكورديون): الاسم بس والتاجر اللي تدوس عليه يتفرد  — اسم الفكرة: «قائمة منسدلة / أكورديون Accordion»
   2) الفريق ملموم + تعديل الاسم والإيميل والباسورد + صلاحيات إضافية
   3) لينكات مهمة (كل التطبيقات والصفحات والتجار) + إضافة لينكات جديدة
   4) حماية القاعدة (نسخ احتياطي يومي داخل القاعدة + تنزيل JSON)
   5) مفاتيح الميزات: إضافة سريعة + تحكم جماعي + شرح
   6) تحكم مكتبة التاجر (صور/فيديو: تشغيل، إظهار، الحد الأقصى)
   بتشتغل على window.SB وعلى دوال platform.html (A, esc, rpc, can, go). */
(function () {
  'use strict';
  var TP = window.TP = window.TP || {};
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(i) { return document.getElementById(i); }
  function APP() { return $('app'); }
  function toast(m) { var t = document.createElement('div'); t.textContent = m; t.style.cssText = 'position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:12px;z-index:2147483647;font:14px system-ui;max-width:90%;text-align:center'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 4200); }
  function base() { try { return String((window.SHR_SITE && window.SHR_SITE.BASE) || location.origin).replace(/\/+$/, ''); } catch (e) { return location.origin; } }
  function fon(k) { try { return !window.ShrFS || ShrFS.on(k); } catch (e) { return true; } }
  function can(p) { try { var FM = { links: 'tower_links', backup: 'tower_backup' }; if (FM[p] && !fon(FM[p])) return false; return typeof window.can === 'function' ? window.can(p) : true; } catch (e) { return true; } }
  function sbc() { return window.SB; }
  async function rp(fn, args) { var r = await sbc().rpc(fn, args || {}); if (r.error) { toast('❌ ' + (r.error.message || r.error)); return null; } return r.data == null ? true : r.data; }
  function backBtn(fn) { return '<button onclick="' + (fn || 'load()') + '">رجوع</button>'; }
  var CSS = '.tpx{border:1px solid var(--line,#27304a);border-radius:12px;margin:8px 0;background:var(--panel,#151b2e);overflow:hidden}' +
    '.tpx>.tph{display:flex;align-items:center;gap:8px;padding:12px;cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent}' +
    '.tpx>.tph b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tpx>.tph .ar{opacity:.7;transition:transform .15s}' +
    '.tpx.open>.tph .ar{transform:rotate(-90deg)}.tpx>.tpb{display:none;padding:0 12px 12px}.tpx.open>.tpb{display:block}' +
    '.tpl{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.tpl button,.tpl a{font:inherit;cursor:pointer;border-radius:10px;border:1px solid var(--gold,#d4af37);background:transparent;color:var(--gold,#d4af37);padding:7px 11px;text-decoration:none;display:inline-block}' +
    '.tpl .d{border-color:#e07070;color:#e07070}.tpi{width:100%;padding:10px;border-radius:10px;background:#0d1220;color:#fff;border:1px solid #27304a;margin:4px 0;font:inherit}' +
    '.tpm{opacity:.7;font-size:13px}.tpu{direction:ltr;text-align:left;word-break:break-all;opacity:.85;font-size:13px}';
  function css() { if ($('tpcss')) return; var s = document.createElement('style'); s.id = 'tpcss'; s.textContent = CSS; document.head.appendChild(s); }
  TP.tog = function (el) { var x = el.closest('.tpx'); if (!x) return; var was = x.classList.contains('open'); var host = x.parentNode; if (host && !x.hasAttribute('data-multi')) [].forEach.call(host.querySelectorAll(':scope>.tpx.open'), function (o) { o.classList.remove('open'); }); if (!was) { x.classList.add('open'); try { x.scrollIntoView({ block: 'nearest' }); } catch (e) {} } };
  function acc(head, body, multi) { return '<div class="tpx"' + (multi ? ' data-multi="1"' : '') + '><div class="tph" onclick="TP.tog(this)"><b>' + head + '</b><span class="ar">◂</span></div><div class="tpb">' + body + '</div></div>'; }

  /* ===== 1) العملاء ملمومين ===== */
  function accordionize() {
    css();
    var A = APP(); if (!A) return;
    [].forEach.call(A.querySelectorAll(':scope>.c'), function (c) {
      if (c.getAttribute('data-tpa')) return;
      var sel = c.querySelector('select[onchange^="gs("]'); if (!sel) return;
      c.setAttribute('data-tpa', '1');
      var m = /gs\('([^']+)'/.exec(sel.getAttribute('onchange') || ''); var tid = m ? m[1] : '';
      var kids = [].slice.call(c.children); var head = kids[0]; if (!head) return;
      var body = document.createElement('div'); body.className = 'tpb';
      kids.slice(1).forEach(function (k) { body.appendChild(k); });
      var tools = document.createElement('div'); tools.className = 'tpl';
      tools.innerHTML = '<button type="button" onclick="TP.mediaCfg(\'' + tid + '\')">🖼 مكتبة التاجر</button>';
      body.appendChild(tools);
      c.classList.add('tpx'); c.style.padding = '0';
      head.classList.add('tph'); head.setAttribute('onclick', 'if(event.target.closest("button,select,input,a"))return;TP.tog(this)');
      var ar = document.createElement('span'); ar.className = 'ar'; ar.textContent = '◂'; head.appendChild(ar);
      c.appendChild(body);
    });
  }
  var _render = window.render;
  if (typeof _render === 'function') window.render = function (d) { var r = _render.apply(this, arguments); try { accordionize(); } catch (e) { console.warn(e); } return r; };

  /* ===== مكتبة التاجر: تحكم البرج ===== */
  TP.mediaCfg = async function (tid) {
    var q = await rp('media_quota', { p_tenant: tid }); if (!q) return;
    var c = q.cfg || {}, im = q.images || {}, vd = q.videos || {};
    var o = document.createElement('div'); o.id = 'tpmc';
    o.style.cssText = 'position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.85);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font:15px/1.7 system-ui';
    o.innerHTML = '<div style="background:#151b2e;color:#f3eedf;width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:20px 20px 0 0;padding:16px;border-top:2px solid #d4af37"><b style="font-size:18px">🖼 مكتبة التاجر الخاصة</b><div class="tpm">كل تاجر عنده مكتبة صور ومكتبة فيديو خاصة بيه. من هنا بتحدد صلاحياته.</div>' +
      '<label style="display:block;margin-top:10px"><input type="checkbox" id="mc_show" ' + (c.show !== false ? 'checked' : '') + '> المكتبة ظاهرة للتاجر</label>' +
      '<label style="display:block"><input type="checkbox" id="mc_ion" ' + (c.img_on !== false ? 'checked' : '') + '> يقدر يضيف صور</label>' +
      '<label style="display:block">أقصى عدد صور (مستخدم ' + (im.used || 0) + ')<input class="tpi" id="mc_imax" type="number" min="0" max="5000" value="' + (c.img_max != null ? c.img_max : 200) + '"></label>' +
      '<label style="display:block"><input type="checkbox" id="mc_von" ' + (c.vid_on !== false ? 'checked' : '') + '> يقدر يضيف فيديوهات</label>' +
      '<label style="display:block">أقصى عدد فيديوهات (مستخدم ' + (vd.used || 0) + ')<input class="tpi" id="mc_vmax" type="number" min="0" max="1000" value="' + (c.vid_max != null ? c.vid_max : 30) + '"></label>' +
      '<div class="tpl"><button id="mc_ok" style="background:#d4af37;color:#14110a;font-weight:700">💾 حفظ</button><button id="mc_no">إلغاء</button></div></div>';
    document.body.appendChild(o);
    $('mc_no').onclick = function () { o.remove(); };
    $('mc_ok').onclick = async function () {
      var r = await rp('admin_media_cfg_set', { p_tenant: tid, p_cfg: { show: $('mc_show').checked, img_on: $('mc_ion').checked, vid_on: $('mc_von').checked, img_max: +$('mc_imax').value || 0, vid_max: +$('mc_vmax').value || 0 } });
      if (r) { toast('اتحفظ ✅'); o.remove(); }
    };
  };

  /* ===== 2) الفريق ===== */
  var NEWP = [['support', 'التذاكر والدعم: استقبال طلبات التجار والرد عليها'], ['marketers', 'المسوّقين والعمولات وطلبات السحب'], ['backup', 'النسخ الاحتياطي وحماية القاعدة'], ['links', 'لينكات المنصة المهمة'], ['apps', 'مركز التطبيقات وصلاحيات التطبيقات'], ['media', 'مكتبات صور وفيديو التجار وحدودها']];
  try { if (Array.isArray(window.PL) || typeof PL !== 'undefined') { NEWP.forEach(function (p) { if (!PL.some(function (x) { return x[0] === p[0]; })) PL.push(p); }); if (typeof PRE !== 'undefined') { PRE['كل الصلاحيات'] = PL.map(function (x) { return x[0]; }); PRE['مالك'] = PRE['كل الصلاحيات'].slice(); PRE['مدير'] = PL.filter(function (x) { return x[0] !== 'system'; }).map(function (x) { return x[0]; }); PRE['دعم'] = (PRE['دعم'] || []).concat(['support']).filter(function (v, i, a) { return a.indexOf(v) === i; }); PRE['تسويق'] = (PRE['تسويق'] || []).concat(['marketers']).filter(function (v, i, a) { return a.indexOf(v) === i; }); } } } catch (e) { console.warn(e); }

  window.showTeam = async function () {
    css();
    var d = await rpc('admin_team_list'); if (!d) return; window._tm = d;
    var A = APP();
    A.innerHTML = '<button onclick="go(\'me\')">رجوع</button><div class="c"><b>👥 الفريق</b><div class="tpm">اضغط على اسم أي عضو يتفرد. كل أدمن بيشوف بس الأقسام اللي إنت تديهاله. من هنا تقدر تعدّل الاسم والصلاحيات والإيميل والباسورد.</div><button class="p" onclick="teamForm()">+ أدمن جديد</button></div>' +
      d.map(function (m) {
        var perms = m.full ? 'أدمن كامل' : (PL.filter(function (x) { return m.perms.indexOf(x[0]) > -1; }).map(function (x) { return E(x[1].split(':')[0]); }).join('، ') || 'من غير صلاحيات');
        return acc(E(m.name || '—') + (m.full ? ' <span class="t">كامل</span>' : ''), '<div class="tpu">' + E(m.email || '') + '</div><div class="tpm" style="margin-top:6px">' + perms + '</div><div class="tpl"><button onclick="teamForm(\'' + m.user_id + '\')">✏️ تعديل</button><button onclick="TP.cred(\'' + m.user_id + '\')">🔐 الإيميل / الباسورد</button>' + (m.user_id !== ME.user_id ? '<button class="d" onclick="teamDel(\'' + m.user_id + '\')">حذف</button>' : '') + '</div>');
      }).join('');
  };
  TP.cred = function (id) {
    if (!fon('tower_team_edit')) { toast('تعديل الفريق متوقف من إعدادات البرج'); return; }
    var m = (window._tm || []).filter(function (x) { return x.user_id === id; })[0]; if (!m) return;
    var A = APP();
    A.innerHTML = '<button onclick="showTeam()">رجوع</button><div class="c"><b>🔐 بيانات دخول: ' + E(m.name || '') + '</b><div class="tpm">الإيميل الحالي:</div><div class="tpu">' + E(m.email || '') + '</div>' +
      '<label style="display:block;margin-top:8px">إيميل جديد أو موبايل (سيبه فاضي لو مش هتغيّره)<input class="tpi" id="tc_e" dir="ltr" autocomplete="off" placeholder="name@mail.com أو 01012345678"></label>' +
      '<label style="display:block">باسورد جديد (8 حروف على الأقل، سيبه فاضي لو مش هتغيّره)<input class="tpi" id="tc_p" dir="ltr" autocomplete="new-password"></label>' +
      '<div class="tpl"><button onclick="$(\'tc_p\').value=genPw()+genPw().slice(0,2)">🎲 ولّد باسورد</button><button class="p" id="tc_ok" style="background:#d4af37;color:#14110a;font-weight:700">حفظ</button></div>' +
      '<div class="tpm">التغيير بيتم فورًا. بلّغ العضو بالبيانات الجديدة. الأدمن الكامل بس هو اللي يقدر يعمل ده.</div></div>';
    $('tc_ok').onclick = async function () {
      var e = ($('tc_e').value || '').trim(), p = $('tc_p').value || '';
      if (!e && !p) return toast('اكتب إيميل أو باسورد جديد');
      if (p && p.length < 8) return toast('الباسورد لازم 8 حروف على الأقل');
      this.disabled = true;
      var r = await SB.functions.invoke('platform-team-account', { body: { user: id, email: e || null, password: p || null } });
      this.disabled = false;
      var err = (r.error && (r.error.message || '')) || (r.data && r.data.error) || '';
      if (err) { var mp = { full_admin_only: 'الأدمن الكامل بس يقدر يعدّل بيانات الدخول', weak_password: 'الباسورد ضعيف (8 حروف+)', bad_email: 'الإيميل مش صح', not_found: 'العضو مش موجود' }; return toast('❌ ' + (mp[err] || err)); }
      toast('اتغيّر ✅' + (p ? '\nالباسورد الجديد: ' + p : '')); if (p) { try { prompt('انسخ الباسورد الجديد وابعته للعضو:', p); } catch (x) {} }
      await showTeam();
    };
  };

  /* ===== 3) لينكات مهمة ===== */
  async function loadLinks() {
    var B = base(), g = [];
    function L(grp, n, u) { g.push({ g: grp, n: n, u: u, sys: 1 }); }
    L('المنصة', '🏛 موقع المنصة', B + '/home.html'); L('المنصة', '🗼 برج التحكم', B + '/platform.html'); L('المنصة', '🧾 لوحة التاجر', B + '/admin.html'); L('المنصة', '🛒 متجر الزبون (الافتراضي)', B + '/index.html'); L('المنصة', '🧩 مركز التطبيقات', B + '/apps.html'); L('المنصة', '📚 المكتبات', B + '/library.html'); L('المنصة', '🧪 المختبر', B + '/check.html'); L('المنصة', '🛠 الأدوات', B + '/tools.html'); L('المنصة', '🛠 أدوات+', B + '/tools-plus.html'); L('المنصة', '📲 صفحة التثبيت', B + '/install.html');
    L('الهبوط والتسويق', '📣 هبوط إعلاني /start', B + '/start'); L('الهبوط والتسويق', '📄 تطبيق صفحات الهبوط', B + '/lpapp.html'); L('الهبوط والتسويق', '🤝 كن مسوّقًا', B + '/partners.html'); L('الهبوط والتسويق', '🎁 صفحة العرض', B + '/o.html');
    L('قانوني', 'سياسة الخصوصية', B + '/privacy.html'); L('قانوني', 'الشروط والأحكام', B + '/terms.html');
    L('تواصل', '💬 واتساب شاهبندر', 'https://wa.me/201090809047'); L('تواصل', '📨 بوت تيليجرام', 'https://t.me/Shahbander_App_bot');
    L('خدمات خارجية', '🗄 Supabase (لوحة المشروع)', 'https://supabase.com/dashboard/project/wmrcjzakirjxudtovkfh'); L('خدمات خارجية', '☁️ Cloudflare', 'https://dash.cloudflare.com'); L('خدمات خارجية', '📁 درايف شاهبندر (الحي)', 'https://drive.google.com/drive/folders/19y0HR2bBLut1aX_LViVzxUB0dhoLicBQ');
    try { var ov = await SB.rpc('admin_overview'); (ov.data || []).forEach(function (t) { if (!t.slug) return; L('التجار: ' + (t.name || t.slug), '🛒 المتجر', B + '/?t=' + encodeURIComponent(t.slug)); L('التجار: ' + (t.name || t.slug), '🧾 اللوحة', B + '/admin.html?t=' + encodeURIComponent(t.slug)); L('التجار: ' + (t.name || t.slug), '📄 صفحة الهبوط', B + '/p/' + encodeURIComponent(t.slug)); }); } catch (e) {}
    var cu = []; try { var r = await SB.rpc('admin_links_get'); cu = (r.data || []).map(function (x) { return { g: x.g || 'أخرى', n: x.n, u: x.u, sys: 0 }; }); } catch (e) {}
    return { sys: g, custom: cu };
  }
  TP.links = async function () {
    css();
    var A = APP(); A.innerHTML = '<div class="c">جاري التحميل…</div>';
    var D = await loadLinks(); window._tpl = D;
    var groups = {}; D.sys.concat(D.custom).forEach(function (l) { (groups[l.g] = groups[l.g] || []).push(l); });
    var h = '<button onclick="go(\'settings\')">رجوع</button><div class="c"><b>🔗 لينكات مهمة</b><div class="tpm">كل لينكات المنصة والتطبيقات وصفحات الهبوط والتجار. كل لينك: فتح في المتصفح أو جوه التطبيق، نسخ، مشاركة. وتقدر تضيف لينكات جديدة بنفسك.</div><div class="tpl"><button class="p" onclick="TP.linkAdd()">➕ إضافة لينك جديد</button></div></div>';
    Object.keys(groups).forEach(function (k) {
      h += acc(E(k) + ' <span class="tpm">(' + groups[k].length + ')</span>', groups[k].map(function (l) {
        var idx = D.custom.indexOf(l);
        return '<div style="border-top:1px solid #27304a;padding:8px 0"><b>' + E(l.n) + '</b><div class="tpu">' + E(l.u) + '</div><div class="tpl"><button onclick="TP.lk(\'b\',this)" data-u="' + E(l.u) + '">🌐 متصفح</button><button onclick="TP.lk(\'a\',this)" data-u="' + E(l.u) + '">📱 جوه التطبيق</button><button onclick="TP.lk(\'c\',this)" data-u="' + E(l.u) + '">📋 نسخ</button><button onclick="TP.lk(\'s\',this)" data-u="' + E(l.u) + '" data-n="' + E(l.n) + '">📤 مشاركة</button>' + (idx > -1 ? '<button onclick="TP.linkEdit(' + idx + ')">✏️</button><button class="d" onclick="TP.linkDel(' + idx + ')">🗑</button>' : '') + '</div></div>';
      }).join(''), 1);
    });
    A.innerHTML = h;
  };
  TP.lk = function (k, b) {
    var u = b.getAttribute('data-u');
    if (!fon('link_pref') && (k === 'b' || k === 'a')) k = (window.ShrFrame && u.indexOf(base()) === 0) ? 'a' : 'b'; /* link_pref مقفول = فتح تلقائي ذكي */
    if (k === 'b') window.open(u, '_blank', 'noopener');
    else if (k === 'a') { if (window.ShrFrame && u.indexOf(base()) === 0) ShrFrame.open(u, 'لينك'); else location.href = u; }
    else if (k === 'c') { (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { toast('اتنسخ ✓'); }, function () { prompt('انسخ اللينك:', u); }); }
    else if (k === 's') { if (navigator.share) navigator.share({ title: b.getAttribute('data-n') || 'شاهبندر', url: u }).catch(function () {}); else window.open('https://wa.me/?text=' + encodeURIComponent(u), '_blank'); }
  };
  async function saveCustom(arr) { var ok = await rp('admin_links_set', { p_links: arr.map(function (x) { return { n: x.n, u: x.u, g: x.g }; }) }); if (ok) { toast('اتحفظ ✅'); TP.links(); } }
  TP.linkAdd = function () {
    var n = prompt('اسم اللينك (مثال: صفحة العرض الجديدة)'); if (!n) return;
    var u = prompt('اللينك (لازم يبدأ بـ https://)', 'https://'); if (!u || !/^https?:\/\//i.test(u)) return toast('اللينك لازم يبدأ بـ http أو https');
    var g = prompt('اسم المجموعة (مثال: تسويق)', 'أخرى') || 'أخرى';
    saveCustom((window._tpl.custom || []).concat([{ n: n, u: u.trim(), g: g }]));
  };
  TP.linkEdit = function (i) { var c = window._tpl.custom, x = c[i]; if (!x) return; var n = prompt('الاسم', x.n); if (!n) return; var u = prompt('اللينك', x.u); if (!u || !/^https?:\/\//i.test(u)) return toast('لينك غلط'); var g = prompt('المجموعة', x.g) || x.g; c[i] = { n: n, u: u.trim(), g: g }; saveCustom(c); };
  TP.linkDel = function (i) { if (!confirm('تمسح اللينك ده؟')) return; var c = window._tpl.custom.slice(); c.splice(i, 1); saveCustom(c); };

  /* ===== 4) حماية القاعدة ===== */
  TP.backup = async function () {
    css();
    var A = APP(); A.innerHTML = '<div class="c">جاري التحميل…</div>';
    var l = await rp('admin_backup_list'); if (l === null) { A.innerHTML = backBtn('go(\'system\')') + '<div class="c">مفيش صلاحية لقسم النسخ الاحتياطي.</div>'; return; }
    var rows = Array.isArray(l) ? l : [];
    A.innerHTML = '<button onclick="go(\'system\')">رجوع</button><div class="c"><b>🛡 حماية القاعدة</b><div class="tpm">لو القاعدة وقعت أو اتمسح منها حاجة، عندك 4 طبقات حماية:</div>' +
      '<div style="margin-top:8px">1️⃣ <b>نسخة تلقائية يوميًا</b> جوه القاعدة نفسها (الساعة 3 الفجر بتوقيت مصر تقريبًا)، بتتحفظ آخر 14 يوم. ' + '<br>2️⃣ <b>نسخة يدوية</b> بضغطة (تحت).' + '<br>3️⃣ <b>تنزيل نسخة JSON كاملة</b> على موبايلك أو جهازك وتحتفظ بيها بعيد عن السيرفر.' + '<br>4️⃣ <b>نسخ Supabase الرسمية</b> (من لوحة Supabase ← Database ← Backups، حسب باقة الحساب عندك). ' + '<br><span class="tpm">الصور والفيديوهات نفسها مخزّنة في Supabase Storage ومش داخلة في نسخ الجداول. ابعت لكلود لو عايز ننسخها برضو.</span></div>' +
      '<div class="tpl"><button class="p" id="bk_run" style="background:#d4af37;color:#14110a;font-weight:700">💾 خد نسخة دلوقتي</button><button id="bk_dl">⬇️ نزّل نسخة JSON كاملة</button></div><div id="bk_s" class="tpm"></div></div>' +
      '<div class="c"><b>📜 النسخ المحفوظة (' + rows.length + ')</b>' + (rows.length ? rows.map(function (r) { return '<div style="border-top:1px solid #27304a;padding:6px 0">' + E(new Date(r.taken_at).toLocaleString('ar-EG')) + ' · <b>' + E(r.label || '') + '</b> · ' + r.tables + ' جدول · ' + r.rows + ' صف</div>'; }).join('') : '<div class="tpm">لسه مفيش نسخ. دوس «خد نسخة دلوقتي».</div>') + '<div class="tpm" style="margin-top:8px">للاسترجاع: ابعت لكلود رقم النسخة (التاريخ) وهو يرجّع الجدول المطلوب من غير ما يمس الباقي.</div></div>';
    $('bk_run').onclick = async function () { this.disabled = true; var r = await rp('admin_backup_run', { p_label: 'manual' }); this.disabled = false; if (r) { toast('اتعملت نسخة ✅'); TP.backup(); } };
    $('bk_dl').onclick = async function () {
      this.disabled = true; $('bk_s').textContent = 'جاري التجهيز…';
      var r = await rp('admin_backup_dump'); this.disabled = false;
      if (!r) { $('bk_s').textContent = 'فشل'; return; }
      var blob = new Blob([JSON.stringify(r)], { type: 'application/json' }), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'shahbander-backup-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      $('bk_s').textContent = 'اتنزّلت ✅ (' + Math.round(blob.size / 1024) + ' ك.ب)';
    };
  };

  /* ===== الإعدادات والنظام: كروت جديدة ===== */
  function mk(ic, t, d, fn, p) { return can(p) ? '<div class="c"><b>' + ic + ' ' + t + '</b><div class="mut">' + d + '</div><button class="p" onclick="' + fn + '">فتح</button></div>' : ''; }
  var _ss = window.showSettings;
  if (typeof _ss === 'function') window.showSettings = function () { var r = _ss.apply(this, arguments); try { APP().insertAdjacentHTML('beforeend', mk('🔗', 'لينكات مهمة', 'كل لينكات المنصة والتطبيقات وصفحات الهبوط والتجار، وتضيف لينكاتك', 'TP.links()', 'links') + mk('🛡', 'حارس الميزات', 'بيتأكد إن كل ميزة لسه موجودة وماضاعتش', 'labOpen(\'\',\'\',\'guard\')', 'features')); } catch (e) {} return r; };
  var _sy = window.showSystem;
  if (typeof _sy === 'function') window.showSystem = function () { var r = _sy.apply(this, arguments); try { APP().insertAdjacentHTML('beforeend', mk('🛡', 'حماية القاعدة', 'نسخ احتياطي يومي وتنزيل JSON وخطة لو القاعدة وقعت', 'TP.backup()', 'backup')); } catch (e) {} return r; };
  var _lo = window.labOpen;
  if (typeof _lo === 'function') window.labOpen = async function (slug, feat, mode) { try { await window.labSync(); } catch (e) {} var u = 'check.html?from=tower' + (slug ? '&slug=' + encodeURIComponent(slug) : '') + (feat ? '&feat=' + encodeURIComponent(feat) : '') + (mode === 'guard' ? '&preset=guard&auto=1' : ''); if (window.ShrFrame) ShrFrame.open(u, mode === 'guard' ? 'حارس الميزات' : 'المختبر'); else location.href = u; };


  /* ===== صحة المنصة + التجار الخاملين + نسخة احتياطية للصور ===== */
  TP.health = async function () {
    css(); var A = APP(); A.innerHTML = '<div class="c">جاري الفحص…</div>';
    var d = await rp('admin_health_get', { p_run: true }); if (!d) { A.innerHTML = backBtn('go(\'system\')') + '<div class="c">مفيش صلاحية.</div>'; return; }
    var c = d.cur || {}, is = c.issues || [];
    A.innerHTML = '<button onclick="go(\'system\')">رجوع</button><div class="c"><b>🩺 صحة المنصة: ' + (c.level === 'warn' ? '⚠️ فيه تنبيهات' : '✅ سليمة') + '</b><div class="tpm">بيتفحص تلقائي كل ساعة، ولو فيه تحذير بيوصلك على تيليجرام (مرة كل 12 ساعة كحد أقصى).</div>' +
      (is.length ? is.map(function (x) { return '<div style="border-top:1px solid #27304a;padding:7px 0">' + (x.lv === 'warn' ? '🟠 ' : '🔹 ') + E(x.t) + '</div>'; }).join('') : '<div style="padding:8px 0">مفيش أي ملاحظات.</div>') +
      '<div class="tpl"><button class="p" onclick="TP.health()">🔄 افحص دلوقتي</button><button onclick="TP.inactive()">📉 التجار الخاملين</button><a href="status.html" target="_blank" rel="noopener">🌐 صفحة الحالة العامة</a></div></div>' +
      '<div class="c"><b>آخر الفحوصات</b>' + (d.hist || []).slice(0, 12).map(function (h) { return '<div class="tpm">' + E(new Date(h.at).toLocaleString('ar-EG')) + ' — ' + (h.level === 'warn' ? '⚠️' : '✅') + ' (' + h.n + ' ملاحظة)</div>'; }).join('') + '</div>';
  };
  TP.inactive = async function () {
    css(); var A = APP(); var d = await rp('admin_inactive_tenants', { p_days: 14 }); if (!d) return;
    A.innerHTML = '<button onclick="TP.health()">رجوع</button><div class="c"><b>📉 تجار مش بيستخدموا المنصة (14 يوم)</b><div class="tpm">مفيش طلبات ولا منتجات جديدة. بيوصلك تقرير بيهم كل سبت الساعة 10 صباحًا على تيليجرام.</div></div>' +
      (d.length ? d.map(function (t) { var lo = t.last_order ? new Date(t.last_order).toLocaleDateString('ar-EG') : 'مفيش', lp = t.last_product ? new Date(t.last_product).toLocaleDateString('ar-EG') : 'مفيش'; return acc(E(t.name), '<div class="tpm">آخر طلب: ' + lo + ' · آخر منتج: ' + lp + ' · عدد المنتجات: ' + t.products + '</div><div class="tpl"><a href="' + base() + '/?t=' + encodeURIComponent(t.slug) + '" target="_blank" rel="noopener">🛒 المتجر</a></div>'); }).join('') : '<div class="c">كل التجار نشطين 🎉</div>');
  };
  /* زيب بسيط (من غير ضغط) عشان نزّل الصور من غير مكتبات */
  function crcT() { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; }
  function crc32(u8, T) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = T[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files) {
    var T = crcT(), enc = new TextEncoder(), parts = [], cd = [], off = 0;
    function u16(v) { return [v & 255, (v >> 8) & 255]; } function u32(v) { return [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var nm = enc.encode(f.name), crc = crc32(f.data, T), sz = f.data.length;
      var lh = new Uint8Array([0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(sz), u32(sz), u16(nm.length), u16(0)));
      parts.push(lh, nm, f.data);
      cd.push(new Uint8Array([0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(sz), u32(sz), u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), nm);
      off += lh.length + nm.length + sz;
    });
    var cdSize = cd.reduce(function (a, b) { return a + b.length; }, 0);
    var end = new Uint8Array([0x50, 0x4b, 5, 6].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(cdSize), u32(off), u16(0)));
    return new Blob(parts.concat(cd, [end]), { type: 'application/zip' });
  }
  TP.imgBackup = async function () {
    css(); var A = APP(); A.innerHTML = '<div class="c">جاري تجهيز قايمة الملفات…</div>';
    var m = await rp('admin_storage_manifest'); if (!m) { A.innerHTML = backBtn('go(\'system\')') + '<div class="c">مفيش صلاحية.</div>'; return; }
    var imgs = m.filter(function (x) { return x.b !== 'videos' && x.p; }), vids = m.filter(function (x) { return x.b === 'videos'; });
    var sz = function (a) { return Math.round(a.reduce(function (s, x) { return s + (x.s || 0); }, 0) / 1048576 * 10) / 10; };
    A.innerHTML = '<button onclick="go(\'system\')">رجوع</button><div class="c"><b>🖼 نسخة احتياطية للصور والفيديوهات</b><div class="tpm">الصور: ' + imgs.length + ' ملف (' + sz(imgs) + ' ميجا) تتنزل في زيب واحد. الفيديوهات: ' + vids.length + ' ملف (' + sz(vids) + ' ميجا) كبيرة، فبنعمل ليها قايمة بلينكات التنزيل المباشرة (ينفع تنزّلها بأي مدير تنزيلات).</div><div class="tpl"><button class="p" id="ib_z" style="background:#d4af37;color:#14110a;font-weight:700">⬇️ نزّل زيب الصور</button><button id="ib_m">📋 نزّل قايمة كل الملفات (JSON)</button></div><div id="ib_s" class="tpm"></div></div>';
    function dl(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 5000); }
    var U = 'https://wmrcjzakirjxudtovkfh.supabase.co/storage/v1/object/public/';
    $('ib_m').onclick = function () { dl(new Blob([JSON.stringify(m.map(function (x) { return { bucket: x.b, name: x.n, size: x.s, updated: x.t, url: x.p ? U + x.b + '/' + x.n.split('/').map(encodeURIComponent).join('/') : null }; }), null, 1)], { type: 'application/json' }), 'shahbander-files-' + new Date().toISOString().slice(0, 10) + '.json'); };
    $('ib_z').onclick = async function () {
      this.disabled = true; var files = [], i = 0, enc = new TextEncoder();
      for (var x of imgs) { i++; $('ib_s').textContent = 'تنزيل ' + i + ' من ' + imgs.length + '…'; try { var r = await fetch(U + x.b + '/' + x.n.split('/').map(encodeURIComponent).join('/')); if (r.ok) files.push({ name: x.b + '/' + x.n, data: new Uint8Array(await r.arrayBuffer()) }); } catch (e) {} }
      if (!files.length) { $('ib_s').textContent = 'مفيش ملفات اتنزلت'; this.disabled = false; return; }
      dl(zipStore(files), 'shahbander-images-' + new Date().toISOString().slice(0, 10) + '.zip'); $('ib_s').textContent = 'اتنزّل ✅ (' + files.length + ' ملف)'; this.disabled = false;
    };
  };
  var _sy2 = window.showSystem;
  if (typeof _sy2 === 'function') window.showSystem = function () { var r = _sy2.apply(this, arguments); try { APP().insertAdjacentHTML('beforeend', mk('🩺', 'صحة المنصة', 'فحص تلقائي كل ساعة + تنبيه تيليجرام + التجار الخاملين', 'TP.health()', 'system') + mk('🖼', 'نسخة احتياطية للصور', 'زيب الصور وقايمة بلينكات الفيديوهات', 'TP.imgBackup()', 'backup')); } catch (e) {} return r; };

  /* ===== كلمة مرور مؤقتة لأي مستخدم (تاجر/عضو) ===== */
  function genPw2() { var a = 'abcdefghjkmnpqrstuvwxyz', d = '23456789', s = ''; for (var i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)]; s += '-'; for (var j = 0; j < 4; j++) s += d[Math.floor(Math.random() * d.length)]; return 'Sh-' + s; }
  TP.tempPw = function () {
    css(); var A = APP();
    A.innerHTML = '<button onclick="go(\'settings\')">رجوع</button><div class="c"><b>🔑 كلمة مرور مؤقتة</b><div class="tpm">لأي مستخدم عنده حساب (تاجر أو عضو فريق أو أدمن). بنحط له كلمة مرور مؤقتة، وأول ما يدخل بيتطلب منه يختار كلمة مرور جديدة بنفسه قبل ما يكمل. (للأدمن الكامل بس)</div>' +
      '<label style="display:block;margin-top:8px">إيميل المستخدم أو رقم موبايله<input class="tpi" id="tp_e" dir="ltr" autocomplete="off" placeholder="name@mail.com أو 01012345678"></label>' +
      '<label style="display:block">كلمة المرور المؤقتة<input class="tpi" id="tp_p" dir="ltr" value="' + genPw2() + '"></label>' +
      '<div class="tpl"><button onclick="$(\'tp_p\').value=TP.gen()">🎲 ولّد غيرها</button><button class="p" id="tp_ok" style="background:#d4af37;color:#14110a;font-weight:700">إنشاء</button></div><div id="tp_r"></div></div>';
    $('tp_ok').onclick = async function () {
      var e = ($('tp_e').value || '').trim().toLowerCase(), p = ($('tp_p').value || '').trim(); if (!e) return toast('اكتب الإيميل أو الموبايل'); if (p.length < 8) return toast('8 حروف على الأقل');
      if (/^[0-9+]+$/.test(e)) e = e.replace(/^\+/, '') + '@shahbander.app';
      this.disabled = true; var r = await SB.functions.invoke('platform-team-account', { body: { target_email: e, password: p, temp: true } }); this.disabled = false;
      var err = (r.error && r.error.message) || (r.data && r.data.error) || '';
      if (err) { var mp = { full_admin_only: 'الأدمن الكامل بس', not_found: 'المستخدم ده مالوش حساب', weak_password: 'الباسورد ضعيف' }; return toast('❌ ' + (mp[err] || err)); }
      var msg = 'أهلاً بيك في شاهبندر 🌟\nبيانات دخولك المؤقتة:\nالإيميل/الموبايل: ' + $('tp_e').value.trim() + '\nكلمة المرور: ' + p + '\nأول ما تدخل هتختار كلمة مرور جديدة بنفسك.\n' + base() + '/admin.html';
      $('tp_r').innerHTML = '<div class="tpm" style="margin-top:8px">✅ اتعملت. ابعتها له:</div><pre style="white-space:pre-wrap;background:#0d1220;padding:10px;border-radius:10px">' + E(msg) + '</pre><div class="tpl"><button onclick="TP.lk(\'c\',this)" data-u="' + E(msg) + '">📋 نسخ</button><a target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">💬 واتساب</a></div>';
    };
  };
  TP.gen = genPw2;
  var _ss3 = window.showSettings;
  if (typeof _ss3 === 'function') window.showSettings = function () { var r = _ss3.apply(this, arguments); try { APP().insertAdjacentHTML('beforeend', mk('🔑', 'كلمة مرور مؤقتة لمستخدم', 'تدّي كلمة مؤقتة وهو يغيّرها عند أول دخول', 'TP.tempPw()', 'team')); } catch (e) {} return r; };
  /* ===== 5) مفاتيح الميزات: إضافة سريعة وتحكم جماعي ===== */
  function featExtra() {
    css(); var A = APP(); if (!A || $('tpfx')) return; var d = window._fm; if (!d) return;
    var opts = d.features.map(function (f) { return '<option value="' + E(f.key) + '">' + E(f.name_ar) + ' (' + E(f.key) + ')</option>'; }).join('');
    var h = '<div class="c" id="tpfx"><b>🛠 تحكم أكتر في المفاتيح</b><div class="tpm">أضف مفتاح جديد بضغطة، أو غيّر ميزة لكل التجار مرة واحدة.</div>' +
      acc('➕ إضافة مفتاح جديد', '<input class="tpi" id="fx_k" dir="ltr" placeholder="المفتاح بالإنجليزي (مثال: my_feature)" autocapitalize="none"><input class="tpi" id="fx_n" placeholder="الاسم بالعربي"><input class="tpi" id="fx_d" placeholder="وصف قصير (اختياري)"><label><input type="checkbox" id="fx_on" checked> شغّال افتراضيًا</label> <label><input type="checkbox" id="fx_sh" checked> ظاهر افتراضيًا</label><div class="tpl"><button class="p" onclick="TP.featAdd()" style="background:#d4af37;color:#14110a;font-weight:700">إضافة</button></div>' +
        '<div class="tpm" style="margin-top:8px">📘 <b>إزاي تعمل مفتاح لميزة مفيش لها مفتاح؟</b><br>1) اكتب مفتاح إنجليزي صغير (مثلًا <b>ads_page</b>) واسم عربي واضح واضغط إضافة، فيظهر بين إخوته في المصفوفة.<br>2) المفتاح لوحده بيتحكم في «الظهور والتشغيل» في المصفوفة بس. عشان يقفل الميزة فعلًا في الشاشة لازم الكود يتحقق منه بـ <b>FS(\'المفتاح\')</b>.<br>3) ابعت لكلود اسم المفتاح والميزة وهو يربطهم في الكود، ويتسجّل في حارس الميزات.</div>') +
      acc('📦 أقل باقة للميزة', '<div class="tpm">اختار ميزة وأقل باقة تشتغل فيها. التجار اللي باقتهم أقل مش هتفتحلهم الميزة.</div><select class="tpi" id="fx_ps">' + opts + '</select><select class="tpi" id="fx_pp"><option value="">من غير حد (كل الباقات)</option><option value="starter">أساسية فأعلى</option><option value="pro">احترافية فأعلى</option><option value="business">أعمال بس</option></select><div class="tpl"><button class="p" onclick="TP.featPlan()" style="background:#d4af37;color:#14110a;font-weight:700">تطبيق</button></div>') +
      acc('🗑 حذف مفتاح أضفته', '<div class="tpm">بيمسح المفتاح من المصفوفة (مش بيمسح الكود). استخدمه بس للمفاتيح اللي أضفتها بالغلط.</div><select class="tpi" id="fx_ds">' + opts + '</select><div class="tpl"><button class="d" onclick="TP.featDel()">حذف المفتاح</button></div>') +
      acc('🎚 تغيير جماعي (كل التجار مرة واحدة)', '<select class="tpi" id="fx_s">' + opts + '</select><div class="tpl"><button onclick="TP.featBulk(true,null)">✅ شغّل للكل</button><button onclick="TP.featBulk(false,null)">⛔ اقفل للكل</button><button onclick="TP.featBulk(null,true)">👁 أظهر للكل</button><button onclick="TP.featBulk(null,false)">🙈 أخفِ للكل</button></div><div class="tpm" id="fx_st"></div>') + '</div>';
    A.insertAdjacentHTML('afterbegin', h);
  }

  TP.featPlan = async function () { var k = $('fx_ps').value, p = $('fx_pp').value; var ok = await rp('admin_feature_plan', { p_key: k, p_plan: p || null }); if (ok) { toast('اتطبّق ✅'); showFeat(); } };
  TP.featDel = async function () { var k = $('fx_ds').value; if (!confirm('تمسح المفتاح «' + k + '»؟ ده بيشيله من المصفوفة لكل التجار.')) return; var ok = await rp('admin_feature_delete', { p_key: k }); if (ok) { toast('اتمسح ✅'); showFeat(); } };
  TP.featAdd = async function () {
    var k = ($('fx_k').value || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '_'), n = ($('fx_n').value || '').trim();
    if (k.length < 2 || k.length > 30) return toast('المفتاح من 2 لـ30 حرف إنجليزي/رقم/_');
    if (!n) return toast('اكتب الاسم بالعربي');
    var mx = Math.max.apply(null, (window._fm.features || []).map(function (f) { return f.sort_order || 0; }).concat([100]));
    var ok = await rp('admin_feature_save', { p_key: k, p_ar: n, p_en: '', p_es: '', p_descr: ($('fx_d').value || '').trim(), p_on: $('fx_on').checked, p_show: $('fx_sh').checked, p_sort: mx + 1 });
    if (ok) { toast('اتضاف المفتاح ✅'); showFeat(); }
  };
  TP.featBulk = async function (on, sh) {
    var key = $('fx_s').value, T = (window._fm.tenants || []); if (!key || !T.length) return;
    if (!confirm('تطبّق على ' + T.length + ' تاجر؟')) return;
    var st = $('fx_st'), i = 0;
    for (var t of T) { var cur = (t.f && t.f[key]) || { on: true, show: true }; var n = { on: on === null ? cur.on : on, show: sh === null ? cur.show : sh }; var r = await SB.rpc('admin_set_feature', { p_tenant: t.id, p_key: key, p_on: n.on, p_show: n.show }); if (!r.error) { t.f = t.f || {}; t.f[key] = n; } st.textContent = (++i) + ' / ' + T.length; }
    toast('اتطبّق ✅'); showFeat();
  };
  var _sf = window.showFeat;
  if (typeof _sf === 'function') window.showFeat = async function () { var r = await _sf.apply(this, arguments); try { featExtra(); } catch (e) { console.warn(e); } return r; };

  /* ===== زرار حارس الميزات فوق مع أزرار الهيدر ===== */
  function headerBtn() {
    if ($('gbtn')) return;
    var host = $('lbtn') || $('hbtn') || $('sbtn'); if (!host || !host.parentNode) return;
    var b = document.createElement('button'); b.id = 'gbtn'; b.type = 'button'; b.title = 'حارس الميزات'; b.textContent = '🛡️';
    b.className = host.className; b.style.cssText = host.getAttribute('style') || ''; b.style.display = host.style.display;
    b.onclick = function () { window.labOpen('', '', 'guard'); };
    host.parentNode.insertBefore(b, host.nextSibling);
    var _nav = window.nav; if (typeof _nav === 'function' && !window.__tpNav) { window.__tpNav = 1; window.nav = function (on) { var r = _nav.apply(this, arguments); var e = $('gbtn'); if (e) e.style.display = on ? '' : 'none'; return r; }; }
  }
  var n = 0, iv = setInterval(function () { headerBtn(); if ($('gbtn') || ++n > 40) clearInterval(iv); }, 250);
})();
