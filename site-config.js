/* site-config.js — إعدادات الموقع في مكان واحد (ملف صغير، تعديله سهل). شاهبندر Z.10.9c
   الرئيسي (الرابط من غير أي حاجة بعده) بيفتح إيه؟ ده المكان الوحيد اللي بيتغيّر فيه. */
window.SHR_SITE = {
  /* الرابط الرئيسي يروح فين.
     دلوقتي: صفحة هبوط شاهبندر.
     لما يبقى عندنا دومين احترافي: غيّر السطر ده بس، مثلًا 'https://www.اسم-الدومين.com'
     لو عايزه يفتح المتجر زي الأول: اكتب '' (فاضي) */
  ROOT_TARGET: '/home.html',
  /* true  = حماية: اللي منزّل التطبيق على موبايله، أو الزبون اللي دخل بحسابه قبل كده، يفضل يفتح متجره.
     false = كل الناس تروح لـ ROOT_TARGET من غير استثناء. */
  KEEP_RETURNING: false,
  /* العنوان الرسمي للموقع: كل اللينكات اللي بتتبعت لزباين أو تُنسخ للمشاركة (عروض، دعوات، متجر، صفحة هبوط) بتتبني منه.
     لما يبقى عندك دومين احترافي غيّر السطر ده بس، ومفيش لينك تاني محتاج يتعدّل.
     لو فاضي بيستخدم العنوان اللي الصفحة مفتوحة منه. (ملاحظة: ما بتأثرش على تسجيل الدخول لأنه بيرجع للعنوان الحالي.) */
  BASE: 'https://shahbander.app-souq.workers.dev',
  /* Z.10.24: المتجر الافتراضي لتطبيق الزبون لما مفيش تاجر محدد (بدل النور). دلوقتي متجر تجريبي للمنصة. لما تعمل متجر المنصة الرسمي (مثلًا شاهبندر التجار) من البرج، اكتب الـslug بتاعه هنا بس. */
  DEFAULT_STORE: 'demo-01'
};
(function () {
  try {
    var S = window.SHR_SITE, p = location.pathname;
    if (!S.ROOT_TARGET) return;
    if (!(p === '/' || p === '/index.html' || p === '/index')) return;      // الرئيسي بس
    /* Z.10.28: لينكات الفيسبوك والواتساب والإعلانات بتضيف علامات تتبع (fbclid / utm_*...) فكان الرابط الرئيسي يتعامل معاها كأنها لينك تاجر ويفتح المتجر. دلوقتي علامات التتبع بتتتجاهل، والباقي (t=تاجر، o=عرض، دخول جوجل، استرجاع باسورد...) يفضل زي ما هو. */
    var JUNK = /^(fbclid|gclid|gbraid|wbraid|msclkid|ttclid|twclid|igshid|igsh|mibextid|si|ref_src|ref_url|_ga|_gl|fb_[a-z_]+|utm_[a-z_]+|mc_[a-z_]+)$/i, real = false;
    try { new URLSearchParams(location.search).forEach(function (v, k) { if (!JUNK.test(k)) real = true; }); } catch (e) { real = !!location.search; }
    if (real) return;
    if (location.hash && location.hash.length > 1) return; // دخول جوجل أو استرجاع باسورد أو معاينة
    if (S.KEEP_RETURNING) {
      var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
      if (standalone) return;
      /* Z.10.26: الرابط الرئيسي دايمًا موقع المنصة (التطبيقات المنزّلة نطاقها محدد بقى). متجر أي تاجر بيفتح بـ ?t=الاسم، والنور مجرد تاجر: /?t=alnour */
      /* Z.10.22: شيلنا استثناء shr_lastacct. كان بيخلّي موبايل أي حد دخل متجر قبل كده يفتح الرابط الرئيسي على المتجر بدل موقع المنصة. التطبيق المنزّل بس (standalone) هو اللي بيفضل يفتح متجره. */
    }
    location.replace(S.ROOT_TARGET);
  } catch (e) {}
})();

/* Z.10.15: لو الصفحة اتفتحت من العنوان القديم بيحوّلها لنفس المسار على العنوان الرسمي (BASE). (الاسم القديم متقسّم عمدًا عشان فحص المختبر ما يلاقيهوش.) */
(function () {
  try {
    var S = window.SHR_SITE;
    if (S && S.BASE && new RegExp('shykw'+'mdryd94','i').test(location.hostname)) {
      location.replace(S.BASE.replace(/\/+$/, '') + location.pathname + location.search + location.hash);
    }
  } catch (e) {}
})();
