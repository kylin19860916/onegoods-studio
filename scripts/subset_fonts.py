"""OGS fix4 字体子集化（獅尾圓體 Swei Gothic ＋ DynaPuff）。

用法：
  python3 subset_fonts.py --repo /path/to/ogs-live --src /path/to/ttf --out public/assets/fonts/site [--extra-text 额外字]
  --src 目录需放（见 fix4 §1.4 下载来源）：
    SweiGothicCJKtc-Black.ttf  SweiGothicCJKtc-Bold.ttf
    SweiGothicCJKsc-Black.ttf  SweiGothicCJKsc-Bold.ttf   （简中页面用）
    DynaPuff[wdth,wght].ttf
输出：
  swei-{tc,sc}-{900,700}-core.woff2   站内文案用字（繁中＝translations.json 繁中值＋源码写死的繁中；简中＝key＋源码；含全形标点）
  swei-tc-{900,700,400}-ext.woff2         Big5 常用字 5401 字减去 core（给用户输入的名字等；靠 unicode-range，页面没用到就不下载）
  dynapuff.woff2                          拉丁＋数字＋常用符号，wdth 固定 100，wght 400–700 可变
  fonts.css                               对应 @font-face（含 unicode-range、font-display:swap）
  sizes.json                              每个档案的 KB
可重复执行；文案改了就重跑（build 前跑一次即可）。
"""
import argparse, glob, json, os, re
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ap = argparse.ArgumentParser()
ap.add_argument('--repo', required=True); ap.add_argument('--src', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--extra-text', default=''); ap.add_argument('--url-prefix', default='')
ap.add_argument('--catalog', help='Public GET /api/catalog response JSON, including locale translations')
ap.add_argument('--catalog-copy', help='Optional localized catalog copy draft JSON')
ap.add_argument('--weights', default='900,700', help='默认只出 Black/Bold；内文用系统黑体，见 fix4 §1.4')
ap.add_argument('--ext', action='store_true', help='另出 Big5 常用字扩展档（每字重约 850 KB；默认不出）')
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)

CJK = re.compile(r'[　-〿㐀-鿿豈-﫿！-～‘-”…·×]')
def collect(paths):
    s = set()
    for p in paths:
        s |= set(CJK.findall(open(p, encoding='utf-8', errors='ignore').read()))
    return s

files = [path for suffix in ('html', 'js', 'inc')
         for path in glob.glob(os.path.join(a.repo, 'src', '*.' + suffix))]
tr = os.path.join(a.repo, 'src', 'translations.json')
def enc(c, cs):
    try: c.encode(cs); return True
    except Exception: return False
src = collect(files) | set(CJK.findall(a.extra_text))  # 源码是简中原文＋少量写死的繁中（如 賣貨便）＋程序注释
keys, tcv = set(), set()
if os.path.exists(tr):
    for k, v in json.load(open(tr, encoding='utf-8')).items():  # key = 简中原文，v[0] = 繁中，v[1] = 英文
        keys |= set(CJK.findall(k))
        if isinstance(v, list) and v: tcv |= set(CJK.findall(str(v[0])))
PUNCT = set('，。！？「」、：；（）｜…·×')
ASCII = set(chr(c) for c in range(0x20, 0x7F))
# 繁中页：翻译繁中值 ＋ 源码里不属于简中原文、且在 Big5 里的字（写死的繁中）
tc = tcv | {c for c in src if c not in keys and enc(c, 'big5')} | PUNCT
# 简中页：翻译 key ＋ 源码里在 GB2312 里的字
sc = keys | {c for c in src if enc(c, 'gb2312')} | PUNCT
# Collect exact localized storefront strings, including the product text served by D1.
tc |= ASCII | {c for c in src if enc(c, 'big5')}
sc |= ASCII
fields = ('name', 'tagline', 'description', 'detail')
if a.catalog:
    with open(a.catalog, encoding='utf-8') as source:
        items = json.load(source)['items']
    for item in items:
        translated = item.get('translations') or {}
        traditional = translated.get('zh-Hant') or {}
        simplified = translated.get('zh-Hans') or {}
        for field in fields:
            value = item.get(field) or ''
            tc |= set(CJK.findall(traditional.get(field) or value))
            sc |= set(CJK.findall(simplified.get(field) or value))
