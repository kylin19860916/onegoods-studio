# OGS 全站文案改写方案 copy_v2（2026-11-30 · Alpha）

> **只是方案，未改代码、未推 git。** 语气依据见 `VOICE.md`。
> 现有文案来源：`ogs-live` 分支 `codex/ogs-design-r2-1127` commit `1278917`（src/*.html、app.js、custom-types.js、translations.json）＋线上 `/api/catalog`（存档 `catalog_live_20261130.json`，商品描述在后台数据里，不在 src）。
> 下表「现在」一栏用繁中（站上繁中页实际显示的字）。
>
> **不动的东西**
> - fix2 统一用语表与按钮短词（購買／客製／提交／逛好物／看全部／返回……）原样保留。
> - 价格、运费、出货天数、退换货、授权、结账页全部法规与付款文字：**一字不改**。
> - 服务条、怎麼買、FAQ 答案（fix2 已精简、都是事实）：保留，只在下面标出的地方动。
>
> **状态标记**：✅ 推荐直接用　⚖️ 需要 Ken 选　❓ 含第一人称事实，需要 Ken 确认是真的才上线　＝ 保留不改

---

## 0. 首屏标题：三个方向（⚖️ Ken 选一个）

| | 繁中 | 英文 | 理由 |
|---|---|---|---|
| **A（推荐，预览图用这个）** | **按下去，<br>就停不下來。** | **Press once.<br>You won't stop.** | 直接说出商品最强的真实体验（机械轴、按压、回弹），肯定句、不缩小；和首屏那堆可按的小物图对得上。 |
| B | 自己畫，自己印，<br>印給你玩。 | Drawn by us. Printed by us.<br>Made for you to play. | 作者站出来：把「原创＋3D 列印」从副标升成主张，和 Swag Layers「Built layer by layer」同一路数；比 A 长一行。 |
| C | 好看，<br>也要好按。 | Looks good.<br>Feels even better. | 品牌立场句：可爱外型是基本，手感才是 OGS 的标准；最短、最像品牌口号。选 C 的话关于页 H2 换成别句。 |

首屏副标 `原創 3D 列印紓壓小物｜可客製名字｜臺灣出貨`：＝ 保留（fix2 已定、全是事实）。

---

## 1. 全站共用

| 位置 | 现在 | 改写（繁中） | 英文 | 标记 |
|---|---|---|---|---|
| 各页 `<title>` 后缀（index） | One Goods Studio — 給日常一點好玩 | One Goods Studio — 按下去，就停不下來 | One Goods Studio — Press once. You won't stop. | 跟随首屏选项 |
| 页脚品牌标语 | 紓壓、有趣，自成一格。 | 自己畫，自己印，自成一格。 | Drawn and printed by us. One of a kind. | ⚖️ fix2 曾定「保留」；新句把「紓壓、有趣」两个空形容词换成真实做法。Ken 不想动就保留 |
| 页脚联络说明 | 有問題就找我們。 | ＝ | Questions? Get in touch. | ＝ |
| 服务条 3 格 | 官網刷卡／7-11 取貨 NT$60／客製 3 天內出貨… | ＝ | ＝ | ＝ 事实 |

---

## 2. 首页 index.html

| 位置 | 现在 | 改写（繁中） | 英文 | 标记 |
|---|---|---|---|---|
| hero H1 | 給日常，一點好玩。 | 按下去，就停不下來。 | Press once. You won't stop. | ⚖️ 见第 0 节 |
| hero 副标 | 原創 3D 列印紓壓小物｜可客製名字｜臺灣出貨 | ＝ | Original 3D-printed fidgets · Custom names · Ships from Taiwan | ＝ |
| hero 按钮 | 逛好物／客製 | ＝ | Shop / Customize | ＝ |
| 商品区 H2 | 先遇見，一點小快樂。 | 我們最愛的這幾件。 | Our favorites. | ✅ 第一人称挑选，不请求、不缩小 |
| 卡片 Keynade MX | 12 個獨立機械按鍵，把鍵盤的手感握進掌心。 | 12 顆機械鍵，握在掌心按。 | Twelve mechanical keys, right in your palm. | ✅ 原句好，但 1440 卡片单行放不下、现在被截成「…握進掌…」（现稿就有）；卡片用短版，商品页 description 保留原句 |
| 卡片 財屎運 | 把「踩到屎」做成隨手按兩下的小物。 | 踩到屎？恭喜，財運要來了。 | Stepped in it? Congrats — fortune's coming. | ✅ 梗讲到底 |
| 卡片 Enerkey | 拇指推開、對位吸回。 | 拇指推開，對準又吸回去。 | Thumb it apart. Line it up. Snap. | ✅ 动作更完整，仍一行 |
| 卡片 攪屎棍 | 一根能按出喀噠聲的 3D 列印小魔杖。 | 攪兩下，屎來運轉。 | Two stirs. Luck's on its way. | ✅ 「屎來運轉」是商品详情里原有的梗，提到卡片上 |
| 客制区 H2 | 把你的名字，做成好物。 | 你的名字，我們印出來。 | Your name, printed by us. | ✅ 主语从「你做」变成「我们替你印」，有作者在场 |
| 客制区副标 | 三款任選，換上你的名字和配色，3D 直接看。 | 三款任選。打上名字、挑好配色，3D 直接轉給你看。 | Pick a style, type your name, choose colors — spin it in 3D. | ✅ |
| 客制工作台各标签 | 名字／配色／隨機配色／最多 8 字，空格不算。 | ＝ | ＝ | ＝ |
| 怎麼買 H2 与三步 | 怎麼買／購買·出貨·收貨 | ＝ | How to buy / Buy · Ship · Receive | ＝ |
| 常見問題 3 题 | （运费、出货、退换） | ＝ | ＝ | ＝ 事实 |
| `<meta description>` | 原創 3D 列印紓壓小物，可客製名字，台灣出貨。 | ＝ | ＝ | ＝ |

---

## 3. 好物列表 products.html

| 位置 | 现在 | 改写（繁中） | 英文 | 标记 |
|---|---|---|---|---|
| H1 | 拿在手裡，才是小快樂。 | 拿在手上，才知道多好玩。 | You'll get it once it's in your hand. | ✅ 去掉「小快樂」，改成肯定 |
| 副标 | 原創按壓玩具和隨身吊飾。 | 全部原創，全部 3D 列印。 | All original. All 3D printed. | ✅ 两个事实并排，读起来有底气 |
| 筛选／排序／空状态 | 全部・按壓・吊飾・可客製／這裡還沒有商品。 | ＝ | ＝ | ＝ |

---

## 4. 商品文字（后台 `/api/catalog`，改在后台数据，不在 src）

> 事实（尺寸、数量、轴体、配件、颜色、材质）全部原样搬过来，只换语气。`included`、`specs` 不动。

### 4.1 Keynade MX（NT$499）

| 字段 | 现在 | 改写（繁中） | 英文 |
|---|---|---|---|
| tagline | 12-KEY MECHANICAL FIDGET | ＝ | ＝ |
| 副标（页面写死） | 12 鍵機械按壓手雷 | ＝ | 12-key mechanical grenade |
| description | 12 個獨立機械按鍵，把鍵盤的手感握進掌心。 | ＝ | Twelve mechanical keys. Keyboard feel, in your palm. |
| detail ❓ | 將手雷造型與機械鍵軸結合，把鍵盤的按壓手感握進掌心。12 個大面板可獨立按壓，轉換握持角度，就能找到下一個想按的位置，讓休息空檔多一點動手放鬆的樂趣。 | 身為整天敲鍵盤的人，我們最捨不得的就是那一下按壓手感，所以把它做成了一顆手雷。12 個大面板各是一顆獨立的機械按鍵，握在手裡轉一圈，總有下一顆可以按。 | We spend all day on keyboards, and the one thing we'd miss is that press. So we turned it into a grenade. Twelve large panels, each its own mechanical key — turn it in your hand and there's always another one to press. |
| 商品介绍（app.js 写死两段＋备注） | 12 個大面板都是獨立的機械按鍵。頂部插銷可拔出插回，純裝飾。／表面保留 3D 列印層紋和金色閃點；聲音與手感依軸體而定。／實拍中的道具不含在內。 | ＝ | ＝ |

❓ 「身為整天敲鍵盤的人」是在描述 Ken／团队的真实身份，请 Ken 确认属实。

### 4.2 財屎運（NT$79）

| 字段 | 现在 | 改写（繁中） | 英文 |
|---|---|---|---|
| tagline | 踩到屎，也要踩出財屎運。 | ＝（本来就好） | Step in it. Get rich. |
| description | 白色拖鞋踩在便便造型底座上，把「踩到屎」做成能掛在鑰匙或包包上、隨手按兩下的小物。金邊、棕邊兩款。 | 一隻白拖鞋，正踩在一坨便便上。拇指按下去，機械軸會把它彈回來。金邊、棕邊兩款，掛鑰匙、掛包包都行。 | A white slide, mid-step on a poop. Press it and the mechanical switch springs it back. Gold or brown trim — on your keys or your bag. |
| detail | 迷你白色拖鞋踩上便便造型底座，把「踩到屎」的日常笑話變成掌心小物。用拇指輕按拖鞋，感受機械鍵軸的回彈，讓一下一下的按壓替生活添點笑意，也替自己換個輕鬆心情。 | 踩到狗屎運，是台灣人都聽過的老笑話，我們乾脆把它做成能按的。迷你白拖鞋踩在便便底座上，拇指一壓，機械鍵軸就把它彈回來——按幾下都行，運氣不會用完。 | "Stepping in it brings luck" — an old joke in Taiwan, so we made one you can press. A tiny white slide sits on a poop-shaped base; press with your thumb and the mechanical switch springs it right back. Press as often as you like. The luck doesn't run out. |

### 4.3 Enerkey 磁吸雙件鑰匙扣（NT$120）

| 字段 | 现在 | 改写（繁中） | 英文 |
|---|---|---|---|
| tagline | 掌中磁力推牌 | ＝ | Magnetic slider |
| description | 拇指推開、對位吸回。兩件可各自掛，也可磁吸疊合。 | 拇指推開，對準又吸回去。兩件分開掛、疊在一起帶都可以。 | Thumb it apart, line it up, snap. Carry the two pieces apart or stacked. |
| detail | 兩件鑰匙造型小物以磁力相連，拇指推開、對位吸回，在掌中反覆感受滑動與吸合的樂趣。各自的獨立掛耳讓它們可以分開懸掛或疊合攜帶，把一點隨手把玩的放鬆感帶進日常。 | 兩片鑰匙造型的牌子靠磁力貼在一起。拇指一推滑開，對準位置又「啪」地吸回去，手一閒下來就會一直推。兩片各有掛耳，可以分開掛，也可以疊在一起帶。 | Two key-shaped pieces held together by magnets. Push one off with your thumb, line it back up and it snaps home — idle hands will keep doing it. Each piece has its own eyelet, so carry them apart or stacked. |
| included | 兩件掛飾及掛扣 | ＝ | ＝ |

「啪」：磁吸会有吸合声，若实物几乎无声请删掉「啪」地。

### 4.4 攪屎棍（NT$79）

| 字段 | 现在 | 改写（繁中） | 英文 |
|---|---|---|---|
| tagline | 再攪兩下，說不定就有運了。 | 再攪兩下，好運就來。 | Two more stirs. Here comes the luck. |
| description | 一根能按出喀噠聲的 3D 列印小魔杖。 | 攪兩下，屎來運轉。頂端是一顆會喀噠響的鍵帽。 | Two stirs, and your luck turns. The top is a clicky keycap. |
| detail | 把便便造型變成一支能按的小魔杖，握住柄身、按下頂端鍵帽，就能感受機械鍵軸的喀噠回饋。「屎來運轉」的幽默藏在每一次按壓裡，讓手指動一動，也讓緊繃的日常鬆一點。 | 一支魔杖，頂端是一坨便便造型的鍵帽。握住柄身按下去，機械鍵軸「喀噠」一聲——屎來運轉，就是這個意思。附珠鍊，可以掛著走。 | A wand topped with a poop-shaped keycap. Grip the handle, press the top, and the mechanical switch clicks — that's your luck turning. Comes with a bead chain to carry it around. |
| included | 攪屎棍吊飾 1 支、珠鍊 1 條。 | ＝ | ＝ |

### 4.5 夜光爪刀（NT$189，已上架但不在首页四卡）

| 字段 | 现在 | 改写（繁中） | 英文 |
|---|---|---|---|
| tagline | 啞光黑，搭配一抹夜光藍。 | 白天啞光黑，關燈會發光。 | Matte black by day. Glows after dark. |
| description | 啞光黑色刀柄，搭配夜光刀刃與夜光旋轉握環，呈現日間與暗處兩種外觀。 | 啞光黑刀柄，配夜光刀刃和會轉的夜光握環。 | Matte black handle, glow-in-the-dark blade and spinning ring. |
| detail | 啞光黑刀柄搭配藍色弧形刀刃與可旋轉握環，將鮮明造型和把玩樂趣握在手中。刀刃與握環採夜光 PLA，吸光後在暗處呈現另一種樣貌，陪你在日常空檔轉一轉、放鬆一下。 | 啞光黑刀柄、藍色弧形刀刃，尾端的握環可以套在手指上轉。刀刃和握環用夜光 PLA 印，白天吸飽光，關燈後會自己亮。全長約 21 cm。 | A matte black handle, a curved blue blade, and a ring at the end that spins on your finger. Blade and ring are printed in glow-in-the-dark PLA — they soak up light by day and glow when the lights go off. About 21 cm long. |

「套在手指上轉」：依现有文字「可旋轉握環」推断的玩法，请 Ken 确认。

### 4.6 未上架分类（按鍵吊飾、旋轉紓壓小物、數位設計檔案）
目前前台看不到，上架时套同样规则：删掉「把一朵軟乎乎的好心情」「日常多一點輕鬆」这类句子，改成「它怎么玩＋一个事实」。例：旋轉紓壓小物 →「手指一撥，轉很久才停。」（等实物确认转速再用）。

---

## 5. 商品详情页 product.html（app.js 写死的部分）

| 位置 | 现在 | 改写 | 英文 | 标记 |
|---|---|---|---|---|
| 购买区、平台区、运送条、折叠标题 | 購買／其他平台／收到 7 天內可申請退貨／介紹·規格·配送與退換 | ＝ | ＝ | ＝ fix2 已定 |
| 客制推广标题 | 也想要一個有你名字的？ | ＝ | Want one with your name on it? | ＝ 已经很好 |
| 相关商品 H2 | 其他好物 | 也很好按的 | More to press | ⚖️ 可选，Ken 想保持中性就保留 |

---

## 6. 客制页 custom.html ＋ 三款说明（custom-types.js）

| 位置 | 现在 | 改写 | 英文 | 标记 |
|---|---|---|---|---|
| H1 | 哇塞，這是我的！ | ＝ | Wow, that's mine! | ＝ 有人味、有气势，保留 |
| 副标 | 選款式、打名字、配顏色，3D 馬上看。 | ＝ | Pick a style, add your name and colors, see it in 3D. | ＝ |
| 「三款怎麼選」H2 | 三款怎麼選 | ＝ | Which one? | ＝ |
| 名牌款 玩法／可改 | 掛包包、鑰匙／名字、輪廓與配色 | 掛包包、掛鑰匙／名字、輪廓、配色 | On a bag or keys / Name, outline, colors | ✅ 小修对仗 |
| 按壓款 玩法／可改 | 按著玩／名字、字型與配色 | 一直按／名字、字型、配色 | Keep pressing / Name, font, colors | ✅「按著玩」→「一直按」更有劲 |
| 關節字塊 玩法／可改 | 扭來扭去／名字、字型與配色 | ＝／名字、字型、配色 | Twist it / Name, font, colors | ✅ |
| FAQ「名字會照我輸入的印嗎？」 | 會，預覽長什麼樣就做什麼樣，送出前看一下拼寫。 | 會。預覽長什麼樣，我們就印成什麼樣；送出前再看一次拼寫。 | Yes. What you see in the preview is what we print — check the spelling before you submit. | ✅ 加主语「我們」 |
| 其余 FAQ、工作台标签、提交按钮、拼寫確認勾選 | — | ＝ | ＝ | ＝ |

---

## 7. 关于页 about.html（改动最大）

| 位置 | 现在 | 改写（繁中） | 英文 | 标记 |
|---|---|---|---|---|
| H1 | 紓壓、有趣，自成一格。 | 我們印的，都是拿來玩的。 | Everything we print is made to be played with. | ✅ 关于页需要一句立场，不和页脚标语重复 |
| 副标 | 用認真設計的小東西，為生活留一點輕鬆。 | One Goods Studio 是台灣的原創 3D 列印工作室。我們自己畫、自己印。 | One Goods Studio is an original 3D-printing studio in Taiwan. We draw it, we print it. | ✅ 两个事实，不用「認真」自辩 |
| 区块 H2 | 認真設計，輕鬆一點。 | 好看，也要好按。 | Looks good. Feels even better. | ✅（首屏若选 C，这里改「先玩過，再上架。」❓） |
| 区块正文第 1 句 | One Goods Studio 是做原創 3D 列印小物的獨立品牌。 | （已移到副标，删） | — | ✅ |
| 区块正文 ❓ | 我們關心可愛的外表，也關心手指按下去、輕輕轉動時的那一點樂趣。從桌上的玩具到包上的吊飾，讓設計成為日常裡可以觸碰的小快樂。 | 身為手上總要摸點什麼的人，我們做東西先問一件事：拿起來會不會一直想按？外型可以可愛、可以搞笑，手感一定要對。桌上的機械手雷、包上的財屎運，都是這樣做出來的。 | We're the kind of people whose hands always need something to do. So the first question we ask is: once you pick it up, will you keep pressing? It can look cute, it can be a joke — but it has to feel right. That's how the grenade on the desk and the poop on the keyring got made. |
| 三栏 ① 标题／说明 | 從自己的點子開始。／原創設計，自己畫、自己印。 | 自己畫，自己印。／每件都從我們的草圖開始，在自己的列印機上印出來。 | Drawn and printed in-house. / Every piece starts as our sketch and comes off our own printers. |
| 三栏 ② 标题／说明 ❓ | 好玩，發生在指尖。／按下去、轉起來的那一下。 | 手感先過關。／按壓、回彈、轉動，不順手就改到順手。 | Feel comes first. / Press, spring-back, spin — if it's not right, we keep at it. |
| 三栏 ③ 标题／说明 | 帶進真實的日常。／放桌上、掛包上、握在手裡。 | 天天帶著走。／放桌上、掛包包、握在手裡。 | Made to carry. / On your desk, on your bag, in your hand. |
| FAQ 区标题 | 再多了解一點。 | 你可能想問 | You might be wondering | ✅ |
| FAQ 成品 vs 數位檔 | （原答案） | ＝ | ＝ | ＝ 事实 |
| FAQ 按壓和旋轉… | 對。按壓系列玩按鍵手感，旋轉系列玩指尖轉動；細節看各商品頁。 | ＝ | ＝ | ＝ |
| FAQ 數位檔可以列印後出售嗎？ | （授权答案） | ＝ | ＝ | ＝ 授权文字不动 |
| FAQ 現在可以購買嗎？ | 已開售商品可從商品頁選擇賣貨便或蝦皮購買；尚未開售的商品會標明狀態。 | 可以。官網刷卡，或到賣貨便、蝦皮購買；還沒開賣的會標「尚未開售」。 | Yes. Pay by card here, or buy on MyShip or Shopee. Items not yet on sale are marked. | ✅ 旧答案漏了官网刷卡（与首页「怎麼買」不一致），事实以首页为准 |
| 结尾 CTA 标题 | 好心情，可以很小。 | 挑一個帶回家。 | Take one home. | ✅ |
| 结尾 CTA 按钮 | 逛好物 | ＝ | Shop | ＝ |

❓ 关于页三处第一人称（「手上總要摸點什麼的人」「不順手就改到順手」）：写的是团队做东西的习惯，Ken 确认属实再上；不属实就换成纯事实句（例：「按壓、回彈、轉動，都是自己先試過。」也需确认）。

---

## 8. 结账页、售后说明、隐私权说明
**不动。** 结账页的付款、法规、门市选择文字依 fix2 第 9 节保留；售后与隐私是条款文字，不适用品牌语气。

---

## 9. 给 Codex 的落地注意（等 Ken 选定后再派）
1. src 源文字是简中，繁中／英文靠 `translations.json`（key＝简中，value＝[繁, 英]）——改一处＝改三处（见 fix2 §0）。
2. 商品描述改在后台 catalog 数据（`description`、`detail`、`tagline` 及 `translations.zh-Hans/en`），不在 src。
3. 改完文案**必须重跑字体子集** `subset_fonts.py`（fix4 §1.4）：新文案有子集里没有的字（首页实测缺「又、恭、打」三字；商品与关于页还会更多），不重跑会掉回系统字体。预览图已用完整獅尾圓體补字。
4. 全站搜一遍「一點」「小快樂」「說不定」，标题里应为 0。
