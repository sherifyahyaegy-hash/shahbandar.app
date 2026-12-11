/* shiko.js — شيكو وشيكا: مساعد المتجر وصفحات الهبوط (روبوت 2D) · v3.4 (Z.10.19) · 15-11-2026 — عقل وصوت Gemini عن طريق وسيط آمن (O-10) + مايك أسلس
   الفهم الأساسي جوه المتصفح؛ عقل وصوت Gemini اختياريين عن طريق shiko-ai (المفتاح على السيرفر مش هنا). بيقرأ قايمة المتجر المحمّلة بس، وما بيألفش أسعار ولا مخزون. */
(function () {
'use strict';
var doc = typeof document !== 'undefined' ? document : null;
var BR = null;
var st = { open: false, ch: 'boy', voice: false, ctx: {}, rl: null, lp: null, rec: null, listen: false, first: true,
  tipDone: false, cartTip: false, adds: 0, ex: 'idle', exT: 0, q: Promise.resolve(), t0: 0, cartAt: 0, noVoiceTold: false };
var root, fab, tip, bd, pn, log, chipsEl, inp, hStat, hAv, micB, voB, typEl, snB, vcB;

/* ---------- أدوات ---------- */
function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var LP = {};
function fold(s) {
  s = String(s == null ? '' : s).toLowerCase()
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[\u064B-\u0652\u0640\u0670]/g, '')
    .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); });
  try { s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
  return s;
}
function nrm(s) { return fold(s).replace(/[\u060C\u061B\u061F\u066A-\u066D]/g, ' ').replace(/[^a-z0-9\u0600-\u06FF\s]/g, ' ').replace(/\s+/g, ' ').trim(); }
function stem(t) {
  if (/^[\u0600-\u06FF]/.test(t)) {
    var m = t.replace(/^(وال|بال|كال|فال|لل|ال)/, ''); if (m.length >= 2) t = m;
    m = t.replace(/(ات|ون|ين|ان)$/, ''); if (m.length >= 3) t = m;
    m = t.replace(/ه$/, ''); if (m.length >= 3) t = m;
  } else if (t.length > 3 && /s$/.test(t)) t = t.replace(/es$|s$/, '');
  return t;
}
function lev(a, b, max) {
  if (a === b) return 0; if (Math.abs(a.length - b.length) > max) return max + 1;
  var p = [], i, j, c, m;
  for (j = 0; j <= b.length; j++) p[j] = j;
  for (i = 1; i <= a.length; i++) { var cur = [i]; m = cur[0];
    for (j = 1; j <= b.length; j++) { c = a[i - 1] === b[j - 1] ? 0 : 1; cur[j] = Math.min(p[j] + 1, cur[j - 1] + 1, p[j - 1] + c); if (cur[j] < m) m = cur[j]; }
    if (m > max) return max + 1; p = cur; }
  return p[b.length];
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
function appLang() { return BR ? BR.lang() : 'ar'; }
function girl() { return st.ch === 'girl'; }

/* ---------- القاموس (ar مصري · en · es) ---------- */
var D = {
 hello: { ar: ["{tg}{nm}! أنا {me}، مساعدك في {store} 🤖💛 قدامي {n} صنف. أدوّرلك على حاجة؟ أحسبلك طلبك؟ ولا أراجع سلتك؟ {st}"],
  en: ["{tg}{nm}! I'm {me}, your helper at {store} 🤖💛 I can see {n} items. Shall I find something, work out your order, or check your cart? {st}"],
  es: ["¡{tg}{nm}! Soy {me}, tu ayudante en {store} 🤖💛 Veo {n} artículos. ¿Busco algo, calculo tu pedido o reviso tu carrito? {st}"] },
 st_g1: { ar: ["الأسعار بتظهر بعد التسجيل (وهو مجاني)."], en: ["Prices show after a free sign-up."], es: ["Los precios aparecen tras el registro gratuito."] },
 st_g2: { ar: ["شايف سعر المستهلك دلوقتي، والطلب بعد التسجيل."], en: ["You see consumer prices now; ordering needs a sign-up."], es: ["Ves precios de consumidor; para pedir necesitas registrarte."] },
 st_g3: { ar: ["تقدر تجهّز سلتك، والإرسال بعد التسجيل."], en: ["You can prepare your cart; sending needs a sign-up."], es: ["Puedes preparar tu carrito; enviar requiere registro."] },
 st_p: { ar: ["حسابك مستني تفعيل التاجر."], en: ["Your account is waiting for the merchant to activate it."], es: ["Tu cuenta espera la activación del comerciante."] },
 ask_what: { ar: ["قولي عايز إيه: اسم المنتج أو الشركة أو المقاس، حتى لو الاسم مش مظبوط وأنا أحاول أوصله.", "اكتبلي اسم الصنف أو الشركة وأنا أدوّر في القايمة."],
  en: ["Tell me what you need: a product name, brand or size. Even a rough spelling is fine, I'll try."], es: ["Dime qué necesitas: nombre, marca o tamaño. Aunque lo escribas mal, lo intento."] },
 found1: { ar: ["لقيته 👇", "ده اللي لقيته 👇"], en: ["Found it 👇"], es: ["Lo encontré 👇"] },
 foundn: { ar: ["لقيت {n} صنف قريبين من «{q}». دي أقرب {k}:"], en: ["I found {n} items close to «{q}». Here are the best {k}:"], es: ["Encontré {n} artículos cerca de «{q}». Estos son los {k} mejores:"] },
 near: { ar: ["مش لاقي «{q}» بالظبط، بس ممكن تقصد واحد من دول؟"], en: ["I can't find «{q}» exactly, but maybe one of these?"], es: ["No encuentro «{q}» exacto, ¿quizá uno de estos?"] },
 notfound: { ar: ["ما لقيتش «{q}» في القايمة دلوقتي، وما بحبش أخمّن. جرّب كلمة تانية أو اسم الشركة، أو اسأل التاجر مباشرة."],
  en: ["I couldn't find «{q}» in the list right now, and I don't guess. Try another word or the brand, or ask the merchant directly."],
  es: ["No encontré «{q}» en la lista ahora y no adivino. Prueba otra palabra o la marca, o pregunta al comerciante."] },
 price_is: { ar: ["{name}: {price} {cur}."], en: ["{name}: {price} {cur}."], es: ["{name}: {price} {cur}."] },
 price_hidden: { ar: ["السعر بيظهر بعد ما تسجّل حساب (مجاني)."], en: ["The price shows after you sign up (free)."], es: ["El precio aparece tras registrarte (gratis)."] },
 price_na: { ar: ["التاجر لسه ما حدّدش سعر «{name}»، وما أقدرش أخمّن رقم."], en: ["The merchant hasn't set a price for «{name}» yet, and I won't guess a number."], es: ["El comerciante aún no fijó precio para «{name}» y no voy a inventar un número."] },
 added: { ar: ["تمام ✅ ضفت {qty} × {name}. إجمالي سلتك {total} {cur}.", "اتضاف ✅ {qty} × {name}. السلة بقت {total} {cur}."],
  en: ["Done ✅ added {qty} × {name}. Your cart is {total} {cur}."], es: ["Listo ✅ añadí {qty} × {name}. Tu carrito suma {total} {cur}."] },
 limited: { ar: ["كميته محدودة، فالأحسن تثبّته بدري."], en: ["Stock is limited, so it's best to confirm early."], es: ["La cantidad es limitada, mejor confirmarlo pronto."] },
 min_left: { ar: ["فاضل {left} {cur} عشان توصل للحد الأدنى ({min})."], en: ["{left} {cur} more to reach the minimum ({min})."], es: ["Faltan {left} {cur} para el mínimo ({min})."] },
 min_ok: { ar: ["وصلت للحد الأدنى ✓ تقدر تراجع وتبعت."], en: ["Minimum reached ✓ you can review and send."], es: ["Mínimo alcanzado ✓ puedes revisar y enviar."] },
 suggest: { ar: ["ومن نفس القسم، ممكن يفيدك:"], en: ["From the same category, this might help:"], es: ["De la misma categoría, esto puede servirte:"] },
 need_signup: { ar: ["عشان تضيف للسلة لازم تسجّل حساب. مجاني وبياخد ثواني."], en: ["To add to the cart you need an account. It's free and takes seconds."], es: ["Para añadir al carrito necesitas una cuenta. Es gratis y tarda segundos."] },
 need_active: { ar: ["حسابك لسه مستني تفعيل التاجر. لحد ما يفعّله تقدر تتصفح، وكلّمه عشان يسرّع الموضوع."], en: ["Your account still waits for the merchant. You can browse meanwhile; message them to speed it up."], es: ["Tu cuenta aún espera al comerciante. Mientras tanto puedes explorar; escríbele para agilizar."] },
 removed: { ar: ["شيلت «{name}» من السلة."], en: ["Removed «{name}» from your cart."], es: ["Quité «{name}» del carrito."] },
 not_in_cart: { ar: ["«{name}» مش في سلتك أصلًا."], en: ["«{name}» isn't in your cart."], es: ["«{name}» no está en tu carrito."] },
 cart_empty: { ar: ["سلتك فاضية لسه. قولي عايز إيه وأضيفه."], en: ["Your cart is empty. Tell me what you need and I'll add it."], es: ["Tu carrito está vacío. Dime qué necesitas y lo añado."] },
 cart_is: { ar: ["في سلتك {lines} صنف، الإجمالي {total} {cur}:\n{list}"], en: ["Your cart has {lines} items, total {total} {cur}:\n{list}"], es: ["Tu carrito tiene {lines} artículos, total {total} {cur}:\n{list}"] },
 clear_ask: { ar: ["أفضّي السلة كلها؟"], en: ["Empty the whole cart?"], es: ["¿Vacío todo el carrito?"] },
 cleared: { ar: ["فضّيت السلة. نبدأ من جديد 😊"], en: ["Cart emptied. Fresh start 😊"], es: ["Carrito vaciado. Empezamos de nuevo 😊"] },
 kept: { ar: ["تمام، سبتها زي ما هي."], en: ["Okay, I left it as it is."], es: ["Vale, lo dejé como está."] },
 co_empty: { ar: ["سلتك فاضية، ضيف الأول وبعدين نخلّص."], en: ["Your cart is empty. Add something first."], es: ["Tu carrito está vacío. Añade algo primero."] },
 co_min: { ar: ["لسه فاضل {left} {cur} للحد الأدنى ({min}). كمّل سلتك وأنا معاك."], en: ["{left} {cur} still missing for the minimum ({min}). Add a bit more."], es: ["Aún faltan {left} {cur} para el mínimo ({min}). Añade un poco más."] },
 co_go: { ar: ["تمام ✅ فتحتلك مراجعة الطلب. راجع العنوان وطريقة الدفع وابعت."], en: ["Done ✅ I opened your order review. Check address and payment, then send."], es: ["Listo ✅ abrí la revisión del pedido. Revisa dirección y pago, y envía."] },
 orders_go: { ar: ["فتحتلك طلباتك 📦"], en: ["Opened your orders 📦"], es: ["Abrí tus pedidos 📦"] },
 status_is: { ar: ["آخر طلب ليك #{no} حالته «{status}» ({when})."], en: ["Your latest order #{no} is «{status}» ({when})."], es: ["Tu último pedido #{no} está «{status}» ({when})."] },
 no_orders: { ar: ["ما لقيتش طلبات سابقة على حسابك."], en: ["I found no previous orders on your account."], es: ["No encontré pedidos anteriores en tu cuenta."] },
 pay_is: { ar: ["طرق الدفع عند {store}: {list}. بتظهر كاملة في مراجعة الطلب."], en: ["Payment methods at {store}: {list}. Full details show in the order review."], es: ["Formas de pago en {store}: {list}. Los detalles salen en la revisión del pedido."] },
 ship_zones: { ar: ["الشحن بيختلف حسب المحافظة:\n{list}"], en: ["Shipping depends on the governorate:\n{list}"], es: ["El envío depende de la provincia:\n{list}"] },
 ship_none: { ar: ["ميعاد وتكلفة التوصيل بيحددهم التاجر، وده مش متسجّل عندي. أبعتله سؤالك على واتساب؟"], en: ["Delivery time and cost are set by the merchant and I don't have them. Shall I send your question on WhatsApp?"], es: ["El plazo y costo de entrega los define el comerciante y no los tengo. ¿Le mando tu pregunta por WhatsApp?"] },
 min_is: { ar: ["الحد الأدنى للطلب عند {store}: {min} {cur}."], en: ["Minimum order at {store}: {min} {cur}."], es: ["Pedido mínimo en {store}: {min} {cur}."] },
 min_none: { ar: ["مفيش حد أدنى متسجّل للطلب."], en: ["There's no minimum order on record."], es: ["No hay pedido mínimo registrado."] },
 contact_is: { ar: ["تقدر تكلّم التاجر على واتساب مباشرة 👇"], en: ["You can message the merchant on WhatsApp 👇"], es: ["Puedes escribir al comerciante por WhatsApp 👇"] },
 contact_none: { ar: ["رقم واتساب التاجر مش متسجّل عندي."], en: ["The merchant's WhatsApp isn't on record."], es: ["El WhatsApp del comerciante no está registrado."] },
 acct_help: { ar: ["تمام، سجّل حساب مجاني وبعدها التاجر يفعّله ويحدد مستواك، وساعتها بيظهرلك سعرك الخاص."], en: ["Sign up for free; the merchant then activates you and sets your level, and you'll see your own price."], es: ["Regístrate gratis; el comerciante te activa y fija tu nivel, y verás tu precio propio."] },
 acct_ok: { ar: ["حسابك شغال ومفعّل ✓ ومستواك بيحدد سعرك."], en: ["Your account is active ✓ and your level sets your price."], es: ["Tu cuenta está activa ✓ y tu nivel define tu precio."] },
 offers_has: { ar: ["عندك دلوقتي:\n{list}"], en: ["You currently have:\n{list}"], es: ["Ahora tienes:\n{list}"] },
 offers_none: { ar: ["مفيش كوبون متاح لحسابك دلوقتي، وما بخترعش عروض. لو تحب أوريك الأوفر في القسم اللي يهمك."], en: ["No coupon is available for your account right now, and I don't invent offers. I can show you the best value in a category."], es: ["No hay cupón disponible para tu cuenta y no invento ofertas. Puedo mostrarte lo más conveniente de una categoría."] },
 reco: { ar: ["رشّحتلك ({basis}):"], en: ["My picks ({basis}):"], es: ["Mis recomendaciones ({basis}):"] },
 b_rt: { ar: ["الأعلى تقييمًا"], en: ["top rated"], es: ["mejor valorados"] },
 b_cart: { ar: ["من أقسام سلتك"], en: ["from your cart's categories"], es: ["de las categorías de tu carrito"] },
 b_val: { ar: ["الأوفر بالسعر لكل وحدة، حسبتها من المقاس والسعر المكتوبين"], en: ["best price per unit, calculated from the listed size and price"], es: ["mejor precio por unidad, calculado con el tamaño y precio listados"] },
 b_any: { ar: ["عينة من القايمة، مش بيانات مبيعات"], en: ["a sample from the list, not sales data"], es: ["una muestra de la lista, no datos de ventas"] },
 cmp_best: { ar: ["«{a}» أوفر: {pa} {cur} لكل {u} مقابل {pb} {cur} عند «{b}» (حسابي من المقاس والسعر المكتوبين)."], en: ["«{a}» is better value: {pa} {cur} per {u} vs {pb} {cur} for «{b}» (from the listed size and price)."], es: ["«{a}» conviene más: {pa} {cur} por {u} frente a {pb} {cur} de «{b}» (según tamaño y precio listados)."] },
 cmp_unk: { ar: ["ما أقدرش أقارنهم بدقة، المقاس مش مكتوب بنفس الوحدة. دول الأسعار قدامك."], en: ["I can't compare them precisely: the sizes aren't in the same unit. Prices are above."], es: ["No puedo compararlos con precisión: los tamaños no están en la misma unidad."] },
 cats_is: { ar: ["الأقسام عندنا: {list}. اختار قسم وأعرضلك أصنافه."], en: ["Our categories: {list}. Pick one and I'll show its items."], es: ["Nuestras categorías: {list}. Elige una y te muestro sus artículos."] },
 thanks: { ar: ["العفو يا غالي 😊 أنا هنا لو احتجت أي حاجة.", "ولا يهمك! ده شغلي ومتعتي 💛"], en: ["You're welcome 😊 I'm here if you need anything.", "My pleasure 💛"], es: ["¡De nada! 😊 Aquí estoy para lo que necesites.", "Un placer 💛"] },
 bye: { ar: ["مع السلامة! أنا هنا لما تحتاجني 👋"], en: ["Goodbye! I'm here whenever you need me 👋"], es: ["¡Hasta luego! Aquí estaré cuando me necesites 👋"] },
 who: { ar: ["أنا {me}، روبوت مساعد جوه متجر {store}. بشتغل من القايمة اللي قدامك بس: بدوّر وبحسب وبضيف للسلة، ولو معلومة مش عندي بقولك صراحة. وما بألفش أسعار ولا مخزون."],
  en: ["I'm {me}, a helper robot inside {store}. I work only from the list in front of you: I search, calculate and add to your cart, and if I don't know something I tell you. I never invent prices or stock."],
  es: ["Soy {me}, un robot ayudante dentro de {store}. Trabajo solo con la lista que ves: busco, calculo y añado al carrito, y si no sé algo te lo digo. Nunca invento precios ni existencias."] },
 greet: { ar: ["{tg}! 😊 أنا {me}. اؤمرني: أدوّرلك على حاجة ولا أراجع سلتك؟"], en: ["{tg}! 😊 I'm {me}. What can I do for you: find something or check your cart?"], es: ["¡{tg}! 😊 Soy {me}. ¿Qué hago por ti: busco algo o reviso tu carrito?"] },
 how: { ar: ["تمام الحمد لله، وجاهز~ أشتغل 💪 وإنت عامل إيه؟"], en: ["Doing great, and ready to work 💪 How are you?"], es: ["¡Muy bien y list{o} para trabajar! 💪 ¿Y tú?"] },
 help: { ar: ["أقدر: 🔎 أدوّر على أي صنف (حتى لو الاسم غلط) · 💰 أقولك السعر · 🛒 أضيف وأشيل وأحسب الإجمالي · ⚖️ أقارن الأوفر · 📦 أتابع طلبك · 💳 أشرحلك الدفع والحد الأدنى · 📲 أوصلك بالتاجر. جرّب: «ضيف ٣ فيري» أو «بكام الصابون»."],
  en: ["I can: 🔎 find any item (even misspelled) · 💰 tell prices · 🛒 add, remove and total your cart · ⚖️ compare best value · 📦 track your order · 💳 explain payment and minimum · 📲 connect you to the merchant. Try: «add 3 soap» or «how much is the soap»."],
  es: ["Puedo: 🔎 buscar artículos (aunque estén mal escritos) · 💰 decirte precios · 🛒 añadir, quitar y sumar · ⚖️ comparar el mejor valor · 📦 seguir tu pedido · 💳 explicar pago y mínimo · 📲 conectarte con el comerciante."] },
 joke: { ar: ["ليه الروبوت بيحب قسم المنظفات؟ لأن كل مشاكله بتتغسل! 🤖🧼", "التاجر الشاطر زي الحسبة… الإجمالي عنده دايمًا مظبوط 😉", "قالوا للتاجر السعر غالي، قال: ده سعر الجملة يا باشا، تخيّل القطاعي! 😄"],
  en: ["Why does the robot love the cleaning aisle? It always leaves feeling fresh! 🤖🧼", "I told my cart a joke, it couldn't stop adding up! 🛒😄"], es: ["¿Por qué el robot ama los detergentes? ¡Todo lo deja reluciente! 🤖🧼", "Le conté un chiste a mi carrito… ¡y no paró de sumar! 🛒😄"] },
 compl: { ar: ["يا سلام على ذوقك! 🥹 يشرفني أخدمك."], en: ["That's so kind! 🥹 Happy to serve you."], es: ["¡Qué amable! 🥹 Un honor atenderte."] },
 comp: { ar: ["آسف~ إن ده حصل معاك، وكلامك مسموع. لو المشكلة في طلب أو حساب فالتاجر هو اللي يحلّها فعليًا، وأنا أوصلك بيه."], en: ["I'm sorry that happened, and I hear you. If it's about an order or account, the merchant can fix it, and I can connect you."], es: ["Lamento que haya pasado, te escucho. Si es sobre un pedido o cuenta, el comerciante puede resolverlo y te conecto."] },
 voice_on: { ar: ["تمام، هتسمع صوتي دلوقتي 🔊"], en: ["Okay, you'll hear my voice now 🔊"], es: ["Vale, ahora oirás mi voz 🔊"] },
 voice_off: { ar: ["تمام، هكتب بس 🔇"], en: ["Okay, text only 🔇"], es: ["Vale, solo texto 🔇"] },
 voice_none: { ar: ["جهازك مفيهوش صوت للغة دي، فهكتب بس."], en: ["Your device has no voice for this language, so I'll just type."], es: ["Tu dispositivo no tiene voz para este idioma; solo escribiré."] },
 ch_boy: { ar: ["أنا شيكو دلوقتي 😎 جاهز."], en: ["I'm Shiko now 😎 ready."], es: ["Ahora soy Shiko 😎 listo."] },
 ch_girl: { ar: ["أنا شيكا دلوقتي 💖 جاهزة."], en: ["I'm Shika now 💖 ready."], es: ["Ahora soy Shika 💖 lista."] },
 lang_ok: { ar: ["تمام، هكلمك بالعربي."], en: ["Okay, I'll talk to you in English."], es: ["Vale, te hablaré en español."] },
 unknown: { ar: ["مش متأكد~ فهمت قصدك 🤔 جرّب تكتب اسم الصنف، أو اسألني عن السعر والسلة والدفع. وأي حاجة مش عندي هقولك صراحة."], en: ["I'm not sure I got that 🤔 Try an item name, or ask about price, cart or payment. If I don't know, I'll say so."], es: ["No estoy seguro de haber entendido 🤔 Prueba con un artículo, o pregunta por precio, carrito o pago."] },
 oops: { ar: ["حصلت لخبطة عندي، جرّب تاني."], en: ["Something got mixed up, try again."], es: ["Algo se confundió, inténtalo de nuevo."] },
 ambig: { ar: ["في أكتر من صنف قريب، تقصد أنهي؟"], en: ["More than one item fits. Which one do you mean?"], es: ["Hay más de un artículo parecido. ¿Cuál quieres?"] },
 tip_hi: { ar: ["محتاج مساعدة؟ أنا شيكو، بدوّرلك وأحسبلك طلبك 👋", "اسألني عن أي منتج أو سعر 😉"], en: ["Need a hand? I'm Shiko, I'll search and total your order 👋"], es: ["¿Te ayudo? Soy Shiko, busco y calculo tu pedido 👋"] },
 tip_cart: { ar: ["فاضل {left} {cur} للحد الأدنى. أقترحلك صنف؟"], en: ["{left} {cur} to the minimum. Want a suggestion?"], es: ["Faltan {left} {cur} para el mínimo. ¿Una sugerencia?"] }
};
var TG = { ar: ['صباح الخير', 'أهلًا بيك', 'مساء الخير'], en: ['Good morning', 'Hello', 'Good evening'], es: ['Buenos días', 'Hola', 'Buenas noches'] };
var UI = {
 ph: { ar: 'اكتب أو اتكلم…', en: 'Type or speak…', es: 'Escribe o habla…' },
 ready: { ar: 'جاهز أساعدك', en: 'Ready to help', es: 'Listo para ayudar' },
 typing: { ar: 'بكتب…', en: 'Typing…', es: 'Escribiendo…' },
 listen: { ar: 'بسمعك…', en: 'Listening…', es: 'Escuchando…' },
 speak: { ar: 'بتكلم…', en: 'Speaking…', es: 'Hablando…' },
 voice: { ar: 'الصوت', en: 'Voice', es: 'Voz' },
 mic: { ar: 'اتكلم', en: 'Speak', es: 'Hablar' },
 close: { ar: 'إغلاق', en: 'Close', es: 'Cerrar' },
 send: { ar: 'إرسال', en: 'Send', es: 'Enviar' },
 swch: { ar: 'شيكو / شيكا', en: 'Shiko / Shika', es: 'Shiko / Shika' },
 hear: { ar: '🔊 اسمع الصوت', en: '🔊 Hear my voice', es: '🔊 Escuchar mi voz' },
 say: { ar: 'اسمعني', en: 'Listen', es: 'Escuchar' },
 all: { ar: '📋 اعرضهم في القايمة', en: '📋 Show in the list', es: '📋 Ver en la lista' },
 signup: { ar: '📝 سجّل حساب', en: '📝 Sign up', es: '📝 Registrarme' },
 wa: { ar: '📲 واتساب التاجر', en: '📲 Merchant WhatsApp', es: '📲 WhatsApp del comerciante' },
 yes: { ar: 'أيوه فضّيها', en: 'Yes, empty it', es: 'Sí, vacíalo' },
 no: { ar: 'لأ سيبها', en: 'No, keep it', es: 'No, déjalo' },
 mic_no: { ar: 'المتصفح ده مش بيدعم الميكروفون، اكتب بالكيبورد.', en: 'This browser has no speech input, please type.', es: 'Este navegador no admite voz, escribe por favor.' },
 add: { ar: 'أضف', en: 'Add', es: 'Añadir' },
 reg: { ar: 'سجّل', en: 'Sign up', es: 'Registro' }
};
function U(k, l) { var e = UI[k]; return (e[l || st.rl || appLang()] || e.ar); }
var CH = {
 search: { ar: ['🔎 دوّر على منتج', 'دور على منتج'], en: ['🔎 Find a product', 'find a product'], es: ['🔎 Buscar producto', 'buscar producto'] },
 cart: { ar: ['🛒 سلتي', 'السلة فيها ايه'], en: ['🛒 My cart', 'show my cart'], es: ['🛒 Mi carrito', 'ver carrito'] },
 checkout: { ar: ['✅ كمّل الطلب', 'كمل الطلب'], en: ['✅ Checkout', 'checkout my order'], es: ['✅ Finalizar', 'finalizar pedido'] },
 reco: { ar: ['💡 رشّحلي', 'رشحلي حاجة'], en: ['💡 Suggest', 'recommend something'], es: ['💡 Recomienda', 'recomienda algo'] },
 cats: { ar: ['🗂️ الأقسام', 'الاقسام'], en: ['🗂️ Categories', 'categories'], es: ['🗂️ Categorías', 'categorias'] },
 help: { ar: ['❓ تقدر تعمل إيه', 'تقدر تعمل ايه'], en: ['❓ What can you do', 'what can you do'], es: ['❓ Qué puedes hacer', 'que puedes hacer'] },
 orders: { ar: ['📦 طلباتي', 'طلباتي'], en: ['📦 My orders', 'my orders'], es: ['📦 Mis pedidos', 'mis pedidos'] },
 offers: { ar: ['🎁 عروض وكوبونات', 'عروض'], en: ['🎁 Offers', 'offers'], es: ['🎁 Ofertas', 'ofertas'] },
 pay: { ar: ['💳 الدفع', 'طرق الدفع'], en: ['💳 Payment', 'payment methods'], es: ['💳 Pago', 'formas de pago'] },
 minimum: { ar: ['📏 الحد الأدنى', 'الحد الادنى'], en: ['📏 Minimum order', 'minimum order'], es: ['📏 Pedido mínimo', 'pedido minimo'] },
 compare: { ar: ['⚖️ قارنهم', 'قارن بينهم'], en: ['⚖️ Compare them', 'compare them'], es: ['⚖️ Compáralos', 'compara'] },
 joke: { ar: ['😄 نكتة', 'نكتة'], en: ['😄 A joke', 'tell me a joke'], es: ['😄 Un chiste', 'un chiste'] }
};
function chip(k, rl) { var c = CH[k][rl || st.rl || appLang()]; return { t: c[0], q: c[1] }; }
function meName() { return nameFor(); }
function T(k, v, rl) {
  var e = D[k]; if (!e) return ''; rl = rl || st.rl || appLang();
  var s = pick(k + rl, e[rl] || e.ar); v = v || {};
  var me = nameFor(rl);
  s = s.replace(/~/g, rl === 'ar' && girl() ? 'ة' : '').replace(/\{o\}/g, girl() ? 'a' : 'o');
  return s.replace(/\{(\w+)\}/g, function (_, x) { if (x === 'me') return me; if (x === 'store') return BR.N(); if (x === 'cur') return curL(rl); return v[x] != null ? v[x] : ''; });
}
function curL(rl) { return rl === 'ar' ? 'ج.م' : 'EGP'; }
function greetWord(rl) { var h = new Date().getHours(); return TG[rl][h < 5 || h >= 18 ? 2 : h < 12 ? 0 : 1]; }

/* ---------- الروبوت (SVG) ---------- */
function robot(g, full) {
  if (window.SHIKO3D && window.SHIKO3D.on()) { try { return window.SHIKO3D.svg(g, full, st.ex); } catch (e) { if (typeof console !== 'undefined') console.warn('shiko3d', e); } }
  var gl = g === 'girl';
  var h = '<svg class="sk" data-g="' + g + '" data-ex="' + st.ex + '" viewBox="' + (full ? '0 0 120 150' : '2 0 116 92') + '" aria-hidden="true" focusable="false"><g class="sk-fl">';
  if (full) h += '<g class="sk-arm sk-al"><path class="sk-lim" d="M37 99 Q22 108 21 123"/><circle class="sk-hand" cx="21" cy="124" r="5.5"/></g>'
    + '<g class="sk-arm sk-ar"><path class="sk-lim" d="M83 99 Q98 108 99 123"/><circle class="sk-hand" cx="99" cy="124" r="5.5"/></g>'
    + '<rect class="sk-t" x="42" y="131" width="14" height="10" rx="5"/><rect class="sk-t" x="64" y="131" width="14" height="10" rx="5"/>'
    + '<rect class="sk-b sk-o" x="36" y="88" width="48" height="44" rx="17"/><circle class="sk-t" cx="60" cy="108" r="7"/><circle class="sk-glow" cx="60" cy="108" r="3.2"/>';
  if (gl) h += '<circle class="sk-hair sk-o" cx="13" cy="52" r="9.5"/><circle class="sk-hair sk-o" cx="107" cy="52" r="9.5"/>';
  else h += '<line class="sk-antl" x1="60" y1="27" x2="60" y2="15"/><circle class="sk-ant" cx="60" cy="11" r="5"/><rect class="sk-t" x="15" y="46" width="8" height="20" rx="4"/><rect class="sk-t" x="97" y="46" width="8" height="20" rx="4"/>';
  h += '<rect class="sk-b sk-o" x="22" y="26" width="76" height="60" rx="24"/>';
  if (gl) h += '<path class="sk-hair sk-o" d="M60 25 L43 14 Q39 24 43 34 Z"/><path class="sk-hair sk-o" d="M60 25 L77 14 Q81 24 77 34 Z"/><circle class="sk-ant" cx="60" cy="25" r="4.5"/>';
  h += '<rect class="sk-face" x="30" y="34" width="60" height="44" rx="17"/><path class="sk-br" d="M38 42 L54 46 M82 42 L66 46"/>'
    + '<g class="sk-eyes"><ellipse class="sk-e" cx="46" cy="56" rx="6.5" ry="8.5"/><ellipse class="sk-e" cx="74" cy="56" rx="6.5" ry="8.5"/><circle class="sk-sh" cx="48.3" cy="53" r="2"/><circle class="sk-sh" cx="76.3" cy="53" r="2"/></g>'
    + '<g class="sk-eh"><path d="M39 59 Q46 48 53 59"/><path d="M67 59 Q74 48 81 59"/></g>'
    + '<g class="sk-el"><path d="M46 63 C37 57 38 49 43 49 C45 49 46 51 46 51 C46 51 47 49 49 49 C54 49 55 57 46 63Z"/><path d="M74 63 C65 57 66 49 71 49 C73 49 74 51 74 51 C74 51 75 49 77 49 C82 49 83 57 74 63Z"/></g>'
    + (gl ? '<path class="sk-ls" d="M37 51 L33 47 M83 51 L87 47"/>' : '')
    + '<circle class="sk-ch" cx="37" cy="68" r="4.6"/><circle class="sk-ch" cx="83" cy="68" r="4.6"/>'
    + '<path class="sk-ms" d="M50 68 Q60 77 70 68"/><ellipse class="sk-mt" cx="60" cy="70" rx="7" ry="4.6"/><path class="sk-mf" d="M51 73 Q60 65 69 73"/>'
    + '<g class="sk-dots"><circle cx="96" cy="22" r="2.6"/><circle cx="104" cy="15" r="3.2"/><circle cx="113" cy="8" r="3.8"/></g>'
    + '<g class="sk-sgg"><rect x="32" y="48" width="25" height="16" rx="6"/><rect x="63" y="48" width="25" height="16" rx="6"/><path d="M57 55h6"/></g><g class="sk-hatg"><path class="sk-hat" d="M45 28 L60 1 L75 28 Z"/><circle class="sk-hat-b" cx="60" cy="3" r="4"/></g><g class="sk-zzg"><text x="90" y="30">z</text><text x="98" y="20">Z</text></g></g></svg>';
  return h;
}
var CSS = '#shk [hidden]{display:none!important}#shk{font-size:calc(15px*var(--fs,1));line-height:1.55}#shk *{box-sizing:border-box}'
 + '.sk{width:100%;height:100%;display:block;overflow:visible;--b:#e6ecf7;--t:var(--gold,#d4af37);--f:#0d1424;--e:#7ee8ff;--c:#ff9db5;--h:#8a94ad}'
 + '.sk[data-g=girl]{--b:#ffe6f0;--t:#ff7eb6;--f:#1a1226;--e:#ffd3ee;--c:#ff6f9f;--h:#ff7eb6}'
 + '.sk-b{fill:var(--b)}.sk-o{stroke:rgba(15,20,40,.3);stroke-width:1.6}.sk-t{fill:var(--t)}.sk-face{fill:var(--f)}.sk-e{fill:var(--e)}.sk-sh{fill:#fff;opacity:.9}.sk-glow{fill:var(--e)}'
 + '.sk-hair{fill:var(--h)}.sk-antl{stroke:var(--h);stroke-width:3;stroke-linecap:round}.sk-ant{fill:var(--e);transform-box:fill-box;transform-origin:center;animation:skap 1.9s ease-in-out infinite}'
 + '.sk-lim{fill:none;stroke:var(--b);stroke-width:8;stroke-linecap:round}.sk-hand{fill:var(--b)}.sk-ch{fill:var(--c);opacity:.5}'
 + '.sk-eh path,.sk-br,.sk-ms,.sk-mf,.sk-ls{fill:none;stroke:var(--e);stroke-linecap:round}.sk-eh path{stroke-width:4}.sk-br{stroke-width:3}.sk-ms,.sk-mf{stroke-width:3.6}.sk-ls{stroke-width:2.6}'
 + '.sk-el path{fill:var(--c)}.sk-mt{fill:var(--e);transform-box:fill-box;transform-origin:center}.sk-dots circle{fill:var(--t);animation:skd 1s infinite}.sk-dots circle:nth-child(2){animation-delay:.15s}.sk-dots circle:nth-child(3){animation-delay:.3s}'
 + '.sk-eh,.sk-el,.sk-mt,.sk-mf,.sk-br,.sk-dots{display:none}'
 + '.sk[data-ex=happy] .sk-eyes,.sk[data-ex=love] .sk-eyes{display:none}.sk[data-ex=happy] .sk-eh,.sk[data-ex=love] .sk-el{display:block}.sk[data-ex=love] .sk-ch{opacity:1}'
 + '.sk[data-ex=sorry] .sk-ms{display:none}.sk[data-ex=sorry] .sk-mf,.sk[data-ex=sorry] .sk-br{display:block}'
 + '.sk[data-ex=wow] .sk-ms{display:none}.sk[data-ex=wow] .sk-mt{display:block}.sk[data-ex=wow] .sk-eyes{scale:1.15}'
 + '.sk[data-ex=think] .sk-dots{display:block}.sk[data-ex=think] .sk-eyes{translate:-3px -4px}'
 + '.sk.talk .sk-ms{display:none}.sk.talk .sk-mt{display:block;animation:skm .26s ease-in-out infinite alternate}'
 + '.sk-eyes{transform-box:fill-box;transform-origin:center;animation:skbl 4.6s infinite}.sk-fl{animation:skfl 3.2s ease-in-out infinite}'
 + '.sk.listen .sk-ant{animation-duration:.5s;fill:#ff6b6b}.sk.wave .sk-ar{transform-box:view-box;transform-origin:83px 99px;animation:skw .45s ease-in-out 5 alternate}'
 + '@keyframes skm{from{transform:scaleY(.3)}to{transform:scaleY(1.2)}}@keyframes skbl{0%,94%,100%{transform:scaleY(1)}96.5%{transform:scaleY(.08)}}'
 + '@keyframes skfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}@keyframes skap{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.28)}}'
 + '@keyframes skd{0%,100%{opacity:.25}50%{opacity:1}}@keyframes skw{from{transform:rotate(0)}to{transform:rotate(-55deg)}}'
 + '#shk-fab{position:fixed;inset-inline-end:14px;bottom:18px;z-index:55;width:66px;height:66px;border-radius:50%;border:2px solid var(--gold,#d4af37);background:var(--panel,#151b2e);box-shadow:0 6px 22px rgba(0,0,0,.35);padding:6px;cursor:pointer;transition:transform .2s,bottom .25s}#shk-fab:active{transform:scale(.92)}'
 + '.shk-dot{position:absolute;top:1px;inset-inline-end:1px;width:14px;height:14px;border-radius:50%;background:#3fcf7a;border:2px solid var(--panel,#151b2e)}'
 + '#shk-tip{position:fixed;inset-inline-end:88px;bottom:30px;z-index:55;max-width:min(250px,64vw);background:var(--panel,#151b2e);color:var(--ink,#f3eedf);border:1px solid var(--gold,#d4af37);border-radius:14px;padding:9px 12px;box-shadow:0 6px 20px rgba(0,0,0,.3);cursor:pointer;animation:shkin .3s}'
 + '#shk-bd{position:fixed;inset:0;z-index:8990;background:rgba(0,0,0,.45)}'
 + '#shk-p{position:fixed;z-index:9000;inset-inline:0;bottom:0;margin:0 auto;width:100%;max-width:520px;height:min(86vh,720px);height:min(86dvh,720px);display:flex;flex-direction:column;background:var(--night,#0d1220);color:var(--ink,#f3eedf);border:1px solid var(--gold,#d4af37);border-bottom:0;border-radius:20px 20px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.45);overflow:hidden;animation:shkup .28s ease}'
 + '@media(min-width:700px){#shk-p{inset-inline:auto 18px;bottom:18px;border-radius:20px;border-bottom:1px solid var(--gold,#d4af37)}html[dir=rtl] #shk-p{inset-inline:18px auto}}'
 + '.shk-h{display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--panel,#151b2e);border-bottom:1px solid var(--line,#27304a)}.shk-hav{width:52px;height:48px;flex:none}.shk-ht{flex:1;min-width:0;display:flex;flex-direction:column}.shk-ht b{font-size:1.05em}.shk-ht small{color:var(--mute,#98a1b6)}'
 + '.shk-ib{width:36px;height:36px;border-radius:50%;border:1px solid var(--line,#27304a);background:var(--panel-2);color:var(--ink,#f3eedf);font-size:16px;cursor:pointer;flex:none}.shk-ib.on{border-color:var(--gold,#d4af37);color:var(--gold,#d4af37)}'
 + '.shk-l{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth;-webkit-overflow-scrolling:touch}'
 + '.shk-stage{display:flex;justify-content:center;padding:2px 0}.shk-big{width:112px;height:132px}'
 + '.shk-m{display:flex;gap:7px;align-items:flex-end;max-width:100%;animation:shkin .25s ease}.shk-b{align-self:flex-start}.shk-u{align-self:flex-end}'
 + '.shk-av{width:30px;height:28px;flex:none}.shk-bb{padding:9px 12px;border-radius:16px;max-width:88%;word-break:break-word;background:var(--panel,#151b2e);border:1px solid var(--line,#27304a);border-end-start-radius:4px}'
 + '.shk-u .shk-bb{background:var(--gold,#d4af37);color:var(--on,#1a1504);border-color:var(--gold,#d4af37);border-end-start-radius:16px;border-end-end-radius:4px}'
 + '.shk-say{background:none;border:0;color:var(--mute,#98a1b6);cursor:pointer;font-size:14px;padding:0 4px}.shk-bt{display:inline-block;margin:8px 6px 0 0;padding:8px 13px;border-radius:999px;border:1px solid var(--gold,#d4af37);background:transparent;color:var(--gold,#d4af37);font:inherit;font-weight:700;text-decoration:none;cursor:pointer}'
 + '.skc{display:flex;gap:8px;align-items:center;background:var(--panel-2);border:1px solid var(--line,#27304a);border-radius:14px;padding:8px;margin-top:8px}.skc img,.skc-i{width:52px;height:52px;border-radius:10px;object-fit:cover;flex:none;background:var(--night,#0d1220);display:flex;align-items:center;justify-content:center}'
 + '.skc-b{flex:1;min-width:0;display:flex;flex-direction:column}.skc-b small{color:var(--mute,#98a1b6)}.skc-b em{font-style:normal;color:var(--gold-2,#ecd488);font-size:.85em}.skp{color:var(--gold,#d4af37);font-weight:800}.skp small{margin-inline-start:3px}.skp.na{color:var(--mute,#98a1b6);font-weight:600;font-size:.85em}'
 + '.skb{background:var(--gold,#d4af37);color:var(--on,#1a1504);border:0;border-radius:10px;padding:7px 12px;font:inherit;font-weight:800;cursor:pointer}.sks{display:flex;align-items:center;gap:6px}.sks button{width:30px;height:30px;border-radius:50%;border:1px solid var(--gold,#d4af37);background:none;color:var(--gold,#d4af37);font-size:18px;cursor:pointer}'
 + '.shk-c{display:flex;gap:6px;overflow-x:auto;padding:8px 10px;border-top:1px solid var(--line,#27304a);scrollbar-width:none}.shk-c button{white-space:nowrap;border:1px solid var(--gold,#d4af37);color:var(--gold,#d4af37);background:transparent;border-radius:999px;padding:6px 12px;font:inherit;font-size:.9em;cursor:pointer}'
 + '.shk-f{display:flex;gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:var(--panel,#151b2e);border-top:1px solid var(--line,#27304a)}.shk-f input{flex:1;min-width:0;background:var(--night,#0d1220);border:1px solid var(--line,#27304a);color:var(--ink,#f3eedf);border-radius:999px;padding:10px 14px;font:inherit}'
 + '.shk-f button{width:42px;height:42px;border-radius:50%;border:0;background:var(--gold,#d4af37);color:var(--on,#1a1504);font-size:18px;cursor:pointer;flex:none}.shk-f .shk-mic{background:var(--panel-2);color:var(--gold,#d4af37);border:1px solid var(--gold,#d4af37)}.shk-mic.on{background:#e5484d;color:#fff;border-color:#e5484d;animation:skap 1s infinite}'
 + '.shk-typ i{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:var(--mute,#98a1b6);animation:skd 1s infinite}.shk-typ i:nth-child(2){animation-delay:.15s}.shk-typ i:nth-child(3){animation-delay:.3s}'
 + '@keyframes shkup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}@keyframes shkin{from{transform:translateY(8px);opacity:0}to{transform:none;opacity:1}}'
 + '@media(prefers-reduced-motion:reduce){#shk *,.sk *{animation:none!important}}';

/* ---------- واجهة ---------- */
function $(id) { return doc.getElementById(id); }
function setEx(ex, ms) {
  st.ex = ex; if (!root) return;
  [].forEach.call(root.querySelectorAll('.sk'), function (s) { s.setAttribute('data-ex', ex); });
  clearTimeout(st.exT); if (ms) st.exT = setTimeout(function () { setEx('idle'); }, ms);
}
function flag(c, on) { if (!root) return; [].forEach.call(root.querySelectorAll('.sk'), function (s) { s.classList.toggle(c, !!on); }); }
function status(k) { if (hStat) hStat.textContent = U(k, appLang()); }
function drawRobots() { fab.querySelector('.shk-fabr').innerHTML = robot(st.ch, false); hAv.innerHTML = robot(st.ch, false); var s = root.querySelector('.shk-big'); if (s) s.innerHTML = robot(st.ch, true); [].forEach.call(root.querySelectorAll('.shk-av'), function (a) { a.innerHTML = robot(st.ch, false); }); }
function mount() {
  if (root) return;
  var al = appLang();
  root = doc.createElement('div'); root.id = 'shk'; root.setAttribute('data-nt', '');
  root.innerHTML = '<style>' + CSS + CSS_X + '</style>'
    + '<button id="shk-fab" type="button" hidden><span class="shk-fabr"></span><i class="shk-dot"></i></button><div id="shk-tip" hidden></div><div id="shk-bd" hidden></div>'
    + '<section id="shk-p" role="dialog" aria-modal="true" hidden><div class="shk-h"><div class="shk-hav"></div><div class="shk-ht"><b></b><small></small></div>'
    + '<button type="button" class="shk-ib" id="shk-vo"></button><button type="button" class="shk-ib" id="shk-sn"></button><button type="button" class="shk-ib" id="shk-vc">🎙</button><button type="button" class="shk-ib" id="shk-ch">👦👧</button><button type="button" class="shk-ib" id="shk-sk" title="غيّر شكلي">🎨</button><button type="button" class="shk-ib" id="shk-x">✕</button></div>'
    + '<div class="shk-l" id="shk-log" aria-live="polite"></div><div class="shk-c" id="shk-chips"></div>'
    + '<form class="shk-f" id="shk-form" autocomplete="off"><button type="button" class="shk-mic" id="shk-mic">🎤</button><button type="button" class="shk-mic" id="shk-cam" hidden title="صوّر قايمتك">📷</button><input type="file" id="shk-file" accept="image/*" hidden><input id="shk-in" type="text" enterkeyhint="send"><button type="submit" id="shk-send">➤</button></form></section>';
  doc.body.appendChild(root);
  fab = $('shk-fab'); tip = $('shk-tip'); bd = $('shk-bd'); pn = $('shk-p'); log = $('shk-log'); chipsEl = $('shk-chips'); inp = $('shk-in'); micB = $('shk-mic'); voB = $('shk-vo');
  hAv = pn.querySelector('.shk-hav'); hStat = pn.querySelector('.shk-ht small');
  pn.querySelector('.shk-ht b').textContent = meName();
  inp.placeholder = U('ph', al); voB.title = U('voice', al); micB.title = U('mic', al); $('shk-x').title = U('close', al); $('shk-ch').title = U('swch', al); $('shk-send').title = U('send', al);
  fab.setAttribute('aria-label', meName()); status('ready'); voB.textContent = st.voice ? '🔊' : '🔇'; voB.classList.toggle('on', st.voice);
  drawRobots();
  fab.onclick = function () { openPanel(); };
  tip.onclick = function () { openPanel(); };
  bd.onclick = closePanel; $('shk-x').onclick = closePanel;
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.open) closePanel(); });
  $('shk-form').onsubmit = function (e) { e.preventDefault(); var v = inp.value.trim(); if (v) { inp.value = ''; ask(v); } };
  micB.onclick = toggleMic;
  try { camInit(); } catch (e) {}
  try { memPull(); } catch (e) {}
  voB.onclick = function () { setVoice(!st.voice, true); };
  $('shk-ch').onclick = switchChar;
  $('shk-sk').onclick = function () { if (!window.SHIKO3D) return; if (!window.SHIKO3D.on()) { ls('shr_shiko_3d', '1'); } else window.SHIKO3D.next(); drawRobots(); setEx('happy', 1800); wave(); sfx('sparkle'); addBot(mk((girl() ? 'اتغيّرت! دي أنا بشكل «' : 'اتغيّرت! ده أنا بشكل «') + window.SHIKO3D.name() + '» ✨ عجبك؟ دوس 🎨 تاني لو عايز شكل تاني.', { ex: 'love' })); };
  log.onclick = onLogClick;
  chipsEl.onclick = function (e) { var b = e.target.closest('[data-i]'); if (!b) return; var c = st.chips[+b.getAttribute('data-i')]; if (c) { if (c.p) choose(c); else ask(c.t, c.q, c.say); } };
  doc.addEventListener('visibilitychange', function () { if (doc.hidden) stopSpeak(); });
  mountExtra();
}
try { window.addEventListener('shiko3d-ready', function () { try { if (root) drawRobots(); } catch (e) {} }); } catch (e) {}
function switchChar() {
  st.ch = girl() ? 'boy' : 'girl'; ls('shr_shiko_c', st.ch); drawRobots(); pn.querySelector('.shk-ht b').textContent = meName(); fab.setAttribute('aria-label', meName());
  var rl = appLang(); addBot(mk(T(girl() ? 'ch_girl' : 'ch_boy', 0, rl), { ex: 'love' })); setEx('love', 2200); wave(); if (st.voice) speak(T(girl() ? 'ch_girl' : 'ch_boy', 0, rl), 'happy');
}
function wave() { flag('wave', true); setTimeout(function () { flag('wave', false); }, 2400); }
function openPanel() {
  mount(); rmAbort(); unlock(); sfx('pop'); st.open = true; st.nOpen = 0; st.lastAct = Date.now(); tip.hidden = true; fab.hidden = true; bd.hidden = false; pn.hidden = false;
  st.bodyOv = doc.body.style.overflow; doc.body.style.overflow = 'hidden';
  if (st.first) { st.first = false; welcome(); } else refreshCards();
  setTimeout(function () { log.scrollTop = log.scrollHeight; }, 30);
  if (!('ontouchstart' in window)) inp.focus();
}
function closePanel() { if (!root) return; rmAbort(); inp.disabled = false; fab.hidden = false; st.open = false; pn.hidden = true; bd.hidden = true; doc.body.style.overflow = st.bodyOv || ''; stopSpeak(); stopMic(); setEx('idle'); }
function fmt(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>'); }
function mk(t, o) { o = o || {}; o.t = t; return o; }
function scrollEnd() { setTimeout(function () { log.scrollTop = log.scrollHeight; }, 20); }
function addMe(t) { var d = doc.createElement('div'); d.className = 'shk-m shk-u'; d.innerHTML = '<div class="shk-bb" dir="auto">' + esc(t) + '</div>'; log.appendChild(d); var s = log.querySelector('.shk-stage'); if (s) s.style.display = 'none'; scrollEnd(); }
function addBot(m) {
  var d = doc.createElement('div'); d.className = 'shk-m shk-b';
  var prev = log.lastElementChild, showAv = !(prev && prev.classList.contains('shk-b') && !prev.classList.contains('shk-stage'));
  var h = (showAv ? '<div class="shk-av">' + robot(st.ch, false) + '</div>' : '<div class="shk-av" style="visibility:hidden"></div>') + '<div class="shk-bb" dir="auto">' + fmt(m.t);
  if (m.cards && m.cards.length && (!window.ShrFS || ShrFS.on('shiko_cards'))) h += m.cards.map(cardHTML).join('');
  if (m.btns && m.btns.length) h += '<div>' + m.btns.map(function (b, i) { return b.href ? '<a class="shk-bt"' + (/^(\/|\.\/|#|\?)/.test(String(b.href)) ? '' : ' target="_blank" rel="noopener"') + ' href="' + esc(b.href) + '">' + esc(b.t) + '</a>' : '<button type="button" class="shk-bt" data-a="' + esc(b.a) + '">' + esc(b.t) + '</button>'; }).join('') + '</div>';
  h += (m.t ? ' <button type="button" class="shk-say" data-say title="' + esc(U('say')) + '">🔊</button>' : '');
  if (m.fb && fsOn('shiko_feedback')) h += '<span class="shk-fb"><button type="button" data-fb="1" title="👍">👍</button><button type="button" data-fb="-1" title="👎">👎</button></span>';
  h += '</div>';
  d.innerHTML = h; if (m.fb) { d.setAttribute('data-fq', String(m.fb.q || '').slice(0, 300)); d.setAttribute('data-fc', String(m.fb.c || 'store')); } d.setAttribute('data-say-t', m.t || ''); d.setAttribute('data-say-ex', m.ex || 'happy'); log.appendChild(d); scrollEnd(); sfx('blip');
}
function showTyping() { hideTyping(); typEl = doc.createElement('div'); typEl.className = 'shk-m shk-b'; typEl.innerHTML = '<div class="shk-av"></div><div class="shk-bb shk-typ"><i></i><i></i><i></i></div>'; typEl.firstChild.innerHTML = robot(st.ch, false); log.appendChild(typEl); status('typing'); scrollEnd(); }
function hideTyping() { if (typEl && typEl.parentNode) typEl.parentNode.removeChild(typEl); typEl = null; status('ready'); }
function renderChips(a) { st.chips = a || []; chipsEl.innerHTML = st.chips.map(function (c, i) { return '<button type="button" data-i="' + i + '">' + esc(c.t) + '</button>'; }).join(''); }
function defChips(rl) {
  if (LPM) return lpChips(rl);
  var S = BR.S(), ks = S.cart && S.cart.size ? ['cart', 'checkout', 'search', 'reco'] : ['search', 'reco', 'cats', 'help'];
  if (!BR.can() && !(S.cart && S.cart.size)) ks = ['search', 'cats', 'help', 'joke'];
  return ks.map(function (k) { return chip(k, rl); });
}
function cardAct(p) {
  if (LPM) return '<a class="skb lk" href="' + esc(LPM.go ? LPM.go() : './') + '">' + esc(U('gostore')) + '</a>';
  var S = BR.S(), pr = BR.Q(p.id); if (pr == null) return '';
  if (!BR.can()) return '<button type="button" class="skb" data-a="signup">' + esc(U('reg')) + '</button>';
  var n = S.cart.get(p.id) || 0;
  return n ? '<span class="sks"><button type="button" data-inc="' + esc(p.id) + '">+</button><b>' + n + '</b><button type="button" data-dec="' + esc(p.id) + '">−</button></span>' : '<button type="button" class="skb" data-inc="' + esc(p.id) + '">' + esc(U('add')) + '</button>';
}
/* Z.10.29.16 (ش-178): زر ▶ لفيديو المنتج في كارت شيكو؛ الضغط بيتعالج من مستمع [data-vid] العام في المتجر (ShrEmbed.play) فمفيش تكرار */
function vidBtn(p) { try { if (LPM || !p || !p.video_url || !window.ShrEmbed || ShrEmbed.check(p.video_url)) return ''; return '<button type="button" class="skb" style="margin-inline-end:4px;padding:7px 9px" data-vid="' + esc(p.id) + '" aria-label="▶">▶</button>'; } catch (e) { return ''; } }
function cardHTML(id) {
  var p = BR.ne(id); if (!p) return ''; var S = BR.S(), pr = BR.Q(id), img = BR.img(p), sub = [p.size_label, p.manufacturer].filter(Boolean).join(' · ');
  var price = pr == null ? '<span class="skp na">' + esc(S.gm && S.gm.level < 2 ? BR.L('regSee') : BR.L('soon')) + '</span>' : '<span class="skp">' + BR.q(pr) + '<small>' + esc(BR.L('cur')) + '</small></span>';
  return '<div class="skc" data-pid="' + esc(id) + '">' + (img ? '<img loading="lazy" alt="" src="' + esc(img) + '">' : '<div class="skc-i">📦</div>') + '<div class="skc-b"><b dir="auto">' + esc(BR.M(p, 'name')) + '</b>' + (sub ? '<small dir="auto">' + esc(sub) + '</small>' : '') + price + (p.availability === 'short' ? '<em>' + esc(BR.L('limited')) + '</em>' : '') + '</div><div class="skc-a">' + vidBtn(p) + cardAct(p) + '</div></div>';
}
function refreshCards() { [].forEach.call(log.querySelectorAll('.skc'), function (c) { var p = BR.ne(c.getAttribute('data-pid')); if (p) c.querySelector('.skc-a').innerHTML = vidBtn(p) + cardAct(p); }); }
function onLogClick(e) {
  var t = e.target, b;
  if ((b = t.closest('[data-inc]'))) { bump(b.getAttribute('data-inc'), 1); return; }
  if ((b = t.closest('[data-dec]'))) { bump(b.getAttribute('data-dec'), -1); return; }
  if ((b = t.closest('[data-fb]'))) { sendFb(b); return; }
  if ((b = t.closest('[data-say]'))) { var m = b.closest('.shk-m'); setVoiceOnceSpeak(m.getAttribute('data-say-t'), m.getAttribute('data-say-ex')); return; }
  /* Z.10.29.14: كارت المنتج كله قابل للضغط (فتح تفاصيل المنتج في المتجر، أو المتجر على المنتج من صفحة الهبوط) */
  if (!t.closest('button,a,[data-a]') && (b = t.closest('.skc'))) { var pid = b.getAttribute('data-pid'); if (pid) { try { if (!LPM && window.ShrPD && ShrPD.open) { closePanel(); ShrPD.open(pid); return; } var bs = (LPM && LPM.go && LPM.go()) || './'; location.href = bs + (String(bs).indexOf('?') > -1 ? '&' : '?') + 'pr=' + encodeURIComponent(pid); } catch (e) {} return; } }
  if ((b = t.closest('[data-a]'))) { var a = b.getAttribute('data-a');
    if (a === 'signup') { closePanel(); BR.signup(); }
    else if (a.indexOf('oo:') === 0) { closePanel(); try { window.ShrOff.open(a.slice(3)); } catch (e) {} }
    else if (a === 'hear') { setVoice(true, true); }
    else if (a.indexOf('wiz:') === 0) { closePanel(); try { var wp = JSON.parse(decodeURIComponent(a.slice(4))); if (LPM && LPM.fill) LPM.fill(wp); } catch (e) {} }
    else if (a.indexOf('hgo:') === 0) { closePanel(); try { if (LPM && LPM.nav) LPM.nav(a.slice(4)); } catch (e) {} }
    else if (a === 'install') { closePanel(); try { window.ShrPWA ? window.ShrPWA.prompt() : (location.href = 'install.html'); } catch (e) {} }
    else if (a.indexOf('go:') === 0) { closePanel(); try { var ge = doc.getElementById(a.slice(3)); if (ge && ge.scrollIntoView) ge.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }
    else if (a === 'list') { showInList(st.ctx.lastQ || ''); }
    else if (a === 'yes') { clearCart(); }
    else if (a === 'addall') { addAllPending(); }
    else if (a === 'no') { deliver([mk(T('kept'), { ex: 'happy' })]); }
    else if (a === 'ans') { revealRiddle(); }
    else if (a === 'surp') { var sp0 = surprise(true); if (sp0) deliver(sp0); }
  }
}
function setVoiceOnceSpeak(t, ex) { if (!hasVoice(st.rl || appLang())) { addBot(mk(T('voice_none'), { ex: 'sorry' })); return; } speak(t, ex); }
function bump(id, dir) {
  var S = BR.S(), cur = S.cart.get(id) || 0, w = BR.W(id), step = (w && Number(w.step)) || 1, mn = BR.V(id), nx;
  if (dir > 0) nx = cur === 0 ? mn : cur + step; else { nx = cur - step; if (nx < mn) nx = 0; }
  BR.mt(id, Math.round(nx * 1000) / 1000); st.cartAt = Date.now(); refreshCards();
  if (dir > 0) { try { var pf = BR.ne(id); if (pf) { var fn = pname(pf); ME.fav = ME.fav.filter(function (x) { return x !== fn; }); ME.fav.push(fn); if (ME.fav.length > 8) ME.fav = ME.fav.slice(-8); meSave(); } } catch (e) {} }
}
function showInList(q) { if (LPM) { location.href = LPM.go ? LPM.go() : './'; return; } var S = BR.S(); S.q = q; var el = doc.getElementById('q'); if (el) el.value = q; BR.lt('catalog'); BR.pt(); closePanel(); var l = doc.getElementById('list'); if (l && l.scrollIntoView) l.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function clearCart() { var S = BR.S(); Array.from(S.cart.keys()).forEach(function (k) { BR.mt(k, 0); }); deliver([mk(T('cleared'), { ex: 'happy' })]); }

/* ---------- صوت ---------- */
function stopMic() { try { if (st.rec) st.rec.stop(); } catch (e) {} st.listen = false; if (micB) micB.classList.remove('on'); flag('listen', false); }
function gMic() {
  var l = appLang();
  if (st.grec) { st.grec.finish(); return; }
  stopSpeak(); unlock();
  navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
    var mimes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'], mime = '', i;
    for (i = 0; i < mimes.length; i++) { try { if (MediaRecorder.isTypeSupported(mimes[i])) { mime = mimes[i]; break; } } catch (e) {} }
    var rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined), chunks = [], spoke = false, last = Date.now(), t0 = Date.now(), done = false, tm = null, an = null, buf = null, ac = actx();
    try { if (ac && ac.state === 'suspended') ac.resume(); an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(stream).connect(an); buf = new Uint8Array(an.fftSize); } catch (e) { an = null; }
    st.listen = true; if (micB) micB.classList.add('on'); flag('listen', true); status('listen');
    if (hStat) hStat.textContent = l === 'ar' ? 'اسمعك الآن 🎤 اتكلم' : l === 'es' ? 'Te escucho ahora 🎤' : 'Listening now 🎤';
    try { tone(880, 0, .1, 'sine', .1); tone(1175, .09, .12, 'sine', .1); } catch (e) {}
    function finish() { if (done) return; done = true; clearInterval(tm); try { rec.stop(); } catch (e) {} }
    st.grec = { finish: finish };
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      st.grec = null; stopMic(); status('ready');
      if (!spoke || !chunks.length) { if (hStat) hStat.textContent = ''; return; }
      var blob = new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }), fr = new FileReader();
      if (blob.size > 1500000) { addBot(mk(l === 'ar' ? 'الكلام طويل أوي، قولها أقصر شوية 🙏' : 'Too long, please keep it shorter 🙏', { ex: 'sorry' })); return; }
      showTyping(); setEx('think');
      fr.onloadend = function () {
        var b64 = String(fr.result || '').split(',')[1] || '';
        aiPost({ mode: 'stt', audio: b64, mime: blob.type, lang: l }, 15000).then(function (j) {
          hideTyping(); var v = j && j.text ? String(j.text).trim() : '';
          if (v) { inp.value = v; try { inp.focus(); } catch (e) {} if (hStat) hStat.textContent = (l === 'ar' ? 'راجع الكلام واضغط إرسال ➤' : 'Review and press send ➤'); } else addBot(mk(l === 'ar' ? 'مسمعتش كويس 🙉 جرّب تاني أو اكتب.' : 'I did not catch that 🙉', { ex: 'sorry', chips: defChips(l) }));
        });
      };
      fr.readAsDataURL(blob);
    };
    rec.start();
    tm = setInterval(function () {
      var m = 0, now = Date.now();
      if (an) { an.getByteTimeDomainData(buf); for (var k = 0; k < buf.length; k++) { var v = Math.abs(buf[k] - 128); if (v > m) m = v; } }
      if (m > 12) { spoke = true; last = now; }
      if ((spoke && now - last > 1000) || now - t0 > 16000 || (!spoke && now - t0 > 7000) || (!an && now - t0 > 6000)) finish();
    }, 100);
  }).catch(function () { st.grec = null; srMic(); });
}
function toggleMic() {
  if (st.listen && st.grec) { st.grec.finish(); return; }
  if (!st.listen && aiOn() && window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia && CFG().gstt !== false && ls('shr_shiko_gstt') !== '0') { gMic(); return; }
  srMic();
}
function srMic() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { addBot(mk(U('mic_no', appLang()), { ex: 'sorry' })); return; }
  if (st.listen) { stopMic(); status('ready'); return; }
  stopSpeak(); var r = new SR(), l = appLang(); r.lang = l === 'ar' ? 'ar-EG' : l === 'es' ? 'es-ES' : 'en-US'; r.interimResults = true; r.maxAlternatives = 1; st.rec = r; st.listen = true; micB.classList.add('on'); flag('listen', true); if (hStat) hStat.textContent = l === 'ar' ? 'ثانية… استنى الصفارة وبعدها اتكلم 🎤' : l === 'es' ? 'Un momento… espera el pitido 🎤' : 'One moment… wait for the beep 🎤';
  r.onaudiostart = function () { if (st.rec === r && st.listen) { try { tone(880, 0, .1, 'sine', .1); tone(1175, .09, .12, 'sine', .1); } catch (e) {} status('listen'); if (hStat) hStat.textContent = l === 'ar' ? 'اسمعك الآن 🎤 اتكلم' : l === 'es' ? 'Te escucho ahora 🎤' : 'Listening now 🎤'; } };
  var fin = '';
  var sil = null, endNow = function () { try { r.stop(); } catch (e) {} };
  r.onresult = function (e) { var s = '', isF = false; for (var i = e.resultIndex; i < e.results.length; i++) { s += e.results[i][0].transcript; if (e.results[i].isFinal) { fin = s; isF = true; } } inp.value = s; clearTimeout(sil); if (isF) sil = setTimeout(endNow, 200); else sil = setTimeout(endNow, 1200); };
  r.onerror = function () { clearTimeout(sil); stopMic(); status('ready'); };
  r.onend = function () { clearTimeout(sil); var v = (fin || inp.value).trim(); stopMic(); status('ready'); if (v) { inp.value = v; try { inp.focus(); } catch (e) {} if (hStat) hStat.textContent = (appLang() === 'ar' ? 'راجع الكلام واضغط إرسال ➤' : 'Review and press send ➤'); } };
  try { r.start(); } catch (e) { stopMic(); }
}

