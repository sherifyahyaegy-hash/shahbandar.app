/* Z.10.29.15: مشغّل فيديو موحّد: لينك خارجي (m.u) عبر ShrEmbed، وغير كده فيديو التاجر المرفوع */
window.__shrVid=function(d,m,src){if(m.u&&window.ShrEmbed){d.innerHTML=ShrEmbed.html(m.u,{title:m.c||''});if(ShrEmbed.mount)ShrEmbed.mount(d);return}var v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.src=src+'#t=0.1';d.appendChild(v)};
(function(){
'use strict';
var URL_='https://wmrcjzakirjxudtovkfh.supabase.co',KEY='sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
var PLAT=!!window.LP_PLATFORM,qs=new URLSearchParams(location.search),PM=(location.pathname.match(/^\/p\/([A-Za-z0-9-]+)\/?$/)||[])[1]||'',SLUG=PLAT?'__platform':String(window.LP_SLUG||qs.get('t')||PM||'').toLowerCase().replace(/[^a-z0-9-]/g,''),TP=null,SB=null,ED={media:[]},PG=PLAT?String(qs.get('p')||'').toLowerCase().replace(/[^a-z0-9_-]/g,'').slice(0,20):(qs.get('p')||'');function curL(tp){tp=tp||{};if(PLAT)return tp.landing||{};var ok=PG&&(tp.landing_pages||[]).some(function(x){return x.key===PG});return(ok&&tp.landings&&tp.landings[PG])||tp.landing||{}}function pgv(){if(PLAT)return PG||null;return PG&&((TP&&TP.landing_pages)||[]).some(function(x){return x.key===PG})?PG:null}function cap(k){if(PLAT)return k==='imgs'?10:4;var c=(TP&&TP.landing_caps)||{};return k==='imgs'?(c.imgs==null?6:c.imgs):(c.vids==null?2:c.vids)}

/* Z.10.29.14: التقاط كود الشريك (?ref=) وكود المسوّق (?aff=) في صفحة الهبوط، عشان ما يضيعوش لما الزائر يكمّل لمتجر أو تسجيل */
try{var _rq=qs.get('ref');if(_rq&&/^[A-Za-z0-9]{4,10}$/.test(_rq))localStorage.setItem('shr_ref',_rq.toUpperCase());var _aq=String(qs.get('aff')||'').toUpperCase().replace(/[^A-Z0-9\-]/g,'').slice(0,20);if(_aq&&SLUG&&!PLAT)localStorage.setItem('shr_aff',JSON.stringify({c:_aq,s:SLUG,t:Date.now()}))}catch(e){}
var CSS=':root{--night:#0d1220;--panel:#151b2e;--line:#27304a;--gold:#d4af37;--gold2:#ecd488;--ink:#f3eedf;--mute:#98a1b6;--on:#1a1504;color-scheme:dark}'
+':root[data-tpl=fresh]{--gold:#1f9d63;--gold2:#157a4b;--on:#fff}:root[data-tpl=bold]{--gold:#ff7a1a;--gold2:#ffb066;--on:#1d0e00}'
+':root[data-th=light]{--night:#faf7ef;--panel:#fff;--line:#e3dccb;--ink:#1d1a12;--mute:#665f4f;color-scheme:light}:root[data-th=light][data-tpl=classic]{--gold:#b8891a;--gold2:#8a6410;--on:#fff}:root[data-th=light][data-tpl=bold]{--gold:#e4600a;--gold2:#b84a00;--on:#fff}'
+':root[data-th=dark][data-tpl=fresh]{--night:#0c1a14;--panel:#13271e;--line:#1f3d2f;--gold:#37c983;--gold2:#8be6b6;--on:#04180d;--ink:#e9f5ee;--mute:#93b5a2}'
+':root[data-big=on] body{font-size:20px}*{box-sizing:border-box;margin:0}'
+'body{background:var(--night);color:var(--ink);font:400 16px/1.7 "IBM Plex Sans Arabic","Segoe UI",Tahoma,sans-serif;min-height:100vh;padding:env(safe-area-inset-top) 0 calc(env(safe-area-inset-bottom) + 76px)}'
+'.wrap{max-width:720px;margin:0 auto;padding:0 18px}'
+'.hero{position:relative;text-align:center;padding:34px 18px 22px;margin:0 -18px;background-size:cover;background-position:center;border-radius:0 0 26px 26px;overflow:hidden}'
+'.hero.cv::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0008,var(--night));}.hero>*{position:relative}'
+'.logo{display:none;width:88px;height:88px;object-fit:cover;border-radius:50%;margin:0 auto 10px;border:2px solid var(--gold);box-shadow:0 6px 20px #0005}'
+'h1{font-family:"Reem Kufi",serif;font-weight:700;font-size:32px;line-height:1.25;color:var(--gold2)}.sub{color:var(--mute);margin-top:6px}.hero.cv .sub{color:var(--ink)}'
+'.chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}.chip{background:color-mix(in srgb,var(--panel) 75%,transparent);border:1px solid var(--line);border-radius:99px;padding:4px 12px;font-size:14px;backdrop-filter:blur(8px)}'
+'.cta{display:flex;flex-direction:column;gap:10px;margin:18px 0}'
+'.btn{display:block;text-align:center;padding:14px 18px;border-radius:14px;font-weight:600;text-decoration:none;font-size:17px;cursor:pointer;border:0;font-family:inherit;transition:transform .15s}.btn:active{transform:scale(.97)}'
+'.btn.main{background:var(--gold);color:var(--on);box-shadow:0 6px 18px color-mix(in srgb,var(--gold) 40%,transparent)}.btn.alt{border:1px solid var(--gold);color:var(--gold2);background:transparent}'
+'.cards{display:grid;gap:12px;margin:8px 0 18px}.card{background:color-mix(in srgb,var(--panel) 85%,transparent);border:1px solid var(--line);border-radius:16px;padding:14px 16px;backdrop-filter:blur(8px)}'
+'.card h2{font-size:17px;color:var(--gold2);margin-bottom:4px}.card p{color:var(--mute);font-size:15px;white-space:pre-line}.card p.i{color:var(--ink)}'
+'.welcome{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:12px 14px;color:var(--gold2);margin:14px 0;display:none}'
+'h2.s{font-family:"Reem Kufi",serif;font-size:21px;color:var(--gold2);margin:22px 0 10px}'
+'.gal{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gal img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:14px;border:1px solid var(--line);cursor:zoom-in}'
+'.vids{display:grid;gap:12px;margin-bottom:12px}.vids video{width:100%;max-height:420px;border-radius:16px;background:#000;border:1px solid var(--line)}.cap{font-size:13px;color:var(--mute);margin-top:3px}'
+'details{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:8px}summary{cursor:pointer;font-weight:600}details p{color:var(--mute);margin-top:6px;font-size:15px}'
+'.social{text-align:center;padding:14px 0;font-size:14px}.social a{color:var(--gold);margin:0 8px}'
+'footer{text-align:center;color:var(--mute);font-size:13px;padding:18px 0 30px}footer a,footer button{color:var(--mute);background:none;border:0;font:inherit;text-decoration:underline;cursor:pointer}'
+'.bar{position:sticky;top:0;z-index:30;background:var(--gold);color:var(--on);text-align:center;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;font-weight:600;font-size:15px;display:none}.bar b{direction:ltr;display:inline-block;margin:0 6px}.bar button{background:var(--on);color:var(--gold);border:0;border-radius:8px;padding:3px 10px;font:inherit;cursor:pointer;margin-inline-start:6px}'
+'.fab{position:fixed;inset-inline-start:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:20;display:none;width:56px;height:56px;border-radius:50%;background:#25d366;color:#fff;align-items:center;justify-content:center;font-size:28px;text-decoration:none;box-shadow:0 4px 14px #0006;animation:pl 2.4s infinite}'
+'@keyframes pl{0%{box-shadow:0 0 0 0 #25d36699}70%{box-shadow:0 0 0 16px #25d36600}100%{box-shadow:0 0 0 0 #25d36600}}'
+'.tools{position:fixed;inset-inline-end:12px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:20;display:flex;gap:8px}.tools button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:var(--panel);color:var(--ink);font:600 15px inherit;cursor:pointer}'
+'.rv{opacity:0;transform:translateY(16px);transition:opacity .6s,transform .6s}.rv.in{opacity:1;transform:none}@media(prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}.fab{animation:none}}'
+'.md{position:fixed;inset:0;background:#000b;z-index:50;display:none;align-items:flex-end;justify-content:center}.md.on{display:flex}'
+'.sheet{background:var(--panel);width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px;border:1px solid var(--line)}.sheet h3{color:var(--gold2);margin-bottom:6px}'
+'label{display:block;font-size:14px;color:var(--mute);margin:10px 0 4px}input,textarea,select{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--night);color:var(--ink);font:inherit}textarea{min-height:76px;resize:vertical}'
+'.msg{margin-top:10px;font-size:14px;color:var(--gold2)}.row{display:flex;gap:8px;margin-top:14px}.row .btn{flex:1;padding:11px}'
+'.mi{display:flex;gap:8px;align-items:center;background:var(--night);border:1px solid var(--line);border-radius:10px;padding:6px;margin-top:8px}.mi img{width:46px;height:46px;object-fit:cover;border-radius:8px}.mi .v{width:46px;height:46px;display:flex;align-items:center;justify-content:center;font-size:22px}.mi input{flex:1;padding:6px 8px}.mi button{border:0;background:none;color:var(--ink);font-size:18px;cursor:pointer}'
+'.lb{position:fixed;inset:0;background:#000e;z-index:60;display:none;align-items:center;justify-content:center}.lb.on{display:flex}.lb img{max-width:96vw;max-height:92vh;border-radius:10px}'
+':root[data-tpl=royal]{--night:#0b0d1f;--panel:#14173a;--line:#2a2f66;--gold:#8f7dff;--gold2:#c9bfff;--on:#0b0720;--ink:#eef0ff;--mute:#9aa0d0}:root[data-th=light][data-tpl=royal]{--night:#f6f5ff;--panel:#fff;--line:#dcd8f5;--ink:#1a1840;--mute:#5d5a85;--gold:#5b45e0;--gold2:#3e2bb5;--on:#fff}'
+':root[data-tpl=rose]{--night:#1a0d14;--panel:#2a1420;--line:#4d2438;--gold:#ff6b9a;--gold2:#ffb3cd;--on:#2a0714;--ink:#fff0f5;--mute:#cfa3b4}:root[data-th=light][data-tpl=rose]{--night:#fff7f9;--panel:#fff;--line:#f1d5de;--ink:#2a1219;--mute:#7d5a66;--gold:#d6336c;--gold2:#a61e4d;--on:#fff}'
+':root[data-tpl=ocean]{--night:#071a24;--panel:#0d2a3a;--line:#16445c;--gold:#22c5e8;--gold2:#8ae8ff;--on:#02222c;--ink:#e8f8ff;--mute:#8fb6c6}:root[data-th=light][data-tpl=ocean]{--night:#f2fbff;--panel:#fff;--line:#cfe8f1;--ink:#0b2530;--mute:#46687a;--gold:#0b8fb3;--gold2:#066985;--on:#fff}'
+'.hero:not(.cv)::before{content:"";position:absolute;inset:-40% -10% auto;height:260px;background:radial-gradient(closest-side,color-mix(in srgb,var(--gold) 28%,transparent),transparent);filter:blur(8px);z-index:0;animation:gl 7s ease-in-out infinite alternate}@keyframes gl{to{transform:translateX(30px) scale(1.12)}}@media(prefers-reduced-motion:reduce){.hero:not(.cv)::before{animation:none}}'
+'.steps{display:grid;gap:10px}.stp{display:flex;gap:12px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:10px 14px}.stp b{flex:0 0 34px;height:34px;border-radius:50%;background:var(--gold);color:var(--on);display:flex;align-items:center;justify-content:center}'
+'.admb{background:#b45309;color:#fff;text-align:center;padding:8px 12px;font-size:14px;position:sticky;top:0;z-index:40}'
+'.lead{margin-top:6px}.lead input,.lead textarea{margin-bottom:8px}.hp{position:absolute;top:0;left:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none}html{overflow-x:clip}'
+':root[data-tpl=sunset]{--night:#1c0f1a;--panel:#2b1626;--line:#4f2a45;--gold:#ff8a5b;--gold2:#ffc2a6;--on:#2a0d03;--ink:#fff1ec;--mute:#d4aab9}:root[data-th=light][data-tpl=sunset]{--night:#fff6f2;--panel:#fff;--line:#f3d8cf;--ink:#2b1626;--mute:#7e5c68;--gold:#e0553a;--gold2:#b23a22;--on:#fff}'
+':root[data-tpl=mint]{--night:#08191a;--panel:#0f2a2b;--line:#17474a;--gold:#2dd4bf;--gold2:#99f6e4;--on:#042f2e;--ink:#e6fffb;--mute:#8cc0bb}:root[data-th=light][data-tpl=mint]{--night:#f0fdfa;--panel:#fff;--line:#c9efe8;--ink:#0b2b29;--mute:#46736e;--gold:#0d9488;--gold2:#0f766e;--on:#fff}'
+':root[data-tpl=graphite]{--night:#0e0e10;--panel:#18181b;--line:#2c2c31;--gold:#e5e7eb;--gold2:#ffffff;--on:#0e0e10;--ink:#f4f4f5;--mute:#a1a1aa}:root[data-th=light][data-tpl=graphite]{--night:#fafafa;--panel:#fff;--line:#e4e4e7;--ink:#18181b;--mute:#52525b;--gold:#18181b;--gold2:#27272a;--on:#fff}'
+'.brand{display:inline-flex;gap:8px;align-items:center;font-family:"Reem Kufi",serif;font-weight:700;font-size:24px;color:var(--gold2);margin-bottom:6px}.brand i{width:32px;height:32px;border-radius:10px;background:linear-gradient(135deg,var(--gold),var(--gold2));display:inline-block}'
+'.phone{margin:24px auto 0;width:230px;border-radius:30px;border:2px solid var(--line);background:var(--panel);padding:14px 12px;box-shadow:0 24px 60px #0007;animation:up 5s ease-in-out infinite alternate;text-align:start}@keyframes up{to{transform:translateY(-10px)}}.phone .t{height:10px;width:46%;border-radius:6px;background:var(--gold);margin:4px 0 12px}.phone .r{display:flex;justify-content:space-between;align-items:center;border:1px solid var(--line);border-radius:12px;padding:8px 10px;margin-bottom:8px;font-size:13px}.phone .r span:last-child{color:var(--gold2);font-weight:600}.phone .g{background:var(--gold);color:var(--on);border-radius:12px;text-align:center;padding:8px;font-weight:600;font-size:14px;margin-top:10px}@media(prefers-reduced-motion:reduce){.phone{animation:none}}'
+'.hero.hv{isolation:isolate}.hvid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}.hero.hv::before{z-index:-1}'
+'.trust{display:flex;gap:8px;overflow-x:auto;padding:12px 2px;margin:0 -2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.trust::-webkit-scrollbar{display:none}.trust span{flex:0 0 auto;border:1px solid var(--line);background:color-mix(in srgb,var(--panel) 80%,transparent);border-radius:99px;padding:6px 14px;font-size:14px;font-weight:600;color:var(--gold2)}'
+'.oc{text-align:center}.oc .ot{font-weight:600;color:var(--gold2);margin-bottom:8px}.oc .ob{display:flex;gap:8px;justify-content:center;direction:ltr}.oc .ob div{min-width:64px;background:var(--night);border:1px solid var(--line);border-radius:12px;padding:8px 6px}.oc .ob b{display:block;font-size:24px;font-variant-numeric:tabular-nums}.oc .ob small{color:var(--mute);font-size:12px}'
+'.ic{font-size:26px;margin-bottom:4px}'
+'.plans{display:grid;gap:12px}.plan{position:relative;background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:18px 16px;text-align:center}.plan.hot{border:2px solid var(--gold);box-shadow:0 10px 30px color-mix(in srgb,var(--gold) 30%,transparent)}.plan .bd{position:absolute;top:-12px;inset-inline:0;margin:auto;width:max-content;background:var(--gold);color:var(--on);border-radius:99px;padding:2px 12px;font-size:12px;font-weight:700}.plan h3{font-family:"Reem Kufi",serif;font-size:21px;color:var(--gold2)}.plan .pr{font-size:28px;font-weight:700;margin:6px 0}.plan ul{list-style:none;padding:0;margin:8px 0 12px;text-align:start;color:var(--mute);font-size:15px}.plan li:before{content:"✔ ";color:var(--gold)}'
+'.cmp{overflow-x:auto;border:1px solid var(--line);border-radius:14px}.cmp table{width:100%;border-collapse:collapse;font-size:15px}.cmp th,.cmp td{padding:10px 12px;border-bottom:1px solid var(--line);text-align:start}.cmp th{background:var(--panel);color:var(--gold2)}.cmp td:nth-child(2){color:var(--gold2);font-weight:600}.cmp tr:last-child td{border-bottom:0}'
+'.sl{position:relative}.slr{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.slr::-webkit-scrollbar{display:none}.slc{flex:0 0 82%;max-width:320px;scroll-snap-align:center;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px 16px}.slc b{color:var(--gold2)}.slc p{color:var(--mute);font-size:15px;margin-top:4px}.sln{display:flex;justify-content:center;gap:10px}.sln button{width:38px;height:38px;border-radius:50%;border:1px solid var(--line);background:var(--panel);color:var(--ink);font-size:18px;cursor:pointer}'
+'.stk{position:fixed;inset-inline:0;bottom:0;z-index:25;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--night) 86%,transparent);backdrop-filter:blur(10px);border-top:1px solid var(--line);display:none}.stk .btn{padding:12px;max-width:520px;margin:0 auto}@media(max-width:699px){.stk.on{display:block}.fab.pl{display:none!important}.tools{bottom:calc(84px + env(safe-area-inset-bottom))}}@media(min-width:700px){.plans{grid-template-columns:repeat(3,1fr)}.slc{flex-basis:300px}}'
+'#px label.ck{display:flex;gap:8px;align-items:center;margin:6px 0}#px label.ck input{width:auto}#px h4{margin:14px 0 4px;color:var(--gold2)}'
+'@media(min-width:640px){.cta{flex-direction:row}.btn{flex:1}.cards{grid-template-columns:repeat(3,1fr)}.gal{grid-template-columns:repeat(3,1fr)}}';
var HTML='<div class="bar" id="bar"><span id="barT"></span><b id="barC"></b><button id="barK" hidden></button></div>'
+'<div class="admb" id="admb" hidden></div><main class="wrap"><header class="hero" id="hero"><img id="logo" class="logo" alt=""><h1 id="nm"></h1><p class="sub" id="sb"></p><div class="chips" id="chips"></div></header>'
+'<div id="wel" class="welcome"></div>'
+'<div class="cta"><a class="btn main" id="go" href="./">ادخل قايمة الأسعار واطلب</a><a class="btn alt" id="wa" href="#" hidden>كلّمنا على واتساب</a></div>'
+'<section class="cards" id="cards"></section><div id="vd" hidden><h2 class="s">شوف بنفسك</h2><div class="vids" id="vdL"></div></div><div id="gl" hidden><div class="gal" id="glL"></div></div>'
+'<div id="pn" class="card rv" hidden><h2>الأسعار والعروض</h2><p id="pnT"></p></div><div id="mo" class="card rv" hidden style="margin-top:12px"><h2>الحد الأدنى للطلب</h2><p id="moT"></p></div>'
+'<div id="stp" hidden><h2 class="s">إزاي بتطلب؟</h2><div class="steps" id="stpL"></div></div><div id="fq" hidden><h2 class="s">أسئلة شائعة</h2><div id="fqL"></div></div><section id="ld" class="card lead rv" style="margin-top:18px"><h2 id="ldT">سيب بياناتك ونكلمك</h2><form id="ldF" autocomplete="on"><label for="ldN">الاسم</label><input id="ldN" maxlength="60" required autocomplete="name"><label for="ldP">الموبايل</label><input id="ldP" inputmode="tel" maxlength="16" required autocomplete="tel"><label for="ldO">طلبك أو ملاحظة (اختياري)</label><textarea id="ldO" maxlength="300"></textarea><input class="hp" id="ldH" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn main" id="ldS" type="submit" style="width:100%">ابعت</button><div class="msg" id="ldM"></div><a class="btn alt" id="ldW" target="_blank" rel="noopener" hidden style="margin-top:8px">كمّل على واتساب</a></form></section><div class="cta"><button class="btn alt" id="sh" type="button">شارك الصفحة على واتساب</button><button class="btn alt" id="qrB" type="button">QR للصفحة</button></div><div id="qrBox" class="card" hidden style="text-align:center"><img id="qrI" alt="QR" width="220" height="220" style="max-width:100%;border-radius:12px;background:#fff"><div class="cap">اضغط مطوّلًا على الصورة واحفظها للطباعة أو المشاركة.</div></div>'
+'<div id="soc" class="social"></div><footer>تشغيل <a href="/start.html">الشاهبندر</a> · <a href="/?page=privacy">سياسة الخصوصية</a> · <button id="lg" type="button" hidden>دخول التاجر</button></footer></main>'
+'<a class="fab" id="fab" href="#" target="_blank" rel="noopener" aria-label="واتساب">💬</a><div class="tools"><button id="tg" type="button" aria-label="نهاري وليلي">🌓</button><button id="bg" type="button" aria-label="خط كبير">أأ</button></div>'
+'<div class="lb" id="lb"><img id="lbI" alt=""></div>'
+'<div class="md" id="md"><div class="sheet"><div id="v1"><h3>دخول التاجر</h3><label>الإيميل</label><input id="em" type="email" autocomplete="username"><label>الباسورد</label><input id="pw" type="password" autocomplete="current-password">'
+'<div class="row"><button class="btn main" id="doLg" type="button">دخول</button><button class="btn alt" id="x1" type="button">إلغاء</button></div><div class="msg" id="m1"></div></div>'
+'<div id="v2" hidden><h3>تعديل صفحة الهبوط</h3><label>شكل الصفحة</label><select id="e_tp"><option value="classic">كلاسيك (ليلي ذهبي)</option><option value="fresh">منعش (أخضر فاتح)</option><option value="bold">جريء (برتقالي)</option><option value="royal">ملكي (بنفسجي)</option><option value="rose">وردي (عناية وجمال)</option><option value="ocean">أزرق بحري (خدمات)</option></select>'
+'<label>قالب جاهز (يملا النصوص ويتعدّل بعد كده)</label><select id="e_pr"><option value="">— اختار لو عايز —</option><option value="wholesale">تاجر جملة</option><option value="retail">سوبر ماركت / تجزئة</option><option value="food">مطعم / أكل</option><option value="beauty">مستحضرات وعناية</option><option value="services">خدمات</option><option value="premium">أنيق عام</option></select><label>العنوان الرئيسي</label><input id="e_h" maxlength="120"><label>العنوان الداعم</label><input id="e_s" maxlength="240"><label>نص زر الدخول للقايمة</label><input id="e_c" maxlength="40">'
+'<label>مميزات (كل ميزة في سطر، حد أقصى 6)</label><textarea id="e_b"></textarea><label>خطوات الطلب (كل خطوة في سطر، حد أقصى 4)</label><textarea id="e_st"></textarea><label>ملاحظة الأسعار والعروض</label><textarea id="e_p" maxlength="600"></textarea>'
+'<label>العرض: النص (فاضي = مفيش عرض)</label><input id="e_o" maxlength="160"><label>العرض: كود الخصم (اختياري)</label><input id="e_k" maxlength="30"><label>العرض: ينتهي في (اختياري)</label><input id="e_t" type="datetime-local">'
+'<label>أسئلة شائعة (كل سطر: السؤال | الجواب)</label><textarea id="e_f"></textarea><label style="display:flex;gap:8px;align-items:center"><input id="e_ld" type="checkbox" style="width:auto"> نموذج «سيب بياناتك» ظاهر في الصفحة</label><label>عنوان النموذج (اختياري)</label><input id="e_lt" maxlength="60"><label>رسالة الواتساب الجاهزة</label><input id="e_w" maxlength="200"><label>خلفية الصفحة (اختياري): رابط صورة أو فيديو mp4/webm يبدأ بـ https</label><input id="e_bg" dir="ltr" placeholder="https://..."><label>تعتيم الخلفية (عشان الكلام يتقري)</label><select id="e_bgd"><option value="0.3">خفيف</option><option value="0.5">متوسط</option><option value="0.7">قوي</option><option value="0.85">قوي جدًا</option></select>'
+'<label id="o_l">ترتيب أقسام الصفحة (اسحب ☰ أو استخدم الأسهم)</label><div id="oL"></div><label id="e_ml">صور وفيديوهات الصفحة</label><div id="mL"></div><div class="row"><label class="btn alt" style="margin:0">+ صورة<input id="upI" type="file" accept="image/*" hidden></label><label class="btn alt" style="margin:0">+ فيديو<input id="upV" type="file" accept="video/mp4,video/webm,video/quicktime" hidden></label><button class="btn alt" id="upL" type="button" style="margin:0">📚 من المكتبة</button><input id="upU" dir="ltr" placeholder="أو لينك فيديو (يوتيوب، فيميو، تيك توك، إنستجرام، mp4)" style="flex:1;min-width:160px;margin:0"><button class="btn alt" id="upUb" type="button" style="margin:0">+ أضف اللينك</button></div>'
+'<div class="msg" id="mU"></div><div class="row"><button class="btn main" id="sv" type="button">حفظ</button><a class="btn alt" href="/admin.html">لوحة التاجر</a></div><div class="row"><button class="btn alt" id="stB" type="button">📊 الأرقام والعملاء</button></div><div class="row"><button class="btn alt" id="x2" type="button">إغلاق</button><button class="btn alt" id="out" type="button">خروج</button></div><div class="msg" id="m2"></div></div><div id="v3" hidden><h3>الأرقام والعملاء</h3><label>الفترة</label><select id="sD"><option value="7">آخر 7 أيام</option><option value="30" selected>آخر 30 يوم</option><option value="90">آخر 90 يوم</option></select><div id="sB" style="margin-top:10px"></div><div class="row"><button class="btn alt" id="csvB" type="button">⬇️ ملف CSV للعملاء</button><button class="btn alt" id="x3" type="button">رجوع للتعديل</button></div></div></div></div>';
function $(i){return document.getElementById(i)}
function waLink(v){v=String(v||'').trim();if(!v)return'';if(/^https?:\/\//.test(v))return v;var d=v.replace(/\D/g,'');if(d.charAt(0)==='0')d='20'+d.slice(1);return d?'https://wa.me/'+d:''}
function tok(){try{var x=JSON.parse(localStorage.getItem((/(^|\/)(platform|check)(\.html)?\/?$/.test(location.pathname)?'sb-shr-tower-auth-token':/(^|\/)(admin|library|tools|tools-plus|home|start|lp|nour)(\.html)?\/?$/.test(location.pathname)?'sb-shr-merchant-auth-token':'sb-shr-store-auth-token'))||'null');return x&&x.access_token&&(!x.expires_at||x.expires_at*1000>Date.now()+60000)?x.access_token:null}catch(e){return null}}
function rpc1(fn,a,t){return fetch(URL_+'/rest/v1/rpc/'+fn,{method:'POST',keepalive:true,headers:{'apikey':KEY,'Authorization':'Bearer '+(t||KEY),'Content-Type':'application/json'},body:JSON.stringify(a)})}
function rpc(fn,a){var t=(fn==='landing_public'||fn==='platform_landing_get')?tok():null;return rpc1(fn,a,t).then(function(r){return t&&r.status===401?rpc1(fn,a,null):r})}
function sv(k,v){try{localStorage.setItem(k,v)}catch(e){}}function gv(k){try{return localStorage.getItem(k)}catch(e){return null}}
function pub(b,p){return URL_+'/storage/v1/object/public/'+b+'/'+encodeURI(p)}
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
$('app').innerHTML=HTML;if(PLAT)platDom();
var R=document.documentElement;
function theme(tpl){R.setAttribute('data-tpl',tpl||'classic');R.setAttribute('data-th',gv('lp_th')||(tpl==='fresh'?'light':'dark'))}theme('classic');
if(gv('lp_big')==='on')R.setAttribute('data-big','on');
$('tg').onclick=function(){var n=R.getAttribute('data-th')==='light'?'dark':'light';R.setAttribute('data-th',n);sv('lp_th',n)};
$('bg').onclick=function(){var n=R.getAttribute('data-big')==='on'?'off':'on';R.setAttribute('data-big',n);sv('lp_big',n)};
var vid=gv('lp_vid');if(!vid){vid='v'+Math.random().toString(36).slice(2,12)+Date.now().toString(36);sv('lp_vid',vid)}
if(!PLAT)rpc('record_visit',{p_slug:SLUG,p_vid:vid}).catch(function(){});
var SRC=qs.get('utm_source')||qs.get('src')||'',io=null;if(!SRC&&document.referrer){try{var rh=new URL(document.referrer).hostname;if(rh&&rh!==location.hostname)SRC=/facebook|fb\./.test(rh)?'facebook':/instagram/.test(rh)?'instagram':/google/.test(rh)?'google':/t\.co|twitter|x\.com/.test(rh)?'x':/tiktok/.test(rh)?'tiktok':/whatsapp/.test(rh)?'whatsapp':rh.replace(/^www\./,'').slice(0,30)}catch(e){}}
function reveal(){if(!(window.IntersectionObserver)){document.querySelectorAll('.rv').forEach(function(e){e.classList.add('in')});return}
 if(!io)io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});
 document.querySelectorAll('.rv:not(.in)').forEach(function(e){io.observe(e)})}
function chip(t){var c=document.createElement('span');c.className='chip';c.textContent=t;$('chips').appendChild(c)}
function drawBgL(L){var b=L&&L.bg,el=document.getElementById('lpBg'),H=document.documentElement;if(!b||!/^https:\/\//.test(b.url||'')){if(el){el.remove();H.style.background='';document.body.style.background=''}return}
var dm=b.dim==null?.5:b.dim;if(el&&el.getAttribute('data-u')===b.url){el.lastChild.style.opacity=dm;return}
if(el)el.remove();el=document.createElement('div');el.id='lpBg';el.setAttribute('data-u',b.url);el.style.cssText='position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none';var v=/\.(mp4|webm)(\?|$)/i.test(b.url),m=document.createElement(v?'video':'img');m.src=b.url;if(v){m.muted=true;m.loop=true;m.autoplay=true;m.playsInline=true;m.setAttribute('muted','')}m.style.cssText='width:100%;height:100%;object-fit:cover';var d=document.createElement('div');d.style.cssText='position:absolute;inset:0;background:var(--night,#000);opacity:'+dm;el.appendChild(m);el.appendChild(d);document.body.insertBefore(el,document.body.firstChild);H.style.background='var(--night,#000)';document.body.style.background='transparent'}
function render(tp){
 if(PLAT)return renderP(tp);
 var L=curL(tp);drawBgL(L);var wl=waLink(tp.whatsapp);theme(L.template);document.title=(L.headline||tp.name||document.title);
 $('nm').textContent=L.headline||tp.name||'';$('sb').textContent=L.sub||'';$('go').textContent=L.cta_text||'ادخل قايمة الأسعار واطلب';if(!PLAT&&SLUG){var _pr=String(qs.get('pr')||'').replace(/[^A-Za-z0-9_-]/g,'');var _af=String(qs.get('aff')||'').toUpperCase().replace(/[^A-Z0-9\-]/g,'').slice(0,20);$('go').href='/?t='+SLUG+(_pr?'&pr='+encodeURIComponent(_pr):'')+(_af?'&aff='+encodeURIComponent(_af):'')}
 if(tp.logo_path){var l=$('logo');l.src=pub('product-images',tp.logo_path);l.alt=tp.name||'';l.style.display='block'}
 var media=L.media||[],hero=media.filter(function(m){return m.t==='img'&&m.hero})[0]||null,h=$('hero');
 if(hero){h.style.backgroundImage='url("'+pub('product-images',hero.p)+'")';h.classList.add('cv')}else{h.style.backgroundImage='';h.classList.remove('cv')}
 $('chips').innerHTML='';var mo=Number(tp.min_order||0);if(mo>0)chip('حد أدنى '+mo+' جنيه');if(Number(tp.signups_week)>=3)chip('🔥 '+tp.signups_week+' عميل جديد الأسبوع ده');chip('جملة وقطاعي');
 if(wl){var msg=(L.wa_text||'أهلًا، عايز أستفسر عن الأسعار')+(SRC?' (من '+SRC+')':'');var u=wl+(wl.indexOf('?')<0?'?text='+encodeURIComponent(msg):'');[$('wa'),$('fab')].forEach(function(a){a.href=u});$('wa').hidden=false;$('fab').style.display='flex'}
 var w=tp.welcome&&(tp.welcome.ar||tp.welcome.en||tp.welcome.es);if(w){var e=$('wel');e.textContent='“'+w+'”';e.style.display='block'}
 var c=$('cards');c.innerHTML='';
 var bl=(L.bullets&&L.bullets.length)?L.bullets.map(function(t){return['✔ '+t,'']}):[['جملة وقطاعي','أسعار الجملة وأسعار القطاعي في مكان واحد، وتطلب بالكمية اللي تناسبك.'],['طلب سهل','اختار منتجاتك من القايمة، ابعت الطلب، وهنتواصل معاك لتأكيده.']];
 bl.forEach(function(x){var d=document.createElement('div');d.className='card rv';if(x[1]){var hh=document.createElement('h2');hh.textContent=x[0];d.appendChild(hh)}var p=document.createElement('p');if(!x[1])p.className='i';p.textContent=x[1]||x[0];d.appendChild(p);c.appendChild(d)});
 var vs=media.filter(function(m){return m.t==='vid'}),gi=media.filter(function(m){return m.t==='img'&&!m.hero});
 $('vdL').innerHTML='';vs.forEach(function(m){var d=document.createElement('div');d.className='rv';window.__shrVid(d,m,m.u?'':pub('videos',m.p));if(m.c){var k=document.createElement('div');k.className='cap';k.textContent=m.c;d.appendChild(k)}$('vdL').appendChild(d)});$('vd').hidden=!vs.length;
 $('glL').innerHTML='';gi.forEach(function(m){var i=document.createElement('img');i.loading='lazy';i.className='rv';i.alt=m.c||'';i.src=pub('product-images',m.p);i.onclick=function(){$('lbI').src=i.src;$('lb').classList.add('on')};$('glL').appendChild(i)});$('gl').hidden=!gi.length;
 if(L.price_note){$('pnT').textContent=L.price_note;$('pn').hidden=false}else $('pn').hidden=true;
 if(mo>0){$('moT').textContent=mo+' جنيه';$('mo').hidden=false}
 var fl=$('fqL');fl.innerHTML='';(L.faq||[]).forEach(function(x){var d=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('p');s.textContent=x.q;p.textContent=x.a||'';d.appendChild(s);d.appendChild(p);fl.appendChild(d)});$('fq').hidden=!(L.faq&&L.faq.length);
 var s=tp.social||{},nm={facebook:'فيسبوك',instagram:'انستجرام',tiktok:'تيك توك',youtube:'يوتيوب',x:'تويتر (X)',website:'الموقع'},box=$('soc');box.innerHTML='';
 Object.keys(nm).forEach(function(k){var v=String(s[k]||'').trim();if(!v)return;if(!/^https?:\/\//.test(v))v='https://'+v;var a=document.createElement('a');a.href=v;a.target='_blank';a.rel='noopener';a.textContent=nm[k];box.appendChild(a)});
 offer(L.offer);$('lg').hidden=!(tp.features&&tp.features.landing_edit);extra(tp,L);applyOrder(L);reveal()}
var tm=null;
function offer(o){if(tm){clearInterval(tm);tm=null}$('bar').style.display='none';if(!o||!o.text)return;
 var end=o.ends_at?new Date(o.ends_at).getTime():0;if(o.ends_at&&(isNaN(end)||end<=Date.now()))return;
 $('barT').textContent=o.text;$('bar').style.display='block';
 if(o.code){var k=$('barK');k.hidden=false;k.textContent='انسخ الكود '+o.code;k.onclick=function(){try{navigator.clipboard.writeText(o.code);k.textContent='اتنسخ ✔'}catch(e){}}}
 function tick(){if(!end){$('barC').textContent='';return}var d=end-Date.now();if(d<=0){$('bar').style.display='none';clearInterval(tm);return}
  var h=Math.floor(d/3600000),m=Math.floor(d%3600000/60000),s=Math.floor(d%60000/1000),dd=Math.floor(h/24);
  $('barC').textContent=(dd?dd+'ي ':'')+('0'+(h%24)).slice(-2)+':'+('0'+m).slice(-2)+':'+('0'+s).slice(-2)}
 tick();if(end)tm=setInterval(tick,1000)}
function shikoBoot(){if(PLAT)return shikoP();var f=(TP&&TP.features)||{},c=(TP&&TP.shiko)||{};if(window.__shrLP||f.shiko===false||c.landing===false||c.mode==='hidden')return;
 window.__shrLP={slug:SLUG,cfg:function(){return(TP&&TP.shiko)||{}},fill:function(d){d=d||{};var n=$('ldN'),p=$('ldP'),o=$('ldO');if(n&&d.name)n.value=d.name;if(p&&d.phone)p.value=d.phone;if(o&&d.field&&!o.value)o.value='مجالي: '+d.field;var f=$('ldF');if(f&&f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});var m=$('ldM');if(m)m.textContent='راجع بياناتك واضغط «ابعت» ✔'},tp:function(){return TP},go:function(){return $('go').href},pub:pub,
  wa:function(t){var wl=waLink(TP&&TP.whatsapp);return wl?wl+(wl.indexOf('?')<0?'?text='+encodeURIComponent(t||''):''):''},
  cat:function(){return rpc('guest_catalog',{p_slug:SLUG}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}};
 var s3=document.createElement('script');s3.src='/shiko-3d.js';s3.defer=true;document.head.appendChild(s3);var s=document.createElement('script');s.src='/shiko.js';s.defer=true;document.head.appendChild(s)}
/* Z.10.29.14: العروض الشغالة في صفحة الهبوط (من shop_offers) + تغذية شيكو بيها عن طريق ShrOff */
function offerLabel(o){var c=o.config||{},k=o.kind;try{if(k==='qty')return (c.mode==='percent'?'خصم '+c.value+'%':'خصم '+c.value+' ج')+' عند شراء '+c.min_qty+' أو أكتر';if(k==='bxgy')return 'اشتري '+((c.buy||{}).qty||1)+' وخد '+((c.get||{}).qty||1)+((c.percent&&c.percent<100)?' بخصم '+c.percent+'%':' هدية');if(k==='bundle')return 'باقة بسعر '+c.price+' ج';if(k==='combo')return 'كومبو: اختار '+c.pick+(c.mode==='price'?' بـ'+c.value+' ج':'')}catch(e){}return o.descr||''}
function loadOffers(tp){if(PLAT||!tp||!tp.id)return;rpc('shop_offers',{p_tenant:tp.id}).then(function(r){return r.ok?r.json():[]}).then(function(L){var now=Date.now();L=(Array.isArray(L)?L:[]).filter(function(o){var t=o&&o.ends_at?Date.parse(o.ends_at):NaN;return o&&o.name&&(isNaN(t)||t>now)});window.ShrOff={list:function(){return L},open:function(id){var g=$('go');var b=(g&&g.getAttribute('href'))||'/?t='+SLUG;location.href=b+(b.indexOf('?')>-1?'&':'?')+'o='+encodeURIComponent(id)}};var old=$('ofr');if(old)old.remove();if(!L.length)return;var box=document.createElement('div');box.id='ofr';box.className='card rv in';var h=document.createElement('h2');h.textContent='🎁 العروض الشغالة دلوقتي';box.appendChild(h);L.slice(0,6).forEach(function(o){var p=document.createElement('p');p.className='i';var b=document.createElement('b');b.textContent=o.name;p.appendChild(b);var d=offerLabel(o);if(d){p.appendChild(document.createTextNode(' — '+d))}if(o.ends_at){p.appendChild(document.createTextNode(' (لحد '+new Date(o.ends_at).toLocaleDateString('ar-EG')+')'))}box.appendChild(p)});var ref=$('pn')||$('cards');if(ref&&ref.parentNode)ref.parentNode.insertBefore(box,ref)}).catch(function(){})}
function load(){if(PLAT)return loadP();if(!SLUG){gate('missing',{});return Promise.resolve()}return rpc('landing_public',{p_slug:SLUG,p_page:PG||null}).then(function(r){return r.ok?r.json():null}).then(function(tp){if(!tp)return;if(tp.lp_state==='missing'){gate('missing',tp);return}if(tp.lp_state==='paused'){gate('paused',tp);return}TP=tp;render(tp);metaFor(tp);admBanner(tp);loadOffers(tp);newPill();if(!load.v){load.v=1;track('view')}shikoBoot();if(qs.get('edit')==='1'&&!load.done){load.done=1;tryEdit()}}).catch(function(){})}
$('lb').onclick=function(){$('lb').classList.remove('on')};
$('sh').onclick=function(){var u=location.origin+location.pathname+(PLAT?(PG?'?p='+encodeURIComponent(PG):''):location.search.indexOf('t=')>-1?'?t='+SLUG+(PG?'&p='+encodeURIComponent(PG):''):''),t=($('nm').textContent||'')+' — '+u;if(navigator.share){navigator.share({title:$('nm').textContent,url:u}).catch(function(){})}else window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank')};
/* دخول وتعديل */
function md(on){$('md').classList.toggle('on',on)}
function cli(){if(SB)return SB;if(!window.supabase)return null;SB=window.supabase.createClient(URL_,KEY,{auth:{storageKey:'sb-shr-merchant-auth-token'}});return SB}
function show(v){$('v1').hidden=v!==1;$('v2').hidden=v!==2;$('v3').hidden=v!==3}
function shrDrag(box,onDone){[].forEach.call(box.querySelectorAll('[data-dh]'),function(h){h.style.touchAction='none';h.style.cursor='grab';h.style.userSelect='none';
 h.addEventListener('pointerdown',function(e){e.preventDefault();var item=h.closest('[data-di]'),items=[].slice.call(box.querySelectorAll('[data-di]')),from=items.indexOf(item),to=from;if(from<0)return;item.style.opacity='.55';
  function mv(ev){var y=ev.clientY;for(var i=0;i<items.length;i++){var r=items[i].getBoundingClientRect();if(y>=r.top&&y<=r.bottom){to=i;break}}items.forEach(function(it,k){it.style.outline=(k===to&&to!==from)?'2px dashed #d4af37':''})}
  function up(){document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);item.style.opacity='';items.forEach(function(it){it.style.outline=''});if(to!==from)onDone(from,to)}
  document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)})})}
/* ===== Z.10.14: ترتيب أقسام الصفحة بالسحب (مفتاح order) ===== */
var ORD_ALL=[['feat','المميزات'],['steps','الخطوات'],['vids','الفيديوهات'],['gal','الصور'],['price','الأسعار والحد الأدنى'],['faq','الأسئلة الشائعة']],ORD_P=[['plans','الباقات'],['compare','المقارنة'],['clients','العملاء']],DRAG_ON=true,DEF_ORD=null;
function ordList(){return PLAT?ORD_ALL.slice(0,4).concat(ORD_P,ORD_ALL.slice(4)):ORD_ALL}
function secNodes(k){var m={feat:['fh','cards'],steps:['stp'],vids:['vd'],gal:['gl'],price:['pn','mo'],faq:['fq'],plans:['pl'],compare:['cm'],clients:['cl']},a=m[k]||[],r=[];a.forEach(function(i){var e=$(i);if(e)r.push(e)});return r}
function applyOrder(L){try{var ref=$('ld');if(!ref||!ref.parentNode)return;
 if(!DEF_ORD){var ks=ordList().map(function(x){return x[0]}).filter(function(k){return secNodes(k).length});ks.sort(function(a,b){var x=secNodes(a)[0],y=secNodes(b)[0];return(x.compareDocumentPosition(y)&4)?-1:1});DEF_ORD=ks}
 var want=(L&&L.order)||[],seq=[];want.forEach(function(k){if(DEF_ORD.indexOf(k)>-1&&seq.indexOf(k)<0)seq.push(k)});DEF_ORD.forEach(function(k){if(seq.indexOf(k)<0)seq.push(k)});
 seq.forEach(function(k){secNodes(k).forEach(function(n){ref.parentNode.insertBefore(n,ref)})})}catch(e){}}
function drawO(){var b=$('oL'),l=$('o_l');if(!b)return;b.innerHTML='';if(l)l.hidden=!DRAG_ON;b.hidden=!DRAG_ON;if(!DRAG_ON)return;
 var lst=ordList(),nm={};lst.forEach(function(x){nm[x[0]]=x[1]});var seq=[];(ED.order||[]).forEach(function(k){if(nm[k]&&seq.indexOf(k)<0)seq.push(k)});
 (DEF_ORD||lst.map(function(x){return x[0]})).forEach(function(k){if(nm[k]&&seq.indexOf(k)<0)seq.push(k)});
 seq.forEach(function(k,i){var d=document.createElement('div');d.className='mi';d.setAttribute('data-di','1');var dh=document.createElement('span');dh.textContent='☰';dh.title='اسحب لترتيب القسم';dh.setAttribute('data-dh','1');dh.style.cssText='padding:0 8px;font-size:18px';d.appendChild(dh);
  var s=document.createElement('span');s.style.flex='1';s.textContent=nm[k];d.appendChild(s);
  [['▲',-1],['▼',1]].forEach(function(a){var x=document.createElement('button');x.type='button';x.textContent=a[0];x.onclick=function(){var j=i+a[1];if(j<0||j>=seq.length)return;seq.splice(j,0,seq.splice(i,1)[0]);ED.order=seq;drawO()};d.appendChild(x)});b.appendChild(d)});
 shrDrag(b,function(f,t){seq.splice(t,0,seq.splice(f,1)[0]);ED.order=seq;drawO()})}
function drawM(){var b=$('mL');b.innerHTML='';ED.media.forEach(function(m,i){var d=document.createElement('div');d.className='mi';d.setAttribute('data-di','1');var dh=document.createElement('span');dh.textContent='☰';dh.title='اسحب لترتيب الصور والفيديوهات';dh.setAttribute('data-dh','1');dh.style.cssText='padding:0 8px;font-size:18px';if(DRAG_ON)d.appendChild(dh);
 if(m.t==='img'){var im=document.createElement('img');im.src=pub('product-images',m.p);d.appendChild(im)}else{var vv=document.createElement('span');vv.className='v';vv.textContent='🎬';d.appendChild(vv)}
 var c=document.createElement('input');c.placeholder='تعليق (اختياري)';c.value=m.c||'';c.oninput=function(){m.c=c.value};d.appendChild(c);
 if(m.t==='img'||(PLAT&&m.t==='vid')){var h=document.createElement('button');h.type='button';h.title=m.t==='vid'?'فيديو الغلاف (بيشتغل صامت في أول الصفحة)':'صورة الغلاف';h.textContent=m.hero?'⭐':'☆';h.onclick=function(){var was=m.hero;ED.media.forEach(function(x){if(!PLAT||x.t===m.t)x.hero=false});m.hero=!was;drawM()};d.appendChild(h)}
 var x=document.createElement('button');x.type='button';x.textContent='🗑';x.onclick=function(){ED.media.splice(i,1);drawM()};d.appendChild(x);b.appendChild(d)});shrDrag(b,function(f,t){ED.media.splice(t,0,ED.media.splice(f,1)[0]);drawM()})}
function fill(){var L=curL(TP),o=L.offer||{};var ml=$('e_ml');if(ml)ml.textContent='صور وفيديوهات الصفحة (حد أقصى '+cap('imgs')+' صور و'+cap('vids')+' فيديو)'+(pgv()?' — صفحة: '+(((TP.landing_pages||[]).filter(function(x){return x.key===PG})[0]||{}).label||PG):'');$('e_tp').value=L.template||'classic';
 $('e_h').value=L.headline||'';$('e_s').value=L.sub||'';$('e_c').value=L.cta_text||'';$('e_b').value=(L.bullets||[]).join('\n');$('e_p').value=L.price_note||'';
 $('e_o').value=o.text||'';$('e_k').value=o.code||'';$('e_w').value=L.wa_text||'';$('e_bg').value=(L.bg&&L.bg.url)||'';$('e_bgd').value=String((L.bg&&L.bg.dim)||0.5);$('e_f').value=(L.faq||[]).map(function(x){return x.q+' | '+(x.a||'')}).join('\n');
 if(o.ends_at){var d=new Date(o.ends_at);if(!isNaN(d)){d=new Date(d.getTime()-d.getTimezoneOffset()*60000);$('e_t').value=d.toISOString().slice(0,16)}}else $('e_t').value='';
 ED.media=(L.media||[]).map(function(m){return{t:m.t,p:m.p,c:m.c||'',hero:!!m.hero}});fillX(L);ED.order=(L.order||[]).slice();drawM();drawO()}
function enter(){if(PLAT)return enterP();var c=cli();c.rpc('my_features',{p_tenant:TP.id}).then(function(r){var f=r.data||{};
 if(r.error||!Object.keys(f).length){c.auth.signOut();show(1);md(true);$('m1').textContent='الحساب ده مش تابع للصفحة دي';return}
 c.rpc('my_perms',{p_tenant:TP.id}).then(function(q){var P=q.data||{},ps=P.perms||[],adm=P.role==='admin';
  if(q.error||!(P.full||adm||ps.indexOf('landing')>-1||ps.indexOf('settings')>-1)){show(1);md(true);$('m1').textContent='مفيش عندك صلاحية تعديل صفحة الهبوط. اطلبها من صاحب الحساب.';return}
  if(!(adm||(f.landing_edit&&f.landing_edit.on))){show(1);md(true);$('m1').textContent='تعديل صفحة الهبوط مقفول عندك. كلّم شاهبندر لفتحه.';return}
  DRAG_ON=adm||!(f.drag_sort&&(f.drag_sort.on===false||f.drag_sort.show===false));fill();show(2);md(true);$('m2').textContent='';$('mU').textContent=''})})}
function tryEdit(){var c=cli();if(!c)return setTimeout(tryEdit,400);c.auth.getSession().then(function(r){if(r.data&&r.data.session)enter()})}
$('lg').onclick=function(){md(true);show(1);$('m1').textContent='';var c=cli();if(!c){$('m1').textContent='استنى ثانية والنت يحمّل وجرّب تاني';return}c.auth.getSession().then(function(r){if(r.data&&r.data.session)enter()})};
$('x1').onclick=$('x2').onclick=function(){md(false)};$('md').onclick=function(e){if(e.target===$('md'))md(false)};
$('doLg').onclick=function(){var c=cli();if(!c)return;$('m1').textContent='بندخّلك...';c.auth.signInWithPassword({email:(function(u){return PLAT&&/^[0-9+]+$/.test(u)?u.replace(/^\+/,'')+'@shahbander.app':u})($('em').value.trim()),password:$('pw').value}).then(function(r){if(r.error){$('m1').textContent='الإيميل أو الباسورد غلط';return}enter()})};
$('out').onclick=function(){var c=cli();if(c)c.auth.signOut();md(false)};

function vprep(file,say){
  var ex=/webm/.test(file.type)?'webm':/quicktime/.test(file.type)?'mov':'mp4',keep={blob:file,ext:ex};
  if(file.size<4.4e7||!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return Promise.resolve(keep);
  return (async function(){var u,v,ac,T;try{
    var mt=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].filter(function(x){return MediaRecorder.isTypeSupported(x)})[0];if(!mt)return keep;
    u=URL.createObjectURL(file);v=document.createElement('video');v.src=u;v.playsInline=true;v.preload='auto';v.style.cssText='position:fixed;left:-9999px;width:2px';document.body.appendChild(v);
    await new Promise(function(ok,no){v.onloadedmetadata=ok;v.onerror=no;setTimeout(no,15000)});
    var W=v.videoWidth,H=v.videoHeight,d=v.duration,sc=Math.min(1,720/Math.min(W,H));if(!(d>0)||d>180)return keep;
    var w=Math.round(W*sc/2)*2,h=Math.round(H*sc/2)*2,cv=document.createElement('canvas');cv.width=w;cv.height=h;var cx=cv.getContext('2d'),vs=cv.captureStream(30);
    ac=new(window.AudioContext||window.webkitAudioContext)();var ds=ac.createMediaStreamDestination();ac.createMediaElementSource(v).connect(ds);ds.stream.getAudioTracks().forEach(function(x){vs.addTrack(x)});
    var bps=Math.max(4e5,Math.min(18e5,Math.floor(3.4e8/d)-128e3)),ch=[],rec=new MediaRecorder(vs,{mimeType:mt,videoBitsPerSecond:bps,audioBitsPerSecond:96e3});rec.ondataavailable=function(e){e.data.size&&ch.push(e.data)};
    var fin=new Promise(function(r){rec.onstop=r});rec.start(1000);await ac.resume();await v.play();var last=0;
    T=setInterval(function(){cx.drawImage(v,0,0,w,h);var n=Date.now();if(n-last>800){last=n;say('جاري ضغط الفيديو… '+Math.round(v.currentTime/d*100)+'% (سيب الشاشة مفتوحة)')}},40);
    await new Promise(function(r){v.onended=r});clearInterval(T);rec.stop();await fin;
    var b=new Blob(ch,{type:mt.split(';')[0]});return b.size>0&&b.size<file.size?{blob:b,ext:mt.indexOf('mp4')>-1?'mp4':'webm'}:keep;
  }catch(e){console.warn('vprep',e);return keep}finally{try{clearInterval(T);u&&URL.revokeObjectURL(u);v&&v.remove();ac&&ac.close()}catch(e){}}})();
}
function shrink(file){return new Promise(function(ok,no){var im=new Image(),u=URL.createObjectURL(file);im.onload=function(){var s=Math.min(1,1600/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);
 var q=.85;(function t(){cv.toBlob(function(b){if(!b)return no();if(b.size>1900000&&q>.4){q-=.12;return t()}ok(b)},'image/jpeg',q)})()};im.onerror=no;im.src=u})}
function rnd(){return Math.random().toString(36).slice(2,10)+Date.now().toString(36)}
function up(kind,file){if(PLAT)return upP(kind,file);var c=cli();if(!c||!file)return;var n=ED.media.filter(function(m){return m.t===kind}).length;
 if(kind==='img'&&n>=cap('imgs'))return $('mU').textContent=cap('imgs')?cap('imgs')+' صور بحد أقصى':'رفع الصور مقفول عندك';if(kind==='vid'&&n>=cap('vids'))return $('mU').textContent=cap('vids')?cap('vids')+' فيديو بحد أقصى':'رفع الفيديو مقفول عندك';
 $('mU').textContent='بنرفع...';
 if(kind==='img'){shrink(file).then(function(b){var p=TP.id+'/landing/'+rnd()+'.jpg';return c.storage.from('product-images').upload(p,b,{contentType:'image/jpeg'}).then(function(r){if(r.error)throw r.error;ED.media.push({t:'img',p:p,c:'',hero:false});drawM();$('mU').textContent='اترفعت ✔ (متنساش تدوس حفظ)'})}).catch(function(e){$('mU').textContent='مقدرناش نرفع الصورة: '+(e&&e.message||'')})}
 else{if(file.size>3e8)return $('mU').textContent='الفيديو كبير جدًا (أكتر من 300 ميجا).';
  vprep(file,function(x){$('mU').textContent=x}).then(function(o){var up=o.blob,ex=o.ext,p=TP.id+'/lp-'+rnd()+'.'+ex;if(up.size>50331648)throw new Error('الفيديو لسه أكبر من 48 ميجا حتى بعد الضغط. قصّه أو صوّره بدقة أقل.');$('mU').textContent='بنرفع...';return c.storage.from('videos').upload(p,up,{contentType:up.type||('video/'+ex)}).then(function(r){if(r.error)throw r.error;ED.media.push({t:'vid',p:p,c:''});drawM();$('mU').textContent='اترفع ✔ (متنساش تدوس حفظ)'})}).catch(function(e){$('mU').textContent='مقدرناش نرفع الفيديو (ممكن الميزة مقفولة أو وصلت للحد): '+(e&&e.message||'')})}}
$('upI').onchange=function(){up('img',this.files[0]);this.value=''};$('upV').onchange=function(){up('vid',this.files[0]);this.value=''};
function needM(cb){if(window.ShrMedia)return cb();var s=document.createElement('script');s.src='/media.js';s.onload=cb;s.onerror=function(){$('mU').textContent='المنتقي ما اتحمّلش. ارفع media.js على Cloudflare.'};document.head.appendChild(s)}
$('upUb').onclick=function(){var u=($('upU').value||'').trim();if(!u)return;if(PLAT)return $('mU').textContent='لينكات الفيديو لصفحة التاجر بس.';var er=window.ShrEmbed?ShrEmbed.check(u):(/^https:\/\//i.test(u)?'':'الرابط لازم يبدأ بـ https://');if(er)return $('mU').textContent=er;var n=ED.media.filter(function(m){return m.t==='vid'}).length;if(n>=cap('vids'))return $('mU').textContent=cap('vids')?cap('vids')+' فيديو بحد أقصى':'رفع الفيديو مقفول عندك';ED.media.push({t:'vid',u:u,c:''});$('upU').value='';drawM();$('mU').textContent='اتضاف ✔ (دوس حفظ)'};
$('upL').onclick=function(){var c=cli();if(!c)return;needM(function(){ShrMedia.open({sb:c,folders:PLAT?['library/platform']:[TP.id+'/landing',TP.id],kind:'any',canDelete:true,onPick:function(it){if(!it.path)return $('mU').textContent='الملف ده مش من مكتبتك.';var k=it.type==='video'?'vid':'img',n=ED.media.filter(function(m){return m.t===k}).length;if(PLAT){if(n>=(k==='img'?10:4))return $('mU').textContent='وصلت للحد الأقصى'}else if(n>=cap(k==='img'?'imgs':'vids'))return $('mU').textContent='وصلت للحد الأقصى في باقتك';ED.media.push(k==='vid'?{t:'vid',p:it.path,c:''}:{t:'img',p:it.path,c:'',hero:false});drawM();$('mU').textContent='اتضاف ✓ (اضغط حفظ)'}})})};
$('sv').onclick=function(){if(PLAT)return saveP();var c=cli();if(!c)return;
 var bl=$('e_b').value.split('\n').map(function(x){return x.trim()}).filter(Boolean).slice(0,6);
 var fq=$('e_f').value.split('\n').map(function(x){var i=x.indexOf('|');return i<0?{q:x.trim(),a:''}:{q:x.slice(0,i).trim(),a:x.slice(i+1).trim()}}).filter(function(x){return x.q}).slice(0,6);
 var t=$('e_t').value,iso=t?new Date(t).toISOString():'';
 var L={steps:getSteps(),lead:{on:$('e_ld').checked,title:$('e_lt').value},template:$('e_tp').value,headline:$('e_h').value,sub:$('e_s').value,cta_text:$('e_c').value,wa_text:$('e_w').value,bg:{url:$('e_bg').value.trim(),dim:$('e_bgd').value},price_note:$('e_p').value,bullets:bl,faq:fq,media:ED.media,offer:{text:$('e_o').value,code:$('e_k').value,ends_at:iso},order:ED.order||[]};
 $('m2').textContent='بنحفظ...';
 c.rpc('landing_save',{p_slug:SLUG,p_landing:L,p_page:pgv()}).then(function(r){if(r.error){var m=r.error.message||'';$('m2').textContent=/feature_off/.test(m)?'الميزة مقفولة':/not allowed/.test(m)?'مفيش عندك صلاحية تعديل صفحة الهبوط':'مقدرناش نحفظ: '+m;return}$('m2').textContent='اتحفظ ✔';load()})};
var f=document.createElement('script');f.src='vendor-supabase.js';f.defer=true;document.head.appendChild(f);
/* ===== Z.4: بوابات الحالة، تتبع، نموذج عميل، خطوات، قوالب جاهزة، أرقام وعملاء ===== */
function gate(kind,tp){tp=tp||{};var wl=waLink(tp.whatsapp),p=kind==='paused';
 var h='<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px"><div class="card" style="max-width:440px;text-align:center;padding:26px 20px">';
 if(tp.logo_path)h+='<img class="logo" style="display:block" alt="" src="'+pub('product-images',tp.logo_path)+'">';
 h+='<h1 style="font-size:26px"></h1><p class="sub" style="margin:10px 0 18px"></p><div class="cta" id="gC"></div></div></div>';
 $('app').innerHTML=h;$('app').querySelector('h1').textContent=p?(tp.name||'الصفحة متوقفة مؤقتًا'):'الصفحة دي مش متاحة';
 $('app').querySelector('.sub').textContent=p?'الصفحة متوقفة مؤقتًا. لو عايز تتواصل معانا كلّمنا على واتساب.':'اللينك ممكن يكون غلط أو الصفحة اتشالت. اتأكد من اللينك مع صاحبه.';
 var c=$('gC');if(p&&wl){var a=document.createElement('a');a.className='btn main';a.href=wl;a.target='_blank';a.rel='noopener';a.textContent='كلّمنا على واتساب';c.appendChild(a)}
 var b=document.createElement('a');b.className='btn alt';b.href='/start.html';b.textContent='تعرّف على الشاهبندر';c.appendChild(b);document.title=p?(tp.name||'الصفحة متوقفة'):'الصفحة غير متاحة';
 var r=document.createElement('meta');r.name='robots';r.content='noindex';document.head.appendChild(r)}
function metaSet(sel,attr,val,mk){var m=document.querySelector(sel);if(!m){m=document.createElement('meta');mk(m);document.head.appendChild(m)}m.setAttribute(attr,val)}
/* Z.10.23: صفحة الهبوط تنزل كتطبيق موبايل (manifest بيتبني من بيانات الصفحة). كل صفحة ليها هوية ونطاق خاصين بيها. */
function pwaFor(tp){try{
 if(window.__lpPwa)return;window.__lpPwa=1;
 var nm=String((tp&&tp.name)||(PLAT?'الشاهبندر':'متجر')).slice(0,40),o=location.origin,path=location.pathname,
  sid=(PLAT?'platform-'+(PG||'main'):SLUG||'x'),
  mf={name:nm,short_name:nm.slice(0,12),id:o+'/app-lp/'+sid+(PG?'-'+PG:''),start_url:o+path+location.search,scope:o+path,display:'standalone',background_color:'#0d1220',theme_color:'#0d1220',lang:'ar',dir:'rtl',
   icons:[{src:o+'/icon-app-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:o+'/icon-app-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:o+'/icon-app-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]};
 var old=document.querySelector('link[rel=manifest]');if(old)old.remove();
 var l=document.createElement('link');l.rel='manifest';l.href=URL.createObjectURL(new Blob([JSON.stringify(mf)],{type:'application/manifest+json'}));document.head.appendChild(l);
 [['apple-mobile-web-app-capable','yes'],['mobile-web-app-capable','yes'],['apple-mobile-web-app-title',nm]].forEach(function(a){if(!document.querySelector('meta[name="'+a[0]+'"]')){var m=document.createElement('meta');m.name=a[0];m.content=a[1];document.head.appendChild(m)}});
 if(!document.querySelector('link[rel=apple-touch-icon]')){var ai=document.createElement('link');ai.rel='apple-touch-icon';ai.href='/icon-app-192.png';document.head.appendChild(ai)}
 if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(function(){});
 var ps=document.createElement('script');ps.src='/pwa.js';ps.defer=true;document.head.appendChild(ps);
}catch(e){}}
function metaFor(tp){var L=curL(tp),t=(L.headline||tp.name||''),d=(L.sub||'');
 metaSet('meta[name=description]','content',d||t,function(m){m.name='description'});
 metaSet('meta[property="og:title"]','content',t,function(m){m.setAttribute('property','og:title')});
 metaSet('meta[property="og:description"]','content',d||t,function(m){m.setAttribute('property','og:description')});
 metaSet('meta[property="og:type"]','content','website',function(m){m.setAttribute('property','og:type')});
 metaSet('meta[property="og:locale"]','content','ar_EG',function(m){m.setAttribute('property','og:locale')});
 var hero=(L.media||[]).filter(function(m){return m.t==='img'&&m.hero})[0];if(hero)metaSet('meta[property="og:image"]','content',pub('product-images',hero.p),function(m){m.setAttribute('property','og:image')});pwaFor(tp)}
function admBanner(tp){var s=tp.lp_admin_state,b=$('admb');if(!b)return;if(s&&s!=='on'){b.hidden=false;b.textContent=(s==='missing'||s==='hidden')?'⚠️ الصفحة دي مخفية عن الزوار. أنت شايفها لأنك أدمن.':'⚠️ الصفحة دي موقوفة عن الزوار (إيقاف أو تأخر في الدفع). أنت شايفها لأنك أدمن.'}else b.hidden=true}
function track(kind){if(!SLUG||(TP&&TP.demo))return;try{rpc('landing_track',{p_slug:SLUG,p_page:PG||'main',p_src:SRC,p_kind:kind,p_vid:vid}).catch(function(){})}catch(e){}}
function extra(tp,L){
 var st=(L.steps||[]),sb=$('stpL');sb.innerHTML='';st.forEach(function(x,i){var d=document.createElement('div');d.className='stp rv';var n=document.createElement('b');n.textContent=String(i+1);var s=document.createElement('span');s.textContent=x;d.appendChild(n);d.appendChild(s);sb.appendChild(d)});$('stp').hidden=!st.length;
 var ld=L.lead||{},on=ld.on!==false;$('ld').hidden=!on;if(on){$('ldT').textContent=ld.title||(PLAT?'عايز تجرّب الشاهبندر؟ سيب رقمك':'سيب بياناتك ونكلمك')}}
$('go').addEventListener('click',function(){track(PLAT?'wa':'cta')});
[$('wa'),$('fab')].forEach(function(a){a.addEventListener('click',function(){track('wa')})});
$('sh').addEventListener('click',function(){track('share')});
$('qrB').onclick=function(){var b=$('qrBox');if(!b.hidden){b.hidden=true;return}var u=location.origin+location.pathname+(PLAT?(PG?'?p='+encodeURIComponent(PG):''):SLUG&&location.search.indexOf('t=')>-1?'?t='+SLUG+(PG?'&p='+encodeURIComponent(PG):''):'');
 $('qrI').src='https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=10&data='+encodeURIComponent(u);b.hidden=false};
var LER={bad_name:'اكتب اسمك (حرفين على الأقل).',bad_phone:'رقم الموبايل لازم من 10 لـ 13 رقم.',too_many:'بعتّ كتير النهارده. جرّب بكرة أو كلّمنا واتساب.',bad_slug:'الصفحة مش متاحة دلوقتي.'};
$('ldF').onsubmit=function(e){e.preventDefault();if($('ldH').value)return;var m=$('ldM'),b=$('ldS');var dg=String($('ldP').value).replace(/\D/g,'');if(dg.length<10||dg.length>13){m.textContent=LER.bad_phone;return}m.textContent='بنبعت...';b.disabled=true;
 rpc('landing_lead',{p_slug:SLUG,p_name:$('ldN').value,p_phone:$('ldP').value,p_note:$('ldO').value,p_page:PG||'main',p_src:SRC,p_vid:vid}).then(function(r){return r.ok?r.json():r.json().then(function(j){throw j})}).then(function(){
  m.textContent=PLAT?'وصلنا بياناتك ✔ هنكلمك في أقرب وقت.':'وصلنا طلبك ✔ هنكلمك في أقرب وقت.';$('ldF').reset();b.disabled=false;var wl=waLink(TP&&TP.whatsapp);if(wl){var a=$('ldW');a.href=wl+(wl.indexOf('?')<0?'?text='+encodeURIComponent('أهلًا، لسه باعت بياناتي من الصفحة'):'');a.hidden=false}
 }).catch(function(x){b.disabled=false;var k=String((x&&(x.message||x.hint))||'');var h=Object.keys(LER).filter(function(q){return k.indexOf(q)>-1})[0];m.textContent=h?LER[h]:'مقدرناش نبعت. جرّب تاني أو كلّمنا واتساب.'})};
/* قوالب جاهزة للمحتوى */
function PRE(nm){return{
 wholesale:{tpl:'classic',h:nm+' | جملة وقطاعي',s:'أسعار جملة واضحة وتوريد منتظم لمحلك. اطلب أونلاين وإحنا نجهّزها لك.',c:'ادخل قايمة الأسعار واطلب',b:['أسعار جملة واضحة وبتتحدّث','حد أدنى مناسب للطلب','توصيل ومواعيد ثابتة','منتجات أصلية وتشكيلة كبيرة'],st:['افتح قايمة الأسعار','اختار المنتجات والكميات','ابعت الطلب','نأكده معاك ونوصّله'],f:'في حد أدنى للطلب؟ | بنوضّحه في الصفحة، واسألنا لو محتاج استثناء.\nبتوصّلوا فين؟ | بنوصّل للمناطق اللي بنغطيها. ابعتلنا عنوانك على واتساب.\nطرق الدفع؟ | الدفع عند الاستلام أو حسب الاتفاق.',lt:'عايز عرض سعر جملة؟'},
 retail:{tpl:'fresh',h:nm+' | كل احتياجاتك في مكان واحد',s:'منتجات بأسعار حلوة وطلب سهل من الموبايل.',c:'شوف المنتجات واطلب',b:['تشكيلة كبيرة وأسعار منافسة','طلب سهل في دقيقة','توصيل لحد باب البيت'],st:['اختار منتجاتك','ضيفها للسلة','ابعت الطلب','استلمه عند بابك'],f:'التوصيل بكام؟ | بيختلف حسب منطقتك، وبنقولك قبل ما تأكد.\nأقدر أرجّع المنتج؟ | آه، كلّمنا واتساب وهنحلها.',lt:'سيب رقمك ونكلمك'},
 food:{tpl:'bold',h:nm+' | أكل بيتحب',s:'أطباق طازجة وطلب سريع. اطلب الآن وهتوصلك سخنة.',c:'شوف المنيو واطلب',b:['خامات طازجة كل يوم','توصيل سريع','أحجام وعروض للعيلة'],st:['اختار من المنيو','ابعت الطلب','نأكده معاك','استلم وبالهنا'],f:'مواعيد الشغل؟ | كل يوم من الصبح لآخر الليل، اسألنا للتأكيد.\nبتعملوا حفلات؟ | آه، كلّمنا واتساب بالعدد والمناسبة.',lt:'احجز أو اسأل عن عرض'},
 beauty:{tpl:'rose',h:nm+' | جمالك يستاهل الأحسن',s:'مستحضرات وعناية أصلية بأسعار مناسبة، وتوصيل لحد بابك.',c:'تصفح المنتجات',b:['منتجات أصلية 100%','نصايح استخدام مع كل طلب','عروض أسبوعية'],st:['اختاري منتجاتك','ابعتي الطلب','نأكده معاكي','استلميه'],f:'المنتجات أصلية؟ | آه، من موردين معتمدين.\nلو في منتج مش مناسب؟ | كلّمينا واتساب ونساعدك.',lt:'عايزة نصيحة منتج؟'},
 services:{tpl:'ocean',h:nm+' | خدمة محترفة',s:'اطلب الخدمة في دقيقة وهنتواصل معاك لتأكيد الموعد.',c:'اطلب الخدمة',b:['فريق متخصص','مواعيد مرنة','أسعار واضحة من الأول'],st:['ابعت طلبك','نتواصل معاك','نتفق على الموعد','نخلّص الشغل'],f:'بتغطوا أنهي مناطق؟ | اسألنا على واتساب وهنقولك.\nالسعر ثابت؟ | بنقولك السعر قبل ما نبدأ.',lt:'عايز موعد أو عرض سعر؟'},
 premium:{tpl:'royal',h:nm,s:'تجربة طلب أنيقة وسريعة، وجودة تستاهل ثقتك.',c:'ادخل واطلب',b:['جودة مضمونة','خدمة عملاء سريعة','تجربة طلب سهلة'],st:['اختار','اطلب','استلم'],f:'',lt:'تواصل معانا'}}}
function fillX(L){var s=$('e_st');if(s)s.value=(L.steps||[]).join('\n');var ld=L.lead||{};$('e_ld').checked=ld.on!==false;$('e_lt').value=ld.title||'';$('e_pr').value=''}
function getSteps(){return $('e_st').value.split('\n').map(function(x){return x.trim()}).filter(Boolean).slice(0,4)}
$('e_pr').onchange=function(){if(PLAT)return presetP(this);var k=this.value;if(!k)return;var P=PRE((TP&&TP.name)||'متجرنا')[k];if(!P)return;if(!confirm('هنملا النصوص بقالب جاهز (مش هتتحفظ غير لما تدوس حفظ). متأكد؟')){this.value='';return}
 $('e_tp').value=P.tpl;$('e_h').value=P.h;$('e_s').value=P.s;$('e_c').value=P.c;$('e_b').value=P.b.join('\n');$('e_st').value=P.st.join('\n');$('e_f').value=P.f;$('e_lt').value=P.lt;$('e_ld').checked=true;this.value=''};
/* الأرقام والعملاء */
function ago(t){var d=new Date(t);return isNaN(d)?'':d.toLocaleString('ar-EG',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}
function drawStats(c,days){var b=$('sB');b.textContent='بنحمّل...';
 Promise.all([c.rpc('landing_stats',{p_slug:SLUG,p_days:days}),c.rpc('landing_leads_list',{p_slug:SLUG,p_days:days})]).then(function(r){
  if(r[0].error||r[1].error){b.textContent='مقدرناش نجيب الأرقام: '+((r[0].error||r[1].error).message||'');return}
  var s=r[0].data||{},T=s.totals||{},ls=r[1].data||[];b.innerHTML='';
  function box(a,v){var d=document.createElement('div');d.className='card';d.style.textAlign='center';var n=document.createElement('b');n.style.fontSize='24px';n.textContent=String(v);var t=document.createElement('div');t.className='cap';t.textContent=a;d.appendChild(n);d.appendChild(t);return d}
  var g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:8px';
  [['زوار',s.visitors||0],['ضغطات الدخول',T.cta||0],['ضغطات واتساب',T.wa||0],['عملاء سابوا بيانات',T.lead||0],['شير',T.share||0],['مرات العرض',T.view||0]].forEach(function(x){g.appendChild(box(x[0],x[1]))});b.appendChild(g);
  var h=document.createElement('h3');h.textContent='مصادر الزيارات';h.style.marginTop='14px';b.appendChild(h);
  (s.by_src||[]).forEach(function(x){var d=document.createElement('div');d.className='cap';d.textContent=x.src+' — '+x.views+' زيارة'+(x.leads?' · '+x.leads+' عميل':'');b.appendChild(d)});if(!(s.by_src||[]).length){var e=document.createElement('div');e.className='cap';e.textContent='لسه مفيش بيانات.';b.appendChild(e)}
  var h2=document.createElement('h3');h2.textContent='العملاء اللي سابوا بياناتهم ('+ls.length+')';h2.style.marginTop='14px';b.appendChild(h2);
  ls.forEach(function(x){var d=document.createElement('div');d.className='mi';d.style.flexDirection='column';d.style.alignItems='stretch';
   var t=document.createElement('div');t.textContent=x.name+' — '+x.phone+(x.note?' — '+x.note:'');d.appendChild(t);
   var m=document.createElement('div');m.className='cap';m.textContent=ago(x.at)+(x.src?' · من '+x.src:'')+(x.page&&x.page!=='main'?' · صفحة '+x.page:'')+' · '+({new:'جديد',contacted:'اتكلمنا',done:'خلص'}[x.status]||x.status);d.appendChild(m);
   var rw=document.createElement('div');rw.className='row';rw.style.marginTop='6px';
   var a1=document.createElement('a');a1.className='btn alt';a1.href='tel:'+x.phone;a1.textContent='📞';a1.style.padding='6px';rw.appendChild(a1);
   var a2=document.createElement('a');a2.className='btn alt';a2.target='_blank';a2.rel='noopener';a2.href=waLink(x.phone);a2.textContent='واتساب';a2.style.padding='6px';rw.appendChild(a2);
   ['contacted','done'].forEach(function(k){var bt=document.createElement('button');bt.type='button';bt.className='btn alt';bt.style.padding='6px';bt.textContent=k==='done'?'✔ خلص':'اتكلمنا';bt.onclick=function(){c.rpc('landing_lead_set',{p_id:x.id,p_status:k}).then(function(){drawStats(c,days)})};rw.appendChild(bt)});
   d.appendChild(rw);b.appendChild(d)})})}
$('stB').onclick=function(){var c=cli();if(!c)return;show(3);var dd=Number($('sD').value)||30;drawStats(c,dd)};
$('sD').onchange=function(){var c=cli();if(c)drawStats(c,Number(this.value)||30)};
$('x3').onclick=function(){show(2)};

function csvDl(rows,name){var h=['الاسم','الموبايل','ملاحظة','الصفحة','المصدر','الحالة','التاريخ'];function q(x){x=String(x==null?'':x).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/^(?=[\s\u0000-\u0020\u00a0\u200b-\u200f\u202a-\u202e\u2060\ufeff]*[=+\-@|%\uff1d\uff0b\uff0d\uff20\t\r])/,"'").replace(/"/g,'""');return '"'+x+'"'}
 var t='\ufeff'+[h.map(q).join(',')].concat((rows||[]).map(function(x){return [x.name,x.phone,x.note,x.page,x.src,x.status,x.at].map(q).join(',')})).join('\r\n');
 var b=new Blob([t],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
function newPill(){if(PLAT||newPill.d||!tok())return;newPill.d=1;rpc1('landing_new_leads',{p_slug:SLUG},tok()).then(function(r){return r.ok?r.json():null}).then(function(n){if(!n||n<1)return;var b=document.createElement('button');b.type='button';b.className='btn main';b.id='nlp';b.style.cssText='position:fixed;inset-inline-start:12px;bottom:88px;z-index:60;padding:10px 14px;width:auto';b.textContent='📥 '+n+' عميل جديد';b.onclick=function(){var g=$('lg');if(g)g.click();setTimeout(function(){var s=$('stB');if(s&&!$('v2').hidden)s.click()},1200)};document.body.appendChild(b)}).catch(function(){})}
$('csvB').onclick=function(){var c=cli();if(!c)return;c.rpc('landing_leads_list',{p_slug:SLUG,p_days:365}).then(function(r){if(!r.error)csvDl(r.data||[],'عملاء-'+SLUG+'.csv')})};
/* ===== Z.5 / R-38: وضع المنصة (start.html على محرك lp.js) ===== */
var WA_P='201090809047',ICONS_P=['🧾','🎛','🌐','🤖','🌍','💎','📦','🔒','⚡'];
var DEFP={template:'royal',headline:'الشاهبندر: متجرك وطلبات عملائك في تطبيق واحد',sub:'قايمة أسعار جملة وقطاعي، لوحة تحكم، صفحة هبوط خاصة بيك، وشيكو الروبوت بيرد على عملائك. جرّب قبل ما تشترك.',cta_text:'كلّمنا على واتساب',cta2_text:'',cta2_url:'',wa_text:'أهلًا، عايز أعرف أكتر عن الشاهبندر',price_note:'',
 bullets:['قايمة أسعار ذكية: جملة وقطاعي في مكان واحد','لوحة تحكم: طلبات وعملاء ومنتجات بإيدك','صفحة هبوط باسمك ولينك احترافي','شيكو الروبوت بيرد على عملائك','ثلاث لغات: عربي وإنجليزي وإسباني','باقات واضحة وتجربة قبل الاشتراك'],
 steps:['كلّمنا وقولنا نشاطك','بنجهّز لك لوحتك وصفحتك','ضيف منتجاتك وأسعارك','شارك اللينك وابدأ استقبال الطلبات'],
 faq:[{q:'إيه هو الشاهبندر؟',a:'تطبيق طلبات لتاجر الجملة والقطاعي: قايمة أسعارك وطلبات عملائك ولوحة تحكمك في مكان واحد.'},{q:'ممكن أجرّب قبل ما أشترك؟',a:'آه، بنعملك تجربة مجانية بلوحتك الحقيقية.'},{q:'محتاج أفهم في التكنولوجيا؟',a:'لا. إحنا بنجهّزلك كل حاجة وبنشرحلك خطوة بخطوة.'}],
 media:[],offer:{text:'',code:'',ends_at:''},lead:{on:true,title:'عايز تجرّب الشاهبندر؟ سيب رقمك'}};
function waUrl(t){return'https://wa.me/'+WA_P+'?text='+encodeURIComponent(t||'')}
function vsrc(m){return/^https?:\/\//.test(m.p)?m.p:pub('videos',m.p)}
function mkEl(tag,cls,id,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(id)e.id=id;if(txt!=null)e.textContent=txt;return e}
function drawPhone(L){var ph=$('phn');if(!ph)return;var D=[{n:'منظف أرضيات 4 لتر',p:'جملة 120'},{n:'مناديل ورقية',p:'جملة 45'},{n:'صابون سائل',p:'جملة 38'}],R=(L&&L.phone_rows&&L.phone_rows.length?L.phone_rows:D).slice(0,5),B=(L&&L.phone_btn)||'ابعت الطلب';ph.innerHTML='';ph.appendChild(mkEl('div','t'));R.forEach(function(x){var r=mkEl('div','r');r.appendChild(mkEl('span','',null,x.n||''));r.appendChild(mkEl('span','',null,x.p||''));ph.appendChild(r)});ph.appendChild(mkEl('div','g',null,B))}
function platDom(){
 var hero=$('hero'),br=mkEl('div','brand');br.innerHTML='<i></i>الشاهبندر';hero.insertBefore(br,hero.firstChild);
 var ph=mkEl('div','phone','phn');ph.setAttribute('aria-hidden','true');ph.innerHTML='<div class="t"></div><div class="r"><span>منظف أرضيات 4 لتر</span><span>جملة 120</span></div><div class="r"><span>مناديل ورقية</span><span>جملة 45</span></div><div class="r"><span>صابون سائل</span><span>جملة 38</span></div><div class="g">ابعت الطلب</div>';hero.appendChild(ph);
 var wel=$('wel'),tr=mkEl('div','trust','tr'),oc=mkEl('div','card oc','oc');tr.hidden=true;oc.hidden=true;oc.style.marginTop='10px';wel.parentNode.insertBefore(tr,wel);wel.parentNode.insertBefore(oc,wel);
 var go=$('go'),c2=mkEl('a','btn alt','c2'),c3=mkEl('a','btn alt','c3');c2.hidden=true;c3.href='/admin.html#signup';go.parentNode.appendChild(c2);go.parentNode.appendChild(c3);var oa2=mkEl('div','','oa2');oa2.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:8px';[['google','G  سجّل بحساب جوجل'],['facebook','f  سجّل بحساب فيسبوك']].forEach(function(x){var a=mkEl('a','btn alt',null,x[1]);a.href='/admin.html#signup-'+x[0];a.style.flex='1 1 140px';a.onclick=function(){track('cta')};oa2.appendChild(a)});go.parentNode.appendChild(oa2);
 var cards=$('cards'),fh=mkEl('h2','s','fh','ليه الشاهبندر؟');cards.parentNode.insertBefore(fh,cards);
 $('vd').parentNode.insertBefore($('stp'),$('vd'));$('stp').querySelector('h2').textContent='تبدأ إزاي؟';
 var pn=$('pn');pn.querySelector('h2').textContent='ملاحظات على الأسعار';
 var pl=mkEl('div','','pl');pl.hidden=true;pl.innerHTML='<h2 class="s">الباقات والأسعار</h2><div class="plans" id="plL"></div>';
 var cm=mkEl('div','','cm');cm.hidden=true;cm.innerHTML='<h2 class="s" id="cmT">ليه الشاهبندر أحسن؟</h2><div class="cmp"><table><thead><tr><th>البند</th><th>الشاهبندر</th><th>الطريقة العادية</th></tr></thead><tbody id="cmB"></tbody></table></div>';
 var cl=mkEl('div','','cl');cl.hidden=true;cl.innerHTML='<h2 class="s">عملاؤنا</h2><div class="sl"><div class="slr" id="clL"></div><div class="sln"><button type="button" id="clP" aria-label="السابق">›</button><button type="button" id="clN" aria-label="التالي">‹</button></div></div>';
 pn.parentNode.insertBefore(pl,pn);pn.parentNode.insertBefore(cm,pn);pn.parentNode.insertBefore(cl,pn);
 function sl(d){var r=$('clL'),w=r.clientWidth*0.8,rtl=getComputedStyle(r).direction==='rtl';r.scrollBy({left:(d>0?1:-1)*(rtl?-1:1)*w,behavior:'smooth'})}
 $('clN').onclick=function(){sl(1)};$('clP').onclick=function(){sl(-1)};
 var lb=document.querySelector('label[for=ldO]');if(lb)lb.textContent='نشاطك أو سؤالك (اختياري)';
 var stk=mkEl('div','stk','stk'),w2=mkEl('a','btn main','wa2');w2.target='_blank';w2.rel='noopener';w2.href='#';stk.appendChild(w2);document.body.appendChild(stk);
 $('fab').classList.add('pl');
 var lg=$('lg');lg.textContent='تعديل الصفحة (للفريق)';lg.hidden=false;
 var ft=document.querySelector('footer');if(ft){var a=document.createElement('a');a.href='/platform.html';a.textContent='دخول الأدمن';ft.appendChild(document.createTextNode(' · '));ft.appendChild(a)}
 /* شيت التعديل */
 var tp=$('e_tp');[['sunset','غروب (برتقالي وردي)'],['mint','نعناعي (تركواز)'],['graphite','جرافيت (أبيض وأسود)']].forEach(function(x){var o=document.createElement('option');o.value=x[0];o.textContent=x[1];tp.appendChild(o)});
 var pr=$('e_pr');pr.innerHTML='<option value="">— اختار لو عايز —</option><option value="trial">تجربة مجانية 7 أيام</option><option value="launch">إطلاق وعرض</option><option value="merchants">للتجار (جملة وقطاعي)</option>';
 var labs=document.querySelectorAll('#v2 label');for(var i=0;i<labs.length;i++){var t=labs[i].textContent||'';if(t.indexOf('مميزات')===0)labs[i].textContent='مميزات (كل ميزة في سطر، حد أقصى 9)';else if(t.indexOf('خطوات')===0)labs[i].textContent='خطوات (كل خطوة في سطر، حد أقصى 5)';else if(t.indexOf('أسئلة')===0)labs[i].textContent='أسئلة شائعة (كل سطر: السؤال | الجواب، حد أقصى 10)';else if(t.indexOf('نص زر الدخول')===0)labs[i].textContent='نص زرار واتساب الرئيسي'}
 var k=document.querySelector('#v2 a[href="/admin.html"]');if(k){k.href='/platform.html';k.textContent='برج التحكم'}
 var px=mkEl('div','','px'),SC=[['feat','المميزات'],['steps','الخطوات'],['vids','الفيديوهات'],['gal','الصور'],['plans','الباقات'],['compare','المقارنة'],['clients','العملاء'],['faq','الأسئلة'],['trust','شريط الثقة'],['phone','صورة الموبايل'],['trial','زرار التجربة المجانية']];
 px.innerHTML='<h4>الأزرار</h4><label>نص الزرار التاني (اختياري)</label><input id="e_c2t" maxlength="40"><label>لينك الزرار التاني (https://...)</label><input id="e_c2u" maxlength="300" dir="ltr"><label>نص زرار التجربة المجانية (فاضي = الافتراضي)</label><input id="e_tt" maxlength="40">'
 +'<h4>شريط الثقة (كل بند في سطر، حد أقصى 6)</h4><textarea id="e_tr" rows="3"></textarea>'
 +'<h4>موبايل الهيرو (كل سطر: اسم الصنف | السعر، حد أقصى 5 — فاضي = الافتراضي)</h4><textarea id="e_ph" rows="4" placeholder="منظف أرضيات 4 لتر | جملة 120"></textarea><label>نص زرار الموبايل (فاضي = ابعت الطلب)</label><input id="e_phb" maxlength="30">'
 +'<h4>الباقات (كل سطر: الاسم | السعر | مميزات مفصولة بفاصلة | ★ لو الأكثر طلبًا، حد أقصى 4)</h4><textarea id="e_pl" rows="4"></textarea>'
 +'<h4>المقارنة (كل سطر: البند | الشاهبندر | الطريقة العادية، حد أقصى 8)</h4><label>عنوان القسم</label><input id="e_cmt" maxlength="60"><textarea id="e_cp" rows="4"></textarea>'
 +'<h4>العملاء (كل سطر: الاسم | الكلام أو الشغل | لينك اختياري، حد أقصى 10)</h4><textarea id="e_cl" rows="4"></textarea>'
 +'<h4>الأقسام الظاهرة في الصفحة</h4>'+SC.map(function(x){return'<label class="ck"><input type="checkbox" id="sc_'+x[0]+'"> '+x[1]+'</label>'}).join('');
 var ml=$('e_ml');ml.parentNode.insertBefore(px,ml)}
function ocDraw(o){if(ocDraw.t){clearInterval(ocDraw.t);ocDraw.t=null}var b=$('oc');b.hidden=true;b.innerHTML='';if(!o||!o.text||!o.ends_at)return;var end=new Date(o.ends_at).getTime();if(isNaN(end)||end<=Date.now())return;
 b.innerHTML='<div class="ot"></div><div class="ob"><div><b id="ocD">00</b><small>يوم</small></div><div><b id="ocH">00</b><small>ساعة</small></div><div><b id="ocM">00</b><small>دقيقة</small></div><div><b id="ocS">00</b><small>ثانية</small></div></div>';b.firstChild.textContent=o.text;b.hidden=false;
 function p(n){return('0'+n).slice(-2)}function t(){var d=end-Date.now();if(d<=0){b.hidden=true;clearInterval(ocDraw.t);return}var s=Math.floor(d/1000);$('ocD').textContent=p(Math.floor(s/86400));$('ocH').textContent=p(Math.floor(s%86400/3600));$('ocM').textContent=p(Math.floor(s%3600/60));$('ocS').textContent=p(s%60)}
 t();ocDraw.t=setInterval(t,1000)}
function renderP(tp){
 var L=Object.assign({},DEFP,tp.landing||{}),S=L.sections||{},media=L.media||[];function on(k){return S[k]!==false}
 theme(L.template||'royal');drawBgL(L);var h=L.headline||DEFP.headline;document.title=h;$('nm').textContent=h;$('sb').textContent=L.sub||DEFP.sub;
 var hi=media.filter(function(m){return m.t==='img'&&m.hero})[0],hv=media.filter(function(m){return m.t==='vid'&&m.hero})[0],hr=$('hero'),old=$('hv');
 var calm=false;try{calm=window.matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
 if(hi){hr.style.backgroundImage='url("'+pub('product-images',hi.p)+'")'}else hr.style.backgroundImage='';
 if(hv&&!calm){var src=vsrc(hv);if(!old||old.getAttribute('data-s')!==src){if(old)old.remove();var v=document.createElement('video');v.id='hv';v.className='hvid';v.setAttribute('data-s',src);v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=src;hr.insertBefore(v,hr.firstChild);var pp=v.play();if(pp&&pp.catch)pp.catch(function(){})}hr.classList.add('hv')}else{if(old)old.remove();hr.classList.remove('hv')}
 if(hi||(hv&&!calm))hr.classList.add('cv');else hr.classList.remove('cv');
 $('phn').style.display=on('phone')?'':'none';drawPhone(L);$('chips').innerHTML='';
 var wt=waUrl((L.wa_text||DEFP.wa_text)+(SRC?' (من '+SRC+')':'')),ct=L.cta_text||DEFP.cta_text,go=$('go');go.href=wt;go.textContent=ct;go.target='_blank';go.rel='noopener';
 var w2=$('wa2');w2.href=wt;w2.textContent=ct;w2.onclick=function(){track('wa')};$('stk').classList.add('on');$('wa').hidden=true;
 var fab=$('fab');fab.href=wt;fab.style.display='flex';
 var c2=$('c2');if(L.cta2_text&&/^https?:\/\//.test(L.cta2_url||'')){c2.href=L.cta2_url;c2.textContent=L.cta2_text;c2.hidden=false;c2.target='_blank';c2.rel='noopener';c2.onclick=function(){track('cta')}}else c2.hidden=true;
 var c3=$('c3');c3.textContent=L.trial_text||'سجّل وجرّب 7 أيام مجانًا';c3.hidden=!on('trial');var oa2=$('oa2');if(oa2)oa2.hidden=c3.hidden;
 var tr=$('tr');tr.innerHTML='';var tl=on('trust')?(L.trust||[]).slice(0,6):[];tl.forEach(function(x){tr.appendChild(mkEl('span','',null,x))});tr.hidden=!tl.length;
 var c=$('cards');c.innerHTML='';var bl=(L.bullets&&L.bullets.length?L.bullets:DEFP.bullets).slice(0,9);
 if(on('feat'))bl.forEach(function(t,i){var d=mkEl('div','card rv');d.appendChild(mkEl('div','ic',null,ICONS_P[i%ICONS_P.length]));d.appendChild(mkEl('p','',null,t));c.appendChild(d)});$('fh').hidden=!on('feat')||!bl.length;
 var vs=media.filter(function(m){return m.t==='vid'&&!m.hero}),gi=media.filter(function(m){return m.t==='img'&&!m.hero});
 $('vdL').innerHTML='';vs.forEach(function(m){var d=mkEl('div','rv');window.__shrVid(d,m,m.u?'':vsrc(m));if(m.c)d.appendChild(mkEl('div','cap',null,m.c));$('vdL').appendChild(d)});$('vd').hidden=!(on('vids')&&vs.length);
 $('glL').innerHTML='';gi.forEach(function(m){var i=document.createElement('img');i.loading='lazy';i.className='rv';i.alt=m.c||'';i.src=pub('product-images',m.p);i.onclick=function(){$('lbI').src=i.src;$('lb').classList.add('on')};$('glL').appendChild(i)});$('gl').hidden=!(on('gal')&&gi.length);
 function rPl(pls){var pb=$('plL');pb.innerHTML='';pls.forEach(function(p){var d=mkEl('div','plan rv'+(p.hot?' hot':''));if(p.hot)d.appendChild(mkEl('span','bd',null,'الأكثر طلبًا'));d.appendChild(mkEl('h3','',null,p.n||''));d.appendChild(mkEl('div','pr',null,p.p||''));var u=document.createElement('ul');(p.f||[]).forEach(function(f){u.appendChild(mkEl('li','',null,f))});d.appendChild(u);var a=mkEl('a','btn '+(p.hot?'main':'alt'),null,'اطلب الباقة');a.href=waUrl('أهلًا، عايز باقة «'+(p.n||'')+'» من الشاهبندر');a.target='_blank';a.rel='noopener';a.onclick=function(){track('wa')};d.appendChild(a);pb.appendChild(d)});$('pl').hidden=!pls.length}var pls=on('plans')?(L.plans||[]).slice(0,4):[];if(PLAT&&on('plans')&&!pls.length){function fm(n){return String(Math.round(Number(n)||0)).replace(/\B(?=(\d{3})+(?!\d))/g,',')}function lv(r){var f=[];f.push(r.max_products?('حتى '+r.max_products+' منتج'):'منتجات من غير حد');f.push(r.max_buyers?('حتى '+r.max_buyers+' عميل'):'عملاء من غير حد');f.push(r.max_team>1?(r.max_team+' أعضاء فريق'):'عضو واحد');if(r.max_videos)f.push(r.max_videos+' فيديو');return f}if(window.__livePl){rPl(window.__livePl)}else{rPl([]);rpc('public_plans',{}).then(function(r){return r.ok?r.json():[]}).then(function(rows){if(!Array.isArray(rows)||!rows.length)return;window.__livePl=rows.slice(0,4).map(function(r){return{n:r.name_ar||r.plan,p:fm(r.price_m)+' ج.م / شهر',f:lv(r).concat(['سنويًا '+fm(r.price_y)+' ج.م']),hot:r.plan==='pro'}});rPl(window.__livePl)}).catch(function(){})}}else{rPl(pls)}
 var cp=on('compare')?(L.compare||[]).slice(0,8):[],cb=$('cmB');cb.innerHTML='';cp.forEach(function(r){var tr2=document.createElement('tr');[r.t,r.a,r.b].forEach(function(x){tr2.appendChild(mkEl('td','',null,x||''))});cb.appendChild(tr2)});$('cm').hidden=!cp.length;if(L.compare_title)$('cmT').textContent=L.compare_title;
 var cl=on('clients')?(L.clients||[]).slice(0,10):[],cr=$('clL');cr.innerHTML='';cl.forEach(function(x){var d=mkEl('div','slc');var b=mkEl('b','',null,x.n||'');d.appendChild(b);if(x.q)d.appendChild(mkEl('p','',null,x.q));if(x.u&&/^https?:\/\//.test(x.u)){var a=mkEl('a','',null,'شوف صفحته');a.href=x.u;a.target='_blank';a.rel='noopener';a.style.cssText='color:var(--gold);font-size:14px';d.appendChild(a)}cr.appendChild(d)});$('cl').hidden=!cl.length;
 if(L.price_note){$('pnT').textContent=L.price_note;$('pn').hidden=false}else $('pn').hidden=true;$('mo').hidden=true;
 var fl=$('fqL');fl.innerHTML='';var fq=on('faq')?(L.faq||[]).slice(0,10):[];fq.forEach(function(x){var d=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('p');s.textContent=x.q;p.textContent=x.a||'';d.appendChild(s);d.appendChild(p);fl.appendChild(d)});$('fq').hidden=!fq.length;
 $('soc').innerHTML='';offer(L.offer);ocDraw(L.offer);
 extra(tp,Object.assign({},L,{steps:on('steps')?(L.steps||[]).slice(0,5):[]}));
 $('lg').hidden=false;metaFor(tp);applyOrder(L);reveal()}
function shikoP(){if(window.__shrLP)return;window.__shrLP={platform:true,cfg:function(){return{}},fill:function(d){d=d||{};var n=$('ldN'),p=$('ldP'),o=$('ldO');if(n&&d.name)n.value=d.name;if(p&&d.phone)p.value=d.phone;if(o&&d.field&&!o.value)o.value='مجالي: '+d.field;var f=$('ldF');if(f&&f.scrollIntoView)f.scrollIntoView({behavior:'smooth',block:'center'});var m=$('ldM');if(m)m.textContent='راجع بياناتك واضغط «ابعت» ✔'},tp:function(){return{id:'platform',name:'الشاهبندر'}},go:function(){return $('go').href},wa:function(t){return waUrl(t)},
 faq:DEFP.faq.concat([{q:'اللغات عربي انجليزي اسباني',a:'عربي وإنجليزي وإسباني، والعميل يختار اللي يريحه.'},{q:'الثيم القالب اللون البانر شكل المتجر',a:'تختار ثيم وقالب ولون وبانر، وتشوف المعاينة قبل ما تحفظ.'},{q:'لوحة التحكم الطلبات العملاء المنتجات',a:'من لوحة التحكم تتابع الطلبات والعملاء وتعدّل الأسعار والمنتجات بنفسك.'},{q:'نهاري ليلي الخط',a:'العميل يختار الوضع النهاري أو الليلي والخط اللي يريحه، وده محفوظ على جهازه.'}])};
 var s3=document.createElement('script');s3.src='/shiko-3d.js';s3.defer=true;document.head.appendChild(s3);var s=document.createElement('script');s.src='/shiko.js';s.defer=true;document.head.appendChild(s)}
function loadP(){
 var base={id:'__platform',name:'الشاهبندر',whatsapp:WA_P,features:{landing_edit:true},shiko:{}};
 if(!loadP.d){loadP.d=1;TP=Object.assign({landing:DEFP},base);renderP(TP);shikoP();pwaFor(TP)}
 return rpc('platform_landing_get',{p_page:PG||null}).then(function(r){return r.ok?r.json():null}).then(function(d){
  if(!d)return;if(d.lp_state==='missing'){gate('missing',base);return}if(d.lp_state==='paused'){gate('paused',base);return}
  if(d.lp_state==='on'&&d.landing){TP=Object.assign({landing:d.landing,lp_admin_state:(d.state&&d.state!=='on')?d.state:null},base);renderP(TP);admBanner(TP)}
  if(!load.v){load.v=1;track('view')}
  if(qs.get('edit')==='1'&&!load.done){load.done=1;tryEdit()}}).catch(function(){})}
/* تعديل صفحة المنصة */
function pgKey(){return PG||'main'}
function lines(id,n){return $(id).value.split('\n').map(function(x){return x.trim()}).filter(Boolean).slice(0,n)}
function fillP(L){
 var o=L.offer||{};$('e_ml').textContent='صور وفيديوهات الصفحة (حد أقصى 10 صور و4 فيديو) — النجمة ⭐ على صورة = غلاف، وعلى فيديو = فيديو الهيرو'+(PG?' — صفحة: '+PG:'');
 $('e_tp').value=L.template||'royal';$('e_h').value=L.headline||'';$('e_s').value=L.sub||'';$('e_c').value=L.cta_text||'';$('e_b').value=(L.bullets||[]).join('\n');$('e_p').value=L.price_note||'';
 $('e_o').value=o.text||'';$('e_k').value=o.code||'';$('e_w').value=L.wa_text||'';$('e_bg').value=(L.bg&&L.bg.url)||'';$('e_bgd').value=String((L.bg&&L.bg.dim)||0.5);$('e_f').value=(L.faq||[]).map(function(x){return x.q+' | '+(x.a||'')}).join('\n');
 $('e_t').value='';if(o.ends_at){var d=new Date(o.ends_at);if(!isNaN(d)){d=new Date(d.getTime()-d.getTimezoneOffset()*60000);$('e_t').value=d.toISOString().slice(0,16)}}
 $('e_st').value=(L.steps||[]).join('\n');var ld=L.lead||{};$('e_ld').checked=ld.on!==false;$('e_lt').value=ld.title||'';$('e_pr').value='';
 $('e_c2t').value=L.cta2_text||'';$('e_c2u').value=L.cta2_url||'';$('e_tt').value=L.trial_text||'';$('e_tr').value=(L.trust||[]).join('\n');$('e_ph').value=(L.phone_rows||[]).map(function(x){return(x.n||'')+' | '+(x.p||'')}).join('\n');$('e_phb').value=L.phone_btn||'';
 $('e_pl').value=(L.plans||[]).map(function(p){return[p.n||'',p.p||'',(p.f||[]).join('، '),p.hot?'★':''].join(' | ').replace(/( \| )+$/,'')}).join('\n');
 $('e_cmt').value=L.compare_title||'';$('e_cp').value=(L.compare||[]).map(function(r){return[r.t||'',r.a||'',r.b||''].join(' | ')}).join('\n');
 $('e_cl').value=(L.clients||[]).map(function(x){return[x.n||'',x.q||'',x.u||''].join(' | ').replace(/( \| )+$/,'')}).join('\n');
 var S=L.sections||{};['feat','steps','vids','gal','plans','compare','clients','faq','trust','phone','trial'].forEach(function(k){$('sc_'+k).checked=S[k]!==false});
 ED.media=(L.media||[]).map(function(m){return{t:m.t,p:m.p,c:m.c||'',hero:!!m.hero}});ED.order=(L.order||[]).slice();drawM();drawO()}
function collectP(base){
 var L=Object.assign({},base||{}),t=$('e_t').value;
 function sp(x){return x.split('|').map(function(y){return y.trim()})}
 L.template=$('e_tp').value;L.headline=$('e_h').value.trim();L.sub=$('e_s').value.trim();L.cta_text=$('e_c').value.trim();L.cta2_text=$('e_c2t').value.trim();L.cta2_url=$('e_c2u').value.trim();L.trial_text=$('e_tt').value.trim();
 L.wa_text=$('e_w').value.trim();L.bg={url:$('e_bg').value.trim(),dim:$('e_bgd').value};L.price_note=$('e_p').value.trim();L.bullets=lines('e_b',9);L.steps=lines('e_st',5);
 L.faq=$('e_f').value.split('\n').map(function(x){var i=x.indexOf('|');return i<0?{q:x.trim(),a:''}:{q:x.slice(0,i).trim(),a:x.slice(i+1).trim()}}).filter(function(x){return x.q}).slice(0,10);
 L.trust=lines('e_tr',6);L.phone_rows=lines('e_ph',5).map(function(x){var a=sp(x);return{n:a[0]||'',p:a[1]||''}}).filter(function(r){return r.n});L.phone_btn=$('e_phb').value.trim();
 L.plans=lines('e_pl',4).map(function(x){var a=sp(x);return{n:a[0]||'',p:a[1]||'',f:(a[2]||'').split(/[،,]/).map(function(y){return y.trim()}).filter(Boolean).slice(0,8),hot:a[3]==='★'}}).filter(function(p){return p.n});
 L.compare_title=$('e_cmt').value.trim();L.compare=lines('e_cp',8).map(function(x){var a=sp(x);return{t:a[0]||'',a:a[1]||'',b:a[2]||''}}).filter(function(r){return r.t});
 L.clients=lines('e_cl',10).map(function(x){var a=sp(x);return{n:a[0]||'',q:a[1]||'',u:a[2]||''}}).filter(function(r){return r.n});
 var S={};['feat','steps','vids','gal','plans','compare','clients','faq','trust','phone','trial'].forEach(function(k){if(!$('sc_'+k).checked)S[k]=false});L.sections=S;
 L.order=ED.order||[];L.media=ED.media;L.offer={text:$('e_o').value.trim(),code:$('e_k').value.trim(),ends_at:t?new Date(t).toISOString():''};L.lead={on:$('e_ld').checked,title:$('e_lt').value.trim()};return L}
function enterP(){var c=cli();if(!c)return;
 c.rpc('admin_platform_landing_get').then(function(r){
  if(r.error||!r.data){show(1);md(true);$('m1').textContent='مفيش عندك صلاحية تعديل صفحات المنصة (محتاج حساب أدمن أو فريق العملاء).';return}
  var pg=Array.isArray(r.data.pages)?r.data.pages:[],i=pg.map(function(x){return x.key}).indexOf(pgKey()),L;
  if(i<0){if(pgKey()!=='main'){show(1);md(true);$('m1').textContent='الصفحة دي مش موجودة في صفحات المنصة.';return}L=JSON.parse(JSON.stringify(DEFP))}else L=Object.assign({},DEFP,pg[i].landing||{});
  fillP(L);show(2);md(true);$('m2').textContent='';$('mU').textContent=''})}
function saveP(){var c=cli();if(!c)return;$('m2').textContent='بنحفظ...';
 c.rpc('admin_platform_landing_get').then(function(r){
  if(r.error||!r.data){$('m2').textContent='مفيش عندك صلاحية تعديل صفحات المنصة';return}
  var pg=Array.isArray(r.data.pages)?r.data.pages:[],k=pgKey(),i=pg.map(function(x){return x.key}).indexOf(k),L=collectP(i<0?{}:(pg[i].landing||{}));
  if(i<0){if(k!=='main'){$('m2').textContent='الصفحة مش موجودة';return}pg.push({key:'main',label:'الرئيسية',state:'on',landing:L})}else pg[i].landing=L;
  return c.rpc('admin_platform_landing_save',{p_pages:pg}).then(function(x){if(x.error){$('m2').textContent='مقدرناش نحفظ: '+(x.error.message||'');return}$('m2').textContent='اتحفظ ✔';load()})})}
function upP(kind,file){var c=cli();if(!c||!file)return;var n=ED.media.filter(function(m){return m.t===kind}).length;
 if(n>=(kind==='img'?10:4))return $('mU').textContent='وصلت للحد الأقصى';$('mU').textContent='بنرفع...';
 if(kind==='img'){shrink(file).then(function(b){var p='library/platform/'+rnd()+'.jpg';return c.storage.from('product-images').upload(p,b,{contentType:'image/jpeg'}).then(function(r){if(r.error)throw r.error;ED.media.push({t:'img',p:p,c:'',hero:false});drawM();$('mU').textContent='اترفعت ✔ (دوس حفظ)'})}).catch(function(e){$('mU').textContent='مقدرناش نرفع الصورة: '+(e&&e.message||'')})}
 else{if(file.size>3e8)return $('mU').textContent='الفيديو كبير جدًا (أكتر من 300 ميجا).';
  vprep(file,function(x){$('mU').textContent=x}).then(function(o){var up=o.blob,ex=o.ext,p='library/platform/'+rnd()+'.'+ex;if(up.size>50331648)throw new Error('الفيديو لسه أكبر من 48 ميجا حتى بعد الضغط. قصّه أو صوّره بدقة أقل.');$('mU').textContent='بنرفع...';return c.storage.from('videos').upload(p,up,{contentType:up.type||('video/'+ex),cacheControl:'31536000'}).then(function(r){if(r.error)throw r.error;ED.media.push({t:'vid',p:p,c:'',hero:false});drawM();$('mU').textContent='اترفع ✔ (دوس حفظ)'})}).catch(function(e){$('mU').textContent='مقدرناش نرفع الفيديو: '+(e&&e.message||'')})}}
function presetP(sel){var k=sel.value;sel.value='';if(!k)return;
 var P={trial:{h:'جرّب الشاهبندر 7 أيام مجانًا',s:'سجّل بحسابك وجهّز قايمة أسعارك وطلبات عملائك من غير ما تدفع. لو عجبك، اشترك.',c:'كلّمنا على واتساب',b:['سجّل في دقيقة وابدأ فورًا','قايمة أسعار جملة وقطاعي','لوحة طلبات وعملاء بإيدك','صفحة هبوط باسمك','شيكو الروبوت بيرد على عملائك'],st:['سجّل حسابك التجريبي','ضيف منتجاتك وأسعارك','شارك اللينك مع عملائك','اشترك لو عجبك']},
  launch:{h:'ابدأ مع الشاهبندر النهارده',s:'تطبيق طلبات كامل لتاجرك: قايمة أسعار، طلبات، لوحة تحكم وصفحة هبوط. كلّمنا ونجهّزهالك.',c:'عايز أبدأ',b:['جاهز في وقت قصير','بنجهّز لك كل حاجة','دعم على واتساب','تجربة قبل الاشتراك'],st:['كلّمنا على واتساب','بنجهّز لوحتك','ضيف منتجاتك','ابدأ استقبال الطلبات']},
  merchants:{h:'للتجار: قايمة أسعار وطلبات في مكان واحد',s:'جملة وقطاعي، طلبات عملائك على لوحة واحدة، ولينك تبعته على واتساب.',c:'كلّمنا على واتساب',b:['أسعار جملة وقطاعي','طلبات العملاء في لوحة','ثلاث لغات','تقارير وأرقام','صفحة هبوط خاصة بيك'],st:['كلّمنا وقولنا نشاطك','بنجهّز لك لوحتك','ضيف منتجاتك','شارك اللينك']}}[k];if(!P)return;
 if(!confirm('هنملا النصوص بقالب جاهز (مش هتتحفظ غير لما تدوس حفظ). متأكد؟'))return;
 $('e_h').value=P.h;$('e_s').value=P.s;$('e_c').value=P.c;$('e_b').value=P.b.join('\n');$('e_st').value=P.st.join('\n');$('e_ld').checked=true}

load();
})();
