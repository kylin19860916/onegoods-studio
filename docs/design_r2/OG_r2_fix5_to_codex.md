# OG r2 fix5：客制开放结账 + 字重规范 + 客制页三款（关节字块移除） + 去多余元素 + 文案（给 Codex）

> ⚠️ **Ken 11-30 18:30 更正（优先于本文所有「四款／4 个标签／关节字块保留」的写法）：关节字块从客制页移除。** 客制页与首页可玩卡只剩 **3 个标签：名牌款｜鍵盤按壓款｜連字按壓款**。凡本文写「四款」一律读作这三款；关节字块相关的字型对齐、价格、结账接入、生产档都**不做**。`/custom?type=articulated` 及旧关节字块网址一律 301／前端跳转到 `/custom?type=nameplate`。关节字块的程式与资源先保留在仓库（以后改英文现货放「好物」），只是页面上不出现、不可下单。「三款怎麼選」表保持三栏：名牌款／鍵盤按壓款／連字按壓款。


> **定稿 · 2026-11-30 · Alpha。** 依据 Ken 2026-11-30 晚间决定（A–F 六点）。
> **基准：** 分支 `codex/ogs-design-r2-1127` 最新提交 = **`86d7796`**「Improve English typography and show palette swatches」（2026-11-30 17:13）。**正式站线上版本也是 `86d7796`**：线上 `style.css?v=cd116babfc08` 与 `git show 86d7796:public/style.css` 逐字节相同（3029eab、cf14116 都不同）。所以「分支最新 = 线上」，fix5 直接在 `86d7796` 之上、**同一分支**继续提交。
> 依据文件：
> - 正式站审查 `onegoods-runner/review/live_20261130/REPORT.md`（含 `shots/`、`flow/`、`typography_table.csv`）——下文「审查 A.x / B.x / C#x」指这份
> - fix4 复验 `onegoods-runner/review/fix4_cf14116/REPORT.md`——4 项未修
> - 文案方案 `onegoods-runner/plan/design_r1/v3/copy_v2/`（`VOICE.md`、`COPY_REWRITE.md`）
> - fix4 文档与效果稿：本分支 `docs/design_r2/OG_r2_fix4_to_codex.md`、`docs/design_r2/v3/mockups/`
>
> 审查截图在 Alpha 本机，不在 repo；需要看哪张请在回报里说，Alpha 补传。

---

## 规则（fix5 版，和 fix4 不同处加粗）

1. 不部署正式站（不跑 Sites 正式发布、不 `wrangler deploy` production），**直到 Ken 点头**。不改 `.openai/`。
2. **本轮允许动结账与订单，但范围只有一件事：把客制商品作为「购物袋品项」接入现有结账（组 5）。** 绿界付款设定、金钥、商店代号、物流（7-11、宅配）设定、运费、`OGS_*` 环境变量**一律不改**；一般商品的结账行为不得改变。组 5 **先交评估（组 0），Alpha/Ken 回「可以」才写代码**。
3. 不 force push；每组 commit + push 一次，按 `docs/CODEX_ALPHA_WORKFLOW.md` 第 5 步回报（commit hash、改了哪些文件、验收数值、截图路径、没做到的项与原因）。
4. 三语都改（简中源文字 + `translations.json` 的 key 与繁／英 value；`nameplate.js`、`custom-types.js`、`keyring-clicker.js`、`home-custom.js` 的行内三语数组）；**繁中页不得出现简体字**；跑两次 `build.py` 后 `git status` 无新改动。
5. 图标一律 inline SVG（24 viewBox、`currentColor`、stroke 1.75、`aria-hidden`），不用 emoji、不用字符（`+` `−` `—`）当图标；可见文字 ≥13px。
6. 不改价格数字与计价公式（`connectedPrices`、`articulatedFirstPrice/ExtraPrice`）；**没有正式价的款式不估价**，按本文停用并回报。
7. 商品描述在线上 D1 `catalog` 里——**不准直接改正式资料库**（见组 4 做法）。