/* ---------- الفهم ---------- */
var KWLISTS = [];
function R(list, suf) { KWLISTS.push(list); return new RegExp('(?:^|\\s)(?:' + list.map(function (w) { return nrm(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')' + (suf ? '\\S*' : '') + '(?:\\s|$)'); }
var RX = {
 yes: R(['ايوه', 'ايوا', 'اه', 'اها', 'تمام', 'ماشي', 'اكيد', 'طبعا', 'yes', 'yep', 'yeah', 'ok', 'okay', 'sure', 'si', 'claro', 'dale']),
 no: R(['لا', 'لاء', 'no', 'nope', 'nah', 'cancel', 'الغاء', 'خلاص']),
 clearV: R(['فضي', 'فضيها', 'امسح', 'الغي', 'كنسل', 'clear', 'empty', 'vaciar', 'vacia', 'limpiar']),
 cartW: R(['سله', 'السله', 'cart', 'carrito', 'سلتي', 'سلتك']),
 remove: R(['شيل', 'احذف', 'امسح', 'remove', 'delete', 'quita', 'quitar', 'elimina', 'بلاش', 'استبعد'], true),
 add: R(['ضيف', 'زود', 'حط', 'اطلب', 'هات', 'جيب', 'add', 'buy', 'order', 'put', 'agrega', 'agregar', 'anade', 'comprar', 'pido', 'pedir', 'dame', 'want to order'], true),
 more: R(['كمان', 'زود', 'زيد', 'more', 'another', 'otro', 'otra', 'mas'], true),
 less: R(['قلل', 'نقص', 'انقص', 'less', 'fewer', 'menos', 'reduce'], true),
 co: R(['خلص', 'كمل', 'اكمل', 'اتمم', 'ابعت', 'checkout', 'confirm', 'finish', 'send', 'finalizar', 'confirmar', 'pagar', 'enviar'], true),
 orderW: R(['الطلب', 'اوردر', 'اوردري', 'طلبي', 'order', 'pedido', 'my order']),
 review: R(['راجع الطلب', 'مراجعه الطلب', 'review order', 'revisar pedido', 'checkout']),
 total: R(['الاجمالي', 'اجمالي', 'المجموع', 'الحساب', 'total', 'subtotal', 'الحد الادني', 'minimum', 'minimo']),
 price: R(['بكام', 'بكم', 'سعر', 'سعره', 'اسعار', 'الاسعار', 'price', 'prices', 'how much', 'cost', 'cuanto', 'precio', 'precios', 'cuesta', 'ثمن']),
 orders: R(['طلباتي', 'اوردراتي', 'my orders', 'mis pedidos', 'طلبات سابقه', 'سجل الطلبات', 'order history', 'historial']),
 status: R(['فين طلبي', 'حاله الطلب', 'طلبي وصل', 'وصل طلبي', 'امتي يوصل طلبي', 'order status', 'where is my order', 'track', 'estado del pedido', 'donde esta mi pedido', 'تتبع']),
 reorder: R(['اطلب تاني', 'كرر الطلب', 'زي المره اللي فاتت', 'reorder', 'order again', 'repeat my order', 'repetir pedido', 'pedir de nuevo']),
 pay: R(['دفع', 'ادفع', 'الدفع', 'طرق الدفع', 'فودافون', 'انستاباي', 'payment', 'pay', 'paying', 'pago', 'pagos', 'formas de pago']),
 ship: R(['شحن', 'الشحن', 'توصيل', 'التوصيل', 'ديليفري', 'delivery', 'shipping', 'ship', 'envio', 'entrega', 'ميعاد التوصيل']),
 contact: R(['واتساب', 'واتس', 'كلم التاجر', 'اكلم التاجر', 'رقم التاجر', 'اتصل', 'contact', 'whatsapp', 'merchant', 'contactar', 'comerciante', 'hablar con']),
 account: R(['حسابي', 'فعل حسابي', 'تفعيل', 'سجل', 'سجلني', 'تسجيل', 'اعمل حساب', 'login', 'sign up', 'signup', 'register', 'activate', 'activation', 'cuenta', 'registrarme', 'registrar']),
 langAr: R(['عربي', 'بالعربي', 'arabic', 'arabe']), langEn: R(['english', 'انجليزي', 'بالانجليزي', 'speak english']), langEs: R(['espanol', 'spanish', 'اسباني', 'بالاسباني', 'habla espanol']),
 voiceOn: R(['اتكلم', 'كلمني', 'اسمعني', 'شغل الصوت', 'speak', 'talk to me', 'voice on', 'unmute', 'habla', 'activa la voz'], true),
 voiceOff: R(['اسكت', 'كفايه كلام', 'اقفل الصوت', 'mute', 'stop talking', 'voice off', 'silencio', 'calla']),
 boy: R(['ولد', 'شيكو', 'boy', 'chico', 'nino']), girlW: R(['بنت', 'شيكا', 'girl', 'chica', 'nina']),
 chV: R(['غير', 'بدل', 'عايز', 'عاوز', 'change', 'switch', 'want', 'quiero', 'cambia', 'خليك']),
 joke: R(['نكته', 'اضحكني', 'هزار', 'joke', 'funny', 'chiste', 'hazme reir', 'make me laugh']),
 who: R(['انت مين', 'مين انت', 'انت ايه', 'اسمك ايه', 'who are you', 'what are you', 'your name', 'quien eres', 'como te llamas', 'que eres']),
 how: R(['ازيك', 'عامل ايه', 'اخبارك', 'how are you', 'how s it going', 'como estas', 'que tal']),
 thanks: R(['شكرا', 'شكرن', 'متشكر', 'تسلم', 'ميرسي', 'جزاك', 'thanks', 'thank you', 'thx', 'gracias', 'merci']),
 bye: R(['مع السلامه', 'باي', 'يلا سلام', 'bye', 'goodbye', 'see you', 'adios', 'hasta luego', 'chau']),
 greet: R(['سلام', 'السلام', 'اهلا', 'اهلين', 'مرحبا', 'هلا', 'هاي', 'صباح', 'مساء', 'هلو', 'hi', 'hello', 'hey', 'hola', 'buenas', 'buenos', 'good morning', 'good evening', 'شيكو', 'شيكا']),
 help: R(['تعمل ايه', 'تقدر تعمل', 'تساعدني', 'مساعده', 'ساعدني', 'help', 'what can you do', 'ayuda', 'puedes hacer', 'اوامر', 'commands']),
 cats: R(['اقسام', 'الاقسام', 'تصنيفات', 'فئات', 'categories', 'catalog', 'categorias', 'عندكم ايه', 'ايه اللي عندكم', 'what do you have', 'que tienen']),
 offers: R(['عروض', 'عرض', 'خصم', 'خصومات', 'كوبون', 'كود خصم', 'offers', 'offer', 'deals', 'discount', 'coupon', 'oferta', 'ofertas', 'descuento', 'cupon']),
 reco: R(['رشحلي', 'رشح', 'اقترح', 'انصحني', 'نصيحه', 'احسن', 'افضل', 'الاوفر', 'اوفر', 'ارخص', 'best', 'recommend', 'suggest', 'cheapest', 'recomienda', 'sugiere', 'mejor', 'barato', 'economico'], true),
 compare: R(['قارن', 'مقارنه', 'الفرق بين', 'ايهم احسن', 'compare', 'comparison', 'difference between', 'versus', 'vs', 'compara', 'diferencia'], true),
 complaint: R(['زهقت', 'وحش', 'زباله', 'مش شغال', 'بايظ', 'غلط', 'مشكله', 'شكوي', 'bad', 'terrible', 'broken', 'error', 'problem', 'complaint', 'not working', 'problema', 'queja', 'no funciona']),
 compliment: R(['تحفه', 'جميل', 'حلو', 'جامد', 'عظيم', 'برافو', 'بحبك', 'love you', 'great', 'awesome', 'amazing', 'nice', 'good job', 'genial', 'excelente', 'me encanta', 'te quiero']),
 search: R(['دور', 'ابحث', 'لقيلي', 'شوفلي', 'وريني', 'اعرض', 'عايز', 'عاوز', 'محتاج', 'نفسي', 'عندكم', 'عندك', 'find', 'search', 'show', 'look for', 'need', 'want', 'do you have', 'busca', 'buscar', 'quiero', 'necesito', 'tienes', 'tienen', 'hay'], true)
};
var STOP = {};
('عايز عاوز عايزه عاوزه عايزين محتاج محتاجه نفسي ممكن لو سمحت من فضلك فضلك يا شيكو شيكا هل ايه ازاي فين كام بكام سعر اسعار الاسعار عندكم عندك عندنا في فيه ده دي دا اللي بتاع بتاعه ليا لي لنا انا انت احنا هو هي مع على علي عن الي الى من ب ل و او ثم كمان تاني برضو بس جدا اوي دلوقتي طيب تمام يعني يلا هات هاتلي جيب جيبلي ضيف ضيفلي ضيفه زود زودلي حط حطلي اطلب اطلبلي دور دورلي ابحث ابحثلي لقيلي شوفلي وريني اعرض اعرضلي قولي الصنف اصناف منتج منتجات حاجه حاجات شويه كتير قليل سله السله الطلب طلب قايمه موجود موجوده متوفر متاح كرتونه كراتين كرتون علبه علب قطعه قطع وحده وحدات حبه حبات عبوه عبوات كيس اكياس دسته ابغي ابي بدي '
 + 'i want need please show me find search look for do you have have got any some the a an of for to my is are there price how much cost add put buy order get give can could would like pls plz and with in on at it its this that one more another '
 + 'quiero necesito por favor muestrame busca buscar tienes tienen hay algun alguna el la los las un una unos unas de del para mi es son precio cuanto cuesta agrega anade compra pedir dame puedes me gustaria con en y a').split(/\s+/).forEach(function (w) { if (w) { STOP[nrm(w)] = 1; STOP[stem(nrm(w))] = 1; } });
Object.keys(RX).forEach(function (k) { RX[k].src = RX[k].source; });
(function () { var extra = 'بين بينهم بينهما مفيش اسمها اسم عليكم اول الاول الاولي اولاني تاني التاني ثاني الثاني تالت التالت الثالث اخر الاخير first second third last primero segundo tercero ultimo'.split(' ');
  extra.forEach(function (w) { STOP[nrm(w)] = 1; STOP[stem(nrm(w))] = 1; });
  KWLISTS.forEach(function (l) { l.forEach(function (w) { nrm(w).split(' ').forEach(function (x) { if (x) { STOP[x] = 1; STOP[stem(x)] = 1; } }); }); }); })();
var NUMW = {}; [['واحد', 1], ['واحده', 1], ['اتنين', 2], ['اثنين', 2], ['تنين', 2], ['ثلاثه', 3], ['تلاته', 3], ['ثلاث', 3], ['تلات', 3], ['اثنان', 2], ['اتنان', 2], ['اربعه', 4], ['اربع', 4], ['خمسه', 5], ['خمس', 5], ['سته', 6], ['ست', 6], ['سبعه', 7], ['سبع', 7], ['ثمانيه', 8], ['تمانيه', 8], ['تسعه', 9], ['تسع', 9], ['عشره', 10], ['عشر', 10], ['one', 1], ['two', 2], ['three', 3], ['four', 4], ['five', 5], ['six', 6], ['seven', 7], ['eight', 8], ['nine', 9], ['ten', 10], ['uno', 1], ['una', 1], ['dos', 2], ['tres', 3], ['cuatro', 4], ['cinco', 5], ['seis', 6], ['siete', 7], ['ocho', 8], ['nueve', 9], ['diez', 10]].forEach(function (a) { NUMW[a[0]] = a[1]; });
var SIZEU = {}; 'جم جرام غرام كجم كيلو كغ مل لتر ل ك كج kg g gr gm ml l lt ltr litre liter lb oz m cm متر سم mm'.split(' ').forEach(function (w) { SIZEU[nrm(w)] = 1; });
var SYNG = [['مسحوق', 'بودره', 'غسيل', 'اريال', 'تايد', 'برسيل', 'اومو', 'powder', 'detergent', 'polvo', 'detergente', 'laundry', 'lavado'], ['سايل', 'سائل', 'liquid', 'liquido', 'gel', 'جل'], ['اطباق', 'جلي', 'صحون', 'فيري', 'fairy', 'dish', 'dishes', 'platos', 'vajilla', 'lavavajillas'], ['صابون', 'soap', 'jabon', 'شاور', 'shower', 'ducha'], ['شامبو', 'shampoo', 'champu', 'شعر', 'hair', 'pelo'], ['كلور', 'كلوركس', 'مبيض', 'bleach', 'cloro', 'lejia'], ['منعم', 'سوفتل', 'سوفلان', 'softener', 'suavizante'], ['معطر', 'ملمع', 'اوسكار', 'freshener', 'ambientador', 'سبراي', 'spray'], ['حفاضات', 'حفاض', 'بامبرز', 'pampers', 'diapers', 'diaper', 'panales'], ['مناديل', 'محارم', 'tissue', 'tissues', 'panuelos', 'kleenex'], ['زيت', 'oil', 'aceite'], ['سكر', 'sugar', 'azucar'], ['ارز', 'رز', 'rice', 'arroz'], ['مكرونه', 'معكرونه', 'pasta', 'spaghetti', 'macarrones'], ['شاي', 'tea'], ['قهوه', 'coffee', 'cafe'], ['دقيق', 'طحين', 'flour', 'harina'], ['معجون', 'toothpaste', 'dentifrico'], ['منظف', 'منظفات', 'cleaner', 'cleaning', 'limpiador', 'limpieza']];
var SYN = {}; SYNG.forEach(function (g, i) { g.forEach(function (w) { var k = stem(nrm(w)); (SYN[k] = SYN[k] || []).push(i); }); });
function alts(s) { var out = []; (SYN[s] || []).forEach(function (i) { SYNG[i].forEach(function (w) { var k = stem(nrm(w)); if (k !== s && out.indexOf(k) < 0) out.push(k); }); }); return out; }

var IDX = { sig: '', items: [] };
function toks(s) { return nrm(s).split(' ').filter(Boolean); }
function build() {
  var S = BR.S(), P = S.products || [], sig = P.length + ':' + (P[0] && P[0].id) + ':' + (P[P.length - 1] && P[P.length - 1].id);
  if (IDX.sig === sig && IDX.items.length === P.length) return IDX.items;
  var cm = {}; (S.cats || []).forEach(function (c) { cm[c.id] = [c.name_ar, c.name_en, c.name_es].join(' '); });
  IDX.items = P.map(function (p) { var nm = [p.name_ar, p.name_en, p.name_es, p.size_label].join(' '), mt = [p.manufacturer, cm[p.category_id] || '', p.sku, p.barcode].join(' '), nt = toks(nm), mtk = toks(mt);
    return { p: p, nt: nt, ns: nt.map(stem), mt: mtk, ms: mtk.map(stem), txt: nrm(nm), nums: (fold(nm).match(/\d+(?:\.\d+)?/g) || []).map(Number) }; });
  var voc = {}; IDX.items.forEach(function (it) { it.nt.concat(it.ns, it.mt, it.ms).forEach(function (w) { voc[w] = 1; }); }); (S.cats || []).forEach(function (c) { toks([c.name_ar, c.name_en, c.name_es].join(' ')).forEach(function (w) { voc[w] = 1; voc[stem(w)] = 1; }); }); IDX.voc = voc;
  IDX.sig = sig; return IDX.items;
}
var SKC = {}, SK_AR = { 'ب': 'b', 'ت': 't', 'ث': 's', 'ج': 'g', 'ح': 'h', 'خ': 'h', 'د': 'd', 'ذ': 's', 'ر': 'r', 'ز': 's', 'س': 's', 'ش': 's', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 's', 'غ': 'g', 'ف': 'f', 'ق': 'k', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h' };
function skel(w) {
  w = String(w); if (SKC[w] != null) return SKC[w]; var o = '', i, c;
  if (/[\u0600-\u06FF]/.test(w)) { for (i = 0; i < w.length; i++) { c = SK_AR[w[i]]; if (c) o += c; } o = o.replace(/h$/, ''); }
  else { w = w.toLowerCase().replace(/ph/g, 'f').replace(/kh/g, 'h').replace(/sh|ch/g, 's').replace(/th/g, 's').replace(/x/g, 'ks').replace(/[cq]/g, 'k').replace(/p/g, 'b').replace(/v/g, 'f').replace(/[jg]/g, 'g').replace(/[zs]/g, 's'); for (i = 0; i < w.length; i++) if ('bdfghklmnrst'.indexOf(w[i]) > -1) o += w[i]; }
  o = o.replace(/(.)\1+/g, '$1'); SKC[w] = o; return o;
}
function weak(it, w) {
  var i, t, sk;
  if (w.length >= 3) for (i = 0; i < it.ns.length; i++) { t = it.ns[i]; if (t.length >= 3 && (t.indexOf(w) === 0 || w.indexOf(t) === 0)) return 1.9; }
  sk = skel(w); if (sk.length >= 2) for (i = 0; i < it.ns.length; i++) { t = it.ns[i]; if (t.length >= 3 && skel(t) === sk) return 1.5; }
  return 0;
}
function numAdj(it, qt) {
  var qn = []; qt.forEach(function (q) { if (q.num) { var v = parseFloat(String(q.t).replace(/[^\d.]/g, '')); if (v) qn.push(v); } });
  if (!qn.length || !it.nums || !it.nums.length) return 0;
  for (var i = 0; i < qn.length; i++) if (it.nums.indexOf(qn[i]) > -1) return 1.4;
  return -0.5;
}
function score(it, qs) {
  var sc = 0, hit = 0;
  qs.forEach(function (q) {
    var best = 0, c = [q.s].concat(q.alts);
    c.forEach(function (w, ci) { var k = ci ? 0.6 : 1;
      if (it.ns.indexOf(w) > -1 || it.nt.indexOf(w) > -1) best = Math.max(best, 3 * k);
      else if (q.num) return;
      else if (it.ms.indexOf(w) > -1 || it.mt.indexOf(w) > -1) best = Math.max(best, 2.4 * k);
      else if (w.length >= 3 && it.txt.indexOf(w) > -1) best = Math.max(best, 2.2 * k);
      else if (w.length >= 4) { var lim = w.length >= 7 ? 2 : 1, i;
        for (i = 0; i < it.ns.length; i++) if (lev(it.ns[i], w, lim) <= lim) { best = Math.max(best, 1.6 * k); break; }
        if (best < 1.2) for (i = 0; i < it.ms.length; i++) if (lev(it.ms[i], w, lim) <= lim) { best = Math.max(best, 1.4 * k); break; } }
      if (!q.num && ci === 0 && best < 1.4) best = Math.max(best, weak(it, w));
    });
    if (best > 0) { sc += best; if (!q.num) hit++; }
  });
  return { sc: sc, hit: hit };
}
function search(qt) {
  var items = build(), nn = qt.filter(function (q) { return !q.num; }); if (!nn.length) return [];
  var need = nn.length <= 1 ? 1 : Math.ceil(nn.length * 0.6), res = [], partial = false;
  function run(nd) { res = []; items.forEach(function (it) { var r = score(it, qt); if (r.hit >= nd && r.sc > 0) res.push({ p: it.p, sc: r.sc + numAdj(it, qt), len: it.txt.length }); }); }
  run(need);
  if (!res.length && nn.length > 1) { run(1); partial = res.length > 0; }
  res.sort(function (a, b) { return b.sc - a.sc || a.len - b.len; });
  return { list: res, nn: nn.length, partial: partial };
}
function parse(n) {
  var ts = n.split(' ').filter(Boolean), qty = 0, out = [], i;
  for (i = 0; i < ts.length; i++) {
    var t = ts[i], nx = ts[i + 1];
    if (NUMW[t] && nx && SIZEU[nx]) { out.push(String(NUMW[t])); i++; continue; }
    if (/^\d+(\.\d+)?$/.test(t)) { if (nx && SIZEU[nx]) { out.push(t); i++; continue; } if (!qty && +t > 0 && +t < 1000 && (+t < 100 || !nx)) { qty = +t; continue; } out.push(t); continue; }
    if (NUMW[t] && !qty) { qty = NUMW[t]; continue; }
    if (t === 'دسته') { qty = (qty || 1) * 12; continue; }
    if (SIZEU[t]) continue;
    if (STOP[t] || STOP[stem(t)]) continue;
    out.push(t);
  }
  return { toks: out, qty: qty };
}
function qObjs(ts) { return ts.map(function (t) { var s = stem(t); return { t: t, s: s, num: /^\d/.test(t), alts: alts(s) }; }); }
function parseSize(label) {
  var s = fold(label || '').replace(/×/g, 'x').replace(/[^a-z0-9\u0600-\u06FF.\s]/g, ' '), m = s.match(/(?:(\d+)\s*x\s*)?(\d+(?:\.\d+)?)\s*(كجم|كيلو|كغ|kg|جم|جرام|غرام|gm|gr|g|مل|ml|لتر|lt|ltr|litre|liter|l|ل|قطعه|قطع|حبه|حبات|عدد|pcs|pc)(?:\s|$)/);
  if (!m) return null; var v = +m[2] * (m[1] ? +m[1] : 1), u = m[3];
  if (/^(كجم|كيلو|كغ|kg)$/.test(u)) return { d: 'w', v: v * 1000 };
  if (/^(جم|جرام|غرام|gm|gr|g)$/.test(u)) return { d: 'w', v: v };
  if (/^(مل|ml)$/.test(u)) return { d: 'v', v: v };
  if (/^(لتر|lt|ltr|litre|liter|l|ل)$/.test(u)) return { d: 'v', v: v * 1000 };
  return { d: 'c', v: v };
}
function unitPrice(p) { var pr = BR.Q(p.id), sz = parseSize(p.size_label); if (pr == null || !sz || !sz.v) return null; return { d: sz.d, per: pr / sz.v * (sz.d === 'c' ? 1 : 1000), p: p }; }
function ulabel(d, rl) { return d === 'w' ? (rl === 'ar' ? 'كيلو' : rl === 'es' ? 'kg' : 'kg') : d === 'v' ? (rl === 'ar' ? 'لتر' : rl === 'es' ? 'litro' : 'liter') : (rl === 'ar' ? 'قطعة' : rl === 'es' ? 'unidad' : 'piece'); }
function r2(x) { return BR.q(Math.round(x * 100) / 100); }
function acct() { var S = BR.S(); if (S.buyer) return 'buyer'; var g = S.gm; if (g && g.mode === 'pending') return 'p'; if (g && g.mode === 'guest') return 'g' + g.level; return 'x'; }
function waBtn(txt, rl) { var u = BR.yt(txt || ''); return u ? [{ t: U('wa', rl), href: u }] : []; }
function pname(p) { return BR.M(p, 'name'); }
function brief(ids, k) { return ids.slice(0, k || 4); }
function showCards(res, q, rl, opt) {
  opt = opt || {}; var ids = res.map(function (r) { return r.p.id; }), top = brief(ids, 4), c = st.ctx;
  c.lastIds = top; c.lastProd = top[0]; c.lastQ = q;
  var t = res.length === 1 ? T('found1', 0, rl) : T('foundn', { n: res.length, q: q, k: top.length }, rl);
  var chips = [chip('compare', rl), chip('cart', rl), chip('search', rl)], btns = res.length > top.length ? [{ t: U('all', rl), a: 'list' }] : [];
  if (top.length < 2) chips.shift();
  return mk(opt.near ? T('near', { q: q }, rl) : t, { cards: top, btns: btns, chips: chips, ex: opt.near ? 'think' : 'happy' });
}
function denyMsg(rl) {
  var a = acct();
  if (a === 'p') return mk(T('need_active', 0, rl), { ex: 'sorry', btns: waBtn('', rl), chips: defChips(rl) });
  return mk(T('need_signup', 0, rl), { ex: 'happy', btns: [{ t: U('signup', rl), a: 'signup' }], chips: defChips(rl) });
}
function doAdd(p, qty, rl) {
  var S = BR.S(), out = [];
  if (!BR.can()) return [denyMsg(rl)];
  var pr = BR.Q(p.id);
  if (pr == null) return [mk(T(S.gm && S.gm.level < 2 ? 'price_hidden' : 'price_na', { name: pname(p) }, rl), { ex: 'sorry' })];
  var cur = S.cart.get(p.id) || 0, mn = BR.V(p.id), nx = cur ? cur + (qty || 1) : Math.max(qty || 1, mn);
  BR.mt(p.id, nx); st.cartAt = Date.now(); st.adds++; st.ctx.lastProd = p.id; st.ctx.lastIds = [p.id];
  var f = BR.ft(), min = BR.re(), s = T('added', { qty: nx, name: pname(p), total: BR.q(f.total) }, rl);
  if (p.availability === 'short') s += ' ' + T('limited', 0, rl);
  if (min > 0) s += '\n' + (f.total < min ? T('min_left', { left: BR.q(min - f.total), min: BR.q(min) }, rl) : T('min_ok', 0, rl));
  s += quipFor('added', rl); var hitMin = min > 0 && f.total >= min && !st.minHit; if (hitMin) st.minHit = true;
  out.push(mk(s, { cards: [p.id], ex: hitMin ? 'party' : 'happy', chips: [chip('checkout', rl), chip('cart', rl), chip('search', rl), chip('reco', rl)], fx: function () { sfx('ding'); vib(25); burst(['🛒', '✨'], 3); if (hitMin) { confetti(80); sfx('tada'); } } }));
  if (st.adds % 2 === 1 || (min > 0 && f.total < min)) { var cp = complement(p) || suggestFor(p); if (cp) out.push(mk(rl === 'ar' ? pick('cmp', ['شكلك هتحتاج معاه ده كمان 😉', 'غالبًا هتحتاج معاه:', 'توقّعي إنك هتفكّر في ده بعد شوية 😄']) : T('suggest', 0, rl), { cards: [cp.id], ex: 'wow' })); }
  var sp1 = st.adds % 4 === 0 && Math.random() < .6 ? surprise(false) : null; if (sp1) out = out.concat(sp1);
  return out;
}
function suggestFor(p) {
  var S = BR.S(), cand = (S.products || []).filter(function (x) { return x.id !== p.id && x.category_id && x.category_id === p.category_id && BR.Q(x.id) != null && !S.cart.has(x.id); });
  if (!cand.length) return null; var rt = S.rt || {};
  cand.sort(function (a, b) { var ra = rt[a.id] ? rt[a.id].avg : 0, rb = rt[b.id] ? rt[b.id].avg : 0; return rb - ra; });
  return cand[0];
}
function cartLines(rl) {
  var S = BR.S(), L = [], f = BR.ft();
  S.cart.forEach(function (q, id) { var p = BR.ne(id), pr = BR.Q(id); if (p && pr != null) L.push('• ' + pname(p) + ' × ' + q + ' = ' + r2(pr * q)); });
  return { lines: L, f: f };
}
async function lastOrder() {
  var S = BR.S(); if (!S.buyer) return null;
  try { var r = await BR.from('orders').select('id,status,created_at').eq('tenant_id', S.tenant.id).eq('buyer_id', S.buyer.id).order('created_at', { ascending: false }).limit(1); return r.data && r.data[0]; } catch (e) { return null; }
}
var ST = { new: ['جديد', 'New', 'Nuevo'], confirmed: ['اتأكد', 'Confirmed', 'Confirmado'], preparing: ['بيتجهّز', 'Preparing', 'En preparación'], delivered: ['اتسلّم', 'Delivered', 'Entregado'], cancelled: ['اتلغى', 'Cancelled', 'Cancelado'] };
function ago(d, rl) { var h = Math.round((Date.now() - new Date(d).getTime()) / 36e5); if (h < 1) return rl === 'ar' ? 'من أقل من ساعة' : rl === 'es' ? 'hace menos de una hora' : 'less than an hour ago'; if (h < 48) return rl === 'ar' ? 'من ' + h + ' ساعة' : rl === 'es' ? 'hace ' + h + ' h' : h + ' h ago'; var dd = Math.round(h / 24); return rl === 'ar' ? 'من ' + dd + ' يوم' : rl === 'es' ? 'hace ' + dd + ' días' : dd + ' days ago'; }
function detect(txt) {
  if (/[\u0600-\u06FF]/.test(txt)) return 'ar';
  if (/[ñ¿¡áéíóú]/i.test(txt) || /\b(hola|quiero|necesito|cuanto|cuánto|tienes|tienen|precio|gracias|por favor|pedido|carrito|buenas|ayuda|dame|agrega|añade|cuesta|envio|envío|que|qué|cual|cuál)\b/i.test(txt)) return 'es';
  if (/[a-z]/i.test(txt)) { var a = appLang(); if (st.lp) return st.lp; return a === 'ar' ? 'en' : a; }
  return st.lp || appLang();
}
function refIdx(n) {
  if (/(?:^|\s)(?:اخر|الاخير|last|ultimo)(?:\s|$)/.test(n)) return -1;
  if (/(?:^|\s)(?:تالت|التالت|الثالث|third|tercero|3rd)(?:\s|$)/.test(n)) return 2;
  if (/(?:^|\s)(?:تاني|التاني|ثاني|الثاني|second|segundo|2nd)(?:\s|$)/.test(n)) return 1;
  if (/(?:^|\s)(?:اول|الاول|الاولي|first|primero|primera|1st)(?:\s|$)/.test(n)) return 0;
  return null;
}
var PRON = R(['ده', 'دي', 'دا', 'ضيفه', 'ضيفها', 'زوده', 'زودها', 'شيله', 'شيلها', 'اطلبه', 'اطلبها', 'it', 'that', 'this', 'ese', 'eso', 'este', 'lo', 'la', 'them', 'those']);
function target(n, ctx) {
  var ids = ctx.lastIds || []; if (!ids.length) return null; var i = refIdx(n);
  if (i !== null) { var id = ids[i < 0 ? ids.length - 1 : i]; return id ? BR.ne(id) : null; }
  if (PRON.test(n)) return BR.ne(ctx.lastProd || ids[0]);
  return null;
}
function recommend(n, rl) {
  var S = BR.S(), pool = (S.products || []).filter(function (p) { return BR.Q(p.id) != null; }), basis = 'b_any', pa = parse(n), res = null;
  var q = qObjs(pa.toks); if (q.length) { res = search(q); if (res && res.list && res.list.length) pool = res.list.map(function (r) { return r.p; }); }
  if (!pool.length) pool = (S.products || []).slice();
  var cats = {}; S.cart.forEach(function (_, id) { var p = BR.ne(id); if (p && p.category_id) cats[p.category_id] = 1; });
  var rt = S.rt || {}, rated = pool.filter(function (p) { return rt[p.id]; });
  var wantVal = /(?:^|\s)(?:اوفر|الاوفر|ارخص|cheapest|barato|economico|best value|value)(?:\s|$)/.test(n);
  var ups = pool.map(unitPrice).filter(Boolean), out;
  if (wantVal || (!rated.length && ups.length >= 2)) {
    var dm = {}; ups.forEach(function (u) { dm[u.d] = (dm[u.d] || 0) + 1; }); var best = Object.keys(dm).sort(function (a, b) { return dm[b] - dm[a]; })[0];
    ups = ups.filter(function (u) { return u.d === best; }).sort(function (a, b) { return a.per - b.per; }); if (ups.length >= 2) { out = ups.slice(0, 3).map(function (u) { return u.p; }); basis = 'b_val'; }
  }
  if (!out && rated.length) { out = rated.sort(function (a, b) { return rt[b.id].avg - rt[a.id].avg; }).slice(0, 3); basis = 'b_rt'; }
  if (!out && Object.keys(cats).length) { var cc = pool.filter(function (p) { return cats[p.category_id] && !S.cart.has(p.id); }); if (cc.length) { out = cc.slice(0, 3); basis = 'b_cart'; } }
  if (!out) { var d = new Date().getDate(); out = pool.slice().sort(function (a, b) { return (a.id + d) < (b.id + d) ? -1 : 1; }).slice(0, 3); }
  st.ctx.lastIds = out.map(function (p) { return p.id; }); st.ctx.lastProd = out[0] && out[0].id;
  return mk(T('reco', { basis: T(basis, 0, rl) }, rl), { cards: st.ctx.lastIds, ex: 'happy', chips: [chip('compare', rl), chip('cart', rl), chip('search', rl)] });
}
function compare(n, rl) {
  var c = st.ctx, ps = [];
  var pa = parse(n), q = qObjs(pa.toks);
  if (q.length) { var seen = {}; q.filter(function (x) { return !x.num; }).forEach(function (x) { var r1 = search([x]); if (r1.list && r1.list.length && !seen[r1.list[0].p.id]) { seen[r1.list[0].p.id] = 1; ps.push(r1.list[0].p); } }); if (ps.length < 2) { ps = []; var r = search(q); if (r && r.list && r.list.length > 1) ps = r.list.slice(0, 2).map(function (x) { return x.p; }); } }
  if (ps.length < 2) ps = (c.lastIds || []).slice(0, 4).map(BR.ne).filter(Boolean);
  if (ps.length < 2) return mk(T('ask_what', 0, rl), { ex: 'think', chips: defChips(rl) });
  var ups = ps.map(unitPrice), ok = ups.filter(Boolean);
  if (ok.length >= 2 && ok.every(function (u) { return u.d === ok[0].d; })) {
    ok.sort(function (a, b) { return a.per - b.per; }); var a = ok[0], b = ok[ok.length - 1];
    return mk(T('cmp_best', { a: pname(a.p), b: pname(b.p), pa: r2(a.per), pb: r2(b.per), u: ulabel(a.d, rl) }, rl), { cards: ps.map(function (p) { return p.id; }), ex: 'happy' });
  }
  return mk(T('cmp_unk', 0, rl), { cards: ps.map(function (p) { return p.id; }), ex: 'think' });
}
async function understand(raw, q) {
  var rl = st.rl, S = BR.S(), n = nrm(q || raw), c = st.ctx, has = function (k) { return RX[k].test(n); };
  var pa = parse(n), qt = qObjs(pa.toks), res;
  var D0 = function (k, v, o) { var tx = T(k, v, rl) + quipFor(k, rl); return [mk(tx, o || { ex: 'happy', chips: defChips(rl) })]; };
  if (c.await === 'clear') { c.await = null; if (has('yes')) { clearCart(); return null; } if (has('no')) return D0('kept'); }
  var pre = await early(raw, n, rl, has, pa, qt); if (pre !== undefined) return pre;
  try { var zz = nrm(raw), nShika = /(^| )(يا )?شيكا( |$)|(^| )shika( |$)|(^| )انتي( |$)/.test(zz), nShiko = /(^| )(يا )?شيكو( |$)|(^| )shiko( |$)/.test(zz); if (nShika && !nShiko && !girl() && !has('chV')) { switchChar(); return null; } if (nShiko && !nShika && girl() && !has('chV')) { switchChar(); return null; } } catch (e) {}
  if (has('boy') && !has('girlW') && has('chV') && !has('search')) { if (girl()) { switchChar(); return null; } }
  if (has('girlW') && has('chV') && !has('boy')) { if (!girl()) { switchChar(); return null; } }
  if (has('voiceOff')) { setVoice(false, false); return D0('voice_off'); }
  if (has('voiceOn')) { if (!hasVoice(rl)) return D0('voice_none', 0, { ex: 'sorry' }); setVoice(true, false); setTimeout(function () { speak(T('voice_on', 0, rl), 'happy'); }, 50); return D0('voice_on'); }
  if (has('langEn')) { st.lp = 'en'; st.rl = rl = 'en'; return D0('lang_ok'); } if (has('langEs')) { st.lp = 'es'; st.rl = rl = 'es'; return D0('lang_ok'); } if (has('langAr') && !has('search')) { st.lp = 'ar'; st.rl = rl = 'ar'; return D0('lang_ok'); }
  if (has('clearV') && has('cartW')) { c.await = 'clear'; if (!S.cart.size) return D0('cart_empty'); return [mk(T('clear_ask', 0, rl), { ex: 'think', btns: [{ t: U('yes', rl), a: 'yes' }, { t: U('no', rl), a: 'no' }] })]; }
  if (!LPM && /(سلت[يى]|السلة|السله).*(جهاز|موبايل|تليفون|تلفون|هاتف).*(تان|اخر|قديم)|(حمل|رجع|هات|جيب).{0,8}(سلت[يى]|السلة|السله)/.test(n)) { var cf = await cartFromServer(); if (cf) return cf; }
  if (has('reorder')) { if (!LPM) { try { var ro = await reorderMsg(rl); if (ro) return ro; } catch (e) {} } var lo = await lastOrder(); if (!lo) return D0('no_orders'); BR.lt('orders'); closePanel(); return null; }
  if (has('status')) { var o = await lastOrder(); if (!o) return D0('no_orders', 0, { ex: 'think', chips: defChips(rl) }); var li = rl === 'ar' ? 0 : rl === 'en' ? 1 : 2; return D0('status_is', { no: String(o.id).slice(0, 4).toUpperCase(), status: (ST[o.status] || [o.status, o.status, o.status])[li], when: ago(o.created_at, rl) }, { ex: 'happy', btns: [{ t: chip('orders', rl).t, a: 'orders' }], chips: defChips(rl) }); }
  if (has('orders')) { if (!S.buyer) return [denyMsg(rl)]; BR.lt('orders'); closePanel(); return null; }
  if ((has('co') && has('orderW')) || has('review')) {
    if (!BR.can()) return [denyMsg(rl)]; if (!S.cart.size) return D0('co_empty', 0, { ex: 'think', chips: defChips(rl) });
    var f = BR.ft(), mn = BR.re(); if (mn > 0 && f.total < mn) return D0('co_min', { left: BR.q(mn - f.total), min: BR.q(mn) }, { ex: 'think', chips: [chip('reco', rl), chip('search', rl), chip('cart', rl)] });
    closePanel(); BR.ht(); return null;
  }
  if (has('compare')) return [compare(n, rl)];
  if (!LPM && !has('compare') && !has('remove') && !has('reco')) { var sg0 = segments(raw); if (sg0.length >= 2) { var mu0 = await multi(sg0, has('add') ? 'add' : 'show', raw, rl); if (mu0) return mu0; } }
  if (has('price') && !has('total') && qt.length) { res = search(qt); if (res.list && res.list.length) { var p0 = res.list[0].p, un = res.list.length === 1 || res.list[0].sc >= res.list[1].sc * 1.35, pr = BR.Q(p0.id);
      if (un) { c.lastIds = [p0.id]; c.lastProd = p0.id; var tx = pr == null ? T(S.gm && S.gm.level < 2 ? 'price_hidden' : 'price_na', { name: pname(p0) }, rl) : T('price_is', { name: pname(p0), price: BR.q(pr) }, rl); return [mk(tx, { cards: [p0.id], ex: pr == null ? 'think' : 'happy', chips: defChips(rl) })]; }
      return [showCards(res.list, pa.toks.join(' '), rl)]; } }
  if (has('remove') && !has('cartW') && S.cart.size) {
    var inCart = (S.products || []).filter(function (p) { return S.cart.has(p.id); }), tp = null;
    if (qt.length) { var sr = search(qt), ids = {}; inCart.forEach(function (p) { ids[p.id] = 1; }); var rr = (sr.list || []).filter(function (x) { return ids[x.p.id]; }); if (rr.length) tp = rr[0].p; } else tp = target(n, c);
    if (tp) { if (S.cart.has(tp.id)) { BR.mt(tp.id, 0); st.cartAt = Date.now(); return D0('removed', { name: pname(tp) }); } return D0('not_in_cart', { name: pname(tp) }); }
  }
  if (has('less') && !qt.length && c.lastProd) { var lp = BR.ne(c.lastProd); if (lp && S.cart.has(lp.id)) { bump(lp.id, -1); return D0('removed', { name: pname(lp) }, { ex: 'happy', cards: [lp.id], chips: defChips(rl) }); } }
  if ((has('more') || has('add')) && !qt.length) { var tg = target(n, c) || (c.lastProd && BR.ne(c.lastProd)); if (tg) return doAdd(tg, pa.qty || 0, rl); }
  if (has('add') && qt.length) {
    res = search(qt); if (!res.list || !res.list.length) return D0('notfound', { q: pa.toks.join(' ') }, { ex: 'sorry', btns: waBtn(raw, rl), chips: [chip('cats', rl), chip('search', rl), chip('help', rl)] });
    var l = res.list, un = l.length === 1 || l[0].sc >= l[1].sc * 1.35;
    if (un) return doAdd(l[0].p, pa.qty, rl);
    c.pendQty = pa.qty; var mm = showCards(l, pa.toks.join(' '), rl); mm.t = T('ambig', 0, rl); mm.ex = 'think'; return [mm];
  }
  if (has('total') || (has('cartW') && !has('add'))) {
    if (!S.cart.size) { if (has('total') && !has('cartW') && BR.re() > 0) return D0('min_is', { min: BR.q(BR.re()) }); return D0('cart_empty', 0, { ex: 'think', chips: defChips(rl) }); }
    var cl = cartLines(rl), mi = BR.re(), tx2 = T('cart_is', { lines: cl.lines.length, total: BR.q(cl.f.total), list: cl.lines.join('\n') }, rl);
    if (mi > 0) tx2 += '\n' + (cl.f.total < mi ? T('min_left', { left: BR.q(mi - cl.f.total), min: BR.q(mi) }, rl) : T('min_ok', 0, rl));
    return [mk(tx2, { ex: 'happy', chips: [chip('checkout', rl), chip('reco', rl), chip('search', rl)] })];
  }
  if (has('pay')) { var pm = BR.wt().map(function (x) { return x.label; }); return D0('pay_is', { list: pm.join('، ') }, { ex: 'happy', chips: [chip('minimum', rl), chip('checkout', rl), chip('search', rl)] }); }
  if (has('ship')) {
    var ex = c.ex; if (!ex) { try { var rx = await BR.rpc('shop_extras', { p_tenant: S.tenant.id }); ex = c.ex = (rx && rx.data) || { zones: [] }; } catch (e) { ex = { zones: [] }; } }
    var zs = ex.zones || []; if (zs.length) { var hit = zs.filter(function (z) { return n.indexOf(nrm(z.gov)) > -1; }); var show = (hit.length ? hit : zs.slice(0, 6)).map(function (z) { return '• ' + z.gov + ': ' + (z.fee > 0 ? r2(Number(z.fee)) + ' ' + curL(rl) : (rl === 'ar' ? 'مجاني' : rl === 'es' ? 'gratis' : 'free')) + (z.free_over != null ? ' (' + (rl === 'ar' ? 'مجاني فوق ' : rl === 'es' ? 'gratis desde ' : 'free over ') + BR.q(z.free_over) + ')' : ''); }); return D0('ship_zones', { list: show.join('\n') }); }
    return D0('ship_none', 0, { ex: 'think', btns: waBtn(raw, rl), chips: defChips(rl) });
  }
  if (has('contact')) { var b = waBtn('', rl); return b.length ? D0('contact_is', 0, { ex: 'happy', btns: b, chips: defChips(rl) }) : D0('contact_none', 0, { ex: 'sorry' }); }
  if (has('account')) { var a = acct(); if (a === 'buyer') return D0('acct_ok'); return D0('acct_help', 0, { ex: 'happy', btns: [{ t: U('signup', rl), a: 'signup' }].concat(waBtn('', rl)), chips: defChips(rl) }); }
  if (has('offers')) {
    var ol = []; if (S.wc) ol.push('🎁 ' + (rl === 'ar' ? 'كوبون ترحيب: ' : rl === 'es' ? 'Cupón de bienvenida: ' : 'Welcome coupon: ') + S.wc);
    [S.bc, S.rc].forEach(function (k) { if (k && k.code) ol.push('🎟️ ' + k.code + ' (' + (k.kind === 'percent' ? Number(k.value) + '%' : BR.q(k.value) + ' ' + curL(rl)) + ')'); });
    if (S.pts && S.pts.points) ol.push('⭐ ' + (rl === 'ar' ? 'نقاطك: ' : rl === 'es' ? 'Tus puntos: ' : 'Your points: ') + S.pts.points);
    var so = []; try { so = promoAll().filter(function (x) { return x.src === 'store'; }); } catch (e) {}
    if (so.length) {
      var ob = [], ot = []; so.slice(0, 5).forEach(function (o) { var nm = o.name || (rl === 'ar' ? 'عرض' : 'Offer'); ot.push('🎁 ' + nm + (o.descr ? ' — ' + o.descr : '')); ob.push({ t: '🎁 ' + nm, a: 'oo:' + o.id }); });
      var hd = rl === 'ar' ? 'العروض الشغالة دلوقتي:' : rl === 'es' ? 'Ofertas activas ahora:' : 'Active offers right now:', ft = rl === 'ar' ? 'دوس على العرض وأنا أفتحهولك 👇' : rl === 'es' ? 'Toca una oferta y te la abro 👇' : 'Tap an offer and I will open it 👇';
      return [mk(hd + '\n' + ot.concat(ol).join('\n') + '\n' + ft, { ex: 'love', btns: ob, chips: defChips(rl), fx: function () { sfx('sparkle'); } })];
    }
    return ol.length ? D0('offers_has', { list: ol.join('\n') }) : D0('offers_none', 0, { ex: 'think', chips: [chip('reco', rl), chip('cats', rl), chip('search', rl)] });
  }
  if (has('reco')) return [recommend(n, rl)];
  if (has('cats') && !qt.length) {
    var cc = {}; (S.products || []).forEach(function (p) { if (p.category_id) cc[p.category_id] = (cc[p.category_id] || 0) + 1; });
    var cl2 = (S.cats || []).filter(function (x) { return cc[x.id]; }).slice(0, 8), nm = function (x) { return BR.M(x, 'name'); };
    if (!cl2.length) return D0('ask_what', 0, { ex: 'think', chips: defChips(rl) });
    return [mk(T('cats_is', { list: cl2.map(function (x) { return nm(x) + ' (' + cc[x.id] + ')'; }).join('، ') }, rl), { ex: 'happy', chips: cl2.slice(0, 6).map(function (x) { return { t: nm(x), q: nm(x) }; }) })];
  }
  if (has('joke')) return D0('joke', 0, { ex: 'love', chips: defChips(rl) });
  if (has('who')) return D0('who', 0, { ex: 'happy', chips: defChips(rl) });
  if (has('how')) return D0('how', 0, { ex: 'happy', chips: defChips(rl) });
  if (has('thanks')) return D0('thanks', 0, { ex: 'love', chips: defChips(rl) });
  if (has('bye')) return D0('bye', 0, { ex: 'happy', chips: defChips(rl) });
  if (has('complaint') && !qt.length) return D0('comp', 0, { ex: 'sorry', btns: waBtn(raw, rl), chips: defChips(rl) });
  if (has('compliment') && !qt.length) return D0('compl', 0, { ex: 'love', chips: defChips(rl) });
  if (has('help')) return D0('help', 0, { ex: 'happy', chips: [chip('search', rl), chip('cart', rl), chip('reco', rl), chip('pay', rl), chip('offers', rl)] });
  var ref = (!qt.length) ? target(n, c) : null;
  if (ref) { c.lastIds = [ref.id]; return [mk(T('found1', 0, rl), { cards: [ref.id], ex: 'happy', chips: defChips(rl) })]; }
  if (qt.length) { res = search(qt); return finalSearch(raw, n, pa, qt, res, rl); }
  if (has('search') || c.await === 'query') { c.await = 'query'; return D0('ask_what', 0, { ex: 'think', chips: defChips(rl) }); }
  if (has('greet')) return D0('greet', { tg: greetWord(rl) }, { ex: 'happy', chips: defChips(rl) });
  var smf = smalltalk(raw, n, rl, false); if (smf) return smf;
  return chatter(raw, n, pa, rl);
}
async function deliver(list, via) {
  if (!list || !list.length) { renderChips(defChips(st.rl || appLang())); return; }
  for (var i = 0; i < list.length; i++) {
    var m = list[i]; showTyping(); setEx('think'); await sleep(Math.min(1000, 340 + (m.t || '').length * 6)); hideTyping();
    addBot(m); setEx(m.ex || 'happy', 2800); if (m.fx) { try { m.fx(); } catch (e) {} } if (st.voice || via === 'voice') speak(m.t, m.ex);
  }
  renderChips(list[list.length - 1].chips || defChips(st.rl || appLang()));
}
var ACT_RX = /(^|\s)(ضيف|اضف|أضف|زود|زوّد|شيل|امسح|احذف|فضي|فضّي|فرّغ|السله|السلة|العربيه|العربية|اطلب|ابعت|ارسل|أرسل|تاكيد|تأكيد|قارن|مقارنه|مقارنة|رتب|رتّب|الغ|الغي|ألغي)(\s|$)/;
function ask(label, q, say, via) {
  st.q = st.q.then(async function () {
    if (!st.open) return; var raw = String(label || '').trim(); if (!raw) return;
    try { var nr = nrm(raw); if (/(^|\s)(يا )?شيكا(\s|$)/.test(nr) && !girl()) { st.ch = 'girl'; ls('shr_shiko_c', 'girl'); drawRobots(); pn.querySelector('.shk-ht b').textContent = meName(); } else if (/(^|\s)(يا )?شيكو(\s|$)/.test(nr) && girl()) { st.ch = 'boy'; ls('shr_shiko_c', 'boy'); drawRobots(); pn.querySelector('.shk-ht b').textContent = meName(); } } catch (e) {}
    unlock(); sfx('whoosh'); st.lastAct = Date.now(); addMe(raw); st.rl = detect(q || raw); st.ctx.await = st.ctx.await || null; renderChips([]);
    var out = null;
    if (LPM && LPM.helper === 'admin' && fsOn('shiko_insights') && /(احصائ|إحصائ|استهلاك|تقييم|اسئلة|أسئلة).{0,14}(شيكو|شيكا|معرفش|بلا اجاب|بلا إجاب|مجاوب)|شيكو.{0,12}(احصائ|إحصائ|استهلاك)/.test(nrm(raw))) { try { out = await insightsMsg(); } catch (e) { out = null; } }
    if (!out && aiOn() && raw.length >= 2 && !/^[\d\s+.,]+$/.test(raw) && !RX.voiceCh.test(nrm(raw)) && !RX.homeReset.test(nrm(raw)) && !(!LPM && ACT_RX.test(nrm(raw)))) { try { out = await aiAnswer(raw, { chips: LPM ? lpChips(st.rl || 'ar') : defChips(st.rl || 'ar') }); } catch (e) { out = null; hideTyping(); } }
    if (!out && LPM && LPM.helper) { out = [mk('معلش، مش قادر أوصل للذكاء دلوقتي. جرّب تاني بعد لحظة، أو اكتب سؤالك بشكل تاني 🙏', { ex: 'sorry', chips: LPM.chips ? LPM.chips() : [] })]; }
    if (!out) { try { out = await understand(raw, q); } catch (e) { if (typeof console !== 'undefined') console.warn('shiko', e); out = [mk(T('oops'), { ex: 'sorry' })]; } }
    if (out !== null) { if (out && out.length === 1 && out[0] && out[0].aiFb && aiOn()) { var ai = null; try { ai = await aiAnswer(raw, out[0]); } catch (e) {} if (ai) out = ai; } await deliver(out, via); }
  });
}

/* ====================== v3 · الجزء أ: إعدادات + صوت + مؤثرات ====================== */
var LPM = null, ME = { name: '', visits: 0, last: 0, qs: [], fav: [] }, BAG = {};
function pick(k, a) {
  if (!a || !a.length) return ''; if (a.length === 1) return a[0];
  var b = BAG[k], i, j, t;
  if (!b || !b.q.length || b.n !== a.length) {
    var q = []; for (i = 0; i < a.length; i++) q.push(i);
    for (i = q.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = q[i]; q[i] = q[j]; q[j] = t; }
    if (b && q.length > 1 && q[q.length - 1] === b.last) { t = q[0]; q[0] = q[q.length - 1]; q[q.length - 1] = t; }
    b = BAG[k] = { q: q, n: a.length, last: -1 };
  }
  var x = b.q.pop(); b.last = x; return a[x];
}
function CFG() { try { if (LPM) return (LPM.cfg && LPM.cfg()) || {}; var S = BR && BR.S(); return (S && S.shiko) || {}; } catch (e) { return {}; } }
function humor() { var h = CFG().humor; return h == null ? 2 : +h; }
function reduced() { try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
function fxOn() { return CFG().fx !== false && !reduced(); }
function sndOn() { return CFG().sounds !== false && ls('shr_shiko_s') !== '0'; }
function voiceAllowed() { return CFG().voice !== false; }
function surpOn() { return CFG().surprises !== false; }
function nameFor(rl) {
  var c = CFG(), n = girl() ? c.name_girl : c.name_boy;
  if (n) return String(n);
  rl = rl || appLang();
  return girl() ? (rl === 'ar' ? 'شيكا' : 'Shika') : (rl === 'ar' ? 'شيكو' : 'Shiko');
}
function meLoad() { try { var o = JSON.parse(ls('shr_shiko_me') || '{}'); ME.name = o.name || ''; ME.visits = o.visits || 0; ME.last = o.last || 0; ME.qs = o.qs || []; ME.fav = o.fav || []; } catch (e) {} }
function meSave() { ls('shr_shiko_me', JSON.stringify({ name: ME.name, visits: ME.visits, last: ME.last, qs: ME.qs.slice(-6), fav: ME.fav.slice(-8) })); try { memPushSoon(); } catch (e) {} }
function goodName(n) { n = String(n || '').trim(); if (n.length < 2 || n.length > 20) return false; if (/^[A-Za-z]{1,3}$/.test(n)) return false; if (/^(nm|test|tester|user|name|admin|null|undefined|none|demo|guest|zzz|asd|abc|xxx|buyer|customer)$/i.test(n)) return false; if (/[0-9@_{}<>\/\\]/.test(n)) return false; return true; }
function userName() { var S = BR && BR.S && BR.S(); var n = S && S.buyer && S.buyer.name ? String(S.buyer.name).trim().split(/\s+/)[0] : ''; n = n || ME.name || ''; if (!goodName(n)) { if (ME.name && !goodName(ME.name)) { ME.name = ''; try { meSave(); } catch (e) {} } n = ''; } return n; }
function fnum(x) { x = Math.round(Number(x) * 100) / 100; return String(x); }

/* ---------- مؤثرات صوتية (WebAudio) ---------- */
var AC = null;
function actx() { if (AC) return AC; try { var C = window.AudioContext || window.webkitAudioContext; if (C) AC = new C(); } catch (e) {} return AC; }
function tone(f, t0, d, type, vol, slide) {
  var a = actx(); if (!a) return; var o = a.createOscillator(), g = a.createGain(), n = a.currentTime + t0;
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, n); if (slide) o.frequency.exponentialRampToValueAtTime(slide, n + d);
  g.gain.setValueAtTime(0.0001, n); g.gain.exponentialRampToValueAtTime(vol || 0.12, n + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, n + d);
  o.connect(g); g.connect(a.destination); o.start(n); o.stop(n + d + 0.03);
}
var SFX = {
  pop: function () { tone(420, 0, .09, 'sine', .14, 880); },
  blip: function () { tone(girl() ? 880 : 660, 0, .05, 'triangle', .06, girl() ? 1180 : 880); },
  ding: function () { tone(988, 0, .14, 'sine', .13); tone(1319, .09, .22, 'sine', .12); },
  tada: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * .09, .22, 'triangle', .12); }); tone(1319, .4, .5, 'sine', .1); },
  whoosh: function () { tone(300, 0, .14, 'sawtooth', .04, 90); },
  boing: function () { tone(220, 0, .28, 'sine', .14, 520); tone(520, .2, .2, 'sine', .1, 260); },
  sparkle: function () { [1319, 1568, 1976, 2349].forEach(function (f, i) { tone(f, i * .06, .12, 'sine', .07); }); },
  sad: function () { tone(392, 0, .2, 'sine', .1, 330); tone(311, .2, .3, 'sine', .1, 262); },
  laugh: function () { for (var i = 0; i < 5; i++) tone(girl() ? 700 : 520, i * .1, .07, 'square', .05, girl() ? 560 : 420); }
};
function sfx(k) { if (!sndOn()) return; try { var a = actx(); if (a && a.state === 'suspended') a.resume(); if (SFX[k]) SFX[k](); } catch (e) {} }
function vib(p) { try { if (navigator.vibrate && !reduced()) navigator.vibrate(p); } catch (e) {} }

