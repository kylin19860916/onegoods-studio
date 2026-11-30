"""把 shots/*.png 缩略拼成 overview_7.png，标好页面名。python3 build_overview.py"""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
S = os.path.join(HERE, '../shots')
OUT = os.path.join(HERE, '../overview_7.png')
FONT = '/System/Library/Fonts/STHeiti Medium.ttc'
f_t = ImageFont.truetype(FONT, 44)
f_l = ImageFont.truetype(FONT, 26)
f_s = ImageFont.truetype(FONT, 20)

# (文件, 标签, 列宽)
COLS = [
    [('home_d.png', '首頁 · 1440 整頁', 560)],
    [('product_d.png', '商品頁 Keynade MX · 1440', 560)],
    [('custom_d_press.png', '客製頁 · 連字按壓款（可下單）', 560)],
    [('custom_d_nameplate.png', '客製頁 · 名牌款（即將開放）', 420), ('custom_d_keyboard.png', '客製頁 · 鍵盤按壓款（即將開放）', 420)],
    [('home_m_fold.png', '手機 · 首頁首屏', 300), ('custom_m_fold.png', '手機 · 客製首屏', 300)],
    [('custom_m_full.png', '手機 · 客製整頁', 260)],
]
BG, INK, INK2 = (231, 229, 224), (27, 26, 30), (103, 99, 108)
PAD, GAP, TOP = 48, 36, 150
tiles = []
x = PAD
H = 0
for col in COLS:
    y = TOP
    w = max(c[2] for c in col)
    for f, label, cw in col:
        im = Image.open(os.path.join(S, f)).convert('RGB')
        im = im.resize((cw, round(im.height * cw / im.width)), Image.LANCZOS)
        tiles.append((im, label, x, y))
        y += 44 + im.height + GAP
    H = max(H, y)
    x += w + GAP
board = Image.open(os.path.join(S, 'spec_board.png')).convert('RGB')
bw = x - GAP - PAD
board = board.resize((bw, round(board.height * bw / board.width)), Image.LANCZOS)
W = x - GAP + PAD
canvas = Image.new('RGB', (W, H + 44 + board.height + PAD), BG)
d = ImageDraw.Draw(canvas)
d.text((PAD, 48), '方向 7 · 混色台 Mix Desk — 細化樣張總覽', font=f_t, fill=INK)
d.text((PAD, 104), 'A 材料 × B 配色 × C 原創設計 ＝ 成品 · 每個模組獨立 · 2026-12-01 · 商品圖皆為現有實拍去背（夜光爪刀待補拍），未生圖', font=f_s, fill=INK2)
for im, label, tx, ty in tiles:
    d.text((tx, ty), label, font=f_l, fill=INK)
    canvas.paste(im, (tx, ty + 40))
d.text((PAD, H), '設計規範板', font=f_l, fill=INK)
canvas.paste(board, (PAD, H + 40))
canvas.save(OUT, optimize=True)
print(OUT, canvas.size)