## 分组与顺序

| 组 | 内容 | 能否直接动手 |
|---|---|---|
| 0 | 客制接入结账：**评估与方案回报**（不写代码） | 先做，回报后等 |
| 1 | fix4 未修 4 项 + 多余元素（Ken 决定 D） | 可直接做 |
| 2 | 客制页结构：四个标签、字型统一、网格、首页卡（Ken 决定 C） | 可直接做 |
| 3 | 字重／字体规范 + 字号 8 级 + 子集重取（Ken 决定 B） | 可直接做 |
| 4 | 文案（Ken 决定 E） | 可直接做（组 3 之后再跑一次子集） |
| 5 | 客制开放支付（Ken 决定 A） | **等组 0 评估被确认** |

组 1–4 与组 0 可以同时进行；组 5 最后做。全部完成后才跑一次全套测试（见 §F）。

---

## 组 0：客制接入结账 — 先回报评估（不写代码）

现况（Alpha 读 `86d7796` 代码得到，请核对）：
- **连字按压款已经有一条完整的付款路径**：`/custom` 按压款 →（`/api/store-payment/config` 的 `customClickerEnabled` 为真时）「購買」→ `sessionStorage['ogs-connected-checkout']` → `checkout.html?custom=connected-name-clicker` → `server/store-payment.ts` 的 `priceClicker()` 用 `quoteConnectedClicker()` 在服务端重算价、`verifyClickerDesign()` 验字型与几何 → 写入 `store_orders.snapshot`（`kind:'custom'`、`design:{text,font,colors}`）→ 绿界。后台 `/api/admin/clicker-orders` 列出订单，`/api/admin/clicker-orders/<id>/3mf` 可下载已付款连字款的 3MF 生产档。
- 名牌款、关节字块：「提交」后只有「下載 PNG」+ 灰色「付款」+「已確認，可下載 PNG；付款還沒開放。」（`src/nameplate.html:121–123`）。
- 键盘按压款：「提交」= `mailto:aka051118@gmail.com`，正文是 JSON 原始码（`src/keyring-clicker.js:225–231`）。
- 结账是**单品项**流程（`checkout-preview.js`：购物袋 → 配送 → 確認 → 付款），没有多品项购物车。

**请回报（逐条回答，附文件与行号）：**
1. 方案：沿用连字款这条路径，把另外三款（名牌款、键盘按压款、关节字块）都接上，需要改哪些文件、各改什么。原则是**复用**：同一个 `sessionStorage` 交接、同一个结账页、同一个 `store_orders` 表、同一个绿界下单函数，只新增「每款的服务端计价 + 设计验证」。
2. 「加入購物袋」的含义：目前结账只收一件，所以本轮「加入購物袋」= 带着这件客制商品进入结账的「購物袋」步骤（数量固定 1）。**不做多品项购物车。** 若你认为必须改成多品项才合理，写理由，不要直接做。
3. 订单参数：每款要存进 `snapshot.design` 的完整字段（款式 `style`、名字 `text`、字型 `font`、配色（名牌／连字／关节：`border/fill/ink` 或各自现有字段；键盘款：`base` + `keys`）、尺寸 mm、单价），以及后台订单列表要显示什么。
4. 生产档：四款各自目前有没有服务端生成器（连字款 `generateClicker3mf`、键盘款 `generateMechanical3mf`、名牌款／关节字块是否有？`scripts/render-custom/` 是不是只是离线渲染？）。没有生成器的款式，后台先提供「下载参数 JSON」，不要本轮新写几何生成器——列出来给 Ken 决定。
5. 数据库：需不需要 migration？（希望不需要：`store_orders.snapshot` 是 JSON 字段，可直接扩充。）若需要，写出 SQL 草稿，**不要执行**。
6. 测试：本 repo 现有的绿界测试路径（`server/ecpay-stage.ts`、`checkout-test-host`、`?payment=ecpay` 预览、`clicker-order-test.js`）哪一条能在**不真付款**的前提下走完「加入購物袋 → 配送 → 確認 → 付款页（绿界测试收银台）」。若都不行，就只测到「付款」按钮可点为止。
7. 风险：哪些地方可能影响一般商品结账，怎么证明没影响（例：一般商品 `/checkout?product=keynade-mx&qty=1` 走到配送步骤的截图与请求 payload 前后对比）。