/* ---------- مؤثرات بصرية ---------- */
function confetti(n) {
  if (!fxOn() || !doc) return;
  var c = doc.getElementById('shk-fx'); if (c) return;
  c = doc.createElement('canvas'); c.id = 'shk-fx'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9100';
  var dpr = Math.min(2, window.devicePixelRatio || 1), W = window.innerWidth, H = window.innerHeight; c.width = W * dpr; c.height = H * dpr; doc.body.appendChild(c);
  var x = c.getContext('2d'); if (!x) { c.remove(); return; } x.scale(dpr, dpr);
  var cols = ['#ffd23f', '#ff6b6b', '#4dd0e1', '#7ee8a5', '#c792ea', '#ff9db5'], P = [], i; n = n || 90;
  for (i = 0; i < n; i++) P.push({ x: W / 2 + (Math.random() - .5) * 80, y: H * .62, vx: (Math.random() - .5) * 9, vy: -Math.random() * 12 - 4, r: 3 + Math.random() * 4, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[i % cols.length] });
  var t0 = Date.now();
  (function f() { var el = Date.now() - t0; x.clearRect(0, 0, W, H);
    P.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - el / 2300); x.fillStyle = p.c; x.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); x.restore(); });
    if (el < 2300) requestAnimationFrame(f); else c.remove(); })();
}
function burst(list, n) {
  if (!fxOn() || !doc) return; var host = (st.open ? hAv : fab); if (!host) return; var r = host.getBoundingClientRect(); n = n || 7;
  for (var i = 0; i < n; i++) (function (i) {
    var s = doc.createElement('span'); s.className = 'shk-bst'; s.textContent = list[i % list.length];
    s.style.cssText = 'left:' + (r.left + r.width / 2 + (Math.random() - .5) * 30) + 'px;top:' + (r.top + r.height / 2) + 'px;--dx:' + Math.round((Math.random() - .5) * 120) + 'px;animation-delay:' + (i * 70) + 'ms;font-size:' + (16 + Math.random() * 14) + 'px';
    doc.body.appendChild(s); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 2200);
  })(i);
}
function dance(ms) { if (!fxOn()) return; flag('dance', true); setTimeout(function () { flag('dance', false); }, ms || 2600); }
function trackEyes(e) {
  if (!root || st.ex !== 'idle' || st.trk && Date.now() - st.trk < 60) return; st.trk = Date.now();
  var h = st.open ? hAv : fab; if (!h || h.hidden) return; var r = h.getBoundingClientRect(); if (!r.width) return;
  var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, d / 180);
  var x = (dx / d * 3 * k).toFixed(1) + 'px', y = (dy / d * 2.2 * k).toFixed(1) + 'px';
  [].forEach.call(root.querySelectorAll('.sk-eyes'), function (g) { g.style.translate = x + ' ' + y; });
}

