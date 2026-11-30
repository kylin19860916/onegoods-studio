"""7 号细化稿用图。全部来自 ogs-live 现有资源与第一、二批实拍去背图，不生图、不用代码画商品。
python3 build_imgs_7.py   （已存在的跳过；--force 重做）
"""
import os, sys, shutil
from collections import deque
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
R2 = os.path.join(HERE, '../../src/img_r2')          # 第二批已裁好的实拍／去背图
R1 = os.path.join(HERE, '../../src/img')             # 第一批（OGS 字标）
LIVE = os.path.expanduser('~/Projects/ogs-live/public/assets')
OUT = os.path.join(HERE, '../img')
os.makedirs(OUT, exist_ok=True)
FORCE = '--force' in sys.argv


def need(name):
    p = os.path.join(OUT, name)
    return FORCE or not os.path.exists(p), p


# 1) 直接沿用的实拍 / 去背图
for f in ['cut_keynade.png', 'cut_cai.png', 'cut_ener.png', 'cut_stir.png', 'cut_tag.png', 'cut_clicker.png',
          'kn_front.jpg', 'kn_side.jpg', 'kn_top.jpg', 'kn_macro.jpg']:
    n, p = need(f)
    if n:
        shutil.copy(os.path.join(R2, f), p)
n, p = need('wm_black.png')
if n:
    shutil.copy(os.path.join(R1, 'wm_black.png'), p)

# 2) 材料钮缩图：从实拍裁微距（金蔥＝Keynade 锁孔块；霧面＝連字按壓款奶油色底座）
n, p = need('mat_glitter.jpg')
if n:
    im = Image.open(os.path.join(R2, 'kn_macro.jpg')).convert('RGB')
    im.crop((120, 80, 520, 480)).resize((160, 160), Image.LANCZOS).save(p, quality=90)
n, p = need('mat_matte.jpg')
if n:
    im = Image.open(os.path.join(R2, 'cut_clicker.png')).convert('RGB')
    w, h = im.size
    im.crop((int(w * .42), int(h * .66), int(w * .42) + 90, int(h * .66) + 90)).resize((160, 160), Image.LANCZOS).save(p, quality=90)

# 3) 鍵盤按壓款：现站 3D 生成器画面（custom-clicker-preview.png），去掉淡紫底，避免紫上叠紫
n, p = need('cut_keyboard.png')
if n:
    im = Image.open(os.path.join(LIVE, 'custom-clicker-preview.png')).convert('RGBA')
    w, h = im.size
    px = im.load()
    bg = px[2, 2][:3]
    seen = [[False] * h for _ in range(w)]
    q = deque([(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)])

    def close(c):
        return sum((a - b) ** 2 for a, b in zip(c[:3], bg)) < 30 ** 2
    while q:
        x, y = q.popleft()
        if seen[x][y]:
            continue
        seen[x][y] = True
        if not close(px[x, y]):
            continue
        px[x, y] = (0, 0, 0, 0)
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not seen[nx][ny]:
                q.append((nx, ny))
    im = im.crop(im.getchannel('A').getbbox())
    im.save(p)
print('ok', sorted(os.listdir(OUT)))
