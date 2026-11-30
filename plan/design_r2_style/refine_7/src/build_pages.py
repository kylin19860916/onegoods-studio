"""方向 7「混色台」细化样张：生成全部页面 HTML（同一套模块函数，保证各页模块长得一样）。
python3 build_pages.py   → 写出 src/*.html（每次覆盖 HTML，图与截图由 render_7.py 管）
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__))

HEAD = '''<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;500&family=Lilita+One&family=Nunito:wght@900&family=Chewy&display=block" rel="stylesheet">
<link rel="stylesheet" href="ogs7.css"><style>{css}</style></head><body class="{cls}">'''
I = '../img/'

# ── inline SVG 图标（24 viewBox、currentColor、stroke 1.75）──
def ic(name):
    p = {
        'shuffle': '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>',
        'reset': '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
        'ruler': '<path d="M3 15 15 3l6 6L9 21z"/><path d="m7 11 2 2M10 8l2 2M13 5l2 2"/>',
        'truck': '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
        'arrow': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
        'rotate': '<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/>',
        'menu': '<path d="M4 7h16M4 12h16M4 17h16"/>',
        'chev': '<path d="m9 6 6 6-6 6"/>',
        'mail': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
        'lock': '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
        'minus': '<path d="M5 12h14"/>',
        'plus': '<path d="M5 12h14M12 5v14"/>',
        'cam': '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    }[name]
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'


# ── 共用资料 ──
PAL = {'金': '#C9952F', '白': '#F4F2EC', '可可': '#5B4636', '奶油': '#F3E3C8', '墨黑': '#1B1A1E', '夜光藍': '#5EC8E5', '橘': '#E98A3A', '銀': '#B9BBBE'}
CUST = {'奶油白': '#FFFCF5', '薰衣草紫': '#A087C1', '薄荷綠': '#B8D6BD', '蜜桃粉': '#EFB39E', '蜂蜜金': '#F2C879', '炭灰': '#393142'}
GOODS = [  # 名称、价格为现站真实值；A/B/C 文字为示意，待 Ken 确认
    dict(id='G01', name='Keynade MX', price=499, img='cut_keynade.png', a='金蔥 PLA', b=['金'], c='12 鍵機械按壓手雷', tag='按壓'),
    dict(id='G02', name='財屎運', price=79, img='cut_cai.png', a='霧面＋金蔥 PLA', b=['白', '金', '可可'], c='拖鞋踩便便吊飾', tag='吊飾'),
    dict(id='G03', name='Enerkey 磁吸雙件鑰匙扣', price=120, img='cut_ener.png', a='金蔥 PLA', b=['金'], c='磁吸雙件，可拆可合', tag='吊飾'),
    dict(id='G04', name='攪屎棍', price=79, img='cut_stir.png', a='霧面 PLA', b=['白', '可可', '橘'], c='機械軸按壓吊飾', tag='按壓'),
    dict(id='G05', name='夜光爪刀', price=189, img=None, a='霧面＋夜光 PLA', b=['墨黑', '夜光藍'], c='夜光旋轉握環', tag='按壓'),
]
CONNECTED = [80, 140, 200, 250, 290, 330, 370, 410]  # quoteConnectedClicker 1–8 字（现站真实计价）


def nav(active='', mobile=False):
    if mobile:
        return f'''<nav class="nav m"><img class="wm" src="{I}wm_black.png" alt="OGS">
<div style="display:flex;gap:4px"><a class="lang navbtn">繁</a><a class="navbtn" aria-label="選單">{ic('menu')}</a></div></nav>'''
    li = ''.join(f'<li><a class="{"on" if t == active else ""}">{t}</a></li>' for t in ['好物', '客製', '關於 OGS'])
    return f'<nav class="nav"><img class="wm" src="{I}wm_black.png" alt="OGS"><ul>{li}<li><a class="lang">繁</a></li></ul></nav>'


def mh(key, title, code, rd='', idle=False, out=False):
    r = f'<span class="rd{" idle" if idle else ""}">{rd}</span>' if rd else ''
    return f'<div class="mh"><span class="key{" out" if out else ""}">{key}</span><h3>{title}</h3><span class="code">{code}</span>{r}</div>'


def dots(names, pal=PAL):
    return ''.join(f'<i style="background:{pal[n]}"></i>' for n in names)


def b2b(center=False):
    return f'''<div class="b2b{" c" if center else ""}">{ic('mail')}<span>團體、企業訂製也接，幾十個名字一起做沒問題。</span><a>來信洽詢</a></div>'''


def footer(mobile=False):
    return f'''<footer class="foot{" m" if mobile else ""}"><div class="mod fin">
<div class="fcol brand"><img src="{I}wm_black.png" alt="OGS" class="fwm"><p>紓壓、有趣，自成一格。</p><p class="mono sm">One Goods Studio · 臺灣</p></div>
<div class="fcol"><p class="mono lab">PAGES</p><a>首頁</a><a>好物</a><a>客製</a><a>關於 OGS</a></div>
<div class="fcol"><p class="mono lab">HELP</p><a>購買與授權說明</a><a>隱私權說明</a><a>聯絡我們</a></div>
<div class="fcol"><p class="mono lab">CONTACT</p><a>aka051118@gmail.com</a><a>0916662580</a><a>Instagram</a></div>
</div><p class="cr mono">© 2026 One Goods Studio</p></footer>'''


COMMON_CSS = '''
.wrap{padding:0 40px}
.b2b{display:flex;align-items:center;gap:10px;font-size:var(--t1);color:var(--ink2);min-height:44px}
.b2b svg{width:18px;height:18px;flex:none}
.b2b a{white-space:nowrap;flex:none;color:var(--ink);font-weight:700;text-decoration:underline;text-underline-offset:3px;display:inline-flex;align-items:center;min-height:44px}
.foot{padding:48px 40px 32px}
.fin{display:grid;grid-template-columns:2fr 1fr 1fr 1.4fr;gap:24px;padding:32px}
.fcol{display:flex;flex-direction:column;gap:2px;font-size:var(--t2)}
.fcol a{min-height:32px;display:flex;align-items:center}
.fcol .lab{font-size:var(--t1);color:var(--ink2);margin-bottom:6px}
.fwm{height:26px;margin-bottom:12px;width:auto;align-self:flex-start}
.fcol .sm{font-size:var(--t1);color:var(--ink2)}
.cr{font-size:var(--t1);color:var(--ink2);margin-top:16px}
.foot.m{padding:32px 12px 24px}.foot.m .fin{grid-template-columns:1fr 1fr;padding:20px;gap:20px}.foot.m .brand{grid-column:1/-1}
.foot.m .fcol a{min-height:44px}
.nav.m{height:56px;padding:0 12px}.nav.m .wm{height:20px}
.navbtn{width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:var(--r-ctl)}
.navbtn svg{width:22px;height:22px}
.navbtn.lang{font:500 13px var(--f-mono);box-shadow:inset 0 0 0 1px var(--line);background:var(--mod)}
.stage{position:relative;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 84%,rgba(0,0,0,.09),transparent 34%)}
.stage .pimg{filter:drop-shadow(0 16px 16px rgba(40,30,20,.18))}
.formula{display:flex;align-items:center;gap:10px;font:500 var(--t1)/1 var(--f-mono);color:var(--ink2)}
.formula b{display:inline-flex;align-items:center;gap:6px;color:var(--ink);font-weight:500}
.formula .k{width:22px;height:22px;border-radius:4px;background:var(--ink);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:13px}
.formula .k.out{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink)}
'''


def formula(c='原創設計'):
    return (f'<div class="formula"><b><span class="k">A</span>材料</b>×<b><span class="k">B</span>配色</b>×'
            f'<b><span class="k">C</span>{c}</b>＝<b><span class="k out">＝</span>成品</b></div>')


# ─────────────────────────── 首页 1440 ───────────────────────────
def home_d():
    css = COMMON_CSS + '''
body{width:1440px}
.deck{display:grid;grid-template-columns:392px 1fr 368px;gap:16px;padding:0 40px;height:640px}
.copy{display:flex;flex-direction:column;padding:20px 24px 24px}
.copy .lab{display:flex;justify-content:space-between;font:500 var(--t1)/1 var(--f-mono);color:var(--ink2)}
.copy .enl{margin-top:36px;font:500 var(--t4)/1.2 var(--f-en);color:var(--ink2)}
.copy h1{margin-top:10px;font-size:56px;line-height:1.16;font-weight:700;letter-spacing:-.01em}
.copy .sub{margin-top:18px;font-size:var(--t3);color:var(--ink2);line-height:1.7}
.how{margin-top:auto;display:grid;gap:6px;margin-bottom:20px}
.how p{display:flex;align-items:center;gap:10px;font-size:var(--t1);color:var(--ink2)}
.how .k{width:22px;height:22px;border-radius:4px;background:var(--well);color:var(--ink);display:inline-flex;align-items:center;justify-content:center;font:500 13px var(--f-mono);box-shadow:inset 0 0 0 1px var(--line)}
.copy .cta{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.prev{display:flex;flex-direction:column}
.prev .stage{flex:1}.prev .stage .pimg{height:380px}
.prev .foot2{padding:0 16px 16px;display:grid;grid-template-columns:1fr auto;gap:10px}
.ctl{display:flex;flex-direction:column}
.mats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.mat{height:56px;border-radius:var(--r-ctl);background:#fff;box-shadow:inset 0 0 0 1px var(--line);display:flex;align-items:center;gap:8px;padding:0 8px;font-size:var(--t1);font-weight:500}
.mat img,.mat .ph{width:36px;height:36px;border-radius:4px;object-fit:cover;flex:none}
.mat .ph{border:1px dashed var(--line);display:flex;align-items:center;justify-content:center;color:var(--ink2)}
.mat .ph svg{width:16px;height:16px}
.mat.on{box-shadow:inset 0 0 0 2px var(--ink);font-weight:700}
.ctl .knobs{gap:6px 8px}.ctl .knob i{width:36px;height:36px}
.dl{display:grid;gap:2px}
.dl p{display:flex;justify-content:space-between;align-items:center;height:34px;padding:0 10px;border-radius:5px;font-size:var(--t2)}
.dl p em{font:normal 400 var(--t1) var(--f-mono);color:var(--ink2)}
.dl p.on{background:var(--well);font-weight:700}
.dl p.dim{color:var(--ink2)}
.strip{margin:16px 40px 0;height:56px;display:flex;align-items:center;justify-content:space-between;padding:0 20px}
.strip .note{font-size:var(--t1);color:var(--ink2)}
/* 好物 */
.sec{padding:80px 40px 0}
.sh{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:20px}
.sh h2{font-size:var(--t6);font-weight:700;line-height:1.2}
.sh .sub{font-size:var(--t2);color:var(--ink2);margin-top:6px}
.sh .code{font:500 var(--t1) var(--f-mono);color:var(--ink2);margin-bottom:6px;display:block}
.grid5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:16px}
.card{display:flex;flex-direction:column;overflow:hidden}
.card .ci{height:236px;position:relative}
.card .ci .pimg{max-width:78%;max-height:190px}
.card .ci .id{position:absolute;left:12px;top:12px;font:500 var(--t1)/1 var(--f-mono);color:var(--ink2)}
.card .ci .tg{position:absolute;right:12px;top:8px}
.card .todo{position:absolute;inset:16px}
.card .todo svg{width:22px;height:22px}
.card .nm{padding:14px 14px 0;font-size:var(--t3);font-weight:700;line-height:1.35;min-height:60px}
.abc{margin:8px 14px 0;border-top:1px solid var(--line)}
.abc p{display:grid;grid-template-columns:20px 1fr;gap:8px;align-items:center;min-height:30px;border-bottom:1px solid var(--line);font-size:var(--t1);color:var(--ink2)}
.abc p .k{width:20px;height:20px;border-radius:4px;background:var(--ink);color:#fff;display:inline-flex;align-items:center;justify-content:center;font:500 13px var(--f-mono)}
.abc .dt{display:flex;align-items:center;gap:6px}
.abc .dt i{width:12px;height:12px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.18)}
.card .pr{display:flex;justify-content:space-between;align-items:center;padding:12px 14px 14px}
.card .pr b{font:500 var(--t4) var(--f-mono)}
.card .pr span{width:44px;height:44px;border-radius:var(--r-ctl);box-shadow:inset 0 0 0 1px var(--line);display:flex;align-items:center;justify-content:center;background:#fff}
.card .pr svg{width:18px;height:18px}
/* 客制入口 */
.cdesk{display:grid;grid-template-columns:1fr 520px;gap:16px}
.cdesk .tabs{grid-column:1/-1}
.tabsbar{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:16px;padding:10px 12px 10px 16px}
.tabsbar .lbl{display:flex;align-items:center;gap:10px}
.tabsbar .seg{grid-template-columns:repeat(3,1fr)}
.tabsbar .seg>*{min-height:52px;flex-direction:column;gap:2px;line-height:1.2}
.tabsbar .seg small{font:400 13px var(--f-mono);opacity:.8}
.cprev{display:flex;flex-direction:column}
.cprev .stage{flex:1;min-height:420px}.cprev .stage .pimg{height:280px}
.ov{position:absolute;display:flex;gap:8px}
.ov.tl{left:16px;top:16px}.ov.bl{left:16px;bottom:16px}.ov.br{right:16px;bottom:16px;font-size:var(--t1);color:var(--ink2)}
.cprev .lcd{margin:0 16px 16px}
.cside{display:flex;flex-direction:column}
.amat{display:flex;align-items:center;gap:12px}
.amat img{width:44px;height:44px;border-radius:5px;object-fit:cover}
.amat b{font-size:var(--t2)}.amat small{display:block;font-size:var(--t1);color:var(--ink2)}
.buy{display:grid;grid-template-columns:1fr 200px;gap:12px;align-items:center;padding:16px}
.buy .pv b{font:500 var(--t6)/1 var(--f-mono)}
.buy .pv small{display:block;font-size:var(--t1);color:var(--ink2);margin-top:6px}
'''
    mats = (f'<div class="mat"><img src="{I}mat_matte.jpg" alt="">霧面</div>'
            f'<div class="mat on"><img src="{I}mat_glitter.jpg" alt="">金蔥</div>'
            f'<div class="mat"><span class="ph">{ic("cam")}</span>夜光</div>')
    knobs = ''.join(f'<div class="knob{" on" if n == "金" else ""}"><i style="background:{PAL[n]}"></i>{n}</div>'
                    for n in ['金', '白', '可可', '奶油', '墨黑', '夜光藍'])
    dl = ''.join(f'<p class="{"on" if g["id"] == "G01" else ("dim" if "金蔥" not in g["a"] else "")}"><span>{g["name"]}</span><em>{g["id"]}</em></p>' for g in GOODS)
    cards = ''
    for g in GOODS:
        im = (f'<img class="pimg" src="{I}{g["img"]}" alt="">' if g['img'] else
              f'<div class="todo">{ic("cam")}<span>實拍待補</span></div>')
        cards += f'''<div class="mod card"><div class="ci stage"><span class="id">{g["id"]}</span><span class="tg tag">{g["tag"]}</span>{im}</div>
<p class="nm">{g["name"]}</p>
<div class="abc"><p><span class="k">A</span><span>{g["a"]}</span></p><p><span class="k">B</span><span class="dt">{dots(g["b"])}{"・".join(g["b"])}</span></p><p><span class="k">C</span><span>{g["c"]}</span></p></div>
<div class="pr"><b>NT${g["price"]}</b><span aria-label="看商品">{ic("arrow")}</span></div></div>'''
    pre = ''.join(f'<div class="pre{" on" if n == "蜜桃汽水" else ""}"><span class="dots">{dots(c, CUST)}</span><span>{n}</span></div>'
                  for n, c in CLICK_PRE)
    body = f'''{nav('好物')}
<section class="deck">
 <div class="mod copy">
  <p class="lab"><span>OGS / MIX DESK</span><span>01</span></p>
  <p class="enl">Material × Color × Design</p>
  <h1>按下去，<br>就停不下來。</h1>
  <p class="sub">原創 3D 列印紓壓小物，<br>可客製名字，臺灣出貨。</p>
  <div class="how"><p><span class="k">A</span>選材料</p><p><span class="k">B</span>選配色</p><p><span class="k">C</span>挑一件原創設計，中間就出成品</p></div>
  <div class="cta"><a class="btn p">逛好物</a><a class="btn s">客製</a></div>
 </div>
 <div class="mod prev">{mh('＝', '成品', 'OUTPUT', 'Keynade MX', out=True)}
  <div class="stage"><img class="pimg" src="{I}cut_keynade.png" alt="Keynade MX"></div>
  <div class="foot2"><div class="lcd"><span class="seg3"><span><em>A</em>金蔥 PLA</span><span><em>B</em>金</span><span><em>C</em>Keynade MX</span></span><b>NT$499</b></div><a class="btn s" style="height:56px">看這件</a></div>
 </div>
 <div class="ctl">
  <div class="mod">{mh('A', '材料', 'MATERIAL', '金蔥')}<div class="mb" style="padding:12px 16px">{'<div class="mats">' + mats + '</div>'}</div></div>
  <div class="join">×</div>
  <div class="mod">{mh('B', '配色', 'COLOR', '金')}<div class="mb" style="padding:12px 16px"><div class="knobs">{knobs}</div></div></div>
  <div class="join">×</div>
  <div class="mod" style="flex:1">{mh('C', '原創設計', 'DESIGN', '3 件符合')}<div class="mb" style="padding:8px"><div class="dl">{dl}</div></div></div>
 </div>
</section>
<div class="mod strip">{formula()}<span class="note">A、B 是篩選，C 是挑選；三組各管各的，預覽窗只負責顯示結果。</span></div>

<section class="sec" id="goods">
 <div class="sh"><div><span class="code">GOODS · 5 件</span><h2>好物</h2><p class="sub">每件都寫明 A 材料、B 配色、C 設計。</p></div>
 <div class="seg" style="grid-template-columns:repeat(4,88px)"><span class="on">全部</span><span>按壓</span><span>吊飾</span><span>可客製</span></div></div>
 <div class="grid5">{cards}</div>
</section>

<section class="sec">
 <div class="sh"><div><span class="code">CUSTOM · 3 款</span><h2>把你的名字，做成好物。</h2><p class="sub">三款任選，換上你的名字和配色，3D 直接看。</p></div>{formula('文字')}</div>
 <div class="cdesk">
  <div class="mod tabs tabsbar"><span class="lbl"><span class="key">款</span><h3 style="font-size:var(--t2)">款式</h3><span class="code mono" style="font-size:13px;color:var(--ink2)">STYLE</span></span>
   <div class="seg"><span>名牌款<small>即將開放</small></span><span>鍵盤按壓款<small>即將開放</small></span><span class="on">連字按壓款<small>NT$80 起</small></span></div></div>
  <div class="mod cprev">{mh('＝', '成品', '3D PREVIEW', '飛', out=True)}
   <div class="stage"><div class="ov tl"><a class="btn s sm">{ic('shuffle')}隨機配色</a></div>
    <img class="pimg" src="{I}cut_clicker.png" alt="">
    <div class="ov bl"><span class="spec">{ic('ruler')}約 W × H mm</span><span class="spec">{ic('truck')}3 天內出貨</span></div>
    <div class="ov br">拖曳旋轉 · 雙指縮放</div></div>
   <div class="lcd"><span class="seg3"><span><em>A</em>霧面 PLA</span><span><em>B</em>蜜桃汽水</span><span><em>C</em>飛 · 繁體黑體</span></span><b>NT$80</b></div>
  </div>
  <div class="cside">
   <div class="mod">{mh('A', '材料', 'MATERIAL', '霧面 PLA')}<div class="mb"><div class="amat"><img src="{I}mat_matte.jpg" alt=""><div><b>霧面 PLA</b><small>客製三款目前都用這種材料</small></div></div></div></div>
   <div class="join">×</div>
   <div class="mod">{mh('B', '配色', 'COLOR', '蜜桃汽水')}<div class="mb"><div class="presets">{pre}</div></div></div>
   <div class="join">×</div>
   <div class="mod">{mh('C', '文字', 'TEXT', '1 / 8')}<div class="mb"><div class="field"><label><span>名字</span><b class="mono">1 / 8</b></label><div class="input">飛</div><p class="hint">中文、英文都可以，最多 8 字。</p></div></div></div>
   <div class="mod buy" style="margin-top:16px"><div class="pv"><b>NT$80</b><small>1 字・字數越多價格越高</small></div><a class="btn p">客製{ic('arrow')}</a></div>
  </div>
 </div>
 <div style="margin-top:12px">{b2b()}</div>
</section>
{footer()}'''
    return HEAD.format(css=css, cls='') + body + '</body></html>'


CLICK_PRE = [('蜂蜜奶油', ['蜂蜜金', '奶油白', '奶油白']), ('薰衣草牛奶', ['薰衣草紫', '奶油白', '奶油白']), ('薄荷奶白', ['薄荷綠', '奶油白', '奶油白']),
             ('蜜桃汽水', ['蜜桃粉', '奶油白', '奶油白']), ('葡萄夜', ['薰衣草紫', '奶油白', '炭灰']), ('薄荷巧克力', ['薄荷綠', '奶油白', '炭灰'])]
TAG_PRE = [('薰衣草牛奶', ['奶油白', '薰衣草紫']), ('薄荷奶白', ['奶油白', '薄荷綠']), ('蜜桃奶霜', ['奶油白', '蜜桃粉']),
           ('蜂蜜薰衣草', ['蜂蜜金', '薰衣草紫']), ('棉花糖炭烤', ['奶油白', '炭灰']), ('薄荷巧克力', ['薄荷綠', '炭灰'])]
FONTS = [('繁體黑體', "'Noto Sans TC'", '700'), ('粉圓', 'Huninn', '400'), ('臺灣正楷', 'TWKai', '400'),
         ('Lilita One', "'Lilita One'", '400'), ('Nunito Black', 'Nunito', '900'), ('Chewy', 'Chewy', '400')]

STYLES = {
    'nameplate': dict(name='名牌款', img='cut_tag.png', text='Mia', count='3 字', presets=TAG_PRE, on='薰衣草牛奶',
                      fields='字色／輪廓色', soon=True, pimg_h=200, font='Lilita One', b='薰衣草牛奶'),
    'keyboard': dict(name='鍵盤按壓款', img='cut_keyboard.png', text='OGS', count='3 / 8', presets=CLICK_PRE, on='葡萄夜',
                     fields='鍵帽色／字色／底座色', soon=True, pimg_h=230, font='繁體黑體', b='葡萄夜'),
    'press': dict(name='連字按壓款', img='cut_clicker.png', text='飛', count='1 / 8', presets=CLICK_PRE, on='蜜桃汽水',
                  fields='外框色／字色／內底色', soon=False, pimg_h=330, font='繁體黑體', b='蜜桃汽水'),
}


def tabs_seg(cur, mobile=False):
    out = ''
    for k in ['nameplate', 'keyboard', 'press']:
        s = STYLES[k]
        st = '即將開放' if s['soon'] else 'NT$80 起'
        out += f'<span class="{"on" if k == cur else ""}">{s["name"]}<small>{st}</small></span>'
    return f'<div class="seg tabs3">{out}</div>'


def c_module(s, mobile=False):
    fonts = ''.join(f'<div class="fc{" on" if n == s["font"] else ""}" style="font-family:{f};font-weight:{w}">{n}</div>' for n, f, w in FONTS)
    return f'''<div class="mod">{mh('C', '文字與字體', 'TEXT · FONT', s['text'] + ' · ' + s['font'])}<div class="mb">
<div class="field"><label><span>名字</span><b class="mono">{s['count']}</b></label><div class="input">{s['text']}</div><p class="hint">中文、英文都可以；太長會印不出來，這裡會先提醒。</p></div>
<p class="sublab">字體</p><div class="fonts">{fonts}</div></div></div>'''


def b_module(s):
    pre = ''.join(f'<div class="pre{" on" if n == s["on"] else ""}"><span class="dots">{dots(c, CUST)}</span><span>{n}</span></div>' for n, c in s['presets'])
    return f'''<div class="mod">{mh('B', '配色', 'COLOR', s['on'])}<div class="mb"><p class="sublab" style="margin-top:0">{s['fields']}・只能選預設配色</p><div class="presets">{pre}</div></div></div>'''


def a_module():
    return f'''<div class="mod">{mh('A', '材料', 'MATERIAL', '霧面 PLA')}<div class="mb"><div class="amat"><img src="{I}mat_matte.jpg" alt=""><div><b>霧面 PLA</b><small>客製三款目前都用這種材料；新材料上線就在這裡多一格。</small></div></div></div></div>'''


def price_module(s, key, mobile=False):
    if s['soon']:
        return f'''<div class="mod">{mh('NT$', '價格與提交', 'CHECKOUT', '即將開放', idle=True)}<div class="mb">
<div class="lcd soonlcd"><span>價格尚未公布</span><b>即將開放</b></div>
<p class="hint">預覽、改名字、換配色都能先玩；價格公布後就能下單。</p>
<div class="btnrow"><span class="btn off" aria-disabled="true">{ic('lock')}即將開放</span></div></div></div>'''
    lad = ''.join(f'<span class="{"on" if i == 0 else ""}"><em>{i + 1} 字</em>{p}</span>' for i, p in enumerate(CONNECTED))
    return f'''<div class="mod">{mh('NT$', '價格與提交', 'CHECKOUT', 'NT$80')}<div class="mb">
<div class="lcd"><span>1 字・霧面 PLA・蜜桃汽水</span><b>NT$80</b></div>
<div class="ladder">{lad}</div>
<div class="btnrow"><a class="btn p">購買{ic('arrow')}</a></div></div></div>'''


CUSTOM_CSS = COMMON_CSS + '''
.top{display:flex;align-items:flex-end;justify-content:space-between;padding:8px 40px 16px}
.top h1{font-size:var(--t6);font-weight:700;line-height:1.2}
.top p{font-size:var(--t2);color:var(--ink2);margin-top:4px}
.tabsbar{margin:0 40px;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:16px;padding:10px 12px 10px 16px}
.tabsbar .lbl{display:flex;align-items:center;gap:10px}
.tabsbar .lbl h3{font-size:var(--t2)}
.tabs3{grid-template-columns:repeat(3,1fr)}
.tabs3>*{min-height:52px;flex-direction:column;gap:2px;line-height:1.2}
.tabs3 small{font:400 13px var(--f-mono);opacity:.8}
.work{display:grid;grid-template-columns:1fr 520px;gap:16px;padding:16px 40px 0;align-items:start}
.cprev{display:flex;flex-direction:column;position:sticky;top:16px}
.cprev .stage{height:560px}
.ov{position:absolute;display:flex;gap:8px}
.ov.tl{left:16px;top:16px}.ov.bl{left:16px;bottom:16px}.ov.br{right:16px;bottom:22px;font-size:var(--t1);color:var(--ink2)}
.cprev .lcd{margin:0 16px 16px}
.cside{display:flex;flex-direction:column}
.amat{display:flex;align-items:center;gap:12px}
.amat img{width:44px;height:44px;border-radius:5px;object-fit:cover;flex:none}
.amat b{font-size:var(--t2)}.amat small{display:block;font-size:var(--t1);color:var(--ink2);line-height:1.5}
.sublab{font-size:var(--t1);color:var(--ink2);margin:14px 0 6px}
.ladder{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px;margin-top:10px}
.ladder span{height:44px;border-radius:5px;background:var(--well);display:flex;flex-direction:column;align-items:center;justify-content:center;font:500 var(--t1)/1.2 var(--f-mono)}
.ladder span em{font-style:normal;font-size:13px;color:var(--ink2)}
.ladder span.on{background:var(--ink);color:#fff}.ladder span.on em{color:#C9C6CF}
.btnrow{display:grid;margin-top:12px}.btnrow .btn{width:100%}
.soonlcd b{font-size:var(--t3)}
.below{padding:64px 40px 0}
.below h2{font-size:var(--t5);font-weight:700;margin-bottom:16px}
.cmp{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.cmp .stage{height:200px}.cmp .stage .pimg{max-height:150px;max-width:70%}
.cmp dl{padding:0 16px 16px}
.cmp dl div{display:grid;grid-template-columns:72px 1fr;min-height:36px;align-items:center;border-top:1px solid var(--line);font-size:var(--t1)}
.cmp dt{color:var(--ink2)}
'''


def custom_d(key):
    s = STYLES[key]
    body = f'''{nav('客製')}
<div class="top"><div><h1>客製</h1><p>換上你的名字和配色，3D 直接看。</p></div>{formula('文字與字體')}</div>
<div class="mod tabsbar"><span class="lbl"><span class="key">款</span><h3>款式</h3><span class="code mono" style="font-size:13px;color:var(--ink2)">STYLE · 3</span></span>{tabs_seg(key)}</div>
<section class="work">
 <div class="mod cprev">{mh('＝', '成品', '3D PREVIEW', s['name'], out=True)}
  <div class="stage"><div class="ov tl"><a class="btn s sm">{ic('shuffle')}隨機配色</a></div>
   <img class="pimg" src="{I}{s['img']}" alt="" style="height:{s['pimg_h']}px">
   <div class="ov bl"><span class="spec">{ic('ruler')}約 W × H mm</span><span class="spec">{ic('truck')}3 天內出貨</span></div>
   <div class="ov br">拖曳旋轉 · 雙指縮放</div></div>
  <div class="lcd"><span class="seg3"><span><em>A</em>霧面 PLA</span><span><em>B</em>{s['b']}</span><span><em>C</em>{s['text']} · {s['font']}</span></span><b>{'即將開放' if s['soon'] else 'NT$80'}</b></div>
 </div>
 <div class="cside">
  {a_module()}<div class="join">×</div>{b_module(s)}<div class="join">×</div>{c_module(s)}<div class="join">＝</div>{price_module(s, key)}
  <div style="margin-top:8px">{b2b()}</div>
 </div>
</section>
<section class="below"><h2>三款怎麼選</h2><div class="cmp">{cmp_cards()}</div></section>
{footer()}'''
    return HEAD.format(css=CUSTOM_CSS + 'body{width:1440px}', cls='') + body + '</body></html>'


def cmp_cards():
    rows = {
        'nameplate': [('形式', '名字輪廓吊牌'), ('B 配色', '字色＋輪廓色'), ('價格', '即將開放')],
        'keyboard': [('形式', '鍵帽按壓吊飾'), ('B 配色', '鍵帽＋字＋底座'), ('價格', '即將開放')],
        'press': [('形式', '名字連成一塊按壓'), ('B 配色', '外框＋字＋內底'), ('價格', 'NT$80 起，依字數')],
    }
    out = ''
    for k in ['nameplate', 'keyboard', 'press']:
        s = STYLES[k]
        dl = ''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a, b in rows[k])
        out += f'<div class="mod">{mh("C", s["name"], k.upper(), "即將開放" if s["soon"] else "可下單", idle=s["soon"])}<div class="stage"><img class="pimg" src="{I}{s["img"]}" alt=""></div><dl>{dl}</dl></div>'
    return out


# ─────────────────────────── 商品页 1440 ───────────────────────────
def product_d():
    css = COMMON_CSS + '''
body{width:1440px}
.crumb{padding:4px 40px 16px;font:500 var(--t1) var(--f-mono);color:var(--ink2);display:flex;gap:8px;align-items:center}
.crumb a{min-height:44px;display:flex;align-items:center}
.pd{display:grid;grid-template-columns:1fr 560px;gap:16px;padding:0 40px;align-items:start}
.gal{display:flex;flex-direction:column}
.gal .big{padding:16px}.gal .big img{width:100%;height:600px;object-fit:cover;border-radius:6px}
.thumbs{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:0 16px 16px}
.thumbs img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:5px;box-shadow:inset 0 0 0 1px var(--line)}
.thumbs .on{outline:2px solid var(--ink);outline-offset:2px}
.info{display:flex;flex-direction:column}
.ttl{padding:24px}
.ttl .eb{font:500 var(--t1) var(--f-mono);color:var(--ink2)}
.ttl h1{font:700 var(--t7)/1.1 var(--f-en);margin-top:10px;letter-spacing:-.01em}
.ttl .zh{font-size:var(--t4);font-weight:700;margin-top:8px}
.ttl p.d{font-size:var(--t2);color:var(--ink2);margin-top:12px;line-height:1.75}
.ra{display:grid;grid-template-columns:88px 1fr;gap:14px;align-items:center}
.ra img{width:88px;height:88px;border-radius:6px;object-fit:cover}
.ra b{font-size:var(--t3)}.ra p{font-size:var(--t1);color:var(--ink2);margin-top:4px;line-height:1.6}
.cols{display:flex;gap:16px;align-items:center}
.cols .knob{flex-direction:row;gap:10px;font-size:var(--t2)}
.cols .knob i{width:36px;height:36px}
.note{font-size:var(--t1);color:var(--ink2);margin-top:10px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.stats div{background:var(--well);border-radius:6px;padding:12px}
.stats b{font:500 var(--t5)/1 var(--f-mono);display:block}
.stats span{font-size:var(--t1);color:var(--ink2);margin-top:6px;display:block}
.buyrow{display:grid;grid-template-columns:132px 1fr;gap:10px;margin-top:12px}
.qty span{display:flex;align-items:center;justify-content:center;height:44px}.qty svg{width:18px;height:18px}
.qty{display:grid;grid-template-columns:44px 1fr 44px;height:52px;border-radius:var(--r-ctl);box-shadow:inset 0 0 0 1px var(--line);background:#fff;align-items:center;text-align:center;font:500 var(--t3) var(--f-mono)}
.plat{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.plat a{height:44px;border-radius:var(--r-ctl);box-shadow:inset 0 0 0 1px var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-size:var(--t1);background:#fff}
.plat svg{width:16px;height:16px}
.small{font-size:var(--t1);color:var(--ink2);margin-top:10px}
.det{padding:72px 40px 0;display:grid;grid-template-columns:1fr 1fr 1fr;gap:16px}
.det .txt{padding:28px}
.det .txt .eb{font:500 var(--t1) var(--f-mono);color:var(--ink2)}
.det .txt h2{font-size:var(--t5);margin-top:10px;line-height:1.35}
.det .txt p{font-size:var(--t2);color:var(--ink2);margin-top:14px;line-height:1.8}
.det .ph img{width:100%;height:420px;object-fit:cover;border-radius:6px}
.det .ph{padding:12px}
.spec2{padding:16px 40px 0}
.spec2 table{width:100%;border-collapse:collapse;font-size:var(--t2)}
.spec2 td{padding:14px 16px;border-top:1px solid var(--line)}
.spec2 td:first-child{width:220px;color:var(--ink2);font:500 var(--t1) var(--f-mono)}
.more{padding:72px 40px 0}
.more h2{font-size:var(--t5);margin-bottom:16px}
.g4{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.g4 .stage{height:200px}.g4 .stage .pimg{max-height:150px;max-width:70%}
.g4 .nm{display:flex;justify-content:space-between;padding:12px 14px 14px;font-size:var(--t2);font-weight:700}
.g4 .nm b{font:500 var(--t2) var(--f-mono)}
'''
    more = ''.join(f'<div class="mod">{"".join([])}<div class="stage"><img class="pimg" src="{I}{g["img"]}" alt=""></div><p class="nm"><span>{g["name"]}</span><b>NT${g["price"]}</b></p></div>' for g in GOODS[1:4])
    more += f'<div class="mod"><div class="stage" style="padding:16px"><div class="todo" style="width:100%;height:100%">{ic("cam")}<span>實拍待補</span></div></div><p class="nm"><span>夜光爪刀</span><b>NT$189</b></p></div>'
    body = f'''{nav('好物')}
<div class="crumb"><a>好物</a><span>/</span><span style="color:var(--ink)">Keynade MX</span><span style="margin-left:auto">G01</span></div>
<section class="pd">
 <div class="mod gal">{mh('＝', '成品', 'PRODUCT', '實拍 4 張', out=True)}
  <div class="big"><img src="{I}kn_front.jpg" alt=""></div>
  <div class="thumbs"><img class="on" src="{I}kn_front.jpg" alt=""><img src="{I}kn_side.jpg" alt=""><img src="{I}kn_top.jpg" alt=""><img src="{I}kn_macro.jpg" alt=""></div>
 </div>
 <div class="info">
  <div class="mod ttl"><p class="eb">12-KEY MECHANICAL FIDGET</p><h1>Keynade MX</h1><p class="zh">12 鍵機械按壓手雷</p>
   <p class="d">手雷造型與機械鍵軸結合的掌心紓壓小物。12 個大面板可獨立按壓，其餘小面板為固定造型件。轉動握持角度，找到下一個想按的位置。</p></div>
  <div class="join">這一件由三組組成</div>
  <div class="mod">{mh('A', '材料', 'MATERIAL', '金蔥 PLA')}<div class="mb"><div class="ra"><img src="{I}kn_macro.jpg" alt=""><div><b>金蔥 PLA</b><p>3D 列印的層紋與金色閃點，保留在真實物件的表面。</p></div></div></div></div>
  <div class="join">×</div>
  <div class="mod">{mh('B', '配色', 'COLOR', '金')}<div class="mb"><div class="cols"><div class="knob on"><i style="background:{PAL['金']}"></i>金・機身</div><div class="knob"><i style="background:{PAL['銀']}"></i>銀・珠鏈</div></div><p class="note">這件目前只有這一組配色。</p></div></div>
  <div class="join">×</div>
  <div class="mod">{mh('C', '原創設計', 'DESIGN', '12 鍵')}<div class="mb"><div class="stats"><div><b>12</b><span>獨立按鍵</span></div><div><b>MX</b><span>機械鍵軸結構</span></div><div><b>1</b><span>金屬珠鏈隨附</span></div></div></div></div>
  <div class="join">＝</div>
  <div class="mod">{mh('NT$', '購買', 'BUY', 'NT$499')}<div class="mb">
   <div class="lcd"><span class="seg3"><span><em>A</em>金蔥 PLA</span><span><em>B</em>金</span><span><em>C</em>12 鍵</span></span><b>NT$499</b></div>
   <div class="buyrow"><div class="qty"><span aria-label="減少">{ic('minus')}</span><span>1</span><span aria-label="增加">{ic('plus')}</span></div><a class="btn p">購買{ic('arrow')}</a></div>
   <div class="plat"><a><span>蝦皮購買</span>{ic('arrow')}</a><a><span>賣貨便（需登入 uniopen 會員）</span>{ic('arrow')}</a></div>
   <p class="small">平台訂單的配送方式與運費，請在蝦皮或賣貨便結帳時確認。官網結帳、付款流程與現站相同。</p>
  </div></div>
 </div>
</section>
<section class="det">
 <div class="mod txt"><p class="eb">THE LITTLE DETAILS</p><h2>讓每一次按壓，都有手感。</h2>
  <p>幾何外殼上的 12 個大面板，都是可獨立按壓的機械按鍵。頂部插銷可以拔出、插回，是造型與把玩的裝飾細節。</p>
  <p>3D 列印的層紋與金色閃點，保留在真實物件的表面。按壓聲音與手感依搭配的軸體而定。</p></div>
 <div class="mod ph"><img src="{I}kn_side.jpg" alt=""></div>
 <div class="mod ph"><img src="{I}kn_top.jpg" alt=""></div>
</section>
<section class="spec2"><div class="mod">{mh('i', '規格與隨附內容', 'SPEC', '')}<table>
<tr><td>按鍵數量</td><td>12 個獨立按鍵</td></tr><tr><td>結構</td><td>MX 機械鍵軸結構</td></tr>
<tr><td>頂部插銷</td><td>可拔出、插回</td></tr><tr><td>隨附</td><td>金屬珠鏈 1 條</td></tr></table></div></section>
<section class="more"><h2>其他好物</h2><div class="g4">{more}</div></section>
{footer()}'''
    return HEAD.format(css=css, cls='') + body + '</body></html>'


# ─────────────────────────── 手机 390 ───────────────────────────
M_CSS = COMMON_CSS + '''
body{width:390px;overflow-x:hidden}
.mx{padding:0 12px}
.mcopy{padding:16px 16px 16px}
.mcopy .lab{display:flex;justify-content:space-between;font:500 var(--t1)/1 var(--f-mono);color:var(--ink2)}
.mcopy .enl{margin-top:16px;font:500 var(--t2)/1.2 var(--f-en);color:var(--ink2)}
.mcopy h1{font-size:38px;line-height:1.18;margin-top:6px;letter-spacing:-.01em}
.mcopy .sub{font-size:var(--t2);color:var(--ink2);margin-top:10px}
.mcopy .cta{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}
.mcopy .btn{height:48px}
.mprev .stage{height:216px}.mprev .stage .pimg{height:184px}
.mprev .lcd{margin:0 12px 12px;height:48px}
.abc3{display:grid;grid-template-columns:1fr 16px 1fr 16px 1fr;align-items:stretch}
.abc3 .join{height:auto}
.mini{padding:10px 10px 10px;min-height:72px;display:flex;flex-direction:column;gap:6px}
.mini .r{display:flex;align-items:center;justify-content:space-between}
.mini .key{min-width:24px;height:24px;font-size:13px}
.mini .r svg{width:16px;height:16px;color:var(--ink2)}
.mini b{font-size:var(--t1);line-height:1.3}
.mini small{font:500 11px var(--f-mono);color:var(--ink2);margin-left:6px}
.gap{height:12px}
.mtop{padding:4px 12px 12px}
.mtop h1{font-size:var(--t6);line-height:1.2}
.mtop .formula{margin-top:8px;flex-wrap:wrap;gap:6px}
.mtabs{margin:0 12px}
.mtabs .tabs3{grid-template-columns:repeat(3,1fr)}
.mtabs .tabs3>*{min-height:56px;flex-direction:column;gap:2px;line-height:1.25;font-size:14px;padding:0 4px}
.mtabs .tabs3 small{font:400 13px var(--f-mono);opacity:.8}
.mwork .stage{height:264px}
.mwork .lcd{margin:0 12px 12px;height:auto;min-height:48px;padding:10px 12px}
.mwork .lcd .seg3{gap:4px 10px}
.mwork .ov{position:absolute;display:flex;gap:6px}.mwork .ov.tl{left:12px;top:12px}.mwork .ov.bl{left:12px;bottom:12px}
.amat{display:flex;align-items:center;gap:12px}
.amat img{width:44px;height:44px;border-radius:5px;object-fit:cover;flex:none}
.amat b{font-size:var(--t2)}.amat small{display:block;font-size:var(--t1);color:var(--ink2);line-height:1.5}
.sublab{font-size:var(--t1);color:var(--ink2);margin:14px 0 6px}
.mh .rd{max-width:120px;overflow:hidden;text-overflow:ellipsis}
.fc{font-size:15px}
.pre{height:60px;flex-direction:column;justify-content:center;gap:4px;padding:0 4px}
.pre span:last-child{font-size:13px}
.bar{position:fixed;left:0;right:0;bottom:0;height:76px;background:var(--mod);box-shadow:0 -1px 0 var(--line);display:grid;grid-template-columns:1fr 160px;align-items:center;gap:12px;padding:0 12px}
.bar .pv b{font:500 var(--t4)/1 var(--f-mono)}
.bar .pv small{display:block;font-size:var(--t1);color:var(--ink2);margin-top:4px}
.bar .btn{height:52px}
.pad{height:96px}
.b2b{padding:0 4px}
'''


def home_m():
    body = f'''{nav(mobile=True)}
<div class="mx">
 <div class="mod mcopy"><p class="lab"><span>OGS / MIX DESK</span><span>01</span></p><p class="enl">Material × Color × Design</p>
  <h1>按下去，<br>就停不下來。</h1><p class="sub">原創 3D 列印紓壓小物，可客製名字，臺灣出貨。</p>
  <div class="cta"><a class="btn p">逛好物</a><a class="btn s">客製</a></div></div>
 <div class="gap"></div>
 <div class="mod mprev">{mh('＝', '成品', 'OUTPUT', 'Keynade MX', out=True)}<div class="stage"><img class="pimg" src="{I}cut_keynade.png" alt=""></div>
  <div class="lcd"><span class="seg3"><span><em>A</em>金蔥</span><span><em>B</em>金</span><span><em>C</em>Keynade</span></span><b>NT$499</b></div></div>
 <div class="gap"></div>
 <div class="abc3">
  <a class="mod mini"><span class="r"><span class="key">A</span>{ic('chev')}</span><b>材料<br>金蔥</b></a><span class="join h">×</span>
  <a class="mod mini"><span class="r"><span class="key">B</span>{ic('chev')}</span><b>配色<br>金</b></a><span class="join h">×</span>
  <a class="mod mini"><span class="r"><span class="key">C</span>{ic('chev')}</span><b>設計<br>Keynade MX</b></a>
 </div>
</div>'''
    return HEAD.format(css=M_CSS, cls='') + body + '</body></html>'


def custom_m():
    s = STYLES['press']
    body = f'''{nav(mobile=True)}
<div class="mtop"><h1>客製</h1>{formula('文字')}</div>
<div class="mtabs">{tabs_seg('press', True)}</div>
<div class="mx"><div class="gap"></div>
 <div class="mod mwork">{mh('＝', '成品', '3D', '飛', out=True)}
  <div class="stage"><div class="ov tl"><a class="btn s sm">{ic('shuffle')}隨機配色</a></div>
   <img class="pimg" src="{I}cut_clicker.png" alt="" style="height:176px">
   <div class="ov bl"><span class="spec">{ic('ruler')}約 W × H mm</span><span class="spec">{ic('truck')}3 天內出貨</span></div></div>
  <div class="lcd"><span class="seg3"><span><em>A</em>霧面 PLA</span><span><em>B</em>蜜桃汽水</span><span><em>C</em>飛 · 繁體黑體</span></span></div></div>
 <div class="join">×</div>{a_module()}<div class="join">×</div>{b_module(s)}<div class="join">×</div>{c_module(s)}
 <div class="gap"></div>{b2b()}
</div>
{footer(True)}<div class="pad"></div>
<div class="bar"><div class="pv"><b>NT$80</b><small>1 字・依字數計價</small></div><a class="btn p">購買{ic('arrow')}</a></div>'''
    return HEAD.format(css=M_CSS, cls='') + body + '</body></html>'


PAGES = {
    'home_d': home_d, 'product_d': product_d,
    'custom_d_press': lambda: custom_d('press'), 'custom_d_nameplate': lambda: custom_d('nameplate'),
    'custom_d_keyboard': lambda: custom_d('keyboard'),
    'home_m': home_m, 'custom_m': custom_m,
}
if __name__ == '__main__':
    for n, f in PAGES.items():
        open(os.path.join(HERE, n + '.html'), 'w', encoding='utf-8').write(f())
    print('wrote', list(PAGES))