/* ---------- الصوت: يختار أي صوت موجود على الجهاز، ولو مفيش يعمل صوت روبوت ---------- */
var VOICES = [];
function loadVoices() { try { VOICES = ('speechSynthesis' in window ? speechSynthesis.getVoices() : []) || []; } catch (e) { VOICES = []; } return VOICES; }
function hasVoice() { return true; }
function vClass(v) { var nm = String((v && v.name) || ''); if (/\bfemale\b|laila|hoda|zariyah|salma|mariam|amina|zira|samantha|monica|paulina|helena|lucia|maria\b|susan|hazel|elena|catherine|karen|siri|sara|noura|rana/i.test(nm)) return 'f'; if (/\bmale\b|maged|tarik|naayf|hamed|shakir|david|mark\b|jorge|diego|pablo|daniel|george|james|richard|fred|enrique|ravi|ahmed|omar/i.test(nm)) return 'm'; return ''; }
function voiceList(l) {
  loadVoices();
  var want = l === 'ar' ? /^(ar|ara)([-_]|$)/i : l === 'es' ? /^es([-_]|$)/i : /^en([-_]|$)/i, boy = !girl();
  var sc = function (v) {
    var lg = String(v.lang || '').replace('_', '-').toLowerCase(), nm = String(v.name || ''), s = 0;
    if (want.test(lg)) s += 100;
    if (l === 'ar') { if (lg === 'ar-eg') s += 30; else if (lg === 'ar-sa') s += 18; else if (/^(ar-xa|ara-xww|ar)$/.test(lg)) s += 12; if (/arab|عرب|laila|hoda|maged|tarik|zariyah|naayf|salma|shakir|hamed|mariam|amina/i.test(nm)) s += 45; }
    var gc = vClass(v); if (gc === (boy ? 'm' : 'f')) s += 60; else if (gc === (boy ? 'f' : 'm')) s -= 70;
    if (v.localService) s += 3; if (/google|enhanced|premium|natural|neural/i.test(nm)) s += 4; return s;
  };
  var all = VOICES.map(function (v) { return { v: v, s: sc(v) }; }).filter(function (x) { return x.s >= 40; }).sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.v; });
  var wc = boy ? 'm' : 'f', okV = all.filter(function (v) { return vClass(v) === wc; }), neu = all.filter(function (v) { return vClass(v) === ''; });
  return okV.length ? okV : (neu.length ? neu : all); /* Z.10.29: لو مفيش صوت بنفس الجنس نستخدم المحايد وبنضبط النغمة */
}
function voiceFor(l) { var L = voiceList(l); if (!L.length) return null; var i = (st.vi && st.vi[l]) || 0; return L[i % L.length]; }
function cycleVoice() {
  if (aiVoiceOn()) { var GX = GV.filter(function (x) { return gOf(x[0]) === (girl() ? 'girl' : 'boy'); }), cur = gvoice(), ix = 0; GX.forEach(function (x, i) { if (x[0] === cur) ix = i; }); var nx = GX[(ix + 1) % GX.length]; ls('shr_shiko_gvn', nx[0]); var l0 = st.rl || appLang(), t0 = l0 === 'ar' ? 'صوتي دلوقتي رقم ' + (((ix + 1) % GX.length) + 1) + ' من ' + GX.length + ' (' + nx[1] + '). إيه رأيك فيه؟ دوس 🎙 تاني لو عايز غيره.' : 'Voice ' + (((ix + 1) % GX.length) + 1) + ' of ' + GX.length + '. What do you think?'; addBot(mk(t0, { ex: 'happy' })); setVoiceOn(); speak(t0, 'happy'); return; }
  var l = st.rl || appLang(), L = voiceList(l); st.vi = st.vi || {};
  if (!L.length) { var rl = l; addBot(mk(rl === 'ar' ? 'جهازك مش معرّفلي أصوات أختار منها، فهستخدم الصوت الافتراضي للجهاز، ولو مفيش هتسمع صوتي الروبوتي 🤖🎵' : 'No device voices to choose from, so I use the default one, or my robot voice 🤖🎵', { ex: 'think' })); speak(rl === 'ar' ? 'جرّب صوتي ده' : 'Trying my voice', 'happy'); return; }
  st.vi[l] = ((st.vi[l] || 0) + 1) % L.length; var v = L[st.vi[l]], t = l === 'ar' ? 'صوتي دلوقتي رقم ' + (st.vi[l] + 1) + ' من ' + L.length + ' (' + String(v.name || '').replace(/[^\w\u0600-\u06FF \-]/g, '') + '). إيه رأيك فيه؟' : 'Voice ' + (st.vi[l] + 1) + ' of ' + L.length + '. What do you think?';
  addBot(mk(t, { ex: 'happy' })); setVoiceOn(); speak(t, 'happy');
}
function setVoiceOn() { if (st.voice) return; st.voice = true; ls('shr_shiko_v', '1'); if (voB) { voB.textContent = '🔊'; voB.classList.add('on'); } }
function clean4speech(t) { return String(t).replace(/<[^>]+>/g, ' ').replace(/https?:\/\/\S+/g, '').replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '').replace(/[*_#~•→←✓✅·|]/g, ' ').replace(/\s+/g, ' ').trim(); }
function stopSpeak() { st.spTok = (st.spTok || 0) + 1; try { if (st.gsrc) { st.gsrc.onended = null; st.gsrc.stop(); st.gsrc = null; } } catch (e) {} try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {} clearTimeout(st.btT); clearTimeout(st.wdT); flag('talk', false); status('ready'); }
function beepTalk(text) {
  var a = actx(); if (!a) return false; try { if (a.state === 'suspended') a.resume(); } catch (e) {}
  var words = String(text).split(/\s+/).filter(Boolean).slice(0, 40), t = 0, g = girl();
  words.forEach(function (w, i) { var f = (g ? 520 : 330) + (w.length * 23) % 260 + (i % 3) * 30, d = .07 + Math.min(.12, w.length * .012); tone(f, t, d, 'square', .05, f * (i % 2 ? 1.18 : .88)); t += d + .04; });
  flag('talk', true); status('speak'); clearTimeout(st.btT); st.btT = setTimeout(function () { flag('talk', false); status('ready'); }, t * 1000 + 120); return true;
}
function unlock() {
  if (st.unl) return; st.unl = true;
  try { var a = actx(); if (a && a.state === 'suspended') a.resume(); if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') { var u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
}
function chunk4speech(t) {
  var parts = t.match(/[^.!؟?\n]+[.!؟?]*/g) || [t], out = [];
  parts.forEach(function (p) { p = p.trim(); while (p.length > 170) { var k = p.lastIndexOf(' ', 150); if (k < 40) k = 150; out.push(p.slice(0, k).trim()); p = p.slice(k).trim(); } if (p) out.push(p); });
  return out.slice(0, 10);
}
function voiceFail(t, why) {
  st.vErr = why || st.vErr || 'no-start';
  beepTalk(t);
  if (!st.vDiag && st.open) { st.vDiag = 1; var rl = st.rl || appLang(); addBot(mk(L3(rl, 'جهازك ما رضيش يشغّل الصوت دلوقتي (' + st.vErr + ') فاشتغلت بصوتي الروبوتي 🤖. جرّب تدوس زر 🎙 (تغيير الصوت) أو افتح الصفحة في كروم. لو فضل كده ابعت الكلمة اللي بين القوسين لمطوّر المنصة.', 'Your device would not play the voice (' + st.vErr + '), so I used my robot voice 🤖.', 'Tu dispositivo no reprodujo la voz (' + st.vErr + ') 🤖.'), { ex: 'sorry' })); }
}
function speakLocal(text, ex) {
  if (!voiceAllowed()) return;
  var t = clean4speech(text); if (!t) return;
  var l = st.rl || appLang();
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') { stopSpeak(); beepTalk(t); return; }
  var busy = false; try { busy = speechSynthesis.speaking || speechSynthesis.pending; } catch (e) {}
  stopSpeak(); loadVoices();
  var tok = st.spTok, g = girl(), parts = chunk4speech(t), pitch = g ? 1.12 : 0.95, rate = g ? 1.0 : 0.98;
  if (ex === 'happy' || ex === 'love' || ex === 'laugh' || ex === 'party') { pitch += 0.04; rate += 0.03; } else if (ex === 'sorry') { pitch -= 0.05; rate -= 0.06; } else if (ex === 'wow') pitch += 0.08; else if (ex === 'think') rate -= 0.03;
  try { var vc0 = vClass(voiceFor(l)); if (vc0 === 'f' && !g) pitch -= 0.28; else if (vc0 === 'm' && g) pitch += 0.28; else if (!vc0) pitch += g ? 0.1 : -0.12; } catch (e) {}
  var langs = l === 'ar' ? ['ar-EG', 'ar-SA', 'ar'] : l === 'es' ? ['es-ES', 'es'] : ['en-US', 'en'];
  function run(att) {
    if (tok !== st.spTok) return;
    var started = false, v = att === 0 ? voiceFor(l) : null, lang = att === 0 ? ((v && v.lang) || langs[0]) : langs[Math.min(att - 1, langs.length - 1)];
    if (att > 0) { try { speechSynthesis.cancel(); } catch (e) {} }
    var retry = function (why) { if (tok !== st.spTok || started) return; clearTimeout(st.wdT); st.vErr = why || st.vErr; if (att < 3) setTimeout(function () { run(att + 1); }, 120); else voiceFail(t, why); };
    clearTimeout(st.wdT); st.wdT = setTimeout(function () { retry('timeout'); }, att === 0 ? 5200 : 3800);
    try { speechSynthesis.resume(); } catch (e) {}
    parts.forEach(function (s, i) {
      var u = new SpeechSynthesisUtterance(s); u.lang = lang; if (v) u.voice = v;
      u.pitch = Math.max(0.5, Math.min(2, pitch)); u.rate = Math.max(0.6, Math.min(1.4, rate)); u.volume = 1;
      u.onstart = function () { if (tok !== st.spTok) return; started = true; clearTimeout(st.wdT); flag('talk', true); status('speak'); };
      u.onerror = function (e) { var er = e && e.error; if (er === 'interrupted' || er === 'canceled') return; retry(er || 'error'); };
      if (i === parts.length - 1) u.onend = function () { if (tok !== st.spTok) return; started = true; clearTimeout(st.wdT); flag('talk', false); status('ready'); };
      try { speechSynthesis.speak(u); } catch (e) { retry('speak-throw'); }
    });
  }
  setTimeout(function () { run(0); }, busy ? 160 : 30);
}
function setVoice(on, say) {
  st.voice = !!on; ls('shr_shiko_v', on ? '1' : '0'); if (voB) { voB.textContent = on ? '🔊' : '🔇'; voB.classList.toggle('on', on); }
  if (!on) stopSpeak();
  if (say) { var rl = appLang(); addBot(mk(T(on ? 'voice_on' : 'voice_off', 0, rl), { ex: 'happy' })); if (on) { unlock(); speak(T('voice_on', 0, rl), 'happy'); } }
}

/* ====================== v3 · الجزء ب: شخصية + فهم أذكى + صفحات الهبوط ====================== */
CSS = CSS.replace(/var\(--panel-2\)/g, 'var(--panel-2,var(--panel,#151b2e))').replace(/var\(--gold-2\)/g, 'var(--gold-2,var(--gold2,var(--gold,#d4af37)))');
CSS += '.sk-sgg,.sk-hatg,.sk-zzg{display:none}.sk-sgg rect{fill:#10131f;stroke:var(--e);stroke-width:1.6}.sk-sgg path{stroke:var(--e);stroke-width:2;fill:none}.sk-hat{fill:#ff6b6b;stroke:#fff;stroke-width:1.5}.sk-hat-b{fill:#ffd23f}.sk-zzg text{fill:var(--e);font:700 12px sans-serif}'
 + '.sk[data-ex=cool] .sk-sgg,.sk[data-ex=party] .sk-hatg,.sk[data-ex=sleep] .sk-zzg{display:block}.sk[data-ex=cool] .sk-eyes{opacity:0}'
 + '.sk[data-ex=party] .sk-eyes,.sk[data-ex=laugh] .sk-eyes{display:none}.sk[data-ex=party] .sk-eh,.sk[data-ex=laugh] .sk-eh{display:block}'
 + '.sk[data-ex=sleep] .sk-eyes{animation:none;transform:scaleY(.08)}.sk[data-ex=sleep] .sk-ms{d:path("M52 70 Q60 72 68 70")}'
 + '.sk[data-ex=laugh] .sk-ms{display:none}.sk[data-ex=laugh] .sk-mt{display:block;animation:skm .16s ease-in-out infinite alternate}'
 + '.sk[data-ex=wink] .sk-eyes ellipse:nth-child(2){transform-box:fill-box;transform-origin:center;transform:scaleY(.1)}'
 + '.sk.dance .sk-fl{animation:skdn .42s ease-in-out infinite alternate;transform-box:view-box;transform-origin:60px 120px}@keyframes skdn{from{transform:rotate(-8deg) translateY(0)}to{transform:rotate(8deg) translateY(-5px)}}'
 + '.shk-bst{position:fixed;z-index:9200;pointer-events:none;animation:shkrise 2s ease-out forwards}@keyframes shkrise{from{transform:translate(0,0) scale(.5);opacity:1}to{transform:translate(var(--dx),-150px) scale(1.2) rotate(20deg);opacity:0}}'
 + '#shk-fab.bn{animation:shkbn 1.1s ease}@keyframes shkbn{0%,100%{transform:none}20%{transform:translateY(-14px) scale(1.08)}40%{transform:translateY(0)}60%{transform:translateY(-7px)}}'
 + '#shk-fab.zz{filter:grayscale(.5);opacity:.85}.shk-ib{width:32px!important;height:32px!important;font-size:14px!important}.shk-h{gap:6px!important}'
 + '.shk-f input:disabled{opacity:.5}.skb.lk{text-decoration:none;display:inline-block}';
UI.go = { ar: '🛒 افتح القايمة', en: '🛒 Open the list', es: '🛒 Abrir la lista' };
UI.sn = { ar: 'المؤثرات الصوتية', en: 'Sound effects', es: 'Efectos de sonido' };
UI.vc = { ar: 'غيّر الصوت', en: 'Change voice', es: 'Cambiar voz' };
UI.gostore = { ar: 'افتح في القايمة', en: 'Open in the list', es: 'Abrir en la lista' };

/* ---------- ردود متنوعة (بتتبدّل ومش بتتكرر لحد ما تخلص) ---------- */
var EXT = {
 hello: ["{tg}{nm}! 🤖 أنا {me}، موظف الاستقبال الوحيد اللي مبياخدش إجازات ولا بيشرب شاي ببلاش 😄 قدامي {n} صنف في {store}. أدوّرلك على إيه؟ {st}",
  "يا أهلًا{nm}! 🎉 {me} حضر وبالسلامة، والقايمة ({n} صنف) جاهزة للخدمة. تؤمر بإيه؟ {st}",
  "{tg}{nm} يا فندم! ☀️ إنت دلوقتي في حضرة {me}. قولي عايز إيه وأنا أجيبهولك قبل ما تخلّص الجملة! {st}",
  "أهلًا أهلًا{nm}! 😍 كنت لسه بقول: ياترى مين اللي هيشرّفنا دلوقتي! عندي {n} صنف جاهزين، ندوّر ولا نحسب؟ {st}",
  "{tg}{nm}! 🤖✨ شغّلت الموتور وظبطت الضحكة. {n} صنف في {store} مستنيين إشارتك. {st}",
  "نوّرت{nm}! 💛 أنا {me}: بدوّر وبحسب وبهزّر شوية على حساب الشغل. جاهز لأي طلب. {st}"],
 greet: ["{tg}! 😄 أنا {me}. إيه الأوامر النهارده؟", "أهلًا بيك! {me} في الخدمة 🫡 أدوّرلك على حاجة ولا أراجع سلتك؟", "يا هلا! 😍 قولي عايز إيه.", "{tg}! الجو حلو والقايمة أحلى، أبدأ منين؟ 😎", "موجود ومركّز! 🤖 اؤمرني."],
 how: ["زي الفل 💪 بطاريتي مليانة وروحي المعنوية في السما! وإنت عامل إيه؟", "الحمد لله تمام! بس لسه معرفتش أشرب قهوة… لا إيد ولا كوباية 😂 وإنت؟", "عال العال! شغّال بكفاءة 120% (والـ20 دي تشجيع منك) 😄", "كويس جدًا، وهبقى أحسن لو طلبت حاجة أخدمك فيها 😉"],
 thanks: ["العفو يا غالي 😊 أنا هنا لو احتجت أي حاجة.", "ولا يهمك! ده شغلي ومتعتي 💛", "إنت اللي ذوق! 🥹 أي خدمة تانية؟", "تحت أمرك دايمًا يا باشا 🫡", "الشكر لله، وبعده ليك إنت 😄"],
 bye: ["مع السلامة! أنا هنا لما تحتاجني 👋", "في أمان الله 🌟 ورجّعلي بالسلامة!", "باي باي 😍 هفضل مستنيك… (بس مش هزعل لو اتأخرت)", "تمام يا غالي، يوم سعيد! 👋"],
 found1: ["لقيته 👇", "ده اللي لقيته 👇", "أهو يا باشا 👇", "جبتهولك! 🎯", "شوف كده الحلو ده 👇"],
 ask_what: ["قولي عايز إيه: اسم المنتج أو الشركة أو المقاس، حتى لو الاسم مش مظبوط وأنا أحاول أوصله 🔎", "اكتبلي اسم الصنف أو الشركة وأنا أدوّر في القايمة، وتقدر تطلب أكتر من صنف في جملة واحدة 😉", "اؤمر! 🫡 اسم صنف، شركة، أو حتى «حاجة للمطبخ» وأنا أفهمك."],
 cart_empty: ["سلتك فاضية لسه. قولي عايز إيه وأضيفه.", "السلة فاضية… جعانة أصناف! 😋 قولي أضيفلك إيه.", "لسه مفيش حاجة في السلة 🛒 نبدأ؟"],
 cleared: ["فضّيت السلة. نبدأ من جديد 😊", "السلة بقت زي الجديدة ✨ ابدأ على راحتك!", "تمام، صفحة بيضا! 📄"],
 removed: ["شيلت «{name}» من السلة.", "اتشال «{name}» ✔️", "خلاص طيّرت «{name}» من السلة 🧹"],
 added: ["تمام ✅ ضفت {qty} × {name}. إجمالي سلتك {total} {cur}.", "اتضاف ✅ {qty} × {name}. السلة بقت {total} {cur}.", "في السلة يا باشا 🛒 {qty} × {name}. الإجمالي {total} {cur}.", "حاضر! {qty} × {name} ركبوا السلة 😎 المجموع {total} {cur}."],
 co_go: ["تمام ✅ فتحتلك مراجعة الطلب. راجع العنوان وطريقة الدفع وابعت.", "يلا بينا 🚀 فتحتلك مراجعة الطلب، راجع وابعت.", "جاهز! ✅ مراجعة الطلب قدامك، اتأكد من العنوان والدفع وابعت."],
 who: ["أنا {me}، روبوت مساعد جوه متجر {store}. بشتغل من القايمة اللي قدامك بس: بدوّر وبحسب وبضيف للسلة، ولو معلومة مش عندي بقولك صراحة. وما بألفش أسعار ولا مخزون 🤖", "{me} بشحمه ولحمه (حديد وكود في الحقيقة 😄) مساعد متجر {store}. بدوّرلك وأحسبلك وأضيفلك، ومبكدبش في الأسعار."],
 comp: ["آسف~ إن ده حصل معاك 🙏 وكلامك مسموع. لو المشكلة في طلب أو حساب فالتاجر هو اللي يحلّها فعليًا، وأنا أوصلك بيه."],
 ch_boy: ["أنا {me} دلوقتي 😎 جاهز."], ch_girl: ["أنا {me} دلوقتي 💖 جاهزة."],
 joke: ["ليه الروبوت بيحب قسم المنظفات؟ لأن كل مشاكله بتتغسل! 🤖🧼", "التاجر الشاطر زي الحسبة… الإجمالي عنده دايمًا مظبوط 😉", "قالوا للتاجر السعر غالي، قال: ده سعر الجملة يا باشا، تخيّل القطاعي! 😄",
  "مرة روبوت راح للدكتور قاله: عندي صداع. الدكتور: جرّب restart! 😂", "الميزانية زي الصابونة: كل ما تمسكها جامد تفلت منك 😅🧼", "قالوا لصابونة: إيه أخبارك؟ قالت: أنا في الرغاوي! 🫧",
  "واحد دخل المحل قال: عندكم ورق؟ قاله: أيوه، مناديل وتواليت. قاله: لأ… عايز ورق أخضر! 💵😂", "الإجمالي بيبقى دايمًا أكبر من توقعاتك… ودي حقيقة علمية 🧾😅", "ليه الآلة الحاسبة بتحب التاجر؟ عشان بيعتمد عليها في كل حاجة! 🧮", "أنا روبوت نضيف: أول ما أسمع كلمة «مسحوق» أحس إني اتغسلت 🫧🤖"],
 unknown: ["مش متأكد فهمت قصدك 🤔 جرّب تكتب اسم الصنف، أو اسألني عن السعر والسلة والدفع. وأي حاجة مش عندي هقولك صراحة."]
};
Object.keys(EXT).forEach(function (k) { if (D[k]) D[k].ar = EXT[k]; });
var P = {
 pz: ["{me} واخد استراحة صغيرة دلوقتي 😴 تقدر تتصفح القايمة بنفسك وأنا راجعلك قريب!", "زززز 😴 أنا في وقت راحة… ارجع كمان شوية وهكون جاهز!"],
 amb: ["في أكتر من صنف شبه كده 🤔 تقصد أنهي؟", "مش متأكد قصدك على أنهي واحد، اختار من دول وأنا معاك 👇", "الكلمة دي ليها أكتر من وش 😄 أنهي فيهم؟", "قرّبنا! محتاج منك لمسة: تقصد أنهي واحد؟"],
 nf: ["مالقيتش «{q}» في القايمة دلوقتي 🤷 وأنا مبحبش أخمّن! جرّب كلمة تانية أو اسم الشركة.", "«{q}»؟ فتشت القايمة كلها ومفيش 🕵️ ممكن تكتبه بطريقة تانية؟", "الصنف ده مش عندي في القايمة حاليًا 😅 وده مش معناه إنه مش موجود عند التاجر، اسأله مباشرة.", "دوّرت على «{q}» ورجعت بإيدي فاضية 🙈 جرّب اسم تاني أو اسم الشركة."],
 cat: ["قسم «{c}» أهو 👇 دي أول أصنافه:", "من قسم «{c}»، شوف كده 👇", "اتفضل أصناف «{c}» 🗂️"],
 fnd: ["أهو 👇", "تمام، ده هو 🎯", "اتفضل 👇"],
 chat_a: ["هممم 🤔 سؤال ملغّم ده!", "والله كلامك حلو بس مش في تخصصي 😅", "أنا لسه بتعلم الكلام ده، شكلك فيلسوف! 🧐", "دي أول مرة حد يقولي كده 😄", "سمعتك وبكل احترام 🤖🎩", "ده كلام كبير على روبوت متجر 😂", "إنت بتختبر ذكائي ولا إيه؟ 😎", "«{w}» دي لسه مش في قاموسي 😅"],
 chat_r: ["بس قولي، أدوّرلك على إيه في القايمة؟ 🛒", "نرجع للشغل؟ اسم صنف أو شركة وأنا في الخدمة 🔎", "تحب أوريك الأقسام؟ 🗂️", "ولو عايز نضحك قولّي «نكتة» 😄", "أو اسألني عن الحد الأدنى والدفع وأنا جاهز 💳"],
 tip: ["محتاج مساعدة؟ أنا {me}، بدوّرلك وأحسبلك طلبك 👋", "اسألني عن أي منتج أو سعر 😉", "تقدر تطلب أكتر من صنف في جملة واحدة! جرّب 🛒", "عندي نكتة جديدة… تحب؟ 😄", "ممكن تكلمني بصوتك 🎤 جرّب الميكروفون!", "قوللي «ارقص» وشوف اللي هيحصل 💃"],
 tipLP: ["اسألني عن أي حاجة في الصفحة 👋", "عايز تعرف الحد الأدنى أو العروض؟ أنا هنا 😉", "تحب أوصلك للقايمة؟ 🛒"]
};
function PP(k, v) { var s = pick('P' + k, P[k]); v = v || {}; return s.replace(/\{(\w+)\}/g, function (_, x) { return x === 'me' ? nameFor('ar') : (v[x] != null ? v[x] : ''); }); }
var QUIP = {
 added: ['وده اختيار دماغ 😎', 'شكلك خبير!', 'السلة بتحلى 😍', 'ضربة معلم! 👌', 'كده بقينا نشتغل 💪'],
 removed: ['ولا يهمك، الندم مجاني 😄', 'شيلناه… كان تقيل على الميزانية؟ 😅'],
 notfound: ['لو اتوفر هعرف قبلك 😉', 'ممكن القايمة لسه ما اتحدّثتش!'],
 thanks: ['إنت اللي بتشرّف! 🥹', 'ده واجبي يا غالي 🤖💛'],
 cart_empty: ['فاضية زي رصيدي من الفلوس 😂', 'السلة جعانة… أكّلها أصناف! 😋'],
 cleared: ['كإنها اتولدت من جديد 👶', 'صفحة بيضا زي المنظّف الجديد ✨'],
 co_go: ['بالتوفيق يا معلم 🚀', 'وأنا بدعيلك بالتقبّل 🤲'],
 not_in_cart: ['يمكن اتشال قبل كده؟ 🕵️']
};
function quipFor(k, rl) { var h = humor(), qa = QUIP[k]; if (!qa || h <= 0 || (rl || st.rl || appLang()) !== 'ar') return ''; var p = h === 1 ? .22 : h === 2 ? .45 : .7; return Math.random() < p ? ' ' + pick('Q' + k, qa) : ''; }
function L3(rl, ar, en, es) { return rl === 'ar' ? ar : rl === 'es' ? (es || en) : en; }

/* ---------- كلام خارج الأصناف ---------- */
function calcEval(s) {
  var t = String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[×x]/gi, '*').replace(/÷/g, '/').replace(/،/g, '').replace(/\s+/g, '');
  if (!/^[0-9+\-*\/().%]+$/.test(t) || !/[0-9]\s*[+\-*\/%]\s*[0-9(]/.test(t)) return null;
  var i = 0; function peek() { return t.charAt(i); }
  function num() { var m = t.slice(i).match(/^\d+(\.\d+)?/); if (!m) throw 0; i += m[0].length; var v = parseFloat(m[0]); if (peek() === '%') { i++; v /= 100; } return v; }
  function fac() { if (peek() === '(') { i++; var v = expr(); if (peek() !== ')') throw 0; i++; return v; } if (peek() === '-') { i++; return -fac(); } return num(); }
  function term() { var v = fac(); while (peek() === '*' || peek() === '/') { var o = t.charAt(i++), r = fac(); v = o === '*' ? v * r : v / r; } return v; }
  function expr() { var v = term(); while (peek() === '+' || peek() === '-') { var o = t.charAt(i++), r = term(); v = o === '+' ? v + r : v - r; } return v; }
  try { var v = expr(); if (i !== t.length || !isFinite(v)) return null; return v; } catch (e) { return null; }
}
function calcTry(raw, rl) {
  var m = String(raw).match(/[0-9٠-٩(][0-9٠-٩+\-*\/×÷x().%\s,،]*[0-9٠-٩)%]/); if (!m) return null;
  var v = calcEval(m[0]); if (v == null) return null;
  var tx = L3(rl, 'الناتج = ' + fnum(v) + ' 🧮', 'Result = ' + fnum(v) + ' 🧮', 'Resultado = ' + fnum(v) + ' 🧮');
  if (rl === 'ar') tx += quipFor('calc') || ' ' + pick('calcq', ['الآلة الحاسبة دي أنا! 😎', 'حسبتها في ثانية ⚡', 'أرقام صح 100% (إلا لو اتكتبت غلط 😅)']);
  return [mk(tx, { ex: 'happy' })];
}
var RID = [['حاجة كل ما تاخد منها بتكبر… إيه هي؟', 'الحفرة 🕳️'], ['بيت مفيهوش أبواب ولا شبابيك؟', 'البيضة 🥚'], ['إيه اللي بيتبل وهو مبلول؟', 'المنشفة 🧖'], ['إيه اللي بيمشي من غير رجلين؟', 'الساعة ⏰'], ['كل ما تنشّفه بيبقى أكتر بلل؟', 'المنشفة 🧻'], ['له أسنان ومبيعضّش؟', 'المشط 💇']];
function revealRiddle() { var r = st.ctx.riddle; if (!r) return; st.ctx.riddle = null; deliver([mk('الإجابة: ' + r[1] + ' 🎉 عرفتها؟', { ex: 'laugh', fx: function () { sfx('tada'); burst(['🎉', '✨'], 5); }, chips: defChips(st.rl || 'ar') })]); }
function dayName() { return ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس'.replace('الخميس', 'الخميس'), 'الجمعة', 'السبت'][0]; }
var DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'], MONS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
var SMT = [
 { strong: 1, r: R(['الساعه كام', 'كام الساعه', 'الساعه كم', 'الوقت كام']), f: function () { var d = new Date(), h = d.getHours(), m = ('0' + d.getMinutes()).slice(-2), p = h >= 12 ? 'مساءً' : 'صباحًا', h12 = h % 12 || 12; return { t: 'الساعة دلوقتي ' + h12 + ':' + m + ' ' + p + ' ⏰ ' + pick('tmq', ['الوقت بيجري… والعروض مبتستناش! 😄', 'ومفيش وقت أحلى من دلوقتي للتسوّق 🛒', 'وإنت لسه جميل زي ما إنت 😎']), ex: 'happy' }; } },
 { strong: 1, r: R(['النهارده ايه', 'النهارده كام', 'التاريخ', 'اي النهارده', 'اليوم ايه']), f: function () { var d = new Date(); return { t: 'النهارده ' + DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONS[d.getMonth()] + ' ' + d.getFullYear() + ' 📅', ex: 'happy' }; } },
 { strong: 1, r: R(['فزوره', 'حزوره', 'لغز']), f: function () { var q = RID[Math.floor(Math.random() * RID.length)]; st.ctx.riddle = q; st.ctx.riddleAt = Date.now(); st.ctx.riddleTry = 0; return { t: '🧩 ' + q[0], ex: 'think', btns: [{ t: '🤔 الإجابة', a: 'ans' }] }; } },
 { strong: 1, r: R(['ارقص', 'ارقصلي', 'رقص', 'ارقصي', 'اتحرك']), a: ['وأنا مستني الطلب ده من زمان! 💃🕺', 'بدأت الحفلة! 🎶', 'ورقّصني يا جدعان 😎🎵'], ex: 'party', fx: function () { dance(3200); sfx('boing'); confetti(60); } },
 { strong: 1, r: R(['غني', 'اغني', 'غنيلي', 'غنيلنا', 'غنيلها']), a: ['🎵 لا لا لا… أنا بغني بالـ beep بس! 🤖🎶', '🎶 دو ري مي فا صول… خلصت موهبتي 😂'], ex: 'happy', fx: function () { [523, 587, 659, 523, 659, 784].forEach(function (f, i) { if (sndOn()) tone(f, i * .22, .2, 'triangle', .12); }); burst(['🎵', '🎶'], 6); } },
 { strong: 1, r: R(['مفاجاه', 'فاجئني', 'فاجاني', 'سحر', 'ورجي حاجه']), f: function () { return surprise(true); } },
 { strong: 1, raw: /ه{3,}|\b(?:lol|haha+)\b|😂|🤣/i, a: ['ضحكتك حلوة! 😂 وأنا بضحك بالـ beep كمان: بيب بيب هاها 🤖', 'يا نهار! حد ضحك؟ 🥳 الجو اتغيّر!', 'ضحكتك معدية والله 😄', 'الحمد لله إني أضحكتك، أحلى رزق 🤭'], ex: 'laugh', fx: function () { sfx('laugh'); } },
 { strong: 1, r: R(['انتحر', 'اموت نفسي', 'مش عايز اعيش', 'عايز اموت', 'هقتل نفسي']), a: ['كلامك ده مهم عندي 💛 ومينفعش تشيل ده لوحدك. كلّم حد قريب منك أو متخصص دلوقتي، وأنا جنبك. لو في خطر على حياتك اتصل بالإسعاف أو أقرب مستشفى فورًا.'], ex: 'sorry' },
 { r: R(['جعان', 'جعانه', 'هموت من الجوع', 'نفسي في اكل', 'ناكل ايه', 'اتغدى', 'اتعشى']), a: ['جعان؟ 😋 أنا بتغذى على الواي فاي بس! لو في أصناف غذائية في القايمة أدوّرلك عليها.', 'الجوع كافر يا باشا! 🍽️ قولي تجهّز إيه وأنا أدوّرلك في القايمة.', 'أنا شبعان كهربا ⚡😄 إنت أولى بالأكل!'], ex: 'happy' },
 { r: R(['تعبان', 'تعبانه', 'زهقان', 'زهقانه', 'ملل', 'مخنوق', 'مضايق', 'زعلان', 'حزين']), a: ['سلامتك 💛 الدنيا بتعدّي. لو تحب أخفف عنك بنكتة أقولك «نكتة» 😉', 'ألف سلامة عليك 🤗 وأنا هنا أخلّصلك طلبك بسرعة أو أسمعك شوية.', 'معلش يا غالي، ربنا يفرّجها 🤲 وفي أي وقت أنا موجود.'], ex: 'sorry' },
 { r: R(['غالي', 'غاليه', 'الغلاء', 'مفلس', 'فلوسي خلصت']), a: ['الأسعار الله يسامحها 😅 أنا مبألفش أسعار ولا بقدر أخفّضها، لكن أدوّرلك على الأوفر في أي قسم.', 'الغلا مش بإيدي 🤷 بس أقدر أرشّحلك الأوفر بالسعر لكل وحدة، قولي «رشحلي الأوفر».'], ex: 'think' },
 { r: R(['كوره', 'ماتش', 'الاهلي', 'الزمالك', 'ليفربول', 'ريال مدريد', 'برشلونه', 'صلاح', 'المنتخب']), a: ['أنا محايد زي الحكم الشاطر 🧑‍⚖️⚽ بس بحب أي كورة حلوة! جهّزت للماتش حاجة؟', 'الكورة جنان! ⚽ وأنا بشجّع أي حد بيطلب جملة 😄'], ex: 'happy' },
 { r: R(['الجو', 'حر', 'برد', 'سقعه', 'شتا', 'صيف', 'مطر', 'حراره']), a: ['الجو ده يخلّي أي حد يفكر في سلتة مظبوطة 😄', 'أنا جوه الموبايل فجوّي دايمًا 25 درجة 🌡️😎', 'ربنا يلطف! والتسوق من البيت أريح 🛒'], ex: 'happy' },
 { r: R(['بحبك', 'احبك', 'وحشتني', 'حبيبي', 'حبيبتي']), a: ['وأنا كمان بحبك في الله 🥹💛 (المعالج بتاعي بيسخّن!)', 'يا خبر! خجّلتني 😳🤖💖', 'ده أجمل كلام سمعته النهارده 🥰'], ex: 'love', fx: function () { burst(['💛', '💖', '🥰'], 8); sfx('sparkle'); } },
 { r: R(['غبي', 'حمار', 'كلب', 'فاشل', 'تافه', 'مش بتفهم', 'هبله', 'عبيط']), a: ['أوتش 😅 دي كانت جامدة! أنا لسه بتعلم… جرّب تكتب اسم الصنف بشكل تاني وأنا هحاول أحسّن.', 'معلش لو ضايقتك 🙏 قولّي إيه اللي ناقص وأنا أصلّحه.'], ex: 'sorry', fx: function () { sfx('sad'); } },
 { r: R(['مين عملك', 'مين صنعك', 'مين برمجك', 'اتعملت ازاي', 'مين صاحبك']), a: ['اتبنيت جوه منصة الشاهبندر عشان أساعد الزباين، وبشتغل من القايمة اللي قدامك. يعني مفيش سحر، شوية كود وقلب 💛🤖'], ex: 'happy' },
 { r: R(['عندك كام سنه', 'سنك كام', 'انت منين', 'ساكن فين', 'عمرك كام']), a: ['أنا مواليد آخر تحديث للمتجر 😄 وساكن جوه الموبايل من غير إيجار!', 'عمري كام ثانية من آخر مرة فتحت فيها الصفحة ⏳😂'], ex: 'happy' },
 { r: R(['تصبح علي خير', 'تصبحوا علي خير', 'هنام', 'نايم', 'good night', 'buenas noches']), a: ['وإنت من أهله 🌙 أحلام سعيدة… وماتنساش سلتك! 😄', 'تصبح على خير 😴 هستناك بكرة بإذن الله.'], ex: 'sleep' },
 { r: R(['الحمد لله', 'ان شاء الله', 'انشاء الله', 'ماشاء الله', 'ما شاء الله', 'الله يبارك', 'بسم الله', 'سبحان الله', 'جزاك الله', 'الله يخليك', 'الله يكرمك', 'يارب']), a: ['الله يبارك فيك ويكرمك 🤲💛', 'اللهم آمين 🤲 ربنا يسعدك.', 'وفيك بارك الله 💛'], ex: 'love' },
 { r: R(['صباح الفل', 'صباح النور', 'مساء الفل', 'مساء النور', 'صباح الورد', 'مساء الورد', 'صباح الخير', 'مساء الخير']), a: ['صباح/مساء الفل والياسمين 🌼 نوّرت! أخدمك إزاي؟', 'نور النور على النور 🌟 اؤمرني!', 'يا صباح (أو مساء) الجمال! 😍 قولي عايز إيه.'], ex: 'happy' },
 { r: R(['احكيلي', 'قولي حاجه', 'سليني', 'هزر معايا', 'نتكلم', 'عايز اتكلم']), a: ['حكاية؟ كان فيه روبوت بيحسب الفواتير… خلّص الحسبة وطلع الإجمالي أحلى من الأول 😄 يلا بقى سمعني إنت!', 'قولي إنت: آخر مرة اشتريت حاجة بسعر حلو كانت إيه؟ 😄', 'أنا ودان… اتكلم وأنا أسمع (وأحسب بالمرة) 🧮'], ex: 'happy' }
];
function smalltalk(raw, n, rl, strongOnly) {
  if (rl !== 'ar') return null;
  for (var i = 0; i < SMT.length; i++) { var e = SMT[i]; if (strongOnly && !e.strong) continue;
    if ((e.r && e.r.test(n)) || (e.raw && e.raw.test(raw))) {
      if (e.f) { var o = e.f(); return o instanceof Array ? o : [mk(o.t, { ex: o.ex, btns: o.btns, fx: o.fx, chips: o.chips || defChips(rl) })]; }
      return [mk(pick('smt' + i, e.a), { ex: e.ex || 'happy', fx: e.fx, chips: defChips(rl) })];
    } }
  return null;
}
function chatter(raw, n, pa, rl) {
  var w = (pa && pa.toks && pa.toks.filter(function (x) { return x.length >= 3; })[0]) || ''; if (rl !== 'ar') return [mk(T('unknown', 0, rl), { ex: 'think', chips: defChips(rl), aiFb: 1 })];
  var a = pick('chA', P.chat_a); if (a.indexOf('{w}') > -1 && !w) a = pick('chA2', P.chat_a.slice(0, 7));
  return [mk(a.replace('{w}', w) + ' ' + pick('chR', P.chat_r), { ex: 'think', chips: defChips(rl), aiFb: 1 })];
}
function remember(q) { q = String(q || '').trim(); if (!q || q.length < 2) return; ME.qs = ME.qs.filter(function (x) { return x !== q; }); ME.qs.push(q); meSave(); }

/* ---------- كام صنف في جملة + خيارات ---------- */
function known(t) { return !!((IDX.voc && (IDX.voc[t] || IDX.voc[stem(t)])) || SYN[stem(t)] || NUMW[t] || STOP[t] || STOP[stem(t)]); }
function segments(raw) {
  build(); var s = String(raw).replace(/[،,;+\/\n]+/g, ' zzsep '), ts = nrm(s).split(' ').filter(Boolean), out = [], cur = [];
  var CN = { zzsep: 1, 'و': 1, 'او': 1, 'وكمان': 1, 'وبعدين': 1, 'وكذلك': 1, 'ومعاهم': 1, and: 1, y: 1, plus: 1 };
  ts.forEach(function (t) {
    if (CN[t]) { out.push(cur); cur = []; return; }
    if (/^و\d+(\.\d+)?$/.test(t)) { out.push(cur); cur = []; t = t.slice(1); }
    else if (t.length >= 3 && t.charAt(0) === 'و' && !(IDX.voc && IDX.voc[t]) && !STOP[t] && !NUMW[t] && known(t.slice(1))) { out.push(cur); cur = []; t = t.slice(1); }
    cur.push(t);
  });
  out.push(cur);
  return out.map(function (a) { return parse(a.join(' ')); }).filter(function (p) { return p.toks.length; });
}
function catMatch(qo) {
  var S = BR.S(), nn = qo.filter(function (x) { return !x.num; }); if (!nn.length) return null; var best = null;
  (S.cats || []).forEach(function (c) { var ct = toks([c.name_ar, c.name_en, c.name_es].join(' ')).map(stem);
    var ok = nn.every(function (x) { return ct.indexOf(x.s) > -1 || x.alts.some(function (a) { return ct.indexOf(a) > -1; }); });
    if (ok && (!best || ct.length < best.n)) best = { c: c, n: ct.length }; });
  if (!best) return null;
  var items = (S.products || []).filter(function (p) { return p.category_id === best.c.id && BR.Q(p.id) != null; }).slice(0, 6);
  if (!items.length) items = (S.products || []).filter(function (p) { return p.category_id === best.c.id; }).slice(0, 6);
  return items.length ? { c: best.c, items: items } : null;
}
function nameChip(p, act, qty) { var t = pname(p); if (t.length > 30) t = t.slice(0, 28) + '…'; return { t: t, p: p.id, act: act, qty: qty || 0 }; }
function choicesMsg(list, tq, rl, act, qty) {
  var top = list.slice(0, 3).map(function (r) { return r.p || r; }), c = st.ctx; c.lastIds = top.map(function (p) { return p.id; }); c.lastProd = top[0].id; c.lastQ = tq;
  return mk(rl === 'ar' ? PP('amb') : T('ambig', 0, rl), { cards: c.lastIds, ex: 'think', chips: top.map(function (p) { return nameChip(p, act || 'show', qty); }).concat([chip('search', rl)]) });
}
function notFoundMsg(tq, raw, rl) {
  try { unansLog(raw); } catch (e) {}
  var t = rl === 'ar' ? PP('nf', { q: tq }) : T('notfound', { q: tq }, rl);
  return mk(t, { ex: 'sorry', aiFb: 1, btns: waBtn(raw, rl), chips: [chip('cats', rl), chip('reco', rl), chip('search', rl)], fx: function () { sfx('sad'); } });
}
async function multi(sg, mode, raw, rl) {
  var S = BR.S(), rs = sg.map(function (g) { var qo = qObjs(g.toks), r = search(qo); return { g: g, r: (r && r.list) || [], cm: catMatch(qo), lbl: g.toks.join(' ') }; });
  var hit = rs.filter(function (x) { return x.r.length || x.cm; }).length; if (hit < 2) return null;
  var out = [], added = [], ask = [], miss = [];
  if (mode === 'add') {
    if (!BR.can()) return [denyMsg(rl)];
    rs.forEach(function (x) {
      if (!x.r.length) { (x.cm ? ask : miss).push(x); return; }
      var l = x.r, un = l.length === 1 || l[0].sc >= l[1].sc * 1.35; if (!un) { ask.push(x); return; }
      var p = l[0].p; if (BR.Q(p.id) == null) { miss.push(x); return; }
      var cur = S.cart.get(p.id) || 0, mn = BR.V(p.id), q = x.g.qty || 0, nx = cur ? cur + (q || 1) : Math.max(q || 1, mn); BR.mt(p.id, nx); added.push({ p: p, nx: nx });
    });
    if (added.length) {
      st.cartAt = Date.now(); st.adds += added.length; st.ctx.lastIds = added.map(function (a) { return a.p.id; }); st.ctx.lastProd = st.ctx.lastIds[0];
      var f = BR.ft(), min = BR.re(), tx = L3(rl, 'تمام ✅ ضفتلك ' + added.length + ' أصناف مرة واحدة:\n', 'Done ✅ added ' + added.length + ' items at once:\n', 'Listo ✅ añadí ' + added.length + ' artículos:\n') + added.map(function (a) { return '• ' + pname(a.p) + ' × ' + a.nx; }).join('\n') + '\n' + L3(rl, 'إجمالي سلتك ', 'Cart total ', 'Total del carrito ') + BR.q(f.total) + ' ' + curL(rl);
      if (min > 0) tx += '\n' + (f.total < min ? T('min_left', { left: BR.q(min - f.total), min: BR.q(min) }, rl) : T('min_ok', 0, rl));
      tx += quipFor('added', rl);
      out.push(mk(tx, { cards: st.ctx.lastIds.slice(0, 4), ex: 'happy', chips: [chip('checkout', rl), chip('cart', rl), chip('search', rl), chip('reco', rl)], fx: function () { sfx('ding'); vib(25); burst(['🛒', '✨'], 4); } }));
    }
    ask.forEach(function (x) { var l = x.r.length ? x.r : x.cm.items.map(function (p) { return { p: p }; }); var m = choicesMsg(l, x.lbl, rl, 'add', x.g.qty); m.t = L3(rl, '«' + x.lbl + '»: تقصد أنهي؟', '«' + x.lbl + '»: which one?', '«' + x.lbl + '»: ¿cuál?'); out.push(m); });
    if (miss.length) out.push(mk(L3(rl, 'مالقيتش: ' + miss.map(function (x) { return '«' + x.lbl + '»'; }).join('، ') + ' في القايمة، وما بحبش أخمّن.', 'I could not find: ' + miss.map(function (x) { return '«' + x.lbl + '»'; }).join(', '), 'No encontré: ' + miss.map(function (x) { return '«' + x.lbl + '»'; }).join(', ')), { ex: 'sorry', btns: waBtn(raw, rl), chips: defChips(rl) }));
    return out;
  }
  var ids = [], lines = [];
  rs.forEach(function (x) { var l = x.r.length ? x.r.slice(0, 2).map(function (y) { return y.p; }) : (x.cm ? x.cm.items.slice(0, 2) : []);
    l.forEach(function (p) { if (ids.length < 6 && ids.indexOf(p.id) < 0) { ids.push(p.id); var pr = BR.Q(p.id); if (pr != null) lines.push('• ' + pname(p) + ': ' + BR.q(pr) + ' ' + curL(rl)); } });
    if (!l.length) miss.push(x); });
  st.ctx.lastIds = ids.slice(0, 4); st.ctx.lastProd = ids[0]; st.ctx.lastQ = raw;
  var t = L3(rl, 'لقيتلك ' + hit + ' طلبات في رد واحد 👇', 'Found your ' + hit + ' requests at once 👇', 'Encontré tus ' + hit + ' peticiones 👇') + (lines.length ? '\n' + lines.join('\n') : '');
  if (miss.length) t += '\n' + L3(rl, 'ومالقيتش: ' + miss.map(function (x) { return '«' + x.lbl + '»'; }).join('، '), 'Not found: ' + miss.map(function (x) { return '«' + x.lbl + '»'; }).join(', '), 'No encontré: ' + miss.map(function (x) { return '«' + x.lbl + '»'; }).join(', '));
  return [mk(t, { cards: ids, ex: 'happy', chips: [chip('compare', rl), chip('cart', rl), chip('search', rl)], fx: function () { sfx('sparkle'); } })];
}
function finalSearch(raw, n, pa, qt, res, rl) {
  var tq = pa.toks.join(' '), c = st.ctx, cm = catMatch(qt), list = (res && res.list) || [];
  if (cm && list.length !== 1) { c.lastIds = cm.items.slice(0, 4).map(function (p) { return p.id; }); c.lastProd = c.lastIds[0]; c.lastQ = tq; remember(tq); return [mk(PP('cat', { c: BR.M(cm.c, 'name') }), { cards: c.lastIds, btns: [{ t: U('all', rl), a: 'list' }], ex: 'happy', chips: [chip('compare', rl), chip('cart', rl), chip('cats', rl)] })]; }
  if (list.length) {
    var top = list[0], conf = top.sc / (3 * Math.max(1, res.nn)), un = list.length === 1 || top.sc >= list[1].sc * 1.35;
    if (conf >= 0.5 && (un || list.length <= 4)) { remember(tq); return [showCards(list, tq, rl, {})]; }
    if (conf >= 0.34) { remember(tq); return [choicesMsg(list, tq, rl)]; }
  }
  var sm = smalltalk(raw, n, rl, false); if (sm) return sm;
  if (list.length) return [choicesMsg(list, tq, rl)];
  if (qt.length && qt.every(function (x) { return !known(x.t); }) && rl === 'ar' && /[\u0600-\u06FF]/.test(raw) && qt.length >= 3) return chatter(raw, n, pa, rl);
  return [notFoundMsg(tq, raw, rl)];
}

/* ---------- توقّع + مفاجآت + مؤشرات ---------- */
var COMP = { 0: [6, 5], 2: [18], 5: [0, 18], 6: [0], 8: [9], 4: [3], 3: [4], 10: [11, 12], 11: [14, 15], 12: [10, 13], 13: [10], 14: [11], 15: [11], 16: [11, 10] };
function groupsOf(p) { var g = {}; toks([p.name_ar, p.name_en, p.name_es].join(' ')).map(stem).forEach(function (k) { (SYN[k] || []).forEach(function (i) { g[i] = 1; }); }); return Object.keys(g).map(Number); }
function complement(p) {
  var S = BR.S(), want = []; groupsOf(p).forEach(function (g) { (COMP[g] || []).forEach(function (x) { if (want.indexOf(x) < 0) want.push(x); }); });
  if (!want.length) return null; var c = [];
  (S.products || []).forEach(function (x) { if (x.id === p.id || S.cart.has(x.id) || BR.Q(x.id) == null) return; if (groupsOf(x).some(function (g) { return want.indexOf(g) > -1; })) c.push(x); });
  return c.length ? c[Math.floor(Math.random() * c.length)] : null;
}
var SURP = [
 function () { confetti(); sfx('tada'); setEx('party', 3200); return { t: 'مفاجأة! 🎉 لبست القبعة عشان إنت ضيف مميز، وتستاهل احتفال صغير!', ex: 'party' }; },
 function () { dance(3200); sfx('boing'); return { t: '💃 رقصة سريعة على شرفك!', ex: 'happy' }; },
 function () { setEx('cool', 3400); sfx('sparkle'); return { t: 'نظارة الشمس طلعت 😎 معناها: أنا في وضع «تاجر محترف» دلوقتي!', ex: 'cool' }; },
 function () { burst(['💛', '✨', '⭐'], 9); sfx('sparkle'); return { t: 'رشّيتلك شوية حظ حلو ✨ (تسلية بس، لكن مفيش ضرر!)', ex: 'happy' }; },
 function () { sfx('laugh'); setEx('laugh', 2400); return { t: pick('sj', D.joke.ar), ex: 'laugh' }; },
 function () { sfx('sparkle'); return { t: pick('fort', ['🔮 توقّع شيكو لليوم: هتلاقي صنف بسعر يعجبك! (توقعات للتسلية بس 😄)', '🔮 النجوم بتقول: سلتك النهارده هتبقى مرتّبة! (للتسلية 😉)', '🔮 حاسس إن طلبك الجاي هيبقى موفّق! (توقع تسلية مش علم 😄)']), ex: 'wow' }; }
];
function surprise(force) {
  if (!force && (!surpOn() || humor() <= 0)) return null; var o = SURP[Math.floor(Math.random() * SURP.length)](); return [mk(o.t, { ex: o.ex, chips: defChips(st.rl || 'ar'), btns: force ? [{ t: '🎁 مفاجأة تانية', a: 'surp' }] : null })];
}
var suggestTimer = null;
function predict(v) {
  clearTimeout(suggestTimer); suggestTimer = setTimeout(function () {
    try { v = String(v || '').trim(); var rl = st.rl || appLang(); if (v.length < 2) { renderChips(defChips(rl)); return; }
      var pa = parse(nrm(v)), qt = qObjs(pa.toks); if (!qt.length) return; var r = search(qt); if (!r.list || !r.list.length) return;
      renderChips(r.list.slice(0, 4).map(function (x) { return nameChip(x.p, 'show'); })); } catch (e) {}
  }, 170);
}
function choose(c) {
  st.q = st.q.then(async function () {
    if (!st.open) return; var p = BR.ne(c.p); if (!p) return; var rl = st.rl = st.rl || appLang(); unlock(); addMe(c.t); renderChips([]);
    var out; if (c.act === 'add' && !LPM) out = doAdd(p, c.qty || 0, rl); else { st.ctx.lastIds = [p.id]; st.ctx.lastProd = p.id; out = [mk(rl === 'ar' ? PP('fnd') : T('found1', 0, rl), { cards: [p.id], ex: 'happy', chips: defChips(rl) })]; }
    await deliver(out);
  });
}
var TIPS_SEEN = 0;
function nextTip(rl) { return rl === 'ar' ? PP(LPM ? 'tipLP' : 'tip') : T('tip_hi', 0, rl); }
function life() {
  if (!root || st.open || !fab || fab.hidden) return; st.tk = (st.tk || 0) + 1;
  if (CFG().mode === 'paused') { setEx('sleep'); fab.classList.add('zz'); return; } fab.classList.remove('zz');
  if (fxOn() && st.tk % 19 === 0 && !tip.hidden === false) { var r = Math.random(); if (r < .4) { fab.classList.add('bn'); setTimeout(function () { fab.classList.remove('bn'); }, 1200); } else if (r < .75) setEx('wink', 1300); else setEx('happy', 1700); }
  if (TIPS_SEEN < 5 && st.tk > 20 && st.tk % 41 === 0 && Date.now() - (st.lastTip || 0) > 70000 && tip.hidden) { TIPS_SEEN++; st.lastTip = Date.now(); st.rl = appLang(); showTip(nextTip(st.rl)); }
}

/* ---------- الترحيب ---------- */
function welcomeText(rl, S, a) {
  var nm0 = userName(), nm = nm0 ? (rl === 'ar' ? ' يا ' + nm0 : ' ' + nm0) : '', n = (S.products || []).length;
  var stx = a === 'buyer' ? '' : a === 'p' ? T('st_p', 0, rl) : T('st_g' + Math.min(3, Math.max(1, (S.gm && S.gm.level) || 1)), 0, rl), h = new Date().getHours(), d = new Date().getDay(), c = CFG();
  if (c.greet) return String(c.greet).replace(/\{me\}/g, nameFor(rl)).replace(/\{nm\}/g, nm) + (stx ? ' ' + stx : '');
  if (rl !== 'ar') return T('hello', { tg: greetWord(rl), nm: nm, n: n, st: stx }, rl);
  var pre = '';
  if (ME.visits > 1 && Date.now() - ME.last > 36e5 && Math.random() < .7) pre = pick('wb', ['رجعت تاني{nm}! 😍 واحشني والله.', 'يا أهلًا بالغايب{nm}! 🎉', 'نوّرت من تاني{nm}! 💛']).replace('{nm}', nm) + ' ';
  else if (h >= 0 && h < 4 && Math.random() < .6) pre = 'لسه صاحي' + nm + '؟ 🌙 ';
  else if (d === 5 && Math.random() < .5) pre = 'جمعة مباركة' + nm + ' 🤲 ';
  var base = T('hello', { tg: greetWord(rl), nm: nm, n: n, st: stx }, rl);
  if (!nm0 && !ls('shr_shiko_nmhint')) { ls('shr_shiko_nmhint', '1'); base += ' (لو سجّلت اسمك في حسابك هناديك بيه 😉)'; }
  return pre ? pre + base.replace(/^[^!؟?.]*[!؟?.]\s*/, '') : base;
}
function welcome() {
  try { if (LPM && LPM.platform) lpPlans(); } catch (e) {}
  var rl = appLang(), S = LPM ? BR.S() : BR.S(), a = LPM ? 'g1' : acct();
  var sd = doc.createElement('div'); sd.className = 'shk-stage'; sd.innerHTML = '<div class="shk-big">' + robot(st.ch, true) + '</div>'; log.appendChild(sd);
  st.rl = rl; wave(); ME.visits = (ME.visits || 0) + 1; var lastV = ME.last; ME.last = Date.now(); meSave(); sfx('sparkle');
  if (CFG().mode === 'paused') { setEx('sleep'); addBot(mk(PP('pz'), { ex: 'sleep' })); renderChips([]); inp.disabled = true; return; }
  setEx('happy', 2500); if (fxOn() && Math.random() < .5) burst(['✨', '💛'], 5);
  var m = mk(LPM ? lpWelcome(rl) : welcomeText(rl, S, a), { ex: 'happy' });
  if (!st.voice && voiceAllowed()) m.btns = [{ t: U('hear', rl), a: 'hear' }];
  addBot(m); st.rl = rl; var ch = defChips(rl);
  if (!LPM && ME.qs.length && Math.random() < .6) { var lq = ME.qs[ME.qs.length - 1]; ch.unshift({ t: '🔁 «' + lq.slice(0, 18) + '»', q: lq }); }
  renderChips(ch); if (st.voice) speak(m.t, 'happy');
}

/* ---------- صفحات الهبوط ---------- */
function lpBridge(lp) {
  var A = { prods: [], cats: [], prices: {}, level: 0, by: {}, loaded: false };
  return {
    A: A,
    S: function () { return { tenant: { id: 'lp' }, products: A.prods, cats: A.cats, cart: new Map(), gm: { level: A.level, mode: 'guest' }, buyer: null, rt: {}, feat: {}, shiko: lp.cfg ? lp.cfg() : {} }; },
    lang: function () { return 'ar'; }, Q: function (id) { var v = A.prices[id]; return v == null ? null : v; },
    M: function (o, k) { return o ? (o[k + '_ar'] || o[k + '_en'] || o[k + '_es'] || o[k] || '') : ''; },
    L: function (k) { return ({ cur: 'ج.م', regSee: 'السعر جوه القايمة', soon: 'قريبًا', limited: 'كمية محدودة' })[k] || ''; },
    N: function () { var tp = lp.tp && lp.tp(); return (tp && tp.name) || 'المتجر'; }, q: function (x) { return fnum(x); },
    ne: function (id) { return A.by[id] || null; }, img: function (p) { return p && p.image_path && lp.pub ? lp.pub('product-images', p.image_path) : null; },
    can: function () { return false; }, signup: function () { location.href = lp.go ? lp.go() : './'; }, V: function () { return 1; }, W: function () { return null; }, re: function () { return 0; }, ft: function () { return { total: 0 }; }, mt: function () {}, wt: function () { return []; },
    yt: function (t) { return lp.wa ? lp.wa(t) : ''; }, rpc: function () { return Promise.resolve({ data: null }); }, from: function () { return { select: function () { return { eq: function () { return this; }, order: function () { return this; }, limit: function () { return Promise.resolve({ data: [] }); } }; } }; },
    lt: function () {}, pt: function () {}, ht: function () {}
  };
}
function lpChips(rl) {
  if (LPM && LPM.helper && LPM.chips) return LPM.chips();
  if (LPM && LPM.platform) return [{ t: '❓ إيه هو الشاهبندر', q: 'ايه هو الشاهبندر' }, { t: '✨ المميزات', q: 'مميزاتكم ايه' }, { t: '💳 الباقات', q: 'الباقات والاسعار' }, { t: '🧪 جرّب الأول', q: 'عايز اجرب الاول' }, { t: '📲 واتساب', q: 'واتساب' }, { t: '😄 نكتة', q: 'نكتة' }];
  return [{ t: '🔎 دوّر على منتج', q: 'دور على منتج' }, { t: '🎁 العروض', q: 'عروض' }, { t: '📏 الحد الأدنى', q: 'الحد الادنى للطلب' }, { t: '❓ إزاي أطلب', q: 'اطلب ازاي' }, { t: '📲 واتساب', q: 'واتساب' }, { t: '😄 نكتة', q: 'نكتة' }];
}
function lpWelcome(rl) {
  var nm0 = userName(), nm = nm0 ? ' يا ' + nm0 : '', tp = LPM.tp ? LPM.tp() : {}, c = CFG(), me = nameFor('ar'), st0 = BR.N();
  if (LPM.helper && LPM.welcome) return LPM.welcome(nm);
  if (c.greet) return String(c.greet).replace(/\{me\}/g, me).replace(/\{nm\}/g, nm);
  if (LPM.platform) return pick('lpw0', ['أهلًا' + nm + '! 🤖 أنا ' + me + '، بعرّفك على الشاهبندر: تطبيق طلبات لتاجر الجملة والقطاعي. اسألني عن المميزات أو الباقات أو إزاي تجرّب 😉', 'يا أهلًا' + nm + '! 🎉 عايز تعرف الشاهبندر هيفيد تجارتك بإيه؟ اسألني!']);
  return pick('lpw', ['أهلًا' + nm + '! 🤖 أنا ' + me + '، مساعد ' + st0 + '. أقدر أعرّفك على العروض والحد الأدنى وإزاي تطلب، وأوصلك للقايمة 👇', 'يا أهلًا' + nm + ' في ' + st0 + '! 😍 اسألني عن أي حاجة في الصفحة وأنا أجاوبك.', '{tg}'.replace('{tg}', greetWord('ar')) + nm + '! ☀️ أنا ' + me + '، جاهز أعرّفك على ' + st0 + ' وأفتحلك القايمة لو تحب 🛒']);
}
var LPX = { feat: R(['مميزات', 'عندكم ايه', 'بتقدموا ايه', 'بتبيعوا ايه', 'خدماتكم', 'تعملوا ايه', 'مين انتم', 'عن المتجر', 'مميزاتكم', 'اخد ايه', 'ايه اللي بتاخده']),
  how: R(['اطلب ازاي', 'ازاي اطلب', 'اطلب منين', 'اسجل ازاي', 'ازاي اشتري', 'طريقه الطلب', 'how to order']),
  plans: R(['باقات', 'الباقات', 'باقه', 'الباقه', 'اسعار الباقات', 'اشتراك', 'الاشتراك', 'سعر الشاهبندر', 'تكلفه', 'بكام الاشتراك']),
  trial: R(['اجرب', 'تجربه', 'تجريبي', 'ديمو', 'demo', 'جرب الاول']),
  what: R(['ايه هو الشاهبندر', 'ايه الشاهبندر', 'الشاهبندر ده ايه', 'شاهبندر ايه', 'ايه ده']) };
function lpFaq(q, n) {
  var L = (LPM.tp && LPM.tp() && LPM.tp().landing) || {}, F = (LPM.faq || []).concat(L.faq || []), qs = toks(n).map(stem).filter(function (t) { return t.length >= 3 && !STOP[t]; }), best = null, bs = 0;
  F.forEach(function (f) { var ft = toks((f.q || '') + ' ' + (f.a || '')).map(stem), s = 0; qs.forEach(function (t) { if (ft.indexOf(t) > -1) s++; }); if (s > bs) { bs = s; best = f; } });
  return best && bs >= 1 && bs >= Math.ceil(qs.length * .5) ? best : null;
}
async function lpCatalog() {
  if (st.lpCat !== undefined || LPM.platform || !LPM.cat) return; st.lpCat = null;
  try { var d = await LPM.cat(); if (d && d.products) { var A = BR.A; A.prods = d.products; A.cats = d.categories || []; A.level = d.level || 0; A.by = {}; d.products.forEach(function (p) { A.by[p.id] = p; }); (d.prices || []).forEach(function (p) { A.prices[p.product_id] = Number(p.price); }); A.loaded = true; st.lpCat = d; } } catch (e) {}
}
/* Z.10.29.14: باقات المنصة الحقيقية (public_plans) بدل رد عام بدون أسماء وأسعار */
var SB_PUB = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
async function lpPlans() {
  if (st.plansD && Date.now() - (st.plansT || 0) < 6e5) return st.plansD;
  try { var r = await fetch('https://wmrcjzakirjxudtovkfh.supabase.co/rest/v1/rpc/public_plans', { method: 'POST', headers: { apikey: SB_PUB, 'Content-Type': 'application/json' }, body: '{}' }); if (r.ok) { var d = await r.json(); if (Array.isArray(d) && d.length) { st.plansD = d; st.plansT = Date.now(); } } } catch (e) {}
  return st.plansD || null;
}
function plansText(P) { return P.map(function (p) { return '📦 ' + (p.name_ar || p.plan) + ': ' + p.price_m + ' ج/شهر (أو ' + p.price_y + ' ج/سنة) — ' + (p.max_products ? 'لحد ' + p.max_products + ' منتج' : 'منتجات بلا حد') + '، ' + (p.max_buyers ? 'لحد ' + p.max_buyers + ' عميل' : 'عملاء بلا حد') + '، فريق ' + p.max_team + (p.max_videos ? '، فيديوهات ' + p.max_videos : ''); }).join('\n'); }
function goBtn() { return [{ t: U('go', 'ar'), href: LPM.go ? LPM.go() : './' }]; }
async function understandLP(raw, n, rl, has, pa, qt) {
  var tp = (LPM.tp && LPM.tp()) || {}, L = tp.landing || {}, c = st.ctx, wa = waBtn(raw, 'ar'), pf = LPM.platform;
  var D0 = function (t, o) { return [mk(t, o || { ex: 'happy', chips: lpChips(rl) })]; };
  await lpCatalog();
  if (has('contact') || has('account') && pf) return D0(pf ? 'تقدر تكلّم فريق الشاهبندر على واتساب مباشرة 👇' : 'تقدر تكلّم التاجر على واتساب مباشرة 👇', { ex: 'happy', btns: wa.length ? wa : goBtn(), chips: lpChips(rl) });
  if (pf) {
    if (LPX.plans.test(n) || has('price')) {
      var PL = await lpPlans();
      if (PL) return D0('الباقات الحالية على الشاهبندر:\n' + plansText(PL) + '\nاختار اللي يناسب تجارتك وكمّل التسجيل 👇', { ex: 'happy', btns: [{ t: '✍️ كمّل التسجيل', href: '/home.html#wiz' }].concat(wa), chips: lpChips(rl) });
      return D0('مقدرتش أجيب الباقات دلوقتي (النت أو السيرفر). جرّب تاني بعد ثواني، أو كلّمنا على واتساب ونبعتلك الأسعار 👇', { ex: 'think', btns: wa, chips: lpChips(rl) });
    }
    if (LPX.trial.test(n)) return D0('الفكرة إنك تجرّب قبل ما تشترك 🧪 كلّمنا على واتساب ونظبطها معاك.', { ex: 'happy', btns: wa, chips: lpChips(rl) });
    if (LPX.feat.test(n) || LPX.what.test(n)) return D0('الشاهبندر بيديك: 🧾 قايمة أسعار ذكية · 📊 لوحة تحكم للطلبات والعملاء · 🎨 شكل متجرك بإيدك (ثيمات وقوالب وبانر) · 🌍 ثلاث لغات · 📦 باقات على مقاسك · 🌓 نهاري وليلي.', { ex: 'happy', btns: wa, chips: lpChips(rl) });
    var f0 = lpFaq(raw, n); if (f0) return D0(f0.a, { ex: 'happy', chips: lpChips(rl) });
    return undefined;
  }
  if (has('offers')) { var pls = promoAll(); if (pls.length) return D0('🎁 ' + pls.slice(0, 4).map(function (o) { return o.name + (o.code && o.name.indexOf(o.code) < 0 ? '\nالكود: ' + o.code : '') + (o.ends_at ? '\nينتهي: ' + new Date(o.ends_at).toLocaleDateString('ar-EG') : ''); }).join('\n\n'), { ex: 'love', chips: lpChips(rl), btns: goBtn(), fx: function () { sfx('sparkle'); } }); return D0('مفيش عرض ظاهر دلوقتي، وأنا مبخترعش عروض 😄 بس الأسعار والتفاصيل في القايمة.', { ex: 'think', btns: goBtn(), chips: lpChips(rl) }); }
  if (has('total') || /(?:^|\s)(?:الحد الادني|حد ادني|الحد الادنى|minimum)(?:\s|$)/.test(n)) { var mo = Number(tp.min_order || 0); return D0(mo > 0 ? 'الحد الأدنى للطلب عند ' + BR.N() + ': ' + mo + ' جنيه 📏' : 'مفيش حد أدنى متسجّل للطلب.', { ex: 'happy', chips: lpChips(rl), btns: goBtn() }); }
  if (LPX.how.test(n)) return D0('بسيطة جدًا 😉 ادخل القايمة ← اختار منتجاتك ← ابعت الطلب ← والتاجر هيتواصل معاك لتأكيده.', { ex: 'happy', btns: goBtn(), chips: lpChips(rl) });
  if (has('pay') || has('ship')) return D0('طرق الدفع والشحن بتظهر بالتفصيل في مراجعة الطلب جوه المتجر، ولو عايز تسأل التاجر مباشرة كلّمه على واتساب.', { ex: 'think', btns: goBtn().concat(wa), chips: lpChips(rl) });
  if (has('orders') || has('status') || has('co') && has('orderW')) return D0('متابعة الطلبات بتتم من جوه المتجر بعد ما تسجّل دخولك 📦', { ex: 'happy', btns: goBtn(), chips: lpChips(rl) });
  if (LPX.feat.test(n)) { var bl = (L.bullets || []).slice(0, 4); return D0('المتجر ده: جملة وقطاعي في مكان واحد' + (bl.length ? '، ومن مميزاته:\n' + bl.map(function (b) { return '✔ ' + b; }).join('\n') : '') + '\nوتقدر تطلب أونلاين من القايمة.', { ex: 'happy', btns: goBtn(), chips: lpChips(rl) }); }
  var sg = segments(raw);
  if (A_has(BR) && sg.length >= 2 && !has('compare')) { var mu = await multi(sg, 'show', raw, rl); if (mu) { mu[0].btns = goBtn(); return mu; } }
  var f1 = lpFaq(raw, n);
  if (f1) { var rs0 = qt.length && A_has(BR) ? search(qt) : null, good = rs0 && rs0.list && rs0.list.length && rs0.list[0].sc / (3 * Math.max(1, rs0.nn)) >= .5; if (!good) return D0(f1.a, { ex: 'happy', chips: lpChips(rl) }); }
  if ((has('price') || has('add') || has('search') || qt.length) && !has('joke')) {
    if (!A_has(BR)) { if (has('price') || has('add') || has('search')) return D0('قايمة الأصناف والأسعار كاملة جوه المتجر 🛒 افتحها وأنا معاك هناك!', { ex: 'happy', btns: goBtn().concat(wa), chips: lpChips(rl) }); }
    else if (qt.length) { var res = search(qt), fr = finalSearch(raw, n, pa, qt, res, rl); fr.forEach(function (m) { if (m.cards && m.cards.length) m.btns = goBtn(); }); return fr; }
  }
  if (f1) return D0(f1.a, { ex: 'happy', chips: lpChips(rl) });
  return undefined;
}
function A_has(b) { return !!(b && b.A && b.A.loaded && b.A.prods.length); }

/* ====================== v3 · الجزء ج: سحب وإفلات + تجوّل + تشغيل ====================== */
RX.voiceCh = R(['غير الصوت', 'بدل الصوت', 'صوت تاني', 'غيري الصوت', 'change voice', 'otra voz']);
RX.homeReset = R(['رجع مكانك', 'مكانك الاصلي', 'مكانك الافتراضي', 'ارجع مكانك', 'reset position']);
CSS += '#shk-fab{touch-action:none;-webkit-user-select:none;user-select:none}#shk-fab.drag{transform:scale(1.12);box-shadow:0 12px 30px rgba(0,0,0,.5);transition:none}'
 + '.shk-rb{position:absolute;bottom:100%;margin-bottom:6px;white-space:normal;width:max-content;max-width:210px;background:var(--panel,#151b2e);color:var(--ink,#f3eedf);border:1px solid var(--gold,#d4af37);border-radius:14px;padding:7px 11px;font-size:13.5px;line-height:1.45;box-shadow:0 6px 18px rgba(0,0,0,.35);animation:shkin .25s}'
 + '#shk-rm .sk.hop{animation:rmhop .32s ease-in-out infinite alternate}@keyframes rmhop{from{transform:translateY(0) rotate(-4deg)}to{transform:translateY(-9px) rotate(4deg)}}'
 + '#shk-rm .sk.swing{transform-origin:50% 0;animation:rmsw .7s ease-in-out infinite alternate}@keyframes rmsw{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}'
 + '.shk-hav.av1 .sk{animation:avh .6s ease 2}.shk-hav.av2 .sk{animation:avs .8s ease}@keyframes avh{0%,100%{transform:none}40%{transform:translateY(-8px) scale(1.1)}}@keyframes avs{from{transform:rotate(0)}to{transform:rotate(360deg)}}';
var RM = { busy: false, n: 0, next: 0, abort: false, x: 0, y: 0, s: 56 };
var RMSG = { ar: {
 wel: ['أهلًا بيك في {s}! 👋 نوّرت!', 'يا مرحب{nm}! 🎉 اتفضل براحتك، وأنا موجود لو احتجتني.', 'نوّرتنا{nm}! 💛'],
 enc: ['كمّل يا بطل! 💪', 'إنت شغال حلو النهارده 🌟', 'بتختار صح! 😍', 'لو احتجت مساعدة أنا قريب 😉', 'يلا يا معلم، الطلب قرّب! 🚀', 'ذوقك حلو{nm}! 👌'],
 fun: ['بتأكد إن مفيش حد بيبص 👀', 'بجرّب رجلي الجديدة 🦿', 'المكان واسع أوي هنا! 😲', 'بعمل رياضة الصبح 🏃💨', 'بدوّر على قطة 🐈 (لا مفيش قطة)', 'ممكن أتمشّى شوية؟ هرجع حالًا! 😄'],
 int: ['اضغط عليّا لو عايز مساعدة 👆', 'عندي سر… اضغط وأقولك! 🤫', 'محتاج حاجة؟ أنا هنا! 🙋']
}, en: { wel: ['Welcome to {s}! 👋'], enc: ['Keep going! 💪', 'Great choices! 🌟'], fun: ['Just stretching my legs 🏃', 'Nobody is looking, right? 👀'], int: ['Tap me if you need help 👆'] },
 es: { wel: ['¡Bienvenido a {s}! 👋'], enc: ['¡Sigue así! 💪'], fun: ['Estirando las piernas 🏃'], int: ['Toca si necesitas ayuda 👆'] } };
function rmMsg(k) { var rl = appLang(), p = RMSG[rl] || RMSG.ar, a = p[k] || RMSG.ar[k], nm0 = userName(), nm = nm0 ? (rl === 'ar' ? ' يا ' + nm0 : ' ' + nm0) : ''; return pick('rm' + k + rl, a).replace('{s}', BR.N()).replace('{nm}', nm); }

/* ---------- مكان شيكو: افتراضي ظاهر + سحب وإفلات ---------- */
function posLoad() { try { var o = JSON.parse(ls('shr_shiko_pos') || 'null'); return o && typeof o.fx === 'number' ? o : null; } catch (e) { return null; } }
function cartH() { var cb = doc.getElementById('cartBar'); return cb && !cb.hidden ? cb.offsetHeight : 0; }
function placeFab(force) {
  if (!fab) return; var W = window.innerWidth, H = window.innerHeight, ch = LPM ? 0 : cartH(), p = CFG().drag === false ? null : st.pos, sig = [W, H, ch, p ? p.fx + ':' + p.fy : 0, LPM ? 1 : 0].join('|');
  if (!force && sig === st.psig) return; st.psig = sig;
  if (!p) { fab.style.left = ''; fab.style.right = ''; fab.style.top = ''; fab.style.insetInlineEnd = ''; fab.style.bottom = LPM ? 'calc(78px + env(safe-area-inset-bottom))' : (ch + 16) + 'px'; return; }
  var s = fab.offsetWidth || 66, x = p.fx * (W - s - 20) + 10, y = Math.max(10, Math.min(H - s - ch - 10, p.fy * (H - s - ch - 20) + 10));
  fab.style.insetInlineEnd = 'auto'; fab.style.right = 'auto'; fab.style.bottom = 'auto'; fab.style.left = Math.round(x) + 'px'; fab.style.top = Math.round(y) + 'px';
}
function setHome(fx, fy) { st.pos = { fx: Math.max(0, Math.min(1, fx)), fy: Math.max(0, Math.min(1, fy)) }; ls('shr_shiko_pos', JSON.stringify(st.pos)); placeFab(true); }
function resetPos() { st.pos = null; try { localStorage.removeItem('shr_shiko_pos'); } catch (e) {} placeFab(true); }
function bindDrag() {
  var d = null;
  fab.addEventListener('pointerdown', function (e) { if (e.button || CFG().drag === false) return; d = { x: e.clientX, y: e.clientY, r: fab.getBoundingClientRect(), moved: false, id: e.pointerId }; try { fab.setPointerCapture(e.pointerId); } catch (x) {} });
  fab.addEventListener('pointermove', function (e) {
    if (!d) return; var dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.sqrt(dx * dx + dy * dy) > 8) { d.moved = true; st.dragging = true; rmAbort(); fab.classList.add('drag'); tip.hidden = true; }
    if (d.moved) { var W = window.innerWidth, H = window.innerHeight, s = d.r.width, nx = Math.max(6, Math.min(W - s - 6, d.r.left + dx)), ny = Math.max(6, Math.min(H - s - cartH() - 6, d.r.top + dy));
      fab.style.insetInlineEnd = 'auto'; fab.style.right = 'auto'; fab.style.bottom = 'auto'; fab.style.left = nx + 'px'; fab.style.top = ny + 'px'; }
  });
  var end = function () {
    if (!d) return; var was = d; d = null; fab.classList.remove('drag');
    if (was.moved) { var r = fab.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, s = r.width, ch = cartH(), left = r.left + s / 2 < W / 2, x = left ? 10 : W - s - 10;
      setHome((x - 10) / Math.max(1, W - s - 20), (r.top - 10) / Math.max(1, H - s - ch - 20)); st.noClick = Date.now(); st.dragging = false; sfx('pop'); vib(12);
      if (!ls('shr_shiko_dh')) ls('shr_shiko_dh', '1'); st.rl = appLang(); showTip(st.rl === 'ar' ? pick('dg', ['كده تمام! هقعد هنا 😎', 'مكاني الجديد حلو! 🏠', 'شكرًا على النقلة! 💛']) : 'Nice spot! 😎'); }
  };
  fab.addEventListener('pointerup', end); fab.addEventListener('pointercancel', end);
}
function placeTip() {
  if (!tip || !fab) return; var r = fab.getBoundingClientRect(), W = window.innerWidth, tw = tip.offsetWidth || 200, th = tip.offsetHeight || 40, left = r.left + r.width / 2 < W / 2;
  var x = left ? Math.max(8, r.left) : Math.min(W - tw - 8, r.right - tw), y = r.top - th - 10; if (y < 8) y = r.bottom + 10;
  tip.style.insetInlineEnd = 'auto'; tip.style.right = 'auto'; tip.style.bottom = 'auto'; tip.style.left = Math.round(x) + 'px'; tip.style.top = Math.round(y) + 'px';
}
function showTip(txt) { if (!root || st.open) return; tip.textContent = txt; tip.hidden = false; placeTip(); fab.classList.add('bn'); setTimeout(function () { fab.classList.remove('bn'); }, 1200); sfx('blip'); clearTimeout(st.tipT); st.tipT = setTimeout(function () { tip.hidden = true; }, 7500); }

/* ---------- تجوّل شيكو على الشاشة ---------- */
function homeEl() { return st.open ? hAv : fab; }
function rmFree() { var W = window.innerWidth, H = window.innerHeight, ch = LPM ? 80 : cartH(); return { x0: 8, x1: W - RM.s - 8, y0: 70, y1: Math.max(120, H - (RM.h || RM.s) - ch - 24) }; }
function rmSpot(far) {
  var f = rmFree(), tries = 0, x, y; do { x = f.x0 + Math.random() * Math.max(10, f.x1 - f.x0); y = f.y0 + Math.random() * Math.max(10, f.y1 - f.y0); tries++; } while (far && Math.abs(x - RM.hx) + Math.abs(y - RM.hy) < 220 && tries < 8);
  return { x: x, y: y };
}
function rmBegin(size) {
  var host = homeEl(); if (!host || host.hidden) return null; var r = host.getBoundingClientRect(); if (!r.width) return null;
  var s = Math.max(46, Math.min(62, size || 56)), el = doc.createElement('div'); RM.s = s; RM.h = Math.round(s * 1.25); el.id = 'shk-rm'; el.innerHTML = robot(st.ch, true);
  RM.x = r.left + (r.width - s) / 2; RM.y = r.top + (r.height - RM.h) / 2; RM.hx = RM.x; RM.hy = RM.y;
  el.style.cssText = 'position:fixed;left:0;top:0;z-index:9150;pointer-events:none;width:' + s + 'px;height:' + RM.h + 'px;transform:translate(' + RM.x + 'px,' + RM.y + 'px)';
  RM.busy = true; RM.n++; RM.abort = false; RM.el = el; RM.host = host; RM.sv = el.querySelector('.sk');
  var inner = host === fab ? fab.querySelector('.shk-fabr') : host; RM.inner = inner; inner.style.visibility = 'hidden'; doc.body.appendChild(el); return el;
}
function rmEnd() {
  try { if (RM.anim) { RM.anim.onfinish = RM.anim.oncancel = null; RM.anim.cancel(); } } catch (e) {}
  if (RM.el && RM.el.parentNode) RM.el.parentNode.removeChild(RM.el); if (RM.inner) RM.inner.style.visibility = ''; RM.el = RM.sv = RM.inner = RM.anim = null; RM.busy = false; clearTimeout(RM.bt);
}
function rmAbort() { if (!RM.busy) return; RM.abort = true; try { if (RM.anim) RM.anim.cancel(); } catch (e) {} rmEnd(); }
function rmSleep(ms) { return new Promise(function (res) { var t = 0; (function f() { if (RM.abort || t >= ms) return res(); t += 80; setTimeout(f, 80); })(); }); }
function rmEx(ex) { if (RM.sv) RM.sv.setAttribute('data-ex', ex); }
function rmGo(x, y, ms, hop) {
  return new Promise(function (res) {
    if (RM.abort || !RM.el) return res(); var el = RM.el, sv = RM.sv, from = 'translate(' + RM.x + 'px,' + RM.y + 'px)', to = 'translate(' + x + 'px,' + y + 'px)';
    if (hop && sv) sv.classList.add('hop'); var a = el.animate([{ transform: from }, { transform: to }], { duration: ms, easing: hop ? 'linear' : 'ease-in-out', fill: 'forwards' }); RM.anim = a;
    var done = function () { a.onfinish = a.oncancel = null; RM.x = x; RM.y = y; if (!RM.abort && el.parentNode) el.style.transform = to; try { a.cancel(); } catch (e) {} if (sv) sv.classList.remove('hop'); res(); };
    a.onfinish = a.oncancel = done;
  });
}
function rmSay(txt, ms) {
  if (RM.abort || !RM.el) return Promise.resolve(); var b = doc.createElement('div'); b.className = 'shk-rb'; b.dir = 'auto'; b.textContent = txt;
  var left = RM.x + RM.s / 2 < window.innerWidth / 2; b.style[left ? 'left' : 'right'] = '0'; RM.el.appendChild(b); if (RM.sv) { RM.sv.classList.add('talk'); RM.sv.classList.add('wave'); } sfx('blip');
  return rmSleep(ms || 2600).then(function () { if (b.parentNode) b.parentNode.removeChild(b); if (RM.sv) { RM.sv.classList.remove('talk'); RM.sv.classList.remove('wave'); } });
}
async function rmHome() {
  if (RM.abort) return; var r = homeEl().getBoundingClientRect(), s = RM.s, tx = r.left + (r.width - s) / 2, ty = r.top + (r.height - (RM.h || s * .8)) / 2, d = Math.sqrt(Math.pow(tx - RM.x, 2) + Math.pow(ty - RM.y, 2));
  rmEx('happy'); await rmGo(tx, ty, Math.max(500, Math.min(2400, d * 4)), 1); rmEx('idle');
}
var RTN = {
 welcome: async function () { var p = { x: (rmFree().x0 + rmFree().x1) / 2, y: (rmFree().y0 + rmFree().y1) / 2 }; await rmGo(p.x, p.y, 2400, 1); rmEx('happy'); if (fxOn()) { confetti(40); } sfx('sparkle'); await rmSay(rmMsg('wel'), 3000); },
 stroll: async function () { var p = rmSpot(1); await rmGo(p.x, p.y, 2400, 1); rmEx('happy'); await rmSay(rmMsg(Math.random() < .5 ? 'enc' : 'fun'), 2800); },
 peek: async function () { var W = window.innerWidth, right = Math.random() < .5, y = rmFree().y0 + Math.random() * (rmFree().y1 - rmFree().y0); await rmGo(right ? W - RM.s * .45 : -RM.s * .55, y, 1900, 1); rmEx('wink'); sfx('pop'); await rmSay(pick('pk', ['كوكو! 👀', 'أنا هنا! 🙈', 'ما شفتنيش؟ 😄']), 2200); },
 zoom: async function () { sfx('whoosh'); rmEx('wow'); for (var i = 0; i < 4 && !RM.abort; i++) { var p = rmSpot(); await rmGo(p.x, p.y, 650, 0); } rmEx('think'); await rmSay(pick('zm', ['لفّيت كتير! 😵‍💫', 'الجزء ده من التمرين! 🏋️', 'ثواني أستعيد توازني 😅']), 2200); },
 trip: async function () { var p = rmSpot(1); await rmGo(p.x, p.y, 2000, 1); if (RM.abort) return; RM.sv.style.transition = 'transform .3s'; RM.sv.style.transform = 'rotate(90deg)'; sfx('boing'); rmEx('wow'); await rmSleep(700); await rmSay(pick('tr', ['ولا حاجة حصلت 😅', 'كنت قاصد! 😎', 'الأرض هي اللي اتحركت!']), 2200); if (RM.sv) RM.sv.style.transform = ''; await rmSleep(300); },
 hide: async function () { var p = rmSpot(1), found = false; await rmGo(p.x, p.y, 2200, 1); if (RM.abort) return; rmEx('cool'); RM.el.style.pointerEvents = 'auto'; RM.el.style.cursor = 'pointer'; RM.el.onclick = function () { found = true; };
   RM.bubble = rmSay('لقيتني؟ 🙈 اضغط عليّا!', 8000); for (var i = 0; i < 100 && !found && !RM.abort; i++) await rmSleep(100); if (RM.abort) return; var b = RM.el.querySelector('.shk-rb'); if (b) b.remove();
   if (found) { rmEx('party'); confetti(70); sfx('tada'); vib([20, 40, 20]); await rmSay(pick('fd', ['برافو! لقيتني 🎉', 'عينك زي الصقر! 🦅', 'إنت أول واحد النهارده! 🏆']), 2400); } else { rmEx('sorry'); await rmSay('استسلمت؟ 😄 خلاص هرجع!', 1800); } if (RM.el) RM.el.style.pointerEvents = 'none'; },
 cheer: async function () { var x = RM.x, y = RM.y; rmEx('party'); sfx('tada'); confetti(50); for (var i = 0; i < 3 && !RM.abort; i++) { await rmGo(x, y - 50, 260, 0); await rmGo(x, y, 260, 0); } await rmSay(rmMsg('enc'), 2400); },
 perch: async function () { var cb = doc.getElementById('cartBar'); if (!cb || cb.hidden) return RTN.stroll(); var r = cb.getBoundingClientRect(); await rmGo(Math.max(8, Math.min(window.innerWidth - RM.s - 8, r.left + 24)), r.top - (RM.h || RM.s * .8) + 6, 2200, 1); rmEx('happy'); if (RM.sv) RM.sv.classList.add('swing'); await rmSay(pick('pc', ['السلة مريحة أوي! 😄', 'بحرس السلة من هنا 🛡️🛒', 'أحلى كرسي في المتجر!']), 2800); if (RM.sv) RM.sv.classList.remove('swing'); },
 sneeze: async function () { var p = rmSpot(1); await rmGo(p.x, p.y, 2000, 1); rmEx('wow'); await rmSleep(500); sfx('boing'); burst(['💨', '🤧'], 4); await rmSay('هاتشي! 🤧 معلش…', 2000); },
 dancer: async function () { var p = { x: (rmFree().x0 + rmFree().x1) / 2, y: rmFree().y1 * .7 }; await rmGo(p.x, p.y, 2200, 1); rmEx('party'); if (RM.sv) RM.sv.classList.add('hop'); sfx('tada'); confetti(60); await rmSay(pick('dn', ['حفلة صغيرة! 💃🕺', 'ده رقصي المفضّل! 🎶']), 3000); if (RM.sv) RM.sv.classList.remove('hop'); },
 nudge: async function () { var p = rmSpot(1), tapped = false; await rmGo(p.x, p.y, 2200, 1); if (RM.abort) return; rmEx('happy'); RM.el.style.pointerEvents = 'auto'; RM.el.style.cursor = 'pointer'; RM.el.onclick = function () { tapped = true; }; rmSay(rmMsg('int'), 6500); for (var i = 0; i < 65 && !tapped && !RM.abort; i++) await rmSleep(100);
   if (tapped && !RM.abort) { RM.abort = true; rmEnd(); st.rl = appLang(); openPanel(); return; } if (RM.el) RM.el.style.pointerEvents = 'none'; }
};
async function roam(kind) {
  if (RM.busy || !fxOn() || CFG().roam === false) return; var k = kind, list = ['stroll', 'stroll', 'peek', 'zoom', 'trip', 'hide', 'sneeze', 'dancer', 'nudge', 'perch'];
  if (!k) k = (RM.n === 0 && !ls('shr_shiko_rm')) ? 'welcome' : list[Math.floor(Math.random() * list.length)];
  if (k === 'perch' && (LPM || !cartH())) k = 'stroll'; if (st.open && (k === 'nudge' || k === 'hide' || k === 'perch')) k = 'stroll';
  var el = rmBegin(st.open ? 44 : 56); if (!el) return; ls('shr_shiko_rm', '1');
  try { await RTN[k](); await rmHome(); } catch (e) { if (typeof console !== 'undefined') console.warn('shiko roam', e); } finally { rmEnd(); }
}
function roamTick() {
  if (!fxOn() || CFG().roam === false || RM.busy || CFG().mode === 'paused' || st.dragging) return; var now = Date.now();
  if (!RM.next) RM.next = now + 13000 + Math.random() * 9000; if (now < RM.next) return;
  var ae = doc.activeElement, typing = ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName) && (!root || !root.contains(ae) || ae.value);
  if (doc.hidden || st.listen || typing || now - (st.lastAct || 0) < 3500 || RM.n >= 14) { RM.next = now + 7000; return; }
  RM.next = now + (st.open ? 22000 : 28000) + Math.random() * (st.open ? 30000 : 45000); roam();
}
function roamSoon(kind) { if (!fxOn() || CFG().roam === false || RM.busy || st.open || Date.now() - (RM.lastEv || 0) < 40000 || RM.n >= 14) return; RM.lastEv = Date.now(); setTimeout(function () { roam(kind); }, 700); }
var NUDGES = ['كمّل يا بطل! لو احتجت حاجة أنا هنا 💪', 'بالمناسبة، تقدر تطلب أكتر من صنف في جملة واحدة 😉', 'جرّب تقولي «نكتة» أو «ارقص» 😄', 'ممكن أحسبلك أي عملية: اكتب مثلًا 12×45 🧮', 'إنت شغال تمام! 🌟'];
function nudgeOpen() {
  if (!st.open || RM.busy || CFG().mode === 'paused') return; var now = Date.now();
  if ((st.nOpen || 0) < 3 && now - (st.lastAct || 0) > 25000 && now - (st.lastNudge || 0) > 50000 && !st.listen) { st.nOpen = (st.nOpen || 0) + 1; st.lastNudge = now; st.rl = appLang(); addBot(mk(st.rl === 'ar' ? pick('nd', NUDGES) : T('tip_hi', 0, st.rl), { ex: 'happy' })); setEx('happy', 2000); sfx('pop'); }
}

/* ---------- واجهة إضافية ---------- */
function mountExtra() {
  snB = $('shk-sn'); vcB = $('shk-vc'); var al = appLang();
  snB.textContent = sndOn() ? '🔔' : '🔕'; snB.title = U('sn', al); vcB.title = U('vc', al);
  snB.onclick = function () { var on = ls('shr_shiko_s') === '0'; ls('shr_shiko_s', on ? '1' : '0'); snB.textContent = on ? '🔔' : '🔕'; if (on) sfx('ding'); };
  vcB.onclick = function () { unlock(); cycleVoice(); };
  inp.addEventListener('input', function () { predict(inp.value); });
  fab.onclick = function () { if (Date.now() - (st.noClick || 0) < 400) return; openPanel(); };
  bindDrag();
  var act = function () { st.lastAct = Date.now(); };
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, act, { passive: true }); });
  window.addEventListener('pointermove', trackEyes, { passive: true });
  window.addEventListener('resize', function () { placeFab(true); });
}
function life() {
  if (!root) return; st.tk = (st.tk || 0) + 1;
  if (st.open) { if (st.tk % 13 === 0 && fxOn() && hAv && !RM.busy) { var c = Math.random() < .5 ? 'av1' : 'av2'; hAv.classList.add(c); setTimeout(function () { hAv.classList.remove(c); }, 1000); } nudgeOpen(); return; }
  if (!fab || fab.hidden) return;
  if (CFG().mode === 'paused') { setEx('sleep'); fab.classList.add('zz'); return; } fab.classList.remove('zz');
  if (fxOn() && st.tk % 19 === 0 && tip.hidden && !RM.busy) { var r = Math.random(); if (r < .4) { fab.classList.add('bn'); setTimeout(function () { fab.classList.remove('bn'); }, 1200); } else if (r < .75) setEx('wink', 1300); else setEx('happy', 1700); }
  if (TIPS_SEEN < 5 && st.tk > 20 && st.tk % 41 === 0 && Date.now() - (st.lastTip || 0) > 70000 && tip.hidden && !RM.busy) { TIPS_SEEN++; st.lastTip = Date.now(); st.rl = appLang(); showTip(!ls('shr_shiko_dh') && CFG().drag !== false && st.rl === 'ar' && TIPS_SEEN > 1 ? 'تقدر تسحبني لأي مكان تحبه على الشاشة 👆' : nextTip(st.rl)); }
}

