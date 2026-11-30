"""渲染 7 号细化样张并自检。本机 headless Chrome（不连 CDP 9222）。
python3 render_7.py [页面名 ...] [--force]
  已有 shots/<名>.png 就跳过（--force 重拍）；自检结果写 shots/_check.json
"""
import asyncio, sys, json, pathlib, colorsys
from playwright.async_api import async_playwright
from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
SHOTS = HERE.parent / 'shots'
SHOTS.mkdir(exist_ok=True)
# 名称 → (html, 宽, 高, 整页?)
JOBS = {
    'home_d': ('home_d', 1440, 900, True),
    'product_d': ('product_d', 1440, 900, True),
    'custom_d_press': ('custom_d_press', 1440, 900, True),
    'custom_d_nameplate': ('custom_d_nameplate', 1440, 900, True),
    'custom_d_keyboard': ('custom_d_keyboard', 1440, 900, True),
    'home_m_fold': ('home_m', 390, 844, False),
    'custom_m_fold': ('custom_m', 390, 844, False),
    'custom_m_full': ('custom_m', 390, 844, True),
    'spec_board': ('spec_board', 1800, 1000, True),
}
CHECK_JS = r"""(mobile)=>{
 const out={ovf:document.documentElement.scrollWidth>innerWidth, sw:document.documentElement.scrollWidth,
   broken:[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src.split('/').pop()), clip:[], small:[], tiny:[], overlap:[]};
 const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
 // 文字出框：元素内容宽 > 盒宽（排除允许省略号的）
 for(const e of document.querySelectorAll('body *')){
   if(!vis(e)||['svg','path','img','circle','rect','html','body'].includes(e.tagName.toLowerCase()))continue;
   const s=getComputedStyle(e);
   if(e.scrollWidth>e.clientWidth+1&&s.overflow!=='visible'&&s.textOverflow!=='ellipsis')out.clip.push((e.className||e.tagName)+':'+e.textContent.trim().slice(0,20));
   // 文字超出父模块右边界
   const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
   if(own){const fs=parseFloat(s.fontSize);if(fs<13&&!e.closest('.demo'))out.tiny.push(fs+':'+e.textContent.trim().slice(0,16));
     const m=e.closest('.mod');if(m){const r=e.getBoundingClientRect(),q=m.getBoundingClientRect();if(r.right>q.right+1||r.left<q.left-1)out.clip.push('outmod:'+e.textContent.trim().slice(0,20));}}
 }
 // 手机点击区域
 if(mobile)for(const e of document.querySelectorAll('a,button,.btn,.seg>*,.pre,.fc,.knob,.navbtn,.mini')){if(!vis(e))continue;const r=e.getBoundingClientRect();if(r.height<44||r.width<44)out.small.push((e.className||e.tagName)+' '+Math.round(r.width)+'x'+Math.round(r.height)+':'+e.textContent.trim().slice(0,10));}
 return out;}"""


def purple(path):
    im = Image.open(path).convert('RGB')
    im.thumbnail((720, 720 * im.height // im.width))
    n = p = 0
    for r, g, b in im.getdata():
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        n += 1
        if 245 / 360 <= h <= 306 / 360 and s > .12 and v > .15:
            p += 1
    return round(100 * p / n, 2)


async def main(names, force):
    res = {}
    cf = SHOTS / '_check.json'
    if cf.exists():
        res = json.loads(cf.read_text())
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, executable_path='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
        for n in names:
            html, w, h, full = JOBS[n]
            out = SHOTS / f'{n}.png'
            if out.exists() and not force:
                print('skip', n)
                continue
            ctx = await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 500 else 1)
            pg = await ctx.new_page()
            await pg.goto((HERE / f'{html}.html').as_uri(), wait_until='load', timeout=60000)
            await pg.evaluate('document.fonts.ready')
            await pg.wait_for_timeout(1200)
            if full and w < 500:  # 整页截图：固定底部条放到页尾，避免截在页中间
                await pg.evaluate("document.body.style.position='relative';document.querySelectorAll('.bar').forEach(b=>b.style.position='absolute')")
            info = await pg.evaluate(CHECK_JS, w < 500)
            info['fonts'] = await pg.evaluate("[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).filter((v,i,a)=>a.indexOf(v)===i)")
            await pg.screenshot(path=str(out), full_page=full)
            info['purple_pct'] = purple(out)
            info['size'] = Image.open(out).size
            res[n] = info
            print(n, json.dumps(info, ensure_ascii=False), flush=True)
            await ctx.close()
        await b.close()
    cf.write_text(json.dumps(res, ensure_ascii=False, indent=1))

args = [a for a in sys.argv[1:] if not a.startswith('--')]
asyncio.run(main(args or list(JOBS), '--force' in sys.argv))
