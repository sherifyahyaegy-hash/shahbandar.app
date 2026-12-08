#!/usr/bin/env python3
"""build.py — شغّله قبل كل تسليم: بيولّد shop.html (تطبيق الزبون بنطاق ./shop) من index.html ويتأكد إنهم متطابقين.
Cloudflare بيحوّل /index.html إلى / فالتطبيق كان بيطلع برّه نطاقه، عشان كده للتطبيق نسخة باسم تانى."""
import shutil, hashlib, sys
shutil.copyfile('index.html', 'shop.html')
h = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
assert h('index.html') == h('shop.html'), 'shop.html مش مطابق'
print('shop.html = index.html OK')