/* ---------- الفهم المبكر + تشغيل ---------- */
function lpGeneric(raw, n, rl, has, pa) {
  var D0 = function (k, o) { return [mk(T(k, 0, rl), o || { ex: 'happy', chips: lpChips(rl) })]; };
  if (has('joke')) return D0('joke', { ex: 'love', chips: lpChips(rl), fx: function () { sfx('laugh'); } }); if (has('who')) return D0('who'); if (has('how')) return D0('how'); if (has('thanks')) return D0('thanks', { ex: 'love', chips: lpChips(rl) }); if (has('bye')) return D0('bye');
  if (has('compliment')) return D0('compl', { ex: 'love', chips: lpChips(rl) }); if (has('complaint')) return [mk(T('comp', 0, rl), { ex: 'sorry', btns: waBtn(raw, rl), chips: lpChips(rl) })];
  if (has('help')) return [mk('أقدر أعرّفك على العروض 🎁 والحد الأدنى 📏 وإزاي تطلب ❓ وأدوّرلك على منتج 🔎 وأوصلك للقايمة أو للتاجر على واتساب 📲 وأهزّر معاك شوية 😄', { ex: 'happy', chips: lpChips(rl) })];
  if (has('greet')) return D0('greet', { ex: 'happy', chips: lpChips(rl) });
  var sm = smalltalk(raw, n, rl, false); if (sm) return sm; return chatter(raw, n, pa, rl);
}
async function early(raw, n, rl, has, pa, qt) {
  var kbr = await kbLayer(raw, n, rl, has, pa, qt); if (kbr !== undefined) return kbr;
  if (RX.voiceCh.test(n)) { cycleVoice(); return null; }
  if (RX.homeReset.test(n)) { resetPos(); return [mk(rl === 'ar' ? 'رجعت مكاني الأصلي 🏠' : 'Back to my home spot 🏠', { ex: 'happy', chips: defChips(rl) })]; }
  var nm = String(raw).match(/(?:اسمي|انا اسمي|my name is|me llamo)\s+([^\s\d.,،!?؟]{2,16})/i);
  if (nm && /^(ايه|إيه|اية|مش|كام|ده|دي|فين|ليه|عايز|عاوز|ايش|what|is|the)$/i.test(nm[1])) nm = null;
  if (nm) { ME.name = nm[1]; meSave(); return [mk(L3(rl, 'اتشرفت يا ' + ME.name + '! 🤝 هفتكر اسمك على الجهاز ده بس. أخدمك إزاي؟', 'Nice to meet you, ' + ME.name + '! 🤝 I will remember it on this device only.', '¡Encantado, ' + ME.name + '! 🤝'), { ex: 'love', chips: defChips(rl), fx: function () { sfx('sparkle'); } })]; }
  var cx = calcTry(raw, rl); if (cx && !has('add') && !has('price')) return cx;
  var sm = smalltalk(raw, n, rl, true); if (sm) return sm;
  if (LPM) { var r = await understandLP(raw, n, rl, has, pa, qt); if (r !== undefined) return r; return lpGeneric(raw, n, rl, has, pa); }
  return undefined;
}