回报后停在这里等 Alpha 转达 Ken 的确认。

---

## 组 1：fix4 未修 4 项 + 多余元素

### 1.1 fix4 复验未修（照 fix4_cf14116 复验报告，原文）
1. **商品页 details 标题翻译失效**：`src/app.js` `renderFullProduct` 三个 `<summary>` 改成 `<summary><span>介绍</span>${detailChevron}</summary>`、`<summary><span>规格</span>${detailChevron}</summary>`、`<summary><span>配送与退换</span>${detailChevron}</summary>`，让 `translations.json` 的 `">介绍<"`、`">规格<"` 能匹配。验收：繁中显示「介紹／規格」，英文显示英文，三语无中文残留。
2. **商品页 details 展开多出「−」**：`.r2-product-details details > summary::after, .r2-product-details details[open] > summary::after { content: none; }`（权重高过旧的 `details[open] summary:after{content:"−"}`）。验收：展开／收合都只有 SVG 箭头。
3. **`/custom` 底部「常見問題」的「+／−」**：`.r2-custom-guide` 里三个 `details` 改成和首页 FAQ 同一个 SVG 图标，`summary::after` 与 `[open] summary::after` 设 `content:none`。验收：全站可见 `summary` 的 `::after` 都不是 `+` 或 `−`。
4. **旧字型下拉**：见 2.4（三款的旧下拉一起移除）。

### 1.2 多余元素（审查 C 节 + 1440 繁中截图 `C_custom_zh_1440_annotated.png`、`C_custom_details_zh_1440_annotated.png` 坐标）
| # | 移除什么 | 位置 | 代码线索 |
|---|---|---|---|
| D1 | 「摘要」折叠区（名字／字型／配色，与 3D、面板重复） | 右栏、拼写确认上方，y≈644–690 | `src/nameplate.html:119`、`:195` 的 `details.r2-order-review`；`custom-workbench.js:21` 的选择器一并清掉 |
| D2 | 名字框下孤立灰字「隨字輪廓」／「Letter contour」 | 名字框下 y≈324 | `src/nameplate.html:62` `.r2-shape-label`。**原位置补回效果稿的提示「長度隨字數和字形變化。」**（关节字块已有 `data-articulated-only` 那句，改成三款都显示） |
| D3 | 「自訂顏色」整区（含里面的「輪廓色」「字色」两个下拉） | 右栏 y≈590 起 | `custom-workbench.js:53` 起；只保留配色预设 + 「隨機配色」「重置」 |
| D4 | 「自訂顏色」右侧紫色横杠（和 ^ 重复的第二个展开记号） | 同上右端 | 随 D3 一起消失；确认没有别处的 `summary` 还会画这条杠 |
| D5 | 多余分隔线①：配色预设与「自訂顏色」之间的横线 | 右栏 y≈571 | 随 D3 移除；不要留下空的 `border-top` |
| D6 | 多余分隔线②：「自訂顏色」与「摘要」之间的横线 | 右栏 y≈633 | 随 D1／D3 移除 |
| D7 | 多余分隔线③：「摘要」区自身外框线 | y≈644–690 | 随 D1 移除 |
| D8 | 分隔线④：拼写确认与底部价格条之间的横线 | y≈749 | 拼写确认移到结账后（组 5），这里只保留**一条**控件区与底部条之间的分隔线，按 `docs/design_r2/v3/mockups/custom_d_fold.png` 对齐；效果稿没有就删 |
| D9 | 「提交」后的「下載 PNG」+ 灰「付款」+「已確認，可下載 PNG；付款還沒開放。」 | 右栏底 y≈613–690 | `nameplate.html:121–123`；**在组 5 一并移除**（组 1 先不动，避免中间版本三款都没有出口） |
| D10 | 按压款 `mailto` 提交 +「在郵件 App 按寄出就完成了。」 | 「提交」下方 y≈868 | `keyring-clicker.js:225–231`、`#design-contact`；**在组 5 一并移除** |

