/* shiko-3d.js — شاهبندر Z.10.28 — شيكو/شيكا مجسّم (3D) بجسم كامل وحركات وأشكال بديلة
   مبني على الصورة المرجعية: روبوت كحلي لامع بتفاصيل دهبية، عيون مضيئة، سماعات، هوائي بنجمة، شاشة صدر عليها «ش».
   بيشتغل جوه shiko.js: دالة robot() بتناديه. الأسماء الحالية للتعبيرات (sk-eyes, sk-eh, sk-el, sk-ms, sk-mt, sk-mf, sk-br, sk-dots)
   محفوظة، فكل الحالات القديمة (سعيد، حزين، مندهش، بيفكر، بيتكلم، بيسمع) شغالة زي ما هي.
   لإيقافه: localStorage shr_shiko_3d = 0 (بيرجع الروبوت 2D القديم). تبديل الشكل: زرار 🎨 في رأس الشات. */
(function () {
  'use strict';
  if (window.ShrFS && !ShrFS.on('shiko_3d')) return; /* Z.10.29: مفتاح shiko_3d من البرج. لو مقفول بيرجع الروبوت 2D */
  var uid = 0;
  var SK = [
    { id: 'navy', n: 'كحلي ودهبي (الأساسي)', b: ['#5a7be0', '#24449a', '#0b1850'], h: ['#6483e6', '#27479b', '#0b174d'], t: ['#fff3b0', '#f4c430', '#b8860b'], f: ['#13235a', '#050a22'], g: '#ffb21c', ant: 'star' },
    { id: 'emerald', n: 'زمردي وفضي', b: ['#55dba8', '#13966d', '#06533a'], h: ['#6be3b4', '#15996f', '#06523a'], t: ['#ffffff', '#d9e0ea', '#8f9bab'], f: ['#0e3b33', '#04140f'], g: '#8bffe0', ant: 'ball' },
    { id: 'ruby', n: 'ياقوتي وأحمر', b: ['#ff7b8a', '#c8233e', '#6a0b1f'], h: ['#ff8794', '#c9243f', '#690b1e'], t: ['#fff3b0', '#f4c430', '#b8860b'], f: ['#3a0f1b', '#12040a'], g: '#ffd84f', ant: 'ears' },
    { id: 'violet', n: 'بنفسجي ملكي', b: ['#b69cff', '#6f42d6', '#321b75'], h: ['#c1a9ff', '#7248d8', '#321a74'], t: ['#ffe5fb', '#ff9fe6', '#c24fa8'], f: ['#241451', '#0a0520'], g: '#8ff3ff', ant: 'crown' },
    { id: 'ice', n: 'ثلجي أبيض', b: ['#ffffff', '#c3deF3', '#7ea4c9'], h: ['#ffffff', '#c8e2f5', '#7fa6cc'], t: ['#9be6ff', '#2fa9e2', '#0b6b9c'], f: ['#17365e', '#071426'], g: '#38b6ff', ant: 'star' },
    { id: 'sun', n: 'شمسي ذهبي', b: ['#ffdc7a', '#f39b21', '#a35704'], h: ['#ffe28d', '#f3a024', '#a25704'], t: ['#8fb0ff', '#3052b5', '#10246a'], f: ['#3b2308', '#140a02'], g: '#4fd6ff', ant: 'ears' }
  ];
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
  function on() { return ls('shr_shiko_3d') !== '0'; }
  function idx() { var v = parseInt(ls('shr_shiko_skin'), 10); return (v >= 0 && v < SK.length) ? v : 0; }
  function css() {
    if (document.getElementById('s3css')) return;
    var s = document.createElement('style'); s.id = 's3css';
    s.textContent =
      '.s3{overflow:visible}.s3 *{transform-box:fill-box;transform-origin:center}' +
      '.s3 .s3-all{animation:s3b 3.2s ease-in-out infinite}' +
      '.s3 .s3-al{transform-origin:100% 100%;animation:s3p 2.6s ease-in-out infinite}' +
      '.s3 .s3-ar{transform-origin:0% 0%}' +
      '.s3 .s3-star{animation:s3s 2.2s ease-in-out infinite}' +
      '.s3 .sk-eyes{animation:s3k 4.6s infinite}' +
      '.s3.wave .s3-al{animation:s3w .42s ease-in-out infinite alternate}' +
      '.s3.dance .s3-all{animation:s3d .5s ease-in-out infinite alternate}' +
      '.s3.dance .s3-ar{animation:s3w .3s ease-in-out infinite alternate}' +
      '.s3.talk .s3-head{animation:s3t .32s ease-in-out infinite alternate}' +
      '.s3.listen .s3-head{rotate:-6deg}.s3.listen .s3-star{animation-duration:.6s}' +
      '.s3[data-ex=think] .s3-head{rotate:5deg}' +
      '.s3[data-ex=sorry] .s3-head{translate:0 2px}' +
      '.s3[data-ex=wow] .s3-all{animation:s3j .5s ease-out 1}' +
      '.s3[data-ex=sleep] .sk-eyes{scale:1 .12}' +
      '.s3.hop .s3-ar{animation:s3w .24s ease-in-out infinite alternate}.s3.hop .s3-al{animation:s3w .24s ease-in-out infinite alternate-reverse}' +
      '.s3.point .s3-ar{animation:none;rotate:-82deg;transition:rotate .25s}' +
      '.s3.wave .s3-ar{animation:s3w .5s ease-in-out infinite alternate}' +
      '@keyframes s3b{0%,100%{translate:0 0}50%{translate:0 -2.2px}}' +
      '@keyframes s3p{0%,100%{rotate:0deg}50%{rotate:-5deg}}' +
      '@keyframes s3w{from{rotate:-14deg}to{rotate:16deg}}' +
      '@keyframes s3d{from{translate:-3px 0;rotate:-5deg}to{translate:3px -6px;rotate:5deg}}' +
      '@keyframes s3t{from{translate:0 0}to{translate:0 1.6px}}' +
      '@keyframes s3j{0%{translate:0 0}40%{translate:0 -9px}100%{translate:0 0}}' +
      '@keyframes s3s{0%,100%{scale:1;filter:brightness(1)}50%{scale:1.14;filter:brightness(1.25)}}' +
      '@keyframes s3k{0%,92%,100%{scale:1 1}95%{scale:1 .1}}' +
      '@media (prefers-reduced-motion:reduce){.s3 *{animation:none!important}}';
    document.head.appendChild(s);
  }
  function star(cx, cy, R, r) { var p = []; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); } return p.join(' '); }
  function svg(g, full, ex) {
    css();
    var k = SK[idx()], u = 's3' + (++uid), gl = g === 'girl', G = k.g;
    var d = '<defs>' +
      '<linearGradient id="' + u + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + k.b[0] + '"/><stop offset=".55" stop-color="' + k.b[1] + '"/><stop offset="1" stop-color="' + k.b[2] + '"/></linearGradient>' +
      '<radialGradient id="' + u + 'h" cx=".32" cy=".22" r=".95"><stop offset="0" stop-color="' + k.h[0] + '"/><stop offset=".55" stop-color="' + k.h[1] + '"/><stop offset="1" stop-color="' + k.h[2] + '"/></radialGradient>' +
      '<linearGradient id="' + u + 't" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + k.t[0] + '"/><stop offset=".5" stop-color="' + k.t[1] + '"/><stop offset="1" stop-color="' + k.t[2] + '"/></linearGradient>' +
      '<radialGradient id="' + u + 'f" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="' + k.f[0] + '"/><stop offset="1" stop-color="' + k.f[1] + '"/></radialGradient>' +
      '<filter id="' + u + 'g" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
      '<filter id="' + u + 's" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="2.6"/></filter></defs>';
    var T = 'url(#' + u + 't)', B = 'url(#' + u + 'b)', H = 'url(#' + u + 'h)';
    var h = '<svg class="sk s3" data-g="' + g + '" data-ex="' + (ex || 'idle') + '" viewBox="' + (full ? '0 0 120 150' : '2 0 116 92') + '" aria-hidden="true" focusable="false">' + d;
    if (full) h += '<ellipse cx="60" cy="146" rx="30" ry="4.2" fill="#000" opacity=".28" filter="url(#' + u + 's)"/>';
    h += '<g class="s3-all">';
    if (full) {
      /* الأرجل والجسم */
      h += '<rect x="40" y="120" width="14" height="14" rx="6" fill="' + k.b[2] + '"/><rect x="66" y="120" width="14" height="14" rx="6" fill="' + k.b[2] + '"/>' +
        '<path d="M33 144 Q33 133 45 133 Q59 133 59 144 Z" fill="' + B + '"/><path d="M61 144 Q61 133 75 133 Q87 133 87 144 Z" fill="' + B + '"/>' +
        '<rect x="33" y="141" width="26" height="3.4" rx="1.7" fill="' + T + '"/><rect x="61" y="141" width="26" height="3.4" rx="1.7" fill="' + T + '"/>' +
        '<rect x="35" y="83" width="50" height="42" rx="17" fill="' + B + '"/>' +
        '<rect x="35" y="108" width="50" height="5.5" fill="' + T + '" opacity=".95"/>' +
        '<ellipse cx="46" cy="90" rx="9" ry="4" fill="#fff" opacity=".18" transform="rotate(-24 46 90)"/>' +
        '<rect x="43" y="89" width="34" height="21" rx="8" fill="' + k.f[1] + '" stroke="' + T + '" stroke-width="1.7"/>' +
        '<text x="60" y="106" text-anchor="middle" font-size="18" font-weight="900" font-family="Cairo,Tahoma,Arial,sans-serif" fill="' + G + '" filter="url(#' + u + 'g)">ش</text>' +
        '<circle cx="37" cy="93" r="6.3" fill="' + T + '"/><circle cx="83" cy="93" r="6.3" fill="' + T + '"/>' +
        /* الذراع الشمال: إبهام لفوق (زي الصورة) وبتتحرك */
        '<g class="s3-al"><path d="M38 97 Q16 106 11 92" fill="none" stroke="' + B + '" stroke-width="11.5" stroke-linecap="round"/><circle cx="11" cy="90" r="6.2" fill="' + T + '"/>' +
        '<ellipse cx="11" cy="80" rx="7.4" ry="7" fill="' + B + '"/><rect x="7.2" y="66.5" width="6" height="12.5" rx="3" fill="' + B + '"/><ellipse cx="8.5" cy="79" rx="2.3" ry="3.4" fill="#fff" opacity=".3"/></g>' +
        '<g class="s3-ar"><path d="M82 95 Q101 101 101 116" fill="none" stroke="' + B + '" stroke-width="11.5" stroke-linecap="round"/><circle cx="101" cy="111" r="6.2" fill="' + T + '"/><circle cx="101" cy="120" r="7.2" fill="' + B + '"/></g>';
    } else {
      h += '<rect x="30" y="80" width="60" height="30" rx="14" fill="' + B + '"/><rect x="30" y="86" width="60" height="4" fill="' + T + '" opacity=".9"/>';
    }
    /* الراس */
    h += '<g class="s3-head">' +
      '<ellipse cx="13.5" cy="52" rx="7.2" ry="13.5" fill="' + T + '"/><ellipse cx="16.5" cy="52" rx="4" ry="9.6" fill="' + k.h[2] + '"/>' +
      '<ellipse cx="106.5" cy="52" rx="7.2" ry="13.5" fill="' + T + '"/><ellipse cx="103.5" cy="52" rx="4" ry="9.6" fill="' + k.h[2] + '"/>' +
      '<rect x="17" y="17" width="86" height="69" rx="31" fill="' + H + '"/>' +
      '<path d="M29 33 Q60 12 91 33" fill="none" stroke="' + T + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<rect x="26" y="29" width="68" height="49" rx="23" fill="url(#' + u + 'f)" stroke="' + T + '" stroke-width="1.9"/>' +
      '<ellipse cx="40" cy="24" rx="15" ry="5.2" fill="#fff" opacity=".26" transform="rotate(-18 40 24)"/>' +
      '<path d="M37 41 Q45 36.5 52 41 M68 41 Q75 36.5 83 41" fill="none" stroke="' + T + '" stroke-width="2.1" stroke-linecap="round"/>';
    /* عيون */
    h += '<g class="sk-eyes">' +
      '<circle cx="46" cy="56" r="10.6" fill="#05060f" stroke="' + G + '" stroke-width="3.3" filter="url(#' + u + 'g)"/><circle cx="46" cy="56" r="7.6" fill="#05060f"/><circle cx="49.2" cy="52.2" r="2.8" fill="#fff"/><circle cx="43.4" cy="59" r="1.3" fill="#fff" opacity=".8"/>' +
      '<circle cx="74" cy="56" r="10.6" fill="#05060f" stroke="' + G + '" stroke-width="3.3" filter="url(#' + u + 'g)"/><circle cx="74" cy="56" r="7.6" fill="#05060f"/><circle cx="77.2" cy="52.2" r="2.8" fill="#fff"/><circle cx="71.4" cy="59" r="1.3" fill="#fff" opacity=".8"/></g>' +
      '<g class="sk-eh" style="fill:none;stroke:' + G + ';stroke-width:3.6;stroke-linecap:round"><path d="M37 60 Q46 47 55 60"/><path d="M65 60 Q74 47 83 60"/></g>' +
      '<g class="sk-el" style="fill:#ff5e8a;stroke:none"><path d="M46 63 C36 57 37 48 42.5 48 C45 48 46 50.5 46 50.5 C46 50.5 47 48 49.5 48 C55 48 56 57 46 63Z"/><path d="M74 63 C64 57 65 48 70.5 48 C73 48 74 50.5 74 50.5 C74 50.5 75 48 77.5 48 C83 48 84 57 74 63Z"/></g>';
    if (gl) h += '<path d="M36 49 L31.5 44.5 M84 49 L88.5 44.5 M34.5 54 L29.5 52.5 M85.5 54 L90.5 52.5" fill="none" stroke="' + T + '" stroke-width="2" stroke-linecap="round"/><circle cx="36" cy="68" r="5" fill="#ff7aa8" opacity=".38"/><circle cx="84" cy="68" r="5" fill="#ff7aa8" opacity=".38"/>';
    h += '<circle class="sk-ch" cx="36" cy="68" r="4.6" style="fill:#ff7aa8"/><circle class="sk-ch" cx="84" cy="68" r="4.6" style="fill:#ff7aa8"/>';
    /* فم */
    h += '<path class="sk-ms" d="M50 66.5 Q60 80 70 66.5 Q60 70.2 50 66.5Z" style="fill:#ff8a5b;stroke:#ffb36b;stroke-width:1.5;stroke-linejoin:round"/>' +
      '<ellipse class="sk-mt" cx="60" cy="71" rx="7" ry="5" style="fill:#2a0f12;stroke:#ffb36b;stroke-width:1.6"/>' +
      '<path class="sk-mf" d="M51 74 Q60 65.5 69 74" style="fill:none;stroke:#ffb36b;stroke-width:3;stroke-linecap:round"/>' +
      '<path class="sk-br" d="M36 42 L54 47.5 M84 42 L66 47.5" style="fill:none;stroke:' + G + ';stroke-width:2.6;stroke-linecap:round"/>' +
      '<g class="sk-dots" style="fill:' + G + '"><circle cx="92" cy="22" r="2.4"/><circle cx="99" cy="15" r="3"/><circle cx="108" cy="8" r="3.6"/></g>';
    /* هوائي / إكسسوار حسب الشكل */
    if (k.ant === 'star') h += '<line x1="60" y1="17.5" x2="60" y2="7" stroke="' + T + '" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="60" cy="17.5" rx="7" ry="3" fill="' + T + '"/><polygon class="s3-star" points="' + star(60, 5.5, 8, 3.6) + '" fill="' + T + '" filter="url(#' + u + 'g)"/>';
    else if (k.ant === 'ball') h += '<line x1="60" y1="17.5" x2="60" y2="8" stroke="' + T + '" stroke-width="2.4" stroke-linecap="round"/><circle class="s3-star" cx="60" cy="6" r="4.6" fill="' + G + '" filter="url(#' + u + 'g)"/><ellipse cx="60" cy="17.5" rx="7" ry="3" fill="' + T + '"/>';
    else if (k.ant === 'ears') h += '<path d="M27 26 L24 6 L42 18 Z" fill="' + H + '"/><path d="M29 22 L27.5 11 L37.5 18 Z" fill="' + T + '"/><path d="M93 26 L96 6 L78 18 Z" fill="' + H + '"/><path d="M91 22 L92.5 11 L82.5 18 Z" fill="' + T + '"/>';
    else if (k.ant === 'crown') h += '<path d="M44 19 L47 6 L53.5 14 L60 3.5 L66.5 14 L73 6 L76 19 Z" fill="' + T + '" filter="url(#' + u + 'g)"/><circle class="s3-star" cx="60" cy="7" r="2.3" fill="' + G + '"/>';
    if (gl) h += '<g transform="translate(90 20) rotate(18)"><path d="M0 0 L-12 -7 L-12 7 Z" fill="#ff7aa8"/><path d="M0 0 L12 -7 L12 7 Z" fill="#ff7aa8"/><circle cx="0" cy="0" r="3.6" fill="' + T + '"/></g>';
    h += '</g></g></svg>';
    return h;
  }
  window.SHIKO3D = {
    skins: SK, on: on, idx: idx, svg: svg,
    name: function () { return SK[idx()].n; },
    next: function () { var i = (idx() + 1) % SK.length; ls('shr_shiko_skin', String(i)); return i; },
    set: function (i) { ls('shr_shiko_skin', String(i)); }
  };
  try { window.dispatchEvent(new Event('shiko3d-ready')); } catch (e) {}
})();