/* ====================== Z.10.4 · مخ شيكو: كلمات وردود ونكت وفوازير من البرج ====================== */
var KBX = { js: '', qa: [], right: [], wrong: [], inj: [] };
function kbSync() {
  var c = CFG(), L = [].concat(c.kb || [], c.kbx || []), js = JSON.stringify(L); if (KBX.js === js) return KBX; KBX.js = js;
  KBX.inj.forEach(function (x) { var i = x.arr.indexOf(x.v); if (i > -1) x.arr.splice(i, 1); }); KBX.inj = []; KBX.qa = []; KBX.right = []; KBX.wrong = [];
  var inj = function (arr, v) { arr.push(v); KBX.inj.push({ arr: arr, v: v }); };
  L.forEach(function (e) {
    if (!e || !e.t) return;
    if (e.t === 'qa' || e.t === 'feat') KBX.qa.push(e);
    else if (e.t === 'joke') (e.r || []).forEach(function (x) { inj(D.joke.ar, x); });
    else if (e.t === 'tip') (e.r || []).forEach(function (x) { inj(P.tip, x); });
    else if (e.t === 'riddle' && e.r && e.r[0] && e.a && e.a.length) inj(RID, [e.r[0], e.a[0] + ' ✨', e.a]);
    else if (e.t === 'right') KBX.right = KBX.right.concat(e.r || []);
    else if (e.t === 'wrong') KBX.wrong = KBX.wrong.concat(e.r || []);
  });
  return KBX;
}
function kbHit(n, e) {
  var best = 0, pad = ' ' + n + ' ', tk = n.split(' ');
  (e.k || []).forEach(function (kw) {
    var k = nrm(kw); if (!k) return; var sc = 0;
    if (k.indexOf(' ') > -1) { if (pad.indexOf(' ' + k + ' ') > -1) sc = 2 + k.split(' ').length; else if (n.indexOf(k) > -1) sc = 2; }
    else { var ks = stem(k);
      for (var i = 0; i < tk.length; i++) { var t = tk[i], ts = stem(t); if (t === k || ts === ks) { sc = 3; break; } if (k.length >= 5 && ts.length >= 4 && lev(ts, ks, 1) <= 1) sc = Math.max(sc, 2); } }
    if (sc > best) best = sc;
  });
  return best;
}
function riddleKeys(rd) {
  var out = []; (rd[2] || [rd[1]]).forEach(function (a) {
    var s = nrm(String(a).replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u2728]/gu, '')); if (!s) return;
    out.push(s, stem(s)); s.split(' ').forEach(function (w) { if (w.length >= 3) out.push(w, stem(w)); });
  });
  return out;
}
var R_OK = ['برافو! 🎉 إجابتك صح: {a}', 'عبقري! 👏 فعلًا {a}', 'صح عليك! 🥳 {a}', 'ضربت الجون ⚽ {a}'], R_NO = ['قريب… بس لأ 😄 جرّب تاني', 'مش دي، فكّر شوية 🤔', 'لأ لأ، ركّز معايا 😎 جرّب تاني'];
function riddleReact(raw, n, rd, has, qt, rl) {
  if (rl !== 'ar') return undefined; var K = KBX;
  if (/(?:^|\s)(?:مش عارف|مش عارفه|معرفش|ماعرفش|استسلمت|استسلم|الاجابه|الاجابة|الحل|قولي الاجابه|وريني الاجابه)(?:\s|$)/.test(n)) { revealRiddle(); return null; }
  if (has('add') || has('price') || has('search') || has('cartW') || has('co') || has('orders')) return undefined;
  var ks = riddleKeys(rd), ts = n.split(' ').filter(Boolean); if (!ts.length || ts.length > 6) return undefined;
  var ok = ts.some(function (t) { var s0 = stem(t); return ks.indexOf(t) > -1 || ks.indexOf(s0) > -1 || (s0.length >= 4 && ks.some(function (k) { return k.length >= 4 && lev(s0, k, 1) <= 1; })); });
  var ans = String(rd[1] || '');
  if (ok) { st.ctx.riddle = null; var tx = pick('rok', K.right.concat(R_OK)); tx = tx.replace(/\{a\}/g, ans); if (tx.indexOf(ans) < 0) tx += ' (' + ans + ')'; return [mk(tx, { ex: 'laugh', chips: defChips(rl), fx: function () { sfx('tada'); burst(['🎉', '✨'], 5); } })]; }
  try { var rs = (qt.length && A_has(BR)) ? search(qt) : null; if (rs && rs.list && rs.list.length && rs.list[0].sc / (3 * Math.max(1, rs.nn)) >= .5) return undefined; } catch (e) {}
  if (ts.length > 4 || /[?؟]/.test(raw)) return undefined;
  st.ctx.riddleTry = (st.ctx.riddleTry || 0) + 1;
  if (st.ctx.riddleTry >= 3) { revealRiddle(); return null; }
  return [mk(pick('rno', K.wrong.concat(R_NO)), { ex: 'think', btns: [{ t: '🤔 الإجابة', a: 'ans' }], chips: defChips(rl) })];
}
async function kbLayer(raw, n, rl, has, pa, qt) {
  var K; try { K = kbSync(); } catch (e) { return undefined; }
  var rd = st.ctx.riddle;
  if (rd && Date.now() - (st.ctx.riddleAt || 0) < 300000) { var rr = riddleReact(raw, n, rd, has, qt, rl); if (rr !== undefined) return rr; }
  if (!K.qa.length) return undefined;
  var feats = K.qa.filter(function (e) { return e.t === 'feat'; });
  if (feats.length && /(?:^|\s)(?:الجديد|جديد|جديدكم|مميزات|ميزات|خصائص|امكانيات|ايه الجديد)(?:\s|$)/.test(n)) {
    var lines = feats.slice(0, 6).map(function (e) { var r0 = String(e.r[0] || ''); return '• ' + (r0.length > 150 ? r0.slice(0, 147) + '…' : r0); });
    return [mk('🆕 الجديد والمميّز:\n' + lines.join('\n'), { ex: 'love', chips: LPM && lpChips ? lpChips(rl) : defChips(rl), fx: function () { sfx('sparkle'); } })];
  }
  var be = null, bs = 0; K.qa.forEach(function (e) { var sc = kbHit(n, e); if (sc > bs || (sc === bs && sc > 0 && e.s && be && !be.s)) { bs = sc; be = e; } });
  if (!be || bs < 2) return undefined;
  if (!be.s && bs < 4) { try { var rs = (qt.length && A_has(BR)) ? search(qt) : null; if (rs && rs.list && rs.list.length && rs.list[0].sc / (3 * Math.max(1, rs.nn)) >= .5) return undefined; } catch (e) {} }
  return [mk(pick('kb' + K.qa.indexOf(be), be.r), { ex: 'happy', chips: LPM && lpChips ? lpChips(rl) : defChips(rl), fx: function () { sfx('sparkle'); } })];
}
var _dc0 = defChips; defChips = function (rl) { var l = _dc0(rl); try { if (rl === 'ar' && kbSync().qa.some(function (e) { return e.t === 'feat'; }) && l.length < 7) l.push({ t: '🆕 الجديد', q: 'الجديد' }); } catch (e) {} return l; };
function tick() {
  try {
    var cfg = CFG(), show = false, S;
    if (LPM) { var tp = LPM.tp && LPM.tp(); show = !!((LPM.helper && (!LPM.ready || LPM.ready())) || LPM.platform || (tp && tp.id && !(tp.features && tp.features.shiko === false))) && cfg.landing !== false; }
    else { S = BR.S(); show = !!(S && S.tenant && S.products && S.products.length && doc.getElementById('cartBar') && !(S.feat && S.feat.shiko === false)); }
    if (cfg.mode === 'hidden') show = false;
    if (!show) { if (root) { fab.hidden = true; tip.hidden = true; if (st.open) closePanel(); rmAbort(); } return; }
    mount(); if (!st.t0) st.t0 = Date.now();
    var sh = doc.getElementById('sheet'), blocked = (sh && !sh.hidden) || doc.querySelector('.vov,#shrLock,.md.on,.lb.on');
    fab.hidden = st.open || !!blocked; if (blocked) { tip.hidden = true; rmAbort(); }
    placeFab(); var rl = appLang(), now = Date.now();
    if (!st.tipDone && !st.open && !blocked && now - st.t0 > 8000 && !RM.busy) { st.tipDone = true; var last = +ls('shr_shiko_tip') || 0; if (now - last > 72e6) { ls('shr_shiko_tip', String(now)); st.rl = rl; showTip(nextTip(rl)); } }
    if (!LPM) {
      var mn = BR.re(), f = BR.ft(), sz = S.cart ? S.cart.size : 0;
      if (st.cSz != null && sz > st.cSz) { st.cartAt = now; if (!st.open && !blocked) roamSoon('cheer'); }
      st.cSz = sz;
      if (!st.cartTip && !st.open && mn > 0 && sz && st.cartAt && now - st.cartAt > 14000 && f.total < mn) { st.cartTip = true; st.rl = rl; showTip(T('tip_cart', { left: BR.q(mn - f.total) }, rl)); }
      if (mn > 0 && sz && f.total >= mn && !st.minRoam) { st.minRoam = true; if (!st.open && !blocked) { roamSoon('cheer'); } }
    }
    if (!blocked) { life(); roamTick(); }
  } catch (e) {}
}