验收：`/custom` 三款（组 2 后四款）1440／390 截图，标出上表每项已不存在；右栏从上到下只剩：名字 → 字型 → 配色 → 底部条（价格／尺寸／按钮）＋团体订制小字（组 4）。

---

## 组 2：客制页结构

### 2.1 四个标签
- `/custom` 顶部标签改为 3 个，顺序：**名牌款｜鍵盤按壓款｜連字按壓款**（简：名牌款｜键盘按压款｜连字按压款；英：Name tag｜Keyboard clicker｜Name clicker）。关节字块移除（见文首更正）。
- 现在按压款 tab 里的「键盘款／连字款」单选（`nameplate.html:153` `name="clickerStyle"`）拿掉，两种各自成为一个 tab；网址 `type=` 用 `keyboard`、`press`（`press` 保留给连字款，旧链接不坏）、`nameplate`、`articulated`。
- `custom-types.js`：拆出键盘款为独立一项，**移除关节字块项**（Ken 11-30 18:30 定）；旧 `type=articulated` 跳转到 `nameplate`。
- 首页可玩卡的款式分段同步为这 3 款，同顺序。
- 连带（请顺手做并在回报里标出）：`/custom` 下方「三款怎麼選」表保持 3 栏（名牌款／鍵盤按壓款／連字按壓款，替换掉关节字块那栏）、标题仍为「三款怎麼選」；若键盘款没有现成 3D 渲染图，图片条先不加第 4 张，回报给 Alpha。

### 2.2 去掉「飛」示意图闪现
切到按压款时，3D 载入前会先显示 `press_face-1024.webp`（「飛」）。改成：载入期间预览框只显示**占位底色**（与预览框同色）+ 居中「載入中」（简「载入中」、英「Loading」），3D 就绪后淡入。四款一致。验收：录屏或每 100ms 截一帧，切换 tab 时没有任何一帧出现与当前名字无关的示意字。

### 2.3 字型选项四款对齐
- 现在三套不同：名牌款 `{gensen-tw, huninn, tw-kai, lilita, nunito, chewy}`（`nameplate.js:82`），关节字块 `{sans-tc, gensen-tw, tw-kai, lilita, nunito, chewy}`（`:83`），按压款用 `keyring-font-picker.js:43` 的 featured `{sans-tc, gensen-tw, huninn, tw-kai, lilita, nunito}`。
- 改成**同一份清单**，放在一个共用常数里（例如 `custom-options.js` 的 `customFonts`），三个地方都引用它。候选＝三者并集 7 款：繁體黑體 `sans-tc`、源泉圓體 `gensen-tw`、粉圓 `huninn`、臺灣正楷 `tw-kai`、Lilita One、Nunito Black、Chewy。
- **逐款逐字型实测生成器**（名牌款轮廓、连字款 `nameClickerContours`、关节字块、键盘款键帽字）是否支持；**不支持的组合列成表回报，先不要自行删字型**，等 Ken 决定最终清单。表里同时写每款的默认字型。
- 键盘款如果键帽字不使用字型选项，就不显示「字型」区，回报说明。

### 2.4 移除旧字型下拉
移除 `#plate-style`（`nameplate.html:70–71` 的 `<label>`+`<select>`）在页面上的显示，以及按压款／关节字块对应的旧下拉（`keyring-clicker.js:82` 复制出来的那个 `.keyring-font-picker`，目前压住「連字款」按钮底边 4px）。若 JS 仍需要 `<select>` 作为状态源，改成不渲染的 `hidden` 元素或直接用 chip 状态，**页面上不得再有任何字型下拉**。验收：四款 1440／390 可见 `select` 与 `.keyring-font-picker summary` 数量 = 0；当前字型 chip 有且只有一颗选中。

