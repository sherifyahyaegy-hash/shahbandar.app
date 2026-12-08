/* shr-fold.js — Z.10.29: نظام لمّ وفرد موحّد للكروت (بيتلم تاني بضغطة، وبيفتح واحد بس في المرة).
   بيشتغل على أي حاوية فيها 3 كروت فأكتر عنوانها h2 أو h3. الأول بيفضل مفتوح.
   الحاويات: #app (أدوات إضافية) و#view (أدوات). لو حصل خطأ بيسيب الصفحة زي ما هي. */
(function () {
  'use strict';
  if (window.__shrFold) return; window.__shrFold = 1;
  var SEL = ['#app', '#view', '.ppg'];
  function css() {
    if (document.getElementById('shrFoldCss')) return;
    var s = document.createElement('style'); s.id = 'shrFoldCss';
    s.textContent = '.shr-fh{cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;user-select:none}.shr-fh:after{content:"▾";transition:transform .2s;opacity:.7}.shr-fo>.shr-fh:after{transform:rotate(180deg)}.shr-fb{display:none}.shr-fo>.shr-fb{display:block}';
    document.head.appendChild(s);
  }
  function head(c) { return c.querySelector(':scope>h2')||c.querySelector(':scope>h3')||((c.children.length>1&&c.firstElementChild&&c.firstElementChild.tagName==='B')?c.firstElementChild:null); }
  function run(root) {
    try {
      var cards = [].filter.call(root.children, function (c) { return c.classList && c.classList.contains('card') && head(c); });
      if (cards.length < 3) return;
      css();
      cards.forEach(function (c, i) {
        if (c.dataset.fold) return; c.dataset.fold = '1';
        var h = head(c); h.classList.add('shr-fh');
        var b = document.createElement('div'); b.className = 'shr-fb';
        while (h.nextSibling) b.appendChild(h.nextSibling);
        c.appendChild(b);
        if (i === 0) c.classList.add('shr-fo');
        h.addEventListener('click', function () {
          var open = c.classList.contains('shr-fo');
          [].forEach.call(root.querySelectorAll(':scope>.shr-fo'), function (x) { x.classList.remove('shr-fo'); });
          if (!open) { c.classList.add('shr-fo'); try { c.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {} }
        });
      });
    } catch (e) {}
  }
  function all() { SEL.forEach(function (s) { [].forEach.call(document.querySelectorAll(s), run); }); }
  function boot() {
    all();
    try { new MutationObserver(function () { all(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