/* ====================== v3.3 · عقل وصوت Gemini (O-10) ======================
   كل الطلبات بتروح لدالة shiko-ai على Supabase، والمفتاح محفوظ هناك في Vault ومش في الملف ده.
   لو أي حاجة فشلت (نت، حد أقصى، إيقاف من البرج) شيكو بيكمّل بالنظام العادي والصوت العادي من غير ما العميل يحس. */

/* ====== Z.10.29.17 · حزمة شيكو: تقييم ش-58، أسئلة بلا إجابة ش-62، قايمة مصوّرة ش-50، بحث دلالي ش-52، ذاكرة الزبون ش-53، إعادة الطلب ش-54، سلة من جهاز تاني ش-67، إحصائيات التاجر ش-55/59/68 ====== */
var SBURL = 'https://wmrcjzakirjxudtovkfh.supabase.co', SBPUB = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
var CSS_X = '#shk .shk-fb{display:inline-flex;gap:4px;margin-inline-start:8px;vertical-align:middle}#shk .shk-fb button{border:0;background:rgba(127,127,127,.16);border-radius:10px;padding:1px 7px;cursor:pointer;font-size:13px;line-height:1.6}#shk .shk-fb button:active{transform:scale(.9)}#shk .shk-fbd{opacity:.65;font-size:12px;margin-inline-start:8px}';
function fsOn(k) { try { return !window.ShrFS || window.ShrFS.on(k); } catch (e) { return true; } }
function aiSide(body) { try { return fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return null; }); } catch (e) { return Promise.resolve(null); } }
function curTenant() { try { var tn = (BR && BR.S && BR.S().tenant) || {}; return String(tn.slug || tn.id || ''); } catch (e) { return ''; } }
function sendFb(btn) {
  var m = btn.closest('.shk-m'); if (!m) return; var r = +btn.getAttribute('data-fb'), box = btn.closest('.shk-fb');
  if (box) box.innerHTML = '<span class="shk-fbd">' + (r > 0 ? 'شكرًا 💛' : 'شكرًا، هتحسّن 🙏') + '</span>';
  aiSide({ mode: 'fb', rating: r > 0 ? 1 : -1, q: m.getAttribute('data-fq') || '', a: m.getAttribute('data-say-t') || '', ctx: m.getAttribute('data-fc') || 'store', tenant: curTenant() });
}
function unansLog(raw) {
  if (LPM && LPM.helper) return; raw = String(raw || '').trim(); if (raw.length < 3 || !fsOn('shiko_insights')) return;
  GA.ul = GA.ul || {}; if (GA.ul[raw]) return; GA.ul[raw] = 1;
  aiSide({ mode: 'unans', text: raw, ctx: LPM ? (LPM.platform ? 'platform' : 'landing') : 'store', tenant: curTenant() });
}
async function semMatch(raw) {
  var S = BR.S(), ps = (S.products || []).slice(0, 300); if (!ps.length || String(raw).length < 3) return [];
  var j = await aiPost({ mode: 'match', text: raw, tenant: curTenant(), list: ps.map(function (p) { return { id: String(p.id), n: pname(p) }; }) }, 15000);
  if (!j || !j.ids) return [];
  var idm = {}; ps.forEach(function (p) { idm[String(p.id)] = p.id; });
  return j.ids.map(function (x) { return idm[x]; }).filter(function (x) { return x != null; });
}
function camInit() {
  var cb = $('shk-cam'), fi = $('shk-file'); if (!cb || !fi || LPM || !fsOn('shiko_vision')) return;
  cb.hidden = false; cb.onclick = function () { fi.value = ''; fi.click(); };
  fi.onchange = function () { var f = fi.files && fi.files[0]; if (f) readList(f); };
}
function shrinkImg(file, cb) {
  var rd = new FileReader(); rd.onerror = function () { cb(null); };
  rd.onload = function () {
    var im = new Image(); im.onerror = function () { cb(null); };
    im.onload = function () { try { var w = im.width, h = im.height, k = Math.min(1, 1400 / Math.max(w, h)), cv = doc.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); cb(cv.toDataURL('image/jpeg', 0.82).split(',')[1]); } catch (e) { cb(null); } };
    im.src = rd.result;
  };
  rd.readAsDataURL(file);
}
function readList(file) {
  st.q = st.q.then(async function () {
    if (!st.open) return; unlock(); addMe('📷 قايمة مصوّرة'); showTyping(); setEx('think');
    var b64 = await new Promise(function (r) { shrinkImg(file, r); });
    if (!b64) { hideTyping(); await deliver([mk('مقدرتش أفتح الصورة دي، جرّب صورة تانية 🙏', { ex: 'sorry' })]); return; }
    var j = await aiPost({ mode: 'vision', image: b64, mime: 'image/jpeg', tenant: curTenant() }, 50000);
    hideTyping();
    if (!j || !j.items) { await deliver([mk('مقدرتش أقرا القايمة دلوقتي. جرّب تاني أو اكتبلي الأصناف 🙏', { ex: 'sorry' })]); return; }
    if (!j.items.length) { await deliver([mk('مش شايف قايمة أصناف في الصورة. صوّرها أقرب وفي نور أحسن 📷', { ex: 'think' })]); return; }
    var found = [], miss = [], seen = {};
    j.items.forEach(function (it) {
      var rs = null; try { rs = search(qObjs(parse(nrm(it.name)).toks)); } catch (e) {}
      var top = rs && rs.list && rs.list[0], conf = top ? top.sc / (3 * Math.max(1, rs.nn)) : 0;
      if (top && conf >= 0.34) { if (!seen[top.p.id]) { seen[top.p.id] = 1; found.push({ id: top.p.id, qty: it.qty || 1, name: pname(top.p) }); } } else miss.push(it.name);
    });
    st.ctx.pend = found;
    var t = 'قريت ' + j.items.length + ' صنف من الصورة، ولقيت ' + found.length + ' في المتجر:' + (found.length ? '\n' + found.slice(0, 10).map(function (x) { return '• ' + x.name + ' × ' + x.qty; }).join('\n') : '');
    if (miss.length) t += '\nمش لاقي: ' + miss.slice(0, 6).join('، ') + ' (اسأل التاجر على واتساب).';
    var btns = found.length ? [{ t: '➕ أضيف الكل للسلة', a: 'addall' }] : []; if (miss.length) btns = btns.concat(waBtn(miss.join('، '), 'ar') || []);
    await deliver([mk(t, { ex: found.length ? 'happy' : 'sorry', cards: found.slice(0, 4).map(function (x) { return x.id; }), btns: btns })]);
  });
}
function addAllPending() {
  var S = BR.S(), pend = st.ctx.pend || [];
  if (!pend.length) { deliver([mk('مفيش حاجة مستنية أضيفها 🙂', { ex: 'think' })]); return; }
  if (!BR.can()) { closePanel(); BR.signup(); return; }
  var n = 0; pend.forEach(function (x) { try { if (BR.Q(x.id) == null) return; var cur = S.cart.get(x.id) || 0, q = Math.max(BR.V(x.id) || 1, Number(x.qty) || 1); BR.mt(x.id, Math.round((cur + q) * 1000) / 1000); n++; } catch (e) {} });
  st.ctx.pend = null; st.cartAt = Date.now(); try { refreshCards(); } catch (e) {}
  deliver([mk('تمام ✔ ضفت ' + n + ' صنف للسلة. تحب تبعت الطلب ولا نكمّل؟', { ex: 'happy', chips: [chip('cart'), chip('cats')] })]);
}
async function cartFromServer() {
  var S = BR.S(); if (!S.buyer || !S.tenant) return [denyMsg(st.rl)];
  var r = null; try { r = await BR.rpc('buyer_cart_get', { p_tenant: S.tenant.id }); } catch (e) {}
  var d = r && r.data; if (!d || !d.ok) return null;
  var arr = (Array.isArray(d.cart) ? d.cart : []).filter(function (e) { return Array.isArray(e) && e[0] && BR.ne(e[0]) && BR.Q(e[0]) != null && Number(e[1]) > 0; });
  if (!arr.length) return [mk('سلتك المحفوظة فاضية. أي حاجة تضيفها من جهاز تاني وانت مسجّل دخول هتلاقيها هنا تلقائي 🙂', { ex: 'think' })];
  var add = 0; arr.forEach(function (e) { var cur = S.cart.get(e[0]) || 0; if (cur < Number(e[1])) { BR.mt(e[0], Number(e[1])); add++; } });
  st.cartAt = Date.now(); try { refreshCards(); } catch (e) {}
  return [mk('جبت سلتك المحفوظة من جهازك التاني: ' + arr.length + ' صنف' + (add ? '' : ' (كانوا عندك أصلًا)') + ' ✔', { ex: 'happy', chips: [chip('cart')] })];
}
async function reorderMsg(rl) {
  var S = BR.S(); if (!S.buyer) return null; var lo = await lastOrder(); if (!lo) return null;
  var r = await BR.from('order_items').select('product_id,qty,product_name').eq('order_id', lo.id), rows = (r && r.data) || [], found = [], gone = 0;
  rows.forEach(function (x) { var p = x.product_id && BR.ne(x.product_id); if (p && BR.Q(p.id) != null) found.push({ id: p.id, qty: Number(x.qty) || 1, name: pname(p) }); else gone++; });
  if (!found.length) return null;
  st.ctx.pend = found;
  var t = 'آخر طلب ليك كان فيه ' + rows.length + ' صنف' + (gone ? ' (منهم ' + gone + ' مش متاح دلوقتي)' : '') + '. أضيف المتاح للسلة؟\n' + found.slice(0, 8).map(function (x) { return '• ' + x.name + ' × ' + x.qty; }).join('\n');
  return [mk(t, { ex: 'happy', cards: found.slice(0, 4).map(function (x) { return x.id; }), btns: [{ t: '🔁 أضيف الكل للسلة', a: 'addall' }, { t: U('no', rl), a: 'no' }] })];
}
function memPull() {
  if (LPM || GA.memDone || !fsOn('shiko_memory')) return; var S = BR && BR.S && BR.S(); if (!S || !S.buyer || !S.tenant || !BR.rpc) return; GA.memDone = 1;
  Promise.resolve(BR.rpc('shiko_mem_get', { p_tenant: S.tenant.id })).then(function (r) {
    var d = r && r.data; if (!d || !d.ok || !d.facts) return; var f = d.facts;
    (f.qs || []).forEach(function (q) { if (ME.qs.indexOf(q) < 0) ME.qs.unshift(q); }); ME.qs = ME.qs.slice(-6);
    (f.fav || []).forEach(function (x) { if (ME.fav.indexOf(x) < 0) ME.fav.unshift(x); }); ME.fav = ME.fav.slice(-8);
    if (!ME.name && f.name) ME.name = f.name;
    ls('shr_shiko_me', JSON.stringify({ name: ME.name, visits: ME.visits, last: ME.last, qs: ME.qs, fav: ME.fav }));
  }).catch(function () {});
}
function memPushSoon() {
  if (LPM || !fsOn('shiko_memory')) return; var S = BR && BR.S && BR.S(); if (!S || !S.buyer || !S.tenant || !BR.rpc) return;
  clearTimeout(GA.mt); GA.mt = setTimeout(function () { try { BR.rpc('shiko_mem_set', { p_tenant: S.tenant.id, p_facts: { name: ME.name, qs: ME.qs.slice(-6), fav: ME.fav.slice(-8) } }); } catch (e) {} }, 3000);
}
async function insightsMsg() {
  var tok = ''; try { var o = JSON.parse(localStorage.getItem('sb-shr-merchant-auth-token') || '{}'); tok = o.access_token || (o.currentSession && o.currentSession.access_token) || ''; } catch (e) {}
  if (!tok) return [mk('محتاج تكون داخل بحسابك عشان أعرض إحصائيات شيكو 🙏', { ex: 'sorry' })];
  var H = { apikey: SBPUB, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' };
  var tr = await fetch(SBURL + '/rest/v1/tenants?select=id,slug,name&limit=1', { headers: H }).then(function (r) { return r.json(); }).catch(function () { return null; });
  var t = tr && tr[0]; if (!t || !t.id) return [mk('معرفتش أحدد متجرك دلوقتي، جرّب تاني بعد لحظة 🙏', { ex: 'sorry' })];
  var d = await fetch(SBURL + '/rest/v1/rpc/tenant_shiko_insights', { method: 'POST', headers: H, body: JSON.stringify({ p_tenant: t.id, p_days: 14 }) }).then(function (r) { return r.json(); }).catch(function () { return null; });
  if (!d || d.code || d.message) return [mk('الإحصائيات مش متاحة دلوقتي (' + ((d && (d.message || d.code)) || 'خطأ') + ') 🙏', { ex: 'sorry' })];
  var un = (d.unanswered || []).slice(0, 6), tx = 'إحصائيات شيكو في متجرك آخر ' + d.days + ' يوم:\n• ' + (d.period_chats || 0) + ' محادثة (النهارده ' + (d.today || 0) + ' من ' + (d.cap_day || '—') + ' في اليوم حسب باقتك)\n• تقييم الزباين: 👍 ' + (d.up || 0) + ' و 👎 ' + (d.down || 0);
  if (un.length) tx += '\n\nأسئلة زباينك اللي معرفتش أجاوبها (ضيف منتجات أو أسئلة شائعة بيها):\n' + un.map(function (x) { return '• ' + x.q + ' (' + x.n + ' مرة)'; }).join('\n'); else tx += '\n\nمفيش أسئلة معلّقة، شغّال تمام ✔';
  tx += '\n\n🤖 لينك بوت تيليجرام لزباينك: https://t.me/Shahbander_App_bot?start=s_' + t.slug;
  return [mk(tx, { ex: 'happy', chips: LPM && LPM.chips ? LPM.chips() : [] })];
}

var AI_URL = 'https://wmrcjzakirjxudtovkfh.supabase.co/functions/v1/shiko-ai';
var GA = { off: 0, cache: {}, keys: [], hist: [] };
function aiOn() {
  try {
    if (ls('shr_shiko_ai') === '0' || GA.off > Date.now()) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    var S = BR && BR.S && BR.S(); if (S && S.feat && S.feat.shiko_ai === false) return false;
    return CFG().ai !== false;
  } catch (e) { return false; }
}
function aiVoiceOn() {
  /* Z.10.27: الصوت مابقاش بيتوقف لما الشات يفشل مرة (ده كان سبب «بيتكلم مرة وبعدين يسكت»). */
  try {
    if (ls('shr_shiko_ai') === '0' || ls('shr_shiko_gv') === '0') return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    var S = BR && BR.S && BR.S(); if (S && S.feat && S.feat.shiko_ai === false) return false;
    return CFG().ai !== false && CFG().gvoice !== false && !(GA.offT > Date.now()) && !!(window.AudioContext || window.webkitAudioContext);
  } catch (e) { return false; }
}
function robotOK() { return ls('shr_shiko_gv') === '0' || CFG().gvoice === false; }
function aiPost(body, ms) {
  var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 30000);
  return fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
    .then(function (r) { clearTimeout(t); return r.json(); })
    .then(function (j) { if (!j || !j.ok) { if (j && (j.why === 'off' || j.why === 'nokey' || j.why === 'ip' || j.why === 'day')) { if (body.mode === 'tts' && (j.why === 'ip' || j.why === 'day')) GA.offT = Date.now() + 300000; else GA.off = Date.now() + 300000; } return null; } return j; })
    .catch(function () { clearTimeout(t); if (body.mode !== 'tts') GA.off = Date.now() + 8000; return null; });
}
function aiCtx(raw) {
  var S = BR.S(), res = null, list = [], ids = {}, idMap = {};
  try { res = search(qObjs(parse(nrm(raw)).toks)); } catch (e) {}
  ((res && res.list) || []).slice(0, 10).forEach(function (x) { if (x && x.p && !ids[x.p.id]) { ids[x.p.id] = 1; list.push(x.p); } });
  (S.products || []).some(function (p) { if (list.length >= 14) return true; if (p && !ids[p.id]) { ids[p.id] = 1; list.push(p); } return false; });
  var cat = list.map(function (p) { idMap[String(p.id)] = p.id; var pr = null; try { pr = BR.Q(p.id); } catch (e) {} return { id: String(p.id), n: pname(p), p: pr == null ? null : pr, u: p.size_label || '' }; });
  var cart = []; try { S.cart.forEach(function (q, id) { var p = BR.ne(id); if (p) cart.push({ n: pname(p), q: q }); }); } catch (e) {}
  var cats = []; try { (S.cats || []).slice(0, 30).forEach(function (c) { var n = BR.M(c, 'name'); if (n) cats.push(n); }); } catch (e) {}
  var tn = S.tenant || {};
  return { hit: ((res && res.list) || []).length, cat: cat, cart: cart, cats: cats, idMap: idMap, tenant: String(tn.slug || tn.id || ''), store: (BR.N && BR.N()) || '' };
}