### 2.5 字型 chip 与配色预设：固定网格
- 两者都用 CSS grid：**每行 3 个、等宽**（`grid-template-columns:repeat(3,minmax(0,1fr))`），1440 和 390 都一样（390 不再横向滚动）。
- 名字太长时**在格内**自动缩小（最小 13px）或换成两行，**不得撑开格子**、不得溢出。
- 验收：四款 × 三语 × 1440／390，每颗 chip 宽度差 ≤1px，`scrollWidth ≤ clientWidth`。

### 2.6 英文页字型名
英文页字型 chip **不翻译**：显示原名（源泉圓體、粉圓、臺灣正楷、繁體黑體、Lilita One、Nunito Black、Chewy），**示范字用该字体本身**渲染（繁中、简中页同理；简中页中文名用对应简体写法可以，但字体仍是该字体）。删掉 `translations.json` 里把字型名翻成「GenSen Rounded TW」「CNS Traditional Kai」「Noto Sans TC」的条目（只删字型名，别的不动）。

### 2.7 首页可玩卡
- 首页卡改为**只有一颗按钮「客製」**（简「客制」、英「Customize」），删「購買」（`index.html:60` 的 `go=order` 链接）。
- 「客製」带全部参数：`custom.html?type=<款式>&name=<名字>&font=<字型>&preset=<配色预设>`（或现有 `c1/c2/…`），**尺寸由 /custom 依同样参数算出，必须和首页卡显示的一致**。首页卡用的字型 = 该款在 2.3 的默认字型，并且写进网址（现在漏 `font=`，导致 45→40 mm 跳变）。
- 验收：首页四款各打一个名字、换配色 → 点「客製」→ `/custom` 的名字、字型、配色、尺寸胶囊与首页卡**完全一致**（截两张对比，尺寸数字相同）。

---

## 组 3：字重／字体规范（Ken 同意审查 A.3 方向）

### 3.1 规则
1. **DynaPuff 只用于 H1、H2、商品名、价格**（含运费、结账金额），CSS 字重只写 **600 或 700**；全站不得再出现 DynaPuff 配 800／900。
2. **英文按钮、标签、正文、导航、tab、chip、胶囊、页脚**改系统无衬线：`--font-sys-latin: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`。不新下载字体。
3. **獅尾（OGS Swei）只用 700（Bold）与 900（Black）**：`@font-face` 只声明这两档；任何字体栈含 Swei 的规则不得声明 400／500／600（lint 检查）。
4. **同角色同字体**：同一角色在所有页面用同一个 token，例：FAQ 问题（首页、客制页、关于页）、运费数字（首页「怎麼買」两个运费）、尺寸胶囊（首页卡与 /custom）、label（客制页与商品页）、价格（结账左栏与右栏）。

### 3.2 字体栈 token（替换 fix4 §1.4 的 token）
```css
:root{
  --font-sys: var(--font-sys-latin), "PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif;
  /* H1/H2：DynaPuff 700 + 獅尾 Black。把 Black 档以 700 声明成独立 family，避免同一条规则需要两个字重 */
  --font-head: "OGS Latin","OGS Swei Head",var(--font-sys);      /* 700 */
  /* 商品名、价格：DynaPuff 700 + 獅尾 Bold */
  --font-num:  "OGS Latin","OGS Swei",var(--font-sys);           /* 700 */
  /* 介面字（按钮/导航/tab/chip）：繁中页用獅尾 Bold（含它自带的拉丁字形，中英同粗）；英文页见下 */
  --font-ui:   "OGS Swei",var(--font-sys);                       /* 700 */
  --font-body: var(--font-sys);                                  /* 400 / label、FAQ 问题 600 */
}
html[lang="en"]{ --font-ui: var(--font-sys); }                   /* 英文页介面字 = 系统字 600 */
html[lang="zh-Hans"]{ /* 同上结构，换 SC 档与 PingFang SC */ }
@font-face{font-family:"OGS Swei Head";src:url(.../swei-tc-900-core.woff2);font-weight:700}
@font-face{font-family:"OGS Swei";     src:url(.../swei-tc-700-core.woff2);font-weight:700}
```
（这是方向，不是逐字代码；你可调整实现，但结果必须满足 3.1 与 3.4 的验收。）繁中页介面字改用獅尾自带拉丁字形，就解决了审查 A.1 第 4 条「中英同行一粗一细」——所以 Swei 子集要包含 ASCII（3.5）。