if a.catalog_copy:
    with open(a.catalog_copy, encoding='utf-8') as source:
        copy = json.load(source)
    for item in copy.values():
        for values in item.values():
            tc |= set(CJK.findall(values.get('zh-Hant', '')))
            sc |= set(CJK.findall(values.get('zh-Hans', '')))


big5 = []
for hi in range(0xA4, 0xC7):
    for lo in list(range(0x40, 0x7F)) + list(range(0xA1, 0xFF)):
        if (hi << 8 | lo) > 0xC67E: break
        try: big5.append(bytes([hi, lo]).decode('big5'))
        except Exception: pass
ext = set(big5) - tc

def ur(chars):
    cps = sorted(ord(c) for c in chars); out = []; i = 0
    while i < len(cps):
        j = i
        while j + 1 < len(cps) and cps[j + 1] == cps[j] + 1: j += 1
        out.append(f'U+{cps[i]:X}' if i == j else f'U+{cps[i]:X}-{cps[j]:X}'); i = j + 1
    return ','.join(out)

def save(font, chars, dst):
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; o.name_IDs = ['*']; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(text=''.join(sorted(chars))); s.subset(font)
    font.flavor = 'woff2'; font.save(dst); return round(os.path.getsize(dst) / 1024, 1)

sizes, css, missing = {}, [], {}
W = {w: n for w, n in {'900': 'Black', '700': 'Bold', '500': 'Medium', '400': 'Regular'}.items() if w in a.weights.split(',')}
for loc, chars in (('tc', tc), ('sc', sc)):
    for w, name in W.items():
        p = os.path.join(a.src, f'SweiGothicCJK{loc}-{name}.ttf')
        if not os.path.exists(p): print('skip (no file):', p); continue
        cm = TTFont(p, lazy=True).getBestCmap()
        missing[f'{loc}-{w}'] = ''.join(sorted(c for c in chars if ord(c) not in cm))
        k = f'swei-{loc}-{w}-core'; sizes[k] = save(TTFont(p, recalcTimestamp=False), chars, os.path.join(a.out, k + '.woff2'))
        fam = 'OGS Swei' if loc == 'tc' else 'OGS Swei SC'
        if w == '900': fam += ' Head'
        css_weight = '700' if w == '900' else w
        css.append(f'@font-face{{font-family:"{fam}";src:url({a.url_prefix}{k}.woff2) format("woff2");font-weight:{css_weight};font-display:swap;unicode-range:{ur(chars)}}}')
        if loc == 'tc' and a.ext:
            k2 = f'swei-tc-{w}-ext'; sizes[k2] = save(TTFont(p, recalcTimestamp=False), ext, os.path.join(a.out, k2 + '.woff2'))
            css.append(f'@font-face{{font-family:"{fam}";src:url({a.url_prefix}{k2}.woff2) format("woff2");font-weight:{css_weight};font-display:swap;unicode-range:{ur(ext)}}}')

LATIN = ''.join(chr(c) for c in range(0x20, 0x7F)) + ' ·×‘’“”…•€©'
dp = os.path.join(a.src, 'DynaPuff[wdth,wght].ttf')
if os.path.exists(dp):
    f = TTFont(dp, lazy=False, recalcTimestamp=False)
    o = subset.Options(); o.layout_features = ['*']; o.name_IDs = ['*']; o.notdef_outline = True
    sb = subset.Subsetter(o); sb.populate(text=LATIN); sb.subset(f)
    f = instancer.instantiateVariableFont(f, {'wdth': 100})
    dst = os.path.join(a.out, 'dynapuff.woff2'); f.flavor = 'woff2'; f.save(dst)
    sizes['dynapuff'] = round(os.path.getsize(dst) / 1024, 1)
    css.insert(0, f'@font-face{{font-family:"OGS Latin";src:url({a.url_prefix}dynapuff.woff2) format("woff2");font-weight:600 700;font-display:swap;unicode-range:U+20-7E,U+A0,U+A9,U+B7,U+D7,U+2018-2019,U+201C-201D,U+2022,U+2026,U+20AC}}')

open(os.path.join(a.out, 'fonts.css'), 'w').write('\n'.join(css) + '\n')
json.dump(dict(kb=sizes, core_chars_tc=len(tc), core_chars_sc=len(sc), ext_chars=len(ext), missing=missing),
          open(os.path.join(a.out, 'sizes.json'), 'w'), ensure_ascii=False, indent=1)
print(json.dumps(sizes, indent=1)); print('core tc', len(tc), 'sc', len(sc), 'ext', len(ext)); print('missing', missing)
