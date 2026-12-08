/* affiliate-kit.js — شاهبندر Z.10.28 — «حملاتي» داخل تطبيق شريك الشاهبندر (partners.html)
   قوالب رسائل متعددة لكل مجال وقناة، خطة تسويق 7 أيام أوتوماتيك بتذكير، مفكّرة متابعات للعملاء المحتملين، وردود على الاعتراضات.
   كله بيشتغل على الجهاز (localStorage) ومن غير ما يبعت أي حاجة لأي سيرفر. بياخد لينك المسوّق وكوده من لوحته تلقائي. */
(function () {
  'use strict';
  function $(i) { return document.getElementById(i); }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; }
  function toast(m) { var t = document.createElement('div'); t.textContent = m; t.style.cssText = 'position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 16px;border-radius:12px;z-index:99999;font:14px system-ui'; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600); }
  var FIELDS = {
    'منظفات': { who: 'تجار المنظفات', what: 'منظفات', b: ['تعرض قايمة أسعارك جملة وقطاعي في لينك واحد', 'الزبون يطلب كراتين من موبايله من غير مكالمات', 'تعرف مين طلب إيه وتأكد الطلب بضغطة'] },
    'غذائية وبقالة': { who: 'تجار الغذائية والبقالة', what: 'سلع غذائية', b: ['أسعار الجملة تتحدث في ثانية لما السعر يتغير', 'المحلات تطلب منك على طول من غير ما تفضل ماسك الواتساب', 'عروض وكميات وكوبونات تشجع الزبون يزوّد طلبه'] },
    'كوزماتكس وعناية': { who: 'تجار الكوزماتكس', what: 'كوزماتكس', b: ['كتالوج بصور المنتجات جاهز للمشاركة', 'خصومات للكميات وعروض المواسم', 'زبونك يشوف السعر اللي يخصه جملة أو قطاعي'] },
    'ملابس': { who: 'تجار الملابس', what: 'ملابس', b: ['كتالوج بالمقاسات والألوان والأسعار', 'طلبيات الجملة بتوصلك مرتبة وواضحة', 'لينك واحد تحطه على صفحتك'] },
    'إلكترونيات وموبايلات': { who: 'تجار الإلكترونيات والإكسسوارات', what: 'إلكترونيات', b: ['أسعار بتتغير؟ عدّلها مرة واحدة والكل يشوفها', 'عرض المنتجات بصور وفيديو', 'استقبال طلبات المحلات على واتساب وتيليجرام'] },
    'أدوات منزلية': { who: 'تجار الأدوات المنزلية', what: 'أدوات منزلية', b: ['مئات الأصناف في قايمة منظمة بالبحث', 'الزبون يختار الكميات ويبعت الطلب', 'تتابع كل طلب وكل زبون'] },
    'مستلزمات طبية وصيدليات': { who: 'تجار المستلزمات الطبية', what: 'مستلزمات طبية', b: ['قايمة أصناف وأسعار منظمة', 'طلبات المراكز والصيدليات في مكان واحد', 'تأكيد الطلب بضغطة'] },
    'قطع غيار سيارات': { who: 'تجار قطع الغيار', what: 'قطع غيار', b: ['بحث سريع بالاسم والرقم', 'أسعار الجملة للورش والمحلات', 'طلبات مرتبة بدل الرسايل المتفرقة'] },
    'مواد بناء': { who: 'تجار مواد البناء', what: 'مواد بناء', b: ['أسعار بتتغير كل يوم؟ حدّثها بسهولة', 'طلبات المقاولين مرتبة', 'متابعة العملاء والكميات'] },
    'أدوات مكتبية': { who: 'تجار الأدوات المكتبية والمدارس', what: 'أدوات مكتبية', b: ['كتالوج الموسم الدراسي جاهز', 'عروض الكميات للمكتبات', 'طلبات المكتبات بضغطة'] },
    'حلويات ومخبوزات': { who: 'تجار الحلويات والمخبوزات', what: 'حلويات', b: ['قايمة منتجات بصور شهية', 'طلبات المناسبات والكميات', 'تأكيد الطلب ومتابعته'] },
    'خدمات': { who: 'أصحاب الخدمات والمشاريع الصغيرة', what: 'خدمات', b: ['صفحة تعرض خدماتك وأسعارك', 'حجز الطلبات من الموبايل', 'تنظيم العملاء والمتابعة'] }
  };
  var OPEN = ['السلام عليكم {name}،', 'أهلاً {name} 👋', 'صباح الخير {name} ☀️', 'مساء الخير {name} 🌙', 'عامل إيه يا {name}؟', 'ازيك يا {name}،'];
  var CTA = ['جرّبه 7 أيام مجانًا من هنا: {link}', 'ادخل سجّل من اللينك ده واستخدم كود {code}: {link}', 'لو حابب أوريك بنفسي قولّي، ولينك التجربة: {link}', 'التسجيل بيقعد دقيقتين: {link} (كود {code})', 'شوفه بنفسك: {link}'];
  var TONES = { friendly: 'ودود', formal: 'رسمي', short: 'قصير', story: 'بقصة' };
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function gen(ch, field, tone, name, link, code) {
    var f = FIELDS[field] || FIELDS['منظفات'], nm = name || 'يا فندم', b = f.b.slice().sort(function () { return Math.random() - .5; });
    var o = pick(OPEN).replace('{name}', nm), c = pick(CTA).replace('{link}', link).replace('{code}', code);
    var t;
    if (tone === 'short') t = o + '\nعندي ليك تطبيق «شاهبندر» لـ' + f.who + ': ' + b[0] + '.\n' + c;
    else if (tone === 'formal') t = o + '\nأتشرف بعرض منصة «شاهبندر» المخصصة لـ' + f.who + '. المنصة تتيح لك:\n• ' + b.join('\n• ') + '\n\nيمكنك التجربة المجانية لمدة 7 أيام عبر الرابط التالي: ' + link + '\nكود التسجيل: ' + code;
    else if (tone === 'story') t = o + '\nفي ناس كتير شغالة ' + f.what + ' بتضيّع ساعات يوميًا في الرد على أسعار وطلبات على الواتساب. شوفت تطبيق «شاهبندر» بيحل ده: ' + b[0] + '، و' + b[1] + '. حسّيت إنه هيفيدك.\n' + c;
    else t = o + '\nلو شغّال في ' + f.what + ' ممكن يفيدك تطبيق «شاهبندر»:\n✅ ' + b.join('\n✅ ') + '\n' + c;
    if (ch === 'facebook') t = '📢 لأصحاب ' + f.what + '!\n' + b.map(function (x) { return '✔️ ' + x; }).join('\n') + '\n\n🎁 7 أيام تجربة مجانية\n👉 ' + link + '\nكود: ' + code + '\n#شاهبندر #' + f.what.replace(/\s/g, '_');
    if (ch === 'instagram') t = '✨ ' + f.who + ' 👇\n' + b[0] + '\n' + b[1] + '\n\nاللينك في البايو أو ابعتلي «شاهبندر» في الخاص 💬\nكود: ' + code + '\n#شاهبندر #' + f.what.replace(/\s/g, '_') + ' #تجارة_الجملة';
    if (ch === 'story') t = 'ريلز/ستوري 15 ثانية:\n1) ثانية 0-3: «بتضيّع وقتك في الرد على الأسعار؟»\n2) 3-9: ' + b[0] + ' + ' + b[1] + '\n3) 9-13: «جرّبه 7 أيام ببلاش»\n4) 13-15: اللينك أو كود ' + code + '\n\nالتعليق: ' + c;
    return t;
  }
  var DAYS = [
    ['اليوم 1: جهّز حسابك', 'حدّث صورتك واسمك، واكتب في البايو «أساعد التجار ينظموا طلباتهم». اتأكد إن لينكك وكودك شغّالين (جرّبهم).', null],
    ['اليوم 2: أول 5 تجار قريبين', 'اكتب 5 تجار تعرفهم شخصيًا في مجال واحد، وابعتلهم الرسالة القصيرة.', 'short'],
    ['اليوم 3: المتابعة', 'اسأل اللي ما ردّوش: «شفت الرسالة؟» وجاوب أي سؤال بوضوح (استخدم «ردود الاعتراضات»).', null],
    ['اليوم 4: منشور فيسبوك', 'انشر منشور في جروب تجار مجالك (مش في كل الجروبات). ما تكررش.', 'facebook'],
    ['اليوم 5: 5 تجار تانيين', 'مجال تاني أو منطقة تانية، بالنبرة الودودة.', 'friendly'],
    ['اليوم 6: ستوري/ريلز', 'صوّر 15 ثانية تشرح فيها الفكرة. القالب في المولّد (قناة: ريلز).', 'story'],
    ['اليوم 7: راجع النتائج', 'شوف حسابك: كام تاجر سجّل؟ مين محتاج متابعة؟ حدّد مجال الأسبوع الجاي.', null]
  ];
  var OBJ = [
    ['غالي عليّ', 'مفيش التزام: التجربة 7 أيام مجانية. وبعدها بتقارن الباقة بالوقت اللي بيوفره: لو بيوفر ليك ساعة في اليوم، فالاشتراك الشهري بيرجّع نفسه.'],
    ['عندي نظام/واتساب كفاية', 'الواتساب كويس، والتطبيق مش بيلغيه: الطلبات بتوصلك على الواتساب نفسه بس مرتبة، وزبونك بيشوف الأسعار من غير ما يسأل كل مرة.'],
    ['مش بفهم في التكنولوجيا', 'التسجيل دقيقتين، وفيه شرح جوه التطبيق وروبوت اسمه شيكو بيساعدك خطوة خطوة، وأنا موجود لو احتجت.'],
    ['هفكر وأرد عليك', 'تمام. هسيبلك اللينك، وجرّبه من غير التزام. وهبعتلك رسالة بعد يومين أطمن إنه ماضرّش.'],
    ['زباينّي مش هيستخدموه', 'الزبون بيفتح لينك عادي من الواتساب مش محتاج ينزّل حاجة. وممكن تبدأ بأكبر 5 زباين بس.'],
    ['هل البيانات في أمان؟', 'أيوه، بياناتك وأسعارك بتفضل بتاعتك، والمنصة مابتاخدش نسبة من مبيعاتك.']
  ];
  var CSS = '#pg-kit .kc{background:var(--card,#141b30);border:1px solid var(--line,#27304a);border-radius:14px;padding:12px;margin:10px 0}#pg-kit select,#pg-kit input,#pg-kit textarea{width:100%;padding:10px;border-radius:10px;border:1px solid #27304a;background:#0d1220;color:#fff;font:inherit;margin:4px 0}#pg-kit .kr{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#pg-kit .kr button,#pg-kit .kr a{font:inherit;padding:8px 12px;border-radius:10px;border:1px solid var(--gd,#d4af37);background:transparent;color:var(--gd,#d4af37);cursor:pointer;text-decoration:none}#pg-kit .kp{background:var(--gd,#d4af37)!important;color:#14110a!important;font-weight:700}#pg-kit pre{white-space:pre-wrap;background:#0d1220;border-radius:10px;padding:10px;margin:8px 0;font:inherit;max-height:260px;overflow:auto}#pg-kit .m{opacity:.7;font-size:13px}#pg-kit details{margin:6px 0}#pg-kit summary{cursor:pointer;font-weight:700}';
  function myLink() { var l = $('kl'), c = $('kc'); return { link: (l && (l.value || l.textContent) || '').trim(), code: (c && (c.value || c.textContent) || '').trim() }; }
  function build() {
    if ($('pg-kit')) return; var tabs = $('ptabs'), m = document.querySelector('main'); if (!tabs || !m) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var b = document.createElement('button'); b.setAttribute('data-pg', 'kit'); b.textContent = '🚀 حملاتي'; tabs.insertBefore(b, tabs.children[1] || null);
    var p = document.createElement('div'); p.className = 'ppg'; p.id = 'pg-kit';
    p.innerHTML =
      '<div class="kc"><b>✍️ مولّد الرسائل</b><div class="m">اختار المجال والقناة والنبرة، والرسالة بتتكتب بلينكك وكودك. «🎲 رسالة تانية» بتطلّعلك صياغة مختلفة (عشان ما تبعتش نفس الكلام لكل الناس).</div>' +
      '<select id="k_f">' + Object.keys(FIELDS).map(function (k) { return '<option>' + E(k) + '</option>'; }).join('') + '</select>' +
      '<select id="k_c"><option value="wa">واتساب / رسالة خاصة</option><option value="facebook">منشور فيسبوك</option><option value="instagram">كابشن إنستجرام</option><option value="story">سيناريو ريلز/ستوري</option></select>' +
      '<select id="k_t">' + Object.keys(TONES).map(function (k) { return '<option value="' + k + '">' + TONES[k] + '</option>'; }).join('') + '</select>' +
      '<input id="k_n" placeholder="اسم التاجر (اختياري)"><pre id="k_o">اختار وهتظهر الرسالة هنا</pre>' +
      '<div class="kr"><button class="kp" id="k_g">🎲 رسالة تانية</button><button id="k_cp">📋 نسخ</button><a id="k_wa" target="_blank" rel="noopener">💬 واتساب</a><button id="k_sh">📤 مشاركة</button></div></div>' +
      '<div class="kc"><b>📅 خطة 7 أيام (أوتوماتيك)</b><div class="m">كل يوم مهمة واحدة. علّم ✅ لما تخلصها، وفعّل التذكير اليومي.</div><div id="k_p"></div><div class="kr"><button id="k_rm">🔔 فعّل تذكير يومي</button></div><div class="m" id="k_rs"></div></div>' +
      '<div class="kc"><b>📇 مفكّرة متابعاتي</b><div class="m">سجّل كل تاجر كلمته وموعد المتابعة. بتتحفظ على جهازك بس.</div><input id="k_ln" placeholder="اسم التاجر"><input id="k_lp" placeholder="رقم الموبايل" inputmode="tel"><input id="k_ld" type="date"><select id="k_ls"><option>اتكلمت معاه</option><option>مهتم</option><option>سجّل تجربة</option><option>اشترك</option><option>مش مهتم</option></select><div class="kr"><button class="kp" id="k_la">➕ إضافة</button><button id="k_lx">⬇️ تصدير CSV</button></div><div id="k_ll"></div></div>' +
      '<div class="kc"><b>🛡 ردود على الاعتراضات</b>' + OBJ.map(function (o) { return '<details><summary>«' + E(o[0]) + '»</summary><pre>' + E(o[1]) + '</pre><div class="kr"><button data-cpo="' + E(o[1]) + '">📋 نسخ الرد</button></div></details>'; }).join('') + '</div>' +
      '<div class="kc"><b>⚖️ قواعد الشغل النضيف</b><div class="m">ماتبعتش لنفس الشخص أكتر من رسالتين من غير رد. ماتنشرش نفس المنشور في كل الجروبات. ماتوعدش بحاجة مش مكتوبة في المنصة. أي تلاعب بيوقف الحساب والعمولة.</div></div>';
    var g = $('pg-guide'); (g && g.parentNode ? g.parentNode : m).insertBefore(p, g ? g.nextSibling : null);
    bind();
  }
  function bind() {
    var o = $('k_o');
    function run() { var l = myLink(); if (!l.link) { o.textContent = 'سجّل دخول الأول من تبويب «حسابي» عشان لينكك وكودك يظهروا هنا.'; return; } var t = gen($('k_c').value, $('k_f').value, $('k_t').value, $('k_n').value.trim(), l.link, l.code); o.textContent = t; $('k_wa').href = 'https://wa.me/?text=' + encodeURIComponent(t); }
    ['k_f', 'k_c', 'k_t'].forEach(function (i) { $(i).onchange = run; }); $('k_n').oninput = run; $('k_g').onclick = run;
    $('k_cp').onclick = function () { var t = o.textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('اتنسخت ✓'); }, function () { prompt('انسخ الرسالة:', t); }); };
    $('k_sh').onclick = function () { var t = o.textContent; if (navigator.share) navigator.share({ text: t }).catch(function () {}); else $('k_cp').click(); };
    document.getElementById('pg-kit').addEventListener('click', function (e) { var b = e.target.closest('[data-cpo]'); if (b) { var t = b.getAttribute('data-cpo'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast('اتنسخ ✓'); }, function () { prompt('انسخ:', t); }); } });
    /* الخطة */
    function plan() { var d = ls('shr_kit_plan') || {}; $('k_p').innerHTML = DAYS.map(function (x, i) { return '<label style="display:flex;gap:8px;align-items:flex-start;margin:8px 0"><input type="checkbox" data-d="' + i + '" style="width:auto;margin-top:6px"' + (d[i] ? ' checked' : '') + '><span><b>' + E(x[0]) + '</b><br><span class="m">' + E(x[1]) + '</span>' + (x[2] ? '<br><a href="#" data-usec="' + x[2] + '" style="color:var(--gd,#d4af37)">استخدم القالب</a>' : '') + '</span></label>'; }).join(''); var n = Object.keys(d).filter(function (k) { return d[k]; }).length; $('k_rs').textContent = 'خلّصت ' + n + ' من 7'; }
    $('k_p').addEventListener('change', function (e) { var c = e.target.closest('[data-d]'); if (!c) return; var d = ls('shr_kit_plan') || {}; d[c.getAttribute('data-d')] = c.checked; ls('shr_kit_plan', d); plan(); });
    $('k_p').addEventListener('click', function (e) { var a = e.target.closest('[data-usec]'); if (!a) return; e.preventDefault(); var v = a.getAttribute('data-usec'); if (v === 'facebook') $('k_c').value = 'facebook'; else if (v === 'story') $('k_c').value = 'story'; else { $('k_c').value = 'wa'; $('k_t').value = v; } run(); $('k_o').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    $('k_rm').onclick = function () { if (!('Notification' in window)) return toast('جهازك مش بيدعم التذكير'); Notification.requestPermission().then(function (r) { if (r === 'granted') { ls('shr_kit_rem', Date.now()); toast('التذكير اتفعّل: هيظهرلك تنبيه كل ما تفتح التطبيق وفيه مهمة النهارده'); } else toast('ما اتفعّلش: اسمح بالإشعارات'); }); };
    plan();
    /* المتابعات */
    function leads() { var L = ls('shr_kit_leads') || [], today = new Date().toISOString().slice(0, 10);
      $('k_ll').innerHTML = L.length ? L.map(function (x, i) { var due = x.d && x.d <= today && x.s !== 'اشترك' && x.s !== 'مش مهتم'; var n = String(x.p || '').replace(/[^0-9]/g, ''); if (n.length === 11 && n[0] === '0') n = '20' + n.slice(1); return '<div style="border-top:1px solid #27304a;padding:8px 0"><b>' + E(x.n) + '</b> <span class="m">· ' + E(x.s) + (x.d ? ' · متابعة ' + E(x.d) : '') + '</span>' + (due ? ' <b style="color:#ffb21c">⏰ ميعاده</b>' : '') + '<div class="kr">' + (n ? '<a target="_blank" rel="noopener" href="https://wa.me/' + n + '?text=' + encodeURIComponent('أهلاً ' + x.n + '، كنت حابب أطمّن عليك بخصوص تجربة «شاهبندر»، محتاج أي مساعدة؟') + '">💬 متابعة</a>' : '') + '<button data-ls="' + i + '">تغيير الحالة</button><button data-ld="' + i + '">🗑</button></div></div>'; }).join('') : '<div class="m" style="margin-top:8px">لسه مفيش متابعات.</div>'; }
    var SS = ['اتكلمت معاه', 'مهتم', 'سجّل تجربة', 'اشترك', 'مش مهتم'];
    $('k_la').onclick = function () { var n = $('k_ln').value.trim(); if (!n) return toast('اكتب اسم التاجر'); var L = ls('shr_kit_leads') || []; L.unshift({ n: n, p: $('k_lp').value.trim(), d: $('k_ld').value, s: $('k_ls').value }); ls('shr_kit_leads', L); $('k_ln').value = $('k_lp').value = ''; leads(); toast('اتضاف ✓'); };
    $('k_ll').addEventListener('click', function (e) { var L = ls('shr_kit_leads') || []; var s = e.target.closest('[data-ls]'), d = e.target.closest('[data-ld]'); if (s) { var i = +s.getAttribute('data-ls'); L[i].s = SS[(SS.indexOf(L[i].s) + 1) % SS.length]; ls('shr_kit_leads', L); leads(); } if (d) { if (!confirm('تمسحه؟')) return; L.splice(+d.getAttribute('data-ld'), 1); ls('shr_kit_leads', L); leads(); } });
    $('k_lx').onclick = function () { var L = ls('shr_kit_leads') || []; var csv = '\ufeffالاسم,الموبايل,الحالة,موعد المتابعة\n' + L.map(function (x) { return [x.n, x.p, x.s, x.d].map(function (v) { return '"' + String(v || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/^(?=[\s\u0000-\u0020\u00a0\u200b-\u200f\u202a-\u202e\u2060\ufeff]*[=+\-@|%\uff1d\uff0b\uff0d\uff20\t\r])/, "'").replace(/"/g, '""') + '"'; }).join(','); }).join('\n'); var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'followups.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 3000); };
    leads(); run();
    /* تذكير يومي: لو التصريح اتدّى وفي متابعات ميعادها جه أو مهمة النهارده */
    try { if ('Notification' in window && Notification.permission === 'granted' && ls('shr_kit_rem')) { var day = new Date().toISOString().slice(0, 10); if (ls('shr_kit_remd') !== day) { var due = (ls('shr_kit_leads') || []).filter(function (x) { return x.d && x.d <= day && x.s !== 'اشترك' && x.s !== 'مش مهتم'; }).length; var pl = ls('shr_kit_plan') || {}, nx = DAYS.findIndex(function (x, i) { return !pl[i]; }); if (due || nx > -1) { new Notification('شريك الشاهبندر', { body: (due ? due + ' متابعة ميعادها جه. ' : '') + (nx > -1 ? 'مهمة النهارده: ' + DAYS[nx][0] : '') }); ls('shr_kit_remd', day); } } } } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
  var n = 0, iv = setInterval(function () { build(); if ($('pg-kit') || ++n > 20) clearInterval(iv); }, 400);
  /* لما لينك المسوّق يتحمّل بعد الدخول: حدّث الرسالة */
  setInterval(function () { var o = $('k_o'); if (o && /سجّل دخول الأول/.test(o.textContent) && myLink().link) { var g = $('k_g'); if (g) g.click(); } }, 1500);
})();