### 3.3 字号 8 级（全站只用这 8 个）
| token | 桌面 | 手机 | 角色 |
|---|---|---|---|
| `--fs-1` | 13 | 13 | 胶囊（尺寸、出货）、提示、页脚版权、团体订制小字 |
| `--fs-2` | 14 | 14 | label、表单标题、页脚链接、chip 字 |
| `--fs-3` | 15 | 15 | 按钮、导航、tab |
| `--fs-4` | 16 | 15 | 正文、说明、FAQ 回答、FAQ 问题 |
| `--fs-5` | 18 | 17 | H3、商品名、卡片价格 |
| `--fs-6` | 26 | 22 | 商品页价格、结账合计、小区块标题 |
| `--fs-7` | 32 | 26 | H2（所有页面同一档） |
| `--fs-8` | 56 | 36 | H1（所有页面同一档，含首屏标题） |

字重对照：H1/H2 `--font-head` 700；H3／商品名／价格 `--font-num` 700（商品名可用 600）；按钮／导航／tab／chip `--font-ui` 700（英文页 600）；label／FAQ 问题 `--font-body` 600；正文 `--font-body` 400；胶囊 500；页脚 400／小标题 600。行高：H1 1.12、H2 1.2、H3 1.35、按钮 1.2、label 1.4、正文 1.6、胶囊 1.3。
例外只有一个：客制页字型 chip 内的示范字用各自商品字体（2.6），字号仍是 `--fs-2`。

### 3.4 验收（量，不读代码）
用 `getComputedStyle` + 按 `@font-face unicode-range` 逐字计算实际字体（审查 `scripts/` 的方法），首页、好物、商品页、`/custom` 四款、关于、结账（到配送）× 繁／英 × 1440／390：
- 不同字号 ≤ 8 种，且都在上表里；H1 只有一种字号、H2 只有一种。
- DynaPuff 只出现在 H1/H2/商品名/价格；英文页 label／body／button／nav 角色出现 DynaPuff = 失败。
- 任何字体栈含 Swei 的元素，computed `font-weight` 只能是 700。
- 标题与商品名里出现 PingFang 回退字 = 失败（见 3.5）。
- 3.1 第 4 条列的五组「同角色」逐对比较 font-family 与字号相同。
- 建议把以上写成 `scripts/check_typography.mjs`（lint），以后每次跑。

### 3.5 子集重取（修缺字）
- 用 `scripts/subset_fonts.py` 重取獅尾 700／900 子集，字集 = 站内**全部**用字：`translations.json` 繁中值 + 源码写死繁中 + **线上 `/api/catalog` 全部商品名、tagline、description、detail（含 zh-Hant 翻译）**（用公开 GET 取，不改资料）+ 组 4 新文案 + ASCII 与全形标点。简中 SC 档同理。
- 已知缺字：「磁吸」「攪」「棍」「爪刀」「瞭」（审查 A.1 第 5 条），以及新文案的「又、恭、打」。
- 验收：上述字在页面上实际落到 Swei；回报新子集大小（KB）。商品名以后若新增字，回报里写明「新商品上架要重跑子集」的步骤。

---

## 组 4：文案

### 4.1 首屏
- H1 用方向 A：**「按下去，<br>就停不下來。」**（简「按下去，<br>就停不下来。」，英「Press once.<br>You won't stop.」）；`<title>` 后缀同步（`COPY_REWRITE.md` §1）。副标、按钮不变。
- **页脚标语暂不改**（保留「紓壓、有趣，自成一格。」）。

