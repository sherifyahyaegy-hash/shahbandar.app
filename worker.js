/* worker.js — معاينة واتساب باسم ولوجو كل تاجر (اختياري). بيشتغل قدّام ملفات الموقع على Cloudflare، ومحدود في run_worker_first بـ4 مسارات بس.
   لو الرابط فيه ?t=اسم-التاجر على / أو /lp بيغيّر وسوم المعاينة: اسم مؤسسة التاجر + لوجوه (أو صورة المنتج في لينك ?pr=). أي رابط تاني بيعدّي زي ما هو.
   لو التاجر مالوش لوجو بتفضل صورة المنصة. لو حصل أي خطأ بيرجّع الصفحة العادية (مفيش حاجة بتتعطل).
   Z.10.29.14: اللوجو كان بيتجاب لمنتج بصورة بس؛ دلوقتي الأولوية: صورة المنتج ← لوجو التاجر المربع ← لوجو التاجر ← افتراضي المنصة. وسوم og:image:alt وtwitter بتتضاف لو ناقصة. */
const SB = 'https://wmrcjzakirjxudtovkfh.supabase.co';
const KEY = 'sb_publishable_LlsWXjgBuAUHmZ1sEbI10Q_x8tyNX4Z';
const pub = (p) => SB + '/storage/v1/object/public/product-images/' + String(p).split('/').map(encodeURIComponent).join('/');
const rpc = (fn, body) => fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
export default {
  async fetch(req, env) {
    const res = await env.ASSETS.fetch(req);
    try {
      const u = new URL(req.url);
      const t = (u.searchParams.get('t') || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
      const ok = t && (u.pathname === '/' || u.pathname === '/index.html' || u.pathname === '/lp' || u.pathname === '/lp.html');
      if (!ok || !(res.headers.get('content-type') || '').includes('text/html')) return res;
      const j = await rpc('landing_public', { p_slug: t });
      if (!j || !j.name || j.lp_state === 'missing') return res;
      const isLp = u.pathname === '/lp' || u.pathname === '/lp.html';
      const offer = u.searchParams.get('o') ? ' — عرض خاص' : '';
      let title = j.name + offer;
      let desc = (isLp ? 'صفحة ' : 'متجر ') + j.name + ': أسعار جملة وقطاعي واطلب أونلاين.';
      let img = j.logo_square_path ? pub(j.logo_square_path) : (j.logo_path ? pub(j.logo_path) : '');
      let alt = j.name;
      /* لينك منتج (?pr=): الاسم والوصف والسعر للمنتج، والصورة صورته لو له صورة وإلا لوجو التاجر */
      const pr = u.searchParams.get('pr');
      if (pr && !isLp) {
        try {
          const pj = await rpc('product_public', { p_slug: t, p_product: pr });
          if (pj && pj.product && pj.product.name_ar) {
            title = pj.product.name_ar + ' — ' + j.name;
            const d = String(pj.product.description_ar || '').replace(/\s+/g, ' ').trim();
            desc = (d ? d.slice(0, 140) : 'اطلب ' + pj.product.name_ar + ' من ' + j.name) + (pj.price != null ? ' — ' + pj.price + ' ج' : '');
            if (pj.product.image_path) { img = pub(pj.product.image_path); alt = pj.product.name_ar; }
          }
        } catch (e) {}
      }
      const want = { 'og:title': title, 'og:description': desc, 'og:site_name': j.name, 'og:type': 'website' };
      const nm = { description: desc, 'twitter:card': img ? 'summary_large_image' : 'summary', 'twitter:title': title, 'twitter:description': desc };
      if (img) { want['og:image'] = img; want['og:image:alt'] = alt; nm['twitter:image'] = img; }
      const seenP = {}, seenN = {};
      let rw = new HTMLRewriter();
      Object.keys(want).forEach((k) => { rw = rw.on('meta[property="' + k + '"]', { element(e) { e.setAttribute('content', want[k]); seenP[k] = 1; } }); });
      Object.keys(nm).forEach((k) => { rw = rw.on('meta[name="' + k + '"]', { element(e) { e.setAttribute('content', nm[k]); seenN[k] = 1; } }); });
      if (img) rw = rw.on('meta[property="og:image:width"]', { element(e) { e.remove(); } }).on('meta[property="og:image:height"]', { element(e) { e.remove(); } }).on('meta[property="og:image:type"]', { element(e) { e.remove(); } });
      const q = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
      rw = rw.on('title', { element(e) { e.setInnerContent(title); } })
        .on('head', { element(e) { e.onEndTag((end) => {
          let h = '';
          Object.keys(want).forEach((k) => { if (!seenP[k]) h += '<meta property="' + k + '" content="' + q(want[k]) + '">'; });
          Object.keys(nm).forEach((k) => { if (!seenN[k]) h += '<meta name="' + k + '" content="' + q(nm[k]) + '">'; });
          if (h) end.before(h, { html: true });
        }); } });
      return rw.transform(res);
    } catch (e) { return res; }
  },
};