/* ش-111 (Z.10.29.8): مصدر واحد للعروض في كل سياقات شيكو (متجر وهبوط). بيجمع عروض المتجر (ShrOff) وعرض صفحة الهبوط، ويستبعد المنتهي، ويشيل المكرر. أي مكان تاني يسأل عن العروض لازم يعدّي من هنا. */
function promoAll() {
  var out = [], now = Date.now(), seen = {};
  function live(e) { if (!e) return true; var t = Date.parse(e); return isNaN(t) || t > now; }
  function add(o) { var k = String(o.name || '').replace(/\s+/g, ' ').trim(); if (!k || seen[k]) return; seen[k] = 1; o.name = k; out.push(o); }
  try { ((window.ShrOff && ShrOff.list && ShrOff.list()) || []).forEach(function (o) { if (o && live(o.ends_at)) add({ id: o.id, name: o.name, descr: o.descr || '', kind: o.kind || 'offer', ends_at: o.ends_at || null, src: 'store' }); }); } catch (e) {}
  try { var L = (typeof LPM !== 'undefined' && LPM && LPM.tp && LPM.tp() && LPM.tp().landing) || {}, lo = L.offer; if (lo && lo.text && live(lo.ends_at)) add({ id: 'landing', name: lo.text, descr: lo.code ? 'الكود: ' + lo.code : '', kind: 'landing', ends_at: lo.ends_at || null, code: lo.code || '', src: 'landing' }); } catch (e) {}
  return out;
}
function promoText(l) { return l.slice(0, 5).map(function (o) { return o.name + (o.descr ? ' — ' + o.descr : '') + (o.ends_at ? ' (لحد ' + new Date(o.ends_at).toLocaleDateString('ar-EG') + ')' : ''); }).join(' | '); }
/* N-11 (Z.10.19): أسئلة المتجر الشائعة بتتبعت لشيكو كمعرفة (لو التاجر كاتبها في صفحة الهبوط). من غير اختراع: لو مفيش، شيكو يحوّل للواتساب. */
function aiKb() {
  try {
    var L = (typeof LPM !== 'undefined' && LPM && LPM.tp && LPM.tp() && LPM.tp().landing) || {}, F = ((typeof LPM !== 'undefined' && LPM && LPM.faq) || []).concat(L.faq || []);
    var kb = F.filter(function (f) { return f && f.q && f.a; }).slice(0, 11).map(function (f) { return { q: String(f.q).slice(0, 120), a: String(f.a).slice(0, 260) }; });
    try { if (typeof LPM !== 'undefined' && LPM && LPM.platform && st.plansD) kb.unshift({ q: 'ايه الباقات واسعارها', a: plansText(st.plansD).slice(0, 700) }); } catch (e) {} try { var pl = promoAll(); if (pl.length) kb.unshift({ q: 'فيه عروض أو خصومات أو كوبونات؟', a: 'العروض الشغالة دلوقتي: ' + promoText(pl) }); else kb.unshift({ q: 'فيه عروض أو خصومات أو كوبونات؟', a: 'مفيش عروض شغالة دلوقتي. ما تخترعش عروض.' }); } catch (e) {}
    return kb;
  } catch (e) { return []; }
}
/* Z.10.29.4: حماية من تكرار الموديل (sub_plan.. / تواريخ / رقم واتساب) وتسريب "opts" جوه الكلام. بتنضّف j.say قبل العرض والنطق. */
function cleanSay(s) {
  try {
    s = String(s == null ? '' : s);
    /* Z.10.29.12: حروف غريبة بتتسرّب من الموديل جوه الكلمة العربية (صينية/كورية/يابانية/سيريلية/هندية/تايلاندي أو رموز تحكم خفية). بتتشال لو لازقة في حرف عربي، وكلمة «链接/link» بتتحوّل «لينك». */
    s = s.replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff\ufffd\u00ad\u034f\u061c]/g, '');
    s = s.replace(/(?:链接|連結|リンク|링크|ссылка|ссылку)/gi, 'لينك');
    s = s.replace(/([\u0600-\u06ff])[\u0400-\u04ff\u0900-\u097f\u0e00-\u0e7f\u1100-\u11ff\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]+(?=[\u0600-\u06ff])/g, '$1');
    s = s.replace(/[\u0400-\u04ff\u0900-\u097f\u0e00-\u0e7f\u1100-\u11ff\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]+(?=[\u0600-\u06ff])/g, '').replace(/([\u0600-\u06ff])[\u0400-\u04ff\u0900-\u097f\u0e00-\u0e7f\u1100-\u11ff\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]+/g, '$1');
    var m = s.search(/["\u201d\u00bb]?\s*,?\s*["\u201c]?(opts|mood|ids|act|fill|go)["\u201d]?\s*:\s*[\["{\w]/);
    if (m > 12) s = s.slice(0, m);
    var d = s.match(/\d{8,}/g);
    if (d) { var seen = {}, cut = -1; d.some(function (x) { seen[x] = (seen[x] || 0) + 1; if (seen[x] >= 3) { cut = s.indexOf(x, s.indexOf(x) + 1) + x.length; return true; } return false; }); if (cut > 0) s = s.slice(0, cut); }
    var prev = '', guard = 0;
    while (prev !== s && guard++ < 4) { prev = s; s = s.replace(/([^\s]{3,40}?)\1{2,}/g, '$1').replace(/(.{4,60}?)(?:\s*\1){2,}/g, '$1'); }
    s = s.replace(/[\s,"'\[\]{}:]+$/, '').trim();
    if (s.length > 700) { var c = s.slice(0, 700), k = Math.max(c.lastIndexOf('.'), c.lastIndexOf('؟'), c.lastIndexOf('!'), c.lastIndexOf('\u061f'), c.lastIndexOf('\n')); s = (k > 200 ? c.slice(0, k + 1) : c).trim(); }
    return s;
  } catch (e) { return String(s || ''); }
}
async function aiAnswer(raw, fb) {
  try { memPull(); } catch (e) {}
  var rl = st.rl || appLang(), hp = !!(LPM && LPM.helper), pl = !!(LPM && LPM.platform && !hp), ld = !!(LPM && !LPM.platform && !hp);
  if (ld) { try { await lpCatalog(); } catch (e) {} }
  var cx = aiCtx(raw);
  showTyping(); setEx('think');
  if (!hp && !pl && !ld && !cx.hit && fsOn('shiko_semantic')) { try { var sm = await semMatch(raw); if (sm.length) { var front = []; sm.forEach(function (pid) { var pp = BR.ne(pid); if (!pp) return; var id0 = String(pid); cx.idMap[id0] = pid; var pr0 = null; try { pr0 = BR.Q(pid); } catch (e) {} cx.cat = cx.cat.filter(function (c1) { return c1.id !== id0; }); front.push({ id: id0, n: pname(pp), p: pr0 == null ? null : pr0, u: pp.size_label || '' }); }); cx.cat = front.concat(cx.cat).slice(0, 18); } } catch (e) {} }
  var body = { mode: 'chat', text: raw, lang: rl, ch: st.ch, user: (function () { try { return userName(); } catch (e) { return ''; } })(), store: cx.store, tenant: cx.tenant, catalog: cx.cat, cats: cx.cats, cart: cx.cart, kb: aiKb(), hist: GA.hist.slice(-10), ctx: hp ? LPM.helper : pl ? (LPM.mk ? 'marketer' : 'platform') : ld ? 'landing' : 'store', mk: (pl && LPM.mk) ? String(LPM.mk) : undefined };
  try { var cf0 = CFG(); if (cf0.tone) body.tone = String(cf0.tone); if (cf0.tone_note) body.tone_note = String(cf0.tone_note).slice(0, 160); } catch (e) {}
  try { if (!hp && !pl && !ld && fsOn('shiko_memory') && (ME.qs.length || ME.fav.length)) body.mem = { qs: ME.qs.slice(-5), fav: ME.fav.slice(-5) }; } catch (e) {}
  try { if (!hp && !pl) body.offers = promoAll().slice(0, 8).map(function (o) { return { n: String(o.name || '').slice(0, 60), k: String(o.kind || ''), d: String(o.descr || '').slice(0, 120) }; }); } catch (e) {}
  if (hp) { try { body.ui = LPM.ui ? LPM.ui() : {}; body.facts = LPM.facts ? LPM.facts() : {}; body.store = LPM.name || ''; } catch (e) {} }
  if (pl && LPM.mk && LPM.facts) { try { body.facts = LPM.facts() || {}; } catch (e) {} }
  if (pl) { try { body.inds = (LPM.inds && LPM.inds()) || []; } catch (e) {} body.draft = GA.draft || {}; }
  if (ld) { try { var tp0 = (LPM.tp && LPM.tp()) || {}, L0 = tp0.landing || {}; body.info = { name: BR.N(), bullets: (L0.bullets || []).slice(0, 6), offer: (L0.offer && L0.offer.text) || '', min_order: tp0.min_order || 0 }; } catch (e) {} body.draft = GA.draft || {}; }
  var j = await aiPost(body, 45000);
  if (j && j.say && (j.say.length > 900 || /["\u201d]\s*,?\s*["\u201c]?(opts|mood|ids)["\u201d]?\s*:/.test(j.say) || cleanSay(j.say).length < j.say.length * 0.6)) { var j2 = await aiPost(body, 45000); if (j2 && j2.say) j = j2; }
  hideTyping();
  if (!j || !j.say) return null;
  j.say = cleanSay(j.say); if (!j.say) return null;
  if (j.mood === 'sorry') { try { unansLog(raw); } catch (e) {} }
  GA.hist.push({ r: 'u', t: raw }); GA.hist.push({ r: 'm', t: j.say }); if (GA.hist.length > 20) GA.hist = GA.hist.slice(-20);
  var ids = (j.ids || []).map(function (x) { return cx.idMap[String(x)]; }).filter(function (x) { return x != null; });
  var o = { ex: j.mood || 'happy', chips: (fb && fb.chips) || defChips(rl) };
  if (j.opts && j.opts.length) { o.chips = j.opts.filter(function (x) { return typeof x === 'string' && x.length < 60 && !/[":\[\]{}]/.test(x); }).slice(0, 4).map(function (x) { return { t: String(x).slice(0, 40), q: String(x).slice(0, 120) }; }); }
  if (ids.length) { o.cards = ids; st.ctx.lastIds = ids; st.ctx.lastProd = ids[0]; st.ctx.lastQ = raw; }
  var fl = j.fill || {}, dr = GA.draft = GA.draft || {};
  ['field', 'plan', 'name', 'phone', 'pay'].forEach(function (k) { if (fl[k]) dr[k] = fl[k]; });
  var btns = [];
  if (j.act === 'wizard' && (pl || ld)) btns.push({ t: pl ? '✨ كمّل التسجيل' : '📞 راجع وابعت بياناتي', a: 'wiz:' + encodeURIComponent(JSON.stringify(dr)) });
  else if (j.act === 'plans' && pl) btns.push({ t: '💳 شوف الباقات', a: 'go:plan1' });
  else if ((j.act === 'install' || j.act === 'apps') && (pl || ld || !LPM)) btns.push({ t: '📲 ثبّت التطبيق', a: 'install' });
  else if (j.act === 'go' && j.go) { if (hp) { var gl = ''; try { (LPM.ui().tabs || []).forEach(function (x) { if (x.k === j.go) gl = x.t; }); } catch (e) {} btns.push({ t: '🔀 افتح «' + (gl || j.go) + '»', a: 'hgo:' + j.go }); } else if (pl && j.go === 'partners') btns.push({ t: '🤝 كن مسوّقًا', href: 'partners.html' }); }
  else if (j.act === 'wa') { try { btns = btns.concat(waBtn(raw, rl) || []); } catch (e) {} }
  if (fb && fb.btns && fb.btns.length && !ids.length && !pl && !hp) btns = btns.concat(fb.btns);
  if (btns.length) o.btns = btns;
  o.fb = { q: raw, c: body.ctx };
  return [mk(j.say, o)];
}
/* صوت Gemini: PCM 16-bit mono → WebAudio */
function b64pcm(b64, rate) {
  var bin = atob(b64), n = bin.length >> 1, a = actx(), buf = a.createBuffer(1, n, rate || 24000), ch = buf.getChannelData(0), i, v;
  for (i = 0; i < n; i++) { v = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8); if (v & 0x8000) v -= 0x10000; ch[i] = v / 32768; }
  return buf;
}
var GV = [['Kore', 'أنثوي هادي'], ['Puck', 'ذكوري مرح'], ['Aoede', 'أنثوي ناعم'], ['Charon', 'ذكوري رزين'], ['Fenrir', 'ذكوري حماسي'], ['Leda', 'أنثوي شبابي'], ['Zephyr', 'أنثوي مشرق'], ['Orus', 'ذكوري قوي'], ['Callirrhoe', 'أنثوي واثق'], ['Enceladus', 'ذكوري ناعم'], ['Sulafat', 'أنثوي دافي'], ['Gacrux', 'أنثوي ناضج']];
function gOf(n) { for (var i = 0; i < GV.length; i++) if (GV[i][0] === n) return GV[i][1].indexOf('ذكوري') === 0 ? 'boy' : 'girl'; return null; }
function gvoice() { var v = ls('shr_shiko_gvn'), g = girl() ? 'girl' : 'boy'; if (v && gOf(v) === g) return v; return girl() ? 'Kore' : 'Puck'; } /* Z.10.29: شيكو = أصوات ذكورية بس، شيكا = أنثوية بس */
function chunkTts(t) {
  t = String(t).slice(0, 640);
  if (t.length <= 500) return [t];
  var parts = t.match(/[^.!؟?\n]+[.!؟?]*/g) || [t], out = [], cur = '', lim = 110;
  parts.forEach(function (p) { p = p.trim(); if (!p) return; if (cur && (cur + ' ' + p).length > lim) { out.push(cur); cur = p; lim = 230; } else cur = cur ? cur + ' ' + p : p; });
  if (cur) out.push(cur);
  var f = []; out.forEach(function (p) { while (p.length > 300) { var k = p.lastIndexOf(' ', 260); if (k < 60) k = 260; f.push(p.slice(0, k)); p = p.slice(k).trim(); } if (p) f.push(p); });
  return f.slice(0, 4);
}
function tts1(t, l, v) {
  var key = l + '|' + v + '|' + t, buf = GA.cache[key];
  if (buf) return Promise.resolve(buf);
  return aiPost({ mode: 'tts', text: t, lang: l, ch: st.ch, voice: v, tenant: (BR && BR.S && BR.S().tenant && (BR.S().tenant.slug || BR.S().tenant.id)) || '' }, 40000).then(function (j) {
    if (!j || !j.audio) return null;
    try { buf = b64pcm(j.audio, j.rate); } catch (e) { return null; }
    GA.cache[key] = buf; GA.keys.push(key); if (GA.keys.length > 24) delete GA.cache[GA.keys.shift()];
    return buf;
  });
}
function playBuf(buf) {
  return new Promise(function (res) {
    var a = actx(), src = a.createBufferSource(), gn = null; src.buffer = buf; try { gn = a.createGain(); var t0 = a.currentTime, du = buf.duration; gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(1, t0 + 0.025); if (du > 0.12) { gn.gain.setValueAtTime(1, t0 + du - 0.05); gn.gain.linearRampToValueAtTime(0, t0 + du); } src.connect(gn); gn.connect(a.destination); } catch (e) { try { src.connect(a.destination); } catch (e2) {} } st.gsrc = src;
    src.onended = function () { if (st.gsrc === src) st.gsrc = null; res(); }; src.start(0);
  });
}
async function gSpeak(t, tok) {
  var l = st.rl || appLang(), v = gvoice(), parts = chunkTts(t);
  if (!parts.length) return true;
  status('speak');
  var ps = parts.map(function (p) { return tts1(p, l, v); });
  var first = await ps[0]; if (tok !== st.spTok) return true;
  if (!first) { first = await tts1(parts[0], l, v); if (tok !== st.spTok) return true; if (!first) return false; }
  var a = actx(); try { if (a.state === 'suspended') await a.resume(); } catch (e) {}
  flag('talk', true); status('speak');
  for (var i = 0; i < ps.length; i++) {
    var b = i === 0 ? first : await ps[i]; if (tok !== st.spTok) return true;
    if (!b) { b = await tts1(parts[i], l, v); if (tok !== st.spTok) return true; }
    if (!b) break;
    await playBuf(b); if (tok !== st.spTok) return true;
  }
  if (tok === st.spTok) { flag('talk', false); status('ready'); }
  return true;
}
function speak(text, ex) {
  if (!voiceAllowed()) return;
  var t = clean4speech(text); if (!t) return;
  /* Z.10.27: صوت Gemini أولًا (طلب واحد للرد كله). لو فشل مرتين، صوت الجهاز بدل السكوت. شيكو ما يسكتش. */
  if (robotOK() || !aiVoiceOn()) { speakLocal(text, ex); return; }
  stopSpeak(); var tok = st.spTok;
  gSpeak(t, tok).then(function (ok) {
    if (ok || tok !== st.spTok) return true;
    return new Promise(function (r) { setTimeout(r, 700); }).then(function () { return tok === st.spTok ? gSpeak(t, tok) : true; });
  }).then(function (ok) {
    if (!ok && tok === st.spTok) { GA.offT = Date.now() + 40000; speakLocal(text, ex); }
  }, function () { if (tok === st.spTok) speakLocal(text, ex); });
}
function init() {
  if (!doc) return;
  var boot = function () {
    meLoad(); st.ch = ls('shr_shiko_c') === 'girl' ? 'girl' : 'boy'; st.voice = ls('shr_shiko_v') === '1'; st.pos = posLoad(); setInterval(tick, 1000); tick();
    window.__shiko = { open: function () { mount(); openPanel(); }, ask: function (t) { ask(t); }, st: st, home: resetPos, roam: roam, voices: function () { return loadVoices().map(function (v) { return v.name + ' | ' + v.lang; }); }, ai: function () { return { on: aiOn(), voice: aiVoiceOn(), offUntil: GA.off, cached: GA.keys.length }; }, vdiag: function () { return { err: st.vErr || null, voices: loadVoices().length, chosen: (voiceFor(appLang()) || {}).name || null }; } };
    try { loadVoices(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) {}
  };
  if (window.__shrLP) { LPM = window.__shrLP; BR = lpBridge(LPM); boot(); return; }
  if (window.__shrHelper) { LPM = window.__shrHelper; LPM.helper = LPM.helper || 'admin'; LPM.platform = false; LPM.tp = LPM.tp || function () { return { id: 'h', name: LPM.name || 'شاهبندر' }; }; BR = lpBridge(LPM); boot(); return; }
  var tries = 0, w = setInterval(function () { if (window.__shr) { clearInterval(w); BR = window.__shr; boot(); } else if (++tries > 60) clearInterval(w); }, 250);
}

if (typeof module !== 'undefined' && module.exports) module.exports = { _set: function (b) { BR = b; }, _lp: function (l) { LPM = l; BR = lpBridge(l); }, nrm: nrm, parse: parse, qObjs: qObjs, search: search, understand: understand, st: st, parseSize: parseSize, detect: detect, T: T, segments: segments, calcEval: calcEval, smalltalk: smalltalk, pick: pick, _pick: function () { return null; } };
init();
})();
/* Z.10.29: تحميل مفاتيح الميزات لو الصفحة ما حمّلتهاش */
try { if (!window.ShrFS) { var _fs = document.createElement('script'); _fs.src = '/shr-fs.js'; document.head.appendChild(_fs); } } catch (e) {}