### 4.2 全站套用 `COPY_REWRITE.md`
按该文件 §2–§7 的 ✅ 行逐条套用（三语都在表里）。以下例外：
| 项 | 处理 |
|---|---|
| ⚖️ 页脚标语（§1） | 不改 |
| ⚖️ 商品页相关商品 H2「也很好按的」（§5） | 不改，保留「其他好物」 |
| ❓ Keynade MX detail（§4.1）「身為整天敲鍵盤的人…」 | 用中性写法：「12 個大面板各是一顆獨立的機械按鍵，握在手裡轉一圈，總有下一顆可以按。」／英「Twelve large panels, each its own mechanical key — turn it in your hand and there's always another one to press.」 |
| ❓ 关于页正文（§7）「身為手上總要摸點什麼的人…」 | 用中性写法：「外型可以可愛、可以搞笑，手感一定要對。桌上的機械手雷、包上的財屎運，都是這樣做出來的。」／英「It can look cute, it can be a joke — but it has to feel right. That's how the grenade on the desk and the poop on the keyring got made.」 |
| ❓ 关于页三栏②（§7）「不順手就改到順手」 | 「手感先過關。／按壓、回彈、轉動，每件都講究手感。」／英「Feel comes first. / Press, spring-back, spin — every piece is about the feel.」 |
| 实物细节：Enerkey「啪」地（§4.3） | 删掉「啪」地，写「對準位置又吸回去」；英文不用拟声的 snap，改「Thumb it apart, line it up, and it pulls back together.」（description 与 detail 同理） |
| 实物细节：夜光爪刀「套在手指上轉」（§4.5） | 改回事实：「尾端是可以轉的夜光握環」；「全長約 21 cm」只有在该商品 `specs` 里有这个数字才写，否则删 |
| 未上架分类（§4.6） | 不做 |
- 首页、好物、商品页、关于页标题里搜「一點」「小快樂」「說不定」应为 0（§9.4）。
- **商品描述（§4）在线上 D1，不准直接改正式资料库。** 做法：输出 `docs/design_r2/fix5_catalog_copy.json`（每件商品 id → 要改的字段与三语新值，套上表例外），同时用它更新本地 D1 测试资料做截图验收；正式资料等 Ken 点头上线时由 Alpha／Ken 在后台套用。

### 4.3 团体／商单讯息（新增）
- 位置：① `/custom` 右栏底部条**下方**；② 首页客制卡下方。四款都显示。
- 文字：繁「團體、企業訂製也接，幾十個名字一起做沒問題。」+ 链接「來信洽詢」；简「团体、企业订制也接，几十个名字一起做没问题。」+「来信洽询」；英「Ordering for a team or company? Dozens of names at once is no problem.」+「Email us」。
- 链接：`mailto:aka051118@gmail.com?subject=`（主旨三语：「團體／企業訂製洽詢」「团体／企业订制洽询」「Group / corporate order」），即页脚同一个客服信箱。
- 样式：`--fs-1` 13px、正文色 `--ink-2`，链接 `#5E4382` 紫色、下划线，不做按钮。

---

## 组 5：客制开放支付（组 0 被确认后才做）

### 5.1 流程（四款一致）
`/custom` 底部条：价格 + 尺寸 + **「加入購物袋」**（简「加入购物袋」、英「Add to bag」）→ 结账「購物袋」（显示设计缩图、款式、名字、字型、配色、尺寸、单价，数量固定 1）→「配送」（现有）→ **「確認」：同一组设计明细 + 勾选「拼寫我確認過了」，没勾不能进付款** →「付款」（现有绿界）。
- `/custom` 上的「拼寫我確認過了」勾选**移除**（移到结账「確認」步骤）。
- 移除 D9、D10：`#plate-download`「下載 PNG」、灰「付款」、`#plate-status` 的「付款還沒開放」文字、按压款 `mailto` 提交按钮与 `#design-contact` 区块、「在郵件 App 按寄出就完成了」，以及只为这些服务的 JS（`contactDesign` 事件等）。`clicker-order-test.js` 若只是测试工具，保留不动，回报说明。
- 服务端一律重算价格并验证设计（比照 `priceClicker` + `verifyClickerDesign`），不信任前端价格。

