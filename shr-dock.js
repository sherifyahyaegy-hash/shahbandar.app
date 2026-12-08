/* shr-dock.js — Z.10.29.20 (ش-198): الشريط السفلي في البرج بقى عايم وبيتسحب بالصباع في أي اتجاه، وبيفضل في مكانه والموضع بيتحفظ.
   اسحب من أي مكان فاضي في الشريط أو من المقبض ⠿ . ضغطتين على المقبض ترجّعه لمكانه الأصلي. */
(function () {
  'use strict';
  var KEY = 'shr_dock_pos_v1', bar = null;
  function css() {
    if (document.getElementById('shrDockCss')) return;
    var s = document.createElement('style'); s.id = 'shrDockCss';
    s.textContent = '#tabs.shrDock{left:50%;right:auto;bottom:calc(10px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 12px);border:1px solid var(--bd);border-radius:22px;padding:4px 6px;box-shadow:0 8px 28px rgba(0,0,0,.45);align-items:center;touch-action:none;-webkit-user-select:none;user-select:none;opacity:.97}' +
      '#tabs.shrDock.moved{transform:none;bottom:auto}#tabs.shrDock.drag{opacity:.85;box-shadow:0 12px 34px rgba(0,0,0,.6)}' +
      '#tabs.shrDock button{flex:1 1 0;min-width:46px;padding:6px 4px}#tabs.shrDock #dockGrip{flex:0 0 auto;width:22px;text-align:center;font-size:16px;color:var(--mut);cursor:grab;padding:6px 0;line-height:1}';
    document.head.appendChild(s);
  }
  function clamp(x, y) {
    var w = bar.offsetWidth, h = bar.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    return { x: Math.min(Math.max(4, x), Math.max(4, vw - w - 4)), y: Math.min(Math.max(4, y), Math.max(4, vh - h - 4)) };
  }
  function place(x, y) { var c = clamp(x, y); bar.classList.add('moved'); bar.style.left = c.x + 'px'; bar.style.top = c.y + 'px'; return c; }
  function reset() { bar.classList.remove('moved'); bar.style.left = bar.style.top = ''; try { localStorage.removeItem(KEY); } catch (e) {} }
  function restore() {
    var p = null; try { p = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (p && typeof p.x === 'number' && bar.offsetWidth) place(p.x * window.innerWidth, p.y * window.innerHeight);
  }
  function init() {
    bar = document.getElementById('tabs'); if (!bar || bar.__dock) return; bar.__dock = 1; css(); bar.classList.add('shrDock');
    var g = document.createElement('div'); g.id = 'dockGrip'; g.textContent = '⠿'; g.title = 'اسحب لتحريك الشريط (ضغطتين = رجوعه لمكانه)'; bar.insertBefore(g, bar.firstChild);
    g.addEventListener('dblclick', reset);
    var st = null, moved = false;
    bar.addEventListener('pointerdown', function (e) {
      if (e.button != null && e.button > 0) return; var r = bar.getBoundingClientRect();
      st = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: r.left, oy: r.top }; moved = false;
    });
    bar.addEventListener('pointermove', function (e) {
      if (!st || e.pointerId !== st.id) return; var dx = e.clientX - st.sx, dy = e.clientY - st.sy;
      if (!moved && Math.abs(dx) + Math.abs(dy) < 9) return;
      if (!moved) { moved = true; bar.classList.add('drag'); try { bar.setPointerCapture(st.id); } catch (x) {} }
      e.preventDefault(); place(st.ox + dx, st.oy + dy);
    });
    function end(e) {
      if (!st || (e && e.pointerId !== st.id)) return;
      if (moved) {
        bar.classList.remove('drag'); var r = bar.getBoundingClientRect();
        try { localStorage.setItem(KEY, JSON.stringify({ x: r.left / window.innerWidth, y: r.top / window.innerHeight })); } catch (x) {}
        var kill = function (ev) { ev.stopPropagation(); ev.preventDefault(); bar.removeEventListener('click', kill, true); }; bar.addEventListener('click', kill, true); setTimeout(function () { bar.removeEventListener('click', kill, true); }, 350);
      }
      st = null; moved = false;
    }
    bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
    window.addEventListener('resize', function () { if (bar.classList.contains('moved')) { var r = bar.getBoundingClientRect(); place(r.left, r.top); } });
    var lastD = bar.style.display; new MutationObserver(function () { var d = bar.style.display; if (d !== lastD) { lastD = d; if (d !== 'none') restore(); } }).observe(bar, { attributes: true, attributeFilter: ['style'] });
    if (bar.style.display !== 'none') restore();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
