/* shiko-page.js — Z.10.29: شيكو/شيكا في كل صفحة (مركز التطبيقات، المكتبات، المسوّق، الأدوات، تثبيت، حالة المنصة، صفحات الهبوط، الشروط والخصوصية).
   بيعرّف الصفحة المفتوحة لشيكو (اسمها، أقسامها، أزرارها) فيساعد المستخدم حسب الواجهة اللي قدامه، وبيفتحله أي قسم أو زرار لو طلب.
   لو الصفحة فيها سياق تاني (متجر/لوحة/برج/هبوط) مابيعملش حاجة. بيتقفل من مفتاح shiko_everywhere. */
(function () {
  'use strict';
  if (window.__shrLP || window.__shrHelper || window.__shr || window.__shikoPage) return;
  try { if (window.ShrFS && !ShrFS.on('shiko_everywhere')) return; } catch (e) {}
  window.__shikoPage = 1;
  var base = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '').toLowerCase() || 'index';
  var PG = {
    apps: { n: 'مركز التطبيقات', w: 'أنا شيكو في مركز التطبيقات 📲 بقولك تنزّل إيه الأول، وإزاي تثبّت أي تطبيق، وأفتحلك أي تطبيق منهم. كل تطبيق مستقل ومش بيفتح التاني.', c: [['📲 إزاي أنزّل تطبيق', 'إزاي أنزّل تطبيق'], ['🧭 أنزّل إيه الأول', 'أنزّل إيه الأول'], ['🔒 التطبيقات مستقلة؟', 'هل كل تطبيق مستقل عن التاني'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] },
    library: { n: 'المكتبات', w: 'أنا شيكو في المكتبات 📚 أساعدك ترفع صور وفيديوهات، وتفرّق بين مكتبتك الخاصة والمكتبة الجاهزة، وتختار منها.', c: [['🖼 إزاي أرفع صورة', 'إزاي أرفع صورة'], ['🎬 إزاي أرفع فيديو', 'إزاي أرفع فيديو'], ['📚 الفرق بين المكتبات', 'إيه الفرق بين مكتبتي والمكتبة الجاهزة'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] },
    partners: { n: 'شريك الشاهبندر (المسوّقين)', w: 'أنا شيكو 🤝 أساعدك تسجّل كمسوّق، تلاقي لينكك وكودك، وتفهم العمولات والمستويات وإزاي تكسب أكتر.', c: [['💰 إزاي أكسب', 'إزاي أكسب كمسوّق'], ['🔗 فين لينكي وكودي', 'فين لينكي وكودي'], ['🏅 المستويات والعمولات', 'إيه المستويات والعمولات'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] },
    tools: { n: 'أدوات التاجر', w: 'أنا شيكو في أدوات التاجر 🧰 فواتير وتقارير وكوبونات وشحن وتصدير. قولّي عايز تعمل إيه وأوصّلك.', c: [['🧾 إزاي أعمل فاتورة', 'إزاي أعمل فاتورة'], ['📊 فين التقارير', 'فين التقارير'], ['🎟 إزاي أعمل كوبون', 'إزاي أعمل كوبون'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] },
    'tools-plus': { n: 'أدوات إضافية', w: 'أنا شيكو ➕ في الأدوات الإضافية: نقاط ومكافآت وكوبون ترحيب وأدوات تانية. اسألني عن أي واحدة.', c: [['🎁 إزاي أستخدم النقاط', 'إزاي أستخدم النقاط'], ['🎟 كوبون الترحيب', 'إزاي أفعّل كوبون الترحيب'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] },
    install: { n: 'تثبيت التطبيق', w: 'أنا شيكو 📲 أوريك إزاي تثبّت التطبيق على موبايلك خطوة خطوة، أندرويد أو آيفون.', c: [['🤖 أندرويد', 'إزاي أثبّت على أندرويد'], ['🍎 آيفون', 'إزاي أثبّت على آيفون'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] },
    status: { n: 'حالة المنصة', w: 'أنا شيكو 🩺 بقولك حالة المنصة دلوقتي، ولو في مشكلة بوصّلك للإدارة.', c: [['🩺 المنصة شغالة؟', 'المنصة شغالة دلوقتي'], ['🛠 بلّغ عن عطل', 'عايز أبلّغ عن عطل'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] },
    lpapp: { n: 'صفحات الشاهبندر', w: 'أنا شيكو 📄 في صفحات الهبوط: كل صفحة لمجال تجاري. أساعدك تختار المجال المناسب وتشاركه.', c: [['📄 إيه الصفحات دي', 'إيه صفحات الهبوط دي'], ['📲 إزاي أنزّل التطبيق', 'إزاي أنزّل التطبيق'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] },
    terms: { n: 'شروط الاستخدام', w: 'أنا شيكو 📜 لو في بند مش واضح اسألني وأبسّطه لك. (مش بديل عن النص الرسمي).', c: [['📜 لخّصلي الصفحة', 'لخّصلي شروط الاستخدام'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] },
    privacy: { n: 'الخصوصية', w: 'أنا شيكو 🔒 اسألني عن بياناتك بتتحفظ إزاي وبتتستخدم في إيه. (مش بديل عن النص الرسمي).', c: [['🔒 بياناتي بتتحفظ إزاي', 'بياناتي بتتحفظ إزاي'], ['📞 كلّم الإدارة', 'عايز أكلم الإدارة']] }
  };
  var D = PG[base]; if (!D) return;
  function txt(e) { return String((e && e.textContent) || '').replace(/\s+/g, ' ').trim().slice(0, 60); }
  function items() {
    var out = [], seen = {};
    function add(k, t, el) { if (!t || seen[k]) return; seen[k] = 1; out.push({ k: k, t: t, el: el }); }
    try {
      [].forEach.call(document.querySelectorAll('#tabs button,.tabs button,.ptabs button,nav.tabs button,[data-tab],[data-pg]'), function (b, i) { if (b.offsetParent !== null || b.closest('[hidden]') === null) add('b' + i, txt(b), b); });
      [].forEach.call(document.querySelectorAll('.app[data-app]'), function (a) { var h = a.querySelector('h2'); add('a:' + a.getAttribute('data-app'), txt(h) || a.getAttribute('data-app'), a); });
      [].forEach.call(document.querySelectorAll('h1[id],h2[id],section[id]'), function (h) { add('h:' + h.id, txt(h), h); });
    } catch (e) {}
    return out.slice(0, 40);
  }
  function find(k) { var it = items().filter(function (x) { return x.k === k; })[0]; return it && it.el; }
  var H = {
    helper: 'page', platform: false, name: D.n,
    cfg: function () { return {}; },
    ready: function () { return true; },
    welcome: function (nm) { return 'أهلًا' + (nm || '') + '! 🤖 ' + D.w; },
    chips: function () { return D.c.map(function (x) { return { t: x[0], q: x[1] }; }); },
    ui: function () {
      var tabs = items().map(function (x) { return { k: x.k, t: x.t }; }), on = '';
      try { var o = document.querySelector('#tabs .on,.tabs .on,.ptabs .on'); on = o ? txt(o) : ''; } catch (e) {}
      return { page: base, title: D.n, tab: on, tabs: tabs, role: 'visitor', about: (document.querySelector('meta[name=description]') || {}).content || '' };
    },
    nav: function (k) {
      try {
        var el = find(k); if (!el) return;
        if (/^(BUTTON|A)$/.test(el.tagName)) { el.click(); return; }
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.style.outline = '2px solid #d4af37'; setTimeout(function () { el.style.outline = ''; }, 2200);
      } catch (e) {}
    },
    facts: function () { return { page: base }; }
  };
  window.__shrHelper = H;
  function load(src) { var s = document.createElement('script'); s.src = src; s.defer = true; document.head.appendChild(s); }
  load('/shiko-3d.js'); load('/shiko.js');
})();