### 5.2 价格
| 款式 | 价格 | 状态 |
|---|---|---|
| 連字按壓款 | 现有 `quoteConnectedClicker`：1–8 字 NT$80／140／200／250／290／330／370／410（「陳怡君」= NT$200）。空名字显示「NT$80 起」，**有字就显示实际价** | 开放 |
| 關節字塊 | 现有 `articulatedPriceFor`：NT$80 起，每多 1 字 +NT$40 | 开放 |
| 名牌款 | **无正式售价，待 Ken 给价** | 「加入購物袋」**停用**，按钮文字「即將開放」（简「即将开放」、英「Coming soon」）；预览、编辑照常可用 |
| 鍵盤按壓款 | **无正式售价，待 Ken 给价**（计价方式也待定：按键数？固定价？） | 同名牌款：停用 +「即將開放」 |
- 价格常数集中在一处（如 `custom-options.js`），名牌款／键盘款将来只要填数字就开放，**不要先填占位价**。回报里列出「Ken 需要给的数字」清单（至少：名牌款单价或计价规则、键盘款单价或计价规则、两款是否按字数变价）。
- `customClickerEnabled`（付款总开关）为假时，四款按钮都显示「即將開放」停用，行为与现在一致。

### 5.3 订单资料与后台
- `store_orders.snapshot` 增加 `design` 完整参数：`style`（nameplate／keyboard／press／articulated）、`text`、`font`、配色字段、`sizeMm`（宽×高）、`unitPrice`；订单 `name` 用款式名（如「關節字塊」）。
- 后台订单列表（`/api/admin/clicker-orders`）显示上述参数；每笔已付款客制订单可导出生产档：有生成器的款式下载 3MF（连字款、键盘款已有），**没有的先下载参数 JSON**。不新写几何生成器。
- 结账「購物袋」「確認」与后台订单里的设计缩图：用前端当下渲染的 PNG 缩图（可沿用名牌款现有的预览图生成）随订单送出并存档；若存档要动到 R2／新表，先在组 0 回报。

### 5.4 不准动
绿界设定与金钥、`OGS_ECPAY_*`、`OGS_STORE_HOME_SHIPPING_FEE`、`OGS_PUBLIC_PICKUP_ENABLED`、7-11／宅配物流代码与设定、运费、一般商品的计价与结账流程、收据格式（除新增客制明细显示外）、`.openai/`。

---

## §F 验收与回报

1. 每组推送后回报（commit hash、改动文件、验收数值、截图）。
2. **只测改动页**：首页、`/custom` 四款、商品页、结账（一般商品与客制各一条，到配送）；繁／英为主，简中抽查；1440×900 与 390×844。
3. 付款：用 repo 现有的绿界测试环境走到绿界测试收银台，**不真付款**；没有可用测试环境就只测到「付款」按钮可点为止，并在回报里写明。
4. 一般商品结账回归：`/checkout?product=keynade-mx&qty=1` 到配送步骤，改动前后截图与送出 payload 对比一致。
5. 繁中页 OpenCC `s2twp` 扫可见文字，简体字 = 0（「苗栗」误判除外）；三语无残留中文／英文。
6. console error / pageerror = 0。
7. 越界检查：`.openai/`、`wrangler*`、`migrations/`（除组 0 经确认的草稿）、绿界／物流相关 `server/ecpay-*`、`server/store-pickup-shipment.ts`、`server/checkout-logistics-preview.ts`、`server/taiwan-address.ts` 的 diff 为空。
8. **全套测试只在上线前跑一次**（Ken 点头要上线时），平常只跑相关单项。
9. 不部署正式站，直到 Ken 点头；不 force push。
