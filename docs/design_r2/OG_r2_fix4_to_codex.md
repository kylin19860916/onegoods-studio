# OG r2 fix4：白底紫强调 + 獅尾圓體／DynaPuff + 首页可玩客制卡 + 客制器 4 个小功能（给 Codex）

> **定稿 · 2026-11-30 · Alpha。** Ken 2026-11-30 14:00 最终决定：中文字体 **獅尾圓體 Swei Gothic**，英文／数字 **DynaPuff**；首页客制带保留淡紫白 `#FAF8FD`。配色方向是 Ken 13:44 定的「白底＋紫强调」。
> 分支 `codex/ogs-design-r2-1127`：在 fix1、fix2、fix3 之后（当前 head `1278917`），**同一分支**继续提交。
> 效果稿：`docs/design_r2/v3/mockups/`；字体样张与子集脚本：`docs/design_r2/v3/fonts/`。效果稿里的 3D 图是 r2 §9 的离线正面渲染图，当静态图用；正式站是即时 3D。
> 来源：Ken 2026-11-30 12:47 四点决定（灯具原型暂缓，本文件不含）、13:44 配色、14:00 字体。Leora 研究（4 个小功能出处）在 Alpha 本机 `research/leora_20261130/REPORT.md` 2.3。

## 规则（照旧）
1. 不部署正式站（不跑 Sites 正式发布、不 `wrangler deploy` production），不改 `.openai/`。
2. 不动付款、地址、7-11 门市、后端（`functions/`、`migrations/`、API）、订单与收据的逻辑。**结账页只准改样式**（`style.css` 里结账相关的颜色与字体），`src/checkout*.js`、`internal-checkout.html` 结构、`order-receipt*` 的 diff 必须为空。
3. 不 force push；每组 commit + push 一次，按 `docs/CODEX_ALPHA_WORKFLOW.md` 第 5 步回报。
4. 三语都改（简中源文字 + `translations.json` 的 key 与繁／英 value；`nameplate.js`、`custom-types.js`、`keyring-clicker.js` 的行内三语数组）；繁中页不得出现简体字；跑两次 `build.py` 后 `git status` 无新改动。
5. 图标一律 inline SVG（24 viewBox、`currentColor`、stroke 1.75、`aria-hidden`），不用 emoji、不用字符当图标；可见文字 ≥13px；不放眉标；不放「示意」字样。
6. 不改价格数字与计价公式；拿不到的数字就隐藏并回报，不估。

## 效果稿清单（`docs/design_r2/v3/mockups/`）
| 文件 | 内容 |
|---|---|
| `home_d.png` / `home_d_fold.png` | 首页 1440 整页／首屏 |
| `home_m.png` / `home_m_fold.png` | 首页 390 整页／首屏 |
| `custom_d_fold.png` / `custom_m_fold.png` | `/custom`（名牌款 tab）1440×900／390×844 首屏 |
| `checkout_d_fold.png` | 结账页「填寫配送資料」1440 首屏（只示范样式） |
| `product_d_fold.png` | 商品页 Keynade MX 1440 首屏 |
| `states_ref_d.png` | §3 名字正常／上限／超限与价格状态参考（旧字体，只看状态逻辑，配色字体以上面各张为准） |

**实测（6 组渲染、304 个文字元素，WCAG 2.x，从截图取背景色）：** 未达标 0；最小对比 4.85（紫底上的次文字）；最小字 13px；1440／390 无横向溢出；无坏图；无 emoji、无「示意」、无破折号。

---

## §1 配色：白底＋紫强调

> 原则：**全站底色白；紫色只作强调**（主按钮、选中态、价格、链接、小徽章、细线、图标、少量淡紫底）。紫底上的字一律白字，只用于按钮／选中态／徽章等小面积。首屏保留「做法 2」深紫标题块。不再有大面积深紫或中紫色块（v3.1 的紫色客制带、夜紫页脚作废）。

### 1.1 Token（`src/style.css` `:root`）
| Token | 现在 | 改成 | 用途 | 实测对比 |
|---|---|---|---|---|
| `--ground` | `#FBFAFD` | `#FFFFFF` | 全站页面底（含结账页） | 主文字 15.16、次文字 6.92 |
| `--surface`（新增） | — | `#FFFFFF` | 卡片、面板、服务条、输入框、商品明细卡 | 同上 |
| `--tint` | `#F4F0F9` | `#FAF8FD` | **只给首页客制带**（Ken 14:00 确认保留）；页脚不用 | 主文字 14.38、次文字 6.56、价格 7.65 |
| `--brand-soft`（新增） | — | `#EFE8F8` | 图标圆底、商品页三格数据底、少量淡紫底 | 上面的紫字 `#5E4382` 6.75 |
| `--cta-bg` | `#F2C879` | `#6F52A0` | 主按钮、选中态（款式分段、配色／字型 chip、客制页 tab、结账进度当前步、已选配送方式、商品页当前缩图外框）、导航当前页胶囊、次按钮外框 | 白字 6.19 |
| `--cta-hover`（新增）＝`--brand-ink` | — | `#5E4382` | 按钮 hover；价格、文字链接、图标；首屏标题块底 | 白字 8.07；对白 8.07 |
| `--cta-ink` | `var(--ink)` | `#FFFFFF` | 紫底上的字 | — |
| `--on-purple-2`（新增） | — | `#E9E0F5` | 紫底上的次文字（首屏副标、已选配送方式的运费） | `#5E4382` 上 6.32、`#6F52A0` 上 4.85 |
| `--warn`（新增） | — | `#A3243B` | 只给错误状态 | 对白 7.31 |
| `--yellow` | `var(--cta-bg)` | **删除**；引用处按语义改 `--brand-soft`（底色）或 `--cta-bg`（按钮） | | |
| `--hero` `--photo-*` `--ink` `--ink-2` `--line*` `--brand` | — | 不变 | | |

**写死的奶油色一并换掉（`style.css`）：** `.purchase-platforms` 的 `#FFFEFA`、`.nameplate-field` / `.keyring-font-picker summary` / `.clicker-colour-picker>summary` 的 `#FFFDF8` → `var(--surface)`；`.custom-page .button` 的 `#F2C879` → `var(--cta-bg)` + `color:var(--cta-ink)`；`.checkout-card` 的 `#FFFDF7`、`.checkout-notice` 的 `#FFF0C9` → `var(--surface)` / `var(--brand-soft)`；其余 `#FFF0C9` `#F6E8C8` `#FFFAF0` `#FFF4CE` `#FFF0CD` 若仍被页面使用 → `var(--brand-soft)`，没被使用就别动。
**不准换：** 客制器耗材色票「奶油白 `#FFFCF5`」「蜂蜜金 `#F2C879`」（`nameplate.html` 色票、`keyring-clicker.js` 默认色、`checkout-preview.js`）——那是商品颜色。

### 1.2 区块清单
| # | 区块 | 改成 |
|---|---|---|
| 1 | 首页首屏 | **保留做法 2**：`--hero #E5D5F5` 原图首屏（fix3 v5 pick3）；标题、副标、两颗按钮放进 `#5E4382` 圆角 28 深紫块（桌面宽 500，手机满宽，圆角 22），白字 8.07；块内「逛好物」反白（白底 `#5E4382` 字），「客製」白框白字 |
| 2 | 服务条 | 白底；图标圆底 `--brand-soft`，图标 `#5E4382` |
| 3 | 首页客制带 | 紫 `#6F52A0` → **`--tint #FAF8FD` 淡紫白底＋深字**；可玩卡白底＋1px `--line`＋浅阴影 `0 1px 2px rgba(64,44,98,.06),0 16px 40px rgba(64,44,98,.10)` |
| 4 | 选中态（款式分段、配色／字型 chip、客制页 tab） | 紫底白字（6.19）；未选：白底＋1px 线，字 `--ink-2` |
| 5 | 客制页右侧面板 | **白底**＋1px 线 |
| 6 | 导航当前页 | 深墨胶囊 → 紫 `#6F52A0` 胶囊白字 |
| 7 | 次按钮（客製、選擇取貨門市） | 墨框墨字 → 1.5px 紫框 `#6F52A0`＋`#5E4382` 字（8.07）；放在深紫块里时白框白字 |
| 8 | 页脚 | 夜紫 → **白底＋顶部 1px 线**，主文字 `--ink`、次文字 `--ink-2`，logo 原色 |
| 9 | 结账页 | 页面白、表单卡与商品明细卡白＋1px 线；进度当前步与已选配送方式紫底白字；主按钮紫底白字；合计金额 `#5E4382`（见 §4） |
| 10 | 商品页 | 版式沿用 r2 §5；三格数据（12 獨立按鍵／MX／1）用 `--brand-soft` 底、数字 `#5E4382`；价格 `#5E4382`；「官網下單」紫底白字；平台按钮白底＋1px `--line-strong`（fix1 第 1 条的尺寸规则不变） |
| 11 | 价格、链接 | `#5E4382` 字在白底（8.07） |

**面积实测（首页 1440 整页）：** 白／近白 62.6%，首屏深紫标题块 3.9%，紫按钮／选中态 0.4%，其余是首屏浅紫图、商品图、3D 预览图与文字。

### 1.3 验收
1440 / 390 的首页、`/custom`、商品页、结账页：可见文字对比全部 ≥4.5:1（大字 ≥3:1，脚本扫 computed color + 截图取背景）；`body` computed `background-color` = `rgb(255,255,255)`；页面上不再出现 `#F2C879` 当按钮底、不再有 `#6F52A0` 或更深的整段区块底（首屏标题块除外）；`.btn-primary` computed `background-color` = `rgb(111,82,160)`、`color` = `rgb(255,255,255)`。

### 1.4 字体：獅尾圓體 + DynaPuff（Ken 14:00 定）

**来源与授权**（两款都是 SIL OFL 1.1，可商用、可嵌入网页、可子集化；无保留字体名）
| 字体 | 用途 | 下载 | 版本 |
|---|---|---|---|
| 獅尾圓體 Swei Gothic CJK TC：`SweiGothicCJKtc-Black.ttf`、`SweiGothicCJKtc-Bold.ttf` | 繁中页标题、按钮、标签 | https://github.com/max32002/swei-gothic （`CJK TC/` 目录；raw：`https://raw.githubusercontent.com/max32002/swei-gothic/master/CJK%20TC/SweiGothicCJKtc-Black.ttf`，Bold 同理） | 2.143 |
| 獅尾圓體 Swei Gothic CJK SC：`SweiGothicCJKsc-Black.ttf`、`SweiGothicCJKsc-Bold.ttf` | 简中页（TC 档缺部分简体字形，简中页用 SC 档） | 同上 `CJK SC/` 目录 | 2.143 |
| DynaPuff `DynaPuff[wdth,wght].ttf` | 英文、数字、价格 | https://github.com/google/fonts/tree/main/ofl/dynapuff （Google Fonts：https://fonts.google.com/specimen/DynaPuff） | Google Fonts 现行版 |

- 原始 ttf **不进 repo**（每个 15 MB 左右）；只提交子集后的 woff2 与两份 `OFL.txt`（`swei-gothic/SIL_Open_Font_License_1.1.txt`、`google/fonts/ofl/dynapuff/OFL.txt`），放在 `public/assets/fonts/site/`。

**字重分配（Alpha 判断，样张 `docs/design_r2/v3/fonts/weights_specimen.png`）**
| 层级 | 字体／字重 | 用在哪 |
|---|---|---|
| 大标 | 獅尾圓體 **Black 900** ＋ DynaPuff 700 | 首屏 display、所有 H1、H2（≥28px） |
| 介面字 | 獅尾圓體 **Bold 700** ＋ DynaPuff 600 | H3、按钮、导航（含手机 `.nav-row`）、tab、分段控件、配色／字型 chip、字段标签、商品卡商品名、服务条与步骤的粗体、FAQ 问题、规格胶囊、结账进度／配送方式名称／`legend`／`label`、返回链接、平台按钮标题；CSS 一律写 `font-weight:600`（中文自动落到 Bold 700 档，DynaPuff 取 600，粗细才对得上；DynaPuff 700 在 15–16px 会比中文粗一截） |
| 价格与大数字 | DynaPuff 700（数字）＋獅尾圓體 Bold（夹带的中文） | `.price`、底部条价格、结账金额、商品页三格数据 |
| **内文** | **系统中性黑体 400，不下载字体档**：`"PingFang TC","Microsoft JhengHei","Noto Sans TC","Noto Sans CJK TC",sans-serif`（简中页 `"PingFang SC","Microsoft YaHei","Noto Sans SC"`） | 段落、副标、说明、表格值、页脚 |
| 用户输入的名字 | DynaPuff 600（英文）＋系统黑体（中文） | 客制器与首页卡的名字输入框（站内子集没有用户的字，避免一个名字里两种字形） |

为什么内文不用獅尾圓體：Black 在 15px 内文笔画糊成一团（样张第 1 行）；Regular 可用，但獅尾圓體本身是思源黑体改圆角，跟系统黑体同一骨架，15–16px 下圆角几乎看不出（样张第 3、4 行），却要多下载 125 KB。内文里的英文数字也不用 DynaPuff：DynaPuff 最细 400 仍比系统内文粗，「包含 12 顆」会像加粗强调。
客制页「字型」chip 是商品字型（源泉圓體、粉圓、台灣正楷、Lilita One、Nunito Black、Chewy），**每颗 chip 继续用它自己的字体显示**，不跟全站字体。

**Token（`src/style.css`，沿用 r2 §1 的变量名）**
```css
:root{
  --font-sys:"PingFang TC","Microsoft JhengHei","Noto Sans TC","Noto Sans CJK TC",sans-serif;
  --font-head:"OGS Latin","OGS Swei",var(--font-sys);   /* 900 */
  --font-ui:"OGS Latin","OGS Swei",var(--font-sys);     /* 600 */
  --font-num:"OGS Latin","OGS Swei",var(--font-sys);    /* 700 */
  --font-body:var(--font-sys);                          /* 400 */
}
html[lang="zh-Hans"]{
  --font-sys:"PingFang SC","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",sans-serif;
  --font-head:"OGS Latin","OGS Swei SC",var(--font-sys);
  --font-ui:"OGS Latin","OGS Swei SC",var(--font-sys);
  --font-num:"OGS Latin","OGS Swei SC",var(--font-sys);
}
body{font-family:var(--font-body);font-weight:400;font-synthesis:none}
```
- 字阶沿用 r2 §1（display 68／42、h1 48／32、h2 36／28、h3 20–22），只把 display／h1／h2 的字重从 800／850 改成 900，`letter-spacing:0`（Black 已够紧，不要再负字距）。
- 英文页（`lang="en"`）照同一套：标题／按钮的英文是 DynaPuff，段落是系统字。
- 参考实现：效果稿源码 `final.css` 内容已写在本节，不另附。

**子集化（脚本 `docs/design_r2/v3/fonts/subset_fonts.py`，请复制到 `scripts/subset_fonts.py`）**
```
python3 scripts/subset_fonts.py --repo . --src <放原始 ttf 的本机目录> --out public/assets/fonts/site --url-prefix /assets/fonts/site/
```
- 繁中字集 ＝ `translations.json` 的繁中值 ＋ 源码里写死的繁中（如「賣貨便」）；简中字集 ＝ key ＋ 源码；都加全形标点。英文字集 ＝ ASCII ＋ `· × ‘ ’ “ ” … • € ©`。DynaPuff 固定 `wdth=100`、保留 `wght 400–700` 可变。
- 产出 `swei-{tc,sc}-{900,700}-core.woff2`、`dynapuff.woff2`、`fonts.css`（`@font-face`，带 `unicode-range`、`font-display:swap`）、`sizes.json`。`fonts.css` 并入 `style.css` 开头（或 `<link>`），不要用 `@import`。
- **Big5 常用字扩展档不做**（`--ext` 可出，但每字重约 850 KB）：站内文字全在 core 里；用户输入的名字本来就走系统黑体。
- 文案改了就重跑；`build.py` 之前跑一次；跑两次结果一致（可重复）。
- **Alpha 实测体积**（用效果稿文案＋现行 `src/`）：`swei-tc-900-core` 125.4 KB、`swei-tc-700-core` 125.4 KB、`swei-sc-900-core` 120.9 KB、`swei-sc-700-core` 120.3 KB、`dynapuff` 27.5 KB；繁中 701 字、简中 752 字，0 缺字（`·` 由 DynaPuff 提供）。一页实际下载约 278 KB（只下该语言的两档＋DynaPuff）。在你那边重跑后把 `sizes.json` 附在回报里。

**载入**
- 全部 `font-display:swap`。
- `<head>` 只预载**当前页面语言**会用到、且首屏一定出现的三档：
  `<link rel="preload" href="/assets/fonts/site/swei-tc-900-core.woff2" as="font" type="font/woff2" crossorigin>`，`swei-tc-700-core`、`dynapuff` 同理（简中页换 `sc`）。语言若是执行时才决定，就只预载 `dynapuff`，CJK 两档靠 `unicode-range` 正常载入。不要同时预载两种语言。
- 删除旧的 `Chiron GoRound TC WS` 全站载入（`chiron-web/css/vf.css`）；若名牌款字型 chip「源泉圓體」或 3D 生成仍需要它，只在 `/custom` 保留，并回报。
- 验收：首页 Network 里字体请求只有上面 3 个（客制页另有商品字型）；首页 LCP 不比 fix3 验收值差；`document.fonts` 里 `OGS Swei` 900／700 与 `OGS Latin` 状态为 loaded；1440／390 截图字形与效果稿一致（首屏「給日常，一點好玩。」两行、不出现单字孤行）。

---

## §2 首页「可玩客制卡」（取代 r2 §3.4 三张款式卡）

效果稿：`home_d.png`（1440）、`home_m.png`（390）的「把你的名字，做成好物。」区块。

### 2.1 版式
- 区块：`--tint #FAF8FD` 底；H2「把你的名字，做成好物。」+ 副标「三款任選，換上你的名字和配色，3D 直接看。」（fix2 文案）→ 一张卡。删除首页旧的单独名字输入框、三张款式卡、图说「3D 預覽圖」。
- **桌面：** 卡 `grid 7fr 5fr`，圆角 16，高约 560（≤620），白底＋1px 线＋浅阴影（§1.2 第 3 条）。
  - 左＝3D 预览框：棚拍渐层底 `--photo-1→--photo-2`；左上「隨機配色」胶囊按钮（44px、白底、shuffle SVG）；左下两颗规格胶囊「約 W × H mm」「3 天內出貨」（36px、白 86% 底、尺规／货车 SVG）；右下 13px「拖曳旋轉 · 雙指縮放」放在白 86% 胶囊里。
  - 右＝面板（白底，内距 28／32）：① 款式分段控件「名牌款｜按壓款｜關節字塊」（44px、`role=tablist`）② 名字（label「名字」+ 右侧字数计数，例「3 / 8」；56px 输入框；下一行 13px 提示）③ 配色：命名预设 chip（§3.1），一行放不下就换行 ④ 底部（上边线）：价格行（§3.4）+ 两颗等宽按钮「客製」（`.btn-secondary` + 箭头）「購買」（`.btn-primary`）。
- **手机：** 卡单栏：款式分段控件在卡顶 → 预览 280px（「隨機配色」左上、规格胶囊左下，不显示拖曳提示）→ 名字 → 配色 chip 横向可滑（不换行，左右出血到卡边）→ 价格 → 两颗按钮并排。390 下 `scrollWidth` = 390。
- 默认款式：效果稿示范关节字块「LEO」；正式站默认第一个 tab（名牌款）。名字空白时预览显示该款默认字（名牌「Mia」、按壓「ABC」(fix1 第 12 条)、關節「LEO」——用现有默认值，没有就用 placeholder 那个）。

### 2.2 交互
- 用的就是 `/custom` 同一套客制器模块（r2 §6.2 的类型配置），**不另写一份 3D**。首页只是精简面板：只有款式、名字、配色预设、随机；字型、自订颜色、摘要、拼写确认留在 `/custom`。
- **懒加载：** 卡片进入视口前 200px 才载入客制器 JS 与 three.js；载入前预览框显示该款 §9 正面渲染图（`*_face-1024.webp`）当海报，载入完淡入即时 3D（≤200ms，`prefers-reduced-motion` 无动画）。`navigator.connection.saveData` 为真时保持海报，点预览框才载入。首页 LCP 不得变差（对比 fix3 验收值）。
- 切换款式：同 r2 §6.3（名字保留、销毁上一个场景）。
- **衔接 `/custom`：**
  - 「客製」→ `/custom?type=<id>&name=<名字>&preset=<预设id>`（空值不带）。进页后款式、名字、配色都已套好。
  - 「購買」→ 同一网址再加 `&go=order`：进页后自动滚到底部常驻条并聚焦主按钮（名牌／關節是「提交」，按壓是「購買」，沿用该款现有按钮与流程）；**摘要与拼写确认照常要过**。**首页卡本身不建订单、不改送出逻辑。**
  - `preset` 不认得就忽略；手动改过颜色就不带 `preset`，改带 `c1`/`c2`（hex，仅限色票里有的值，不在色票就忽略）。
- 三语：「隨機配色／随机配色／Shuffle colors」「客製／客制／Customize」「購買／购买／Buy」「拖曳旋轉 · 雙指縮放」照 fix2。

### 2.3 验收
- 1440：预览框与面板顶部 y 相同；卡高 ≤620；按钮文字单行；客制卡视口内只有 1 个 `.btn-primary`（首屏视口另有自己的 1 个）。
- 390：无横向溢出；配色 chip 可横滑；所有按钮 ≥44px 高；可见文字 ≥13px。
- 首页输入「陳怡君」→ 切到按壓款 → 选第 2 个预设 → 点「客製」：`/custom` 落在按壓款、名字「陳怡君」、配色与首页相同。点「購買」：同上且滚到底部条，摘要与拼写确认仍在。
- Network：首屏载入时没有 three.js 请求；滚到客制卡附近才出现。

---

## §3 客制器 4 个小功能（`/custom` 工作台 + 首页卡共用）

效果稿：`custom_d_fold.png`、`custom_m_fold.png`（首屏）、`home_d.png` 客制卡；状态参考 `states_ref_d.png`。

### 3.1 命名配色预设（每款 6 组）
- 每款 **6 组**，**只用该款现有色票组合**（不新增颜色）；点一下套用该款全部颜色；选中态紫底白字（§1.2 第 4 条），色点加 1.5px 白描边；手动改任何颜色后取消选中。
- chip：44px 胶囊，两（或三）个 18px 色点叠放 + 名称 14px（`--font-ui` 600）。桌面换行，手机横滑。
- 预设表（名称 Alpha 提案，Ken 可改；繁／简／英）：

| 款式 | 预设 | 颜色（按该款字段） |
|---|---|---|
| 名牌款（字色／輪廓色） | 薰衣草牛奶／薰衣草牛奶／Lavender Milk | 奶油白／薰衣草紫 |
| | 薄荷奶白／薄荷奶白／Mint Cream | 奶油白／薄荷綠 |
| | 蜜桃奶霜／蜜桃奶霜／Peach Cream | 奶油白／蜜桃粉 |
| | 蜂蜜薰衣草／蜂蜜薰衣草／Honey Lavender | 蜂蜜金／薰衣草紫 |
| | 棉花糖炭烤／棉花糖炭烤／Toasted Marshmallow | 奶油白／炭灰 |
| | 薄荷巧克力／薄荷巧克力／Mint Choc | 薄荷綠／炭灰 |
| 按壓款·鍵盤款（鍵帽色／字色／底座色） | 蜂蜜奶油／蜂蜜奶油／Honey Butter | 蜂蜜金／奶油白／奶油白 |
| | 薰衣草牛奶 | 薰衣草紫／奶油白／奶油白 |
| | 薄荷奶白 | 薄荷綠／奶油白／奶油白 |
| | 蜜桃汽水／蜜桃汽水／Peach Soda | 蜜桃粉／奶油白／奶油白 |
| | 葡萄夜／葡萄夜／Grape Night | 薰衣草紫／奶油白／炭灰 |
| | 薄荷巧克力 | 薄荷綠／奶油白／炭灰 |
| 按壓款·連字款 | 同上 6 组 | 對應 外框色＝鍵帽列、字色＝字色列、內底色＝底座列 |
| 關節字塊（字塊色／字面色） | 薄荷森林／薄荷森林／Mint Forest | `#689587`／`#9FD3C0`（fix1 第 4 条现用值） |
| | 薰衣草牛奶 | 薰衣草紫／奶油白 |
| | 蜜桃奶霜 | 蜜桃粉／奶油白 |
| | 蜂蜜炭烤／蜂蜜炭烤／Honey Charcoal | 炭灰／蜂蜜金 |
| | 薄荷奶白 | 薄荷綠／奶油白 |
| | 葡萄夜 | 炭灰／薰衣草紫 |

- 色票名对应：奶油白 `#FFFCF5`、薰衣草紫 `#A087C1`、薄荷綠 `#B8D6BD`、蜜桃粉 `#EFB39E`、蜂蜜金 `#F2C879`、炭灰 `#393142`。若某款色票里没有上表某色，换成该款有的最接近色并回报，不新增色票。
- 预设做成类型配置的一部分（r2 §6.2），以后新款式只加配置。
- 验收：三款各 6 颗 chip；点每颗后 3D 颜色与表一致；改任一颜色后选中态消失。

### 3.2 随机配色
- 预览框左上「隨機配色」按钮：从该款色票随机组一组（各字段不同色；字色与相邻底色不能同色），不与当前组合相同；**只换颜色，不动名字、字型、款式**。
- 第一次按之后，旁边出现「重置」（44px、reset SVG），回到第一次随机前的颜色；切换款式时「重置」消失。
- 结果若刚好等于某个预设，就把该预设标为选中。
- 验收：连按 20 次没有一次字色＝相邻底色、没有一次与上一组相同；名字、字型不变；「重置」能回到原色。

### 3.3 尺寸与出货提示 + 名字过长提醒
- 规格胶囊（预览框左下；手机客制页在底部固定条左侧）：「約 W × H mm」+「3 天內出貨」。W×H 取**当前生成几何的包围盒**（mm，四舍五入到整数），名字／字型／按键数变动后随预览一起更新（与 fix1 第 14 条「名牌款即时成品尺寸」同一个值，不要算两份）。拿不到真实值的款式**不显示尺寸胶囊**，不估。
- 名字长度：
  - 有明确上限的款式显示计数：關節字塊「n / 8」（空格不算）；按壓款「n / 5」（中文）或「n / 8」（英文），规则沿用现有校验。
  - 到达上限：计数变 `--ink`，提示改「剛好 8 字，再多就印不出來。」
  - 超过上限或现有可印性检查失败（名牌款用现有校验）：输入框 2px `--warn` 框、计数与提示变 `--warn` 600；提示用 fix2 现有文案（關節「最多 8 字，空格不算。」、按壓「太長了，縮短一點。」、名牌沿用现有生成失败文案）；**不截断、不白屏**；底部主按钮 `disabled`（只在前端，不改送出逻辑；若碰到既有 disabled 逻辑就只提示不阻挡，回报说明）。
- 三语新句：「剛好 8 字，再多就印不出來。／刚好 8 字，再多就印不出来。／That's the max: 8 characters.」
- 验收：關節字塊输入 7／8／9 字三种状态截图；名牌款换长名字时尺寸胶囊数字跟着变；拿不到尺寸的款式没有尺寸胶囊。

### 3.4 即时价格
| 款式 | 显示 | 规则 |
|---|---|---|
| 關節字塊 | 空名字「預估 NT$80 起」；有字「NT$160」+ 13px「3 字・每多 1 字 +NT$40」 | 沿用 `nameplate.js` 现有计价（基础 80、每多一字 +40，空格不算），**只改显示时机**：每次输入即更新 |
| 按壓款 | 「NT$80 起」（fix1 第 11 条） | 不随字数变；`V6` 是绿界测试价，**不准拿来显示** |
| 名牌款 | **不显示价格**，只显示尺寸与出货 | 无正式价，不编数字 |
- 一个页面只出现一处价格：`/custom` 在底部常驻条（r2 §7.1）；首页卡在按钮上方。价格数字用 `--font-num` 700、`#5E4382`。
- 验收：「LEO」= NT$160、「ALEX」= NT$200、「ALEXANDR」= NT$360、清空 = 「預估 NT$80 起」；按壓款任何名字都是「NT$80 起」；名牌款页面无「NT$」。

### 3.5 `/custom` 首屏一屏化预算（沿用 fix1 第 13 条，加入新功能后仍须满足）
- 1440×900：页头 72 → 标题行（H1 36 + 副标同一行）→ tab 列 64（缩图 48）→ 工作台 `7fr 5fr`：预览 620 高；面板依序 名字 → 字型（6 颗，3×2）→ 配色预设（3×2）→「自訂顏色」折叠 → 底部条（规格胶囊；拼写确认勾选 +「提交」）。验收：底部主按钮底边 ≤ 900（效果稿 864）。
- 390×844：页头 100 → H1 28 → tab 列横滑 56 → 预览 300（随机配色左上、规格胶囊左下）→ 名字 → 字型横滑一行 → 配色横滑 → 固定底部条 76（左：价格，或无价时「約 W × H mm」／「3 天內出貨」；右：主按钮）。验收：名字输入框底边 ≤ 640、至少一组选项完整在底部条之上（效果稿：输入框底 616、底部条顶 768）。这条取代 r2 §7.2「输入框底边 ≤520」。

---

## §4 结账页：只改样式
- 范围：`internal-checkout.html` / `checkout.html` 用到的 `style.css` 选择器，只改颜色、底色、边框、字体变量；效果稿 `checkout_d_fold.png`。
- 页面底白；表单卡与商品明细卡白＋1px `--line`；进度当前步、已完成步编号、已选配送方式：紫底白字（运费 `--on-purple-2`）；「選擇取貨門市」次按钮紫框；「確認訂單」主按钮紫底白字；金额用 `--font-num`，合计 `#5E4382`。
- **不动**：表单字段、顺序、name、校验、7-11 门市选择流程、付款跳转、`src/checkout*.js`、`order-receipt*`。回报列出改了哪些选择器，并附 `git diff --stat -- src/checkout*.js src/internal-checkout.html functions migrations`（必须为空）。

---

## §5 与 fix1–fix3 的关系（fix4 覆盖以下冲突条目，其余全部保留）
| 条目 | 处理 |
|---|---|
| r2 §1 token：`--ground:#fbfafd`、`--tint:#f4f0f9`、`--stage` 深梅舞台、`--cta-bg:#f2c879`/`--cta-ink:#2b2236`、`--font-head`/`--font-body` 值、display/h1/h2 字重 800／850 | **被 §1 覆盖**：白底＋紫强调、无深梅舞台、新字体与 900 字重；字阶尺寸、圆角、间距、容器保持 r2 |
| r2 §1「`--stage` 每页最多 1 块（首页客制区、客制总页首屏）」 | **被 §1.2 覆盖**：首页客制区改 `--tint #FAF8FD`，客制页面板白底；全站不再有 `--stage` 色块 |
| r2 §2 页脚配色 | 被 §1.2 第 8 条覆盖（白底＋顶线）；内容与结构不变 |
| r2 §3.4 首页客制区（名字框 + 三款卡 + 图说）及其验收 | **被 §2 覆盖** |
| fix1 第 1 条（商品页平台按钮） | 尺寸与版式保留；颜色按 §1.2 第 10 条 |
| fix1 第 9 条（客制款正面图） | 保留；首页卡懒加载前的海报就用正面图 |
| fix1 第 4、11、12、13、14、16 条（关节薄荷色、按壓 NT$80 起、ABC、一屏、名牌精简与即时尺寸、关节两色） | 全部保留；§3 的预设、尺寸、价格都建立在这些之上；第 13 条的一屏预算由 §3.5 细化 |
| r2 §6 tab 单页、`?name=` 预填 | 保留；新增 `preset`、`c1/c2`、`go=order` 三个参数 |
| r2 §7.1 底部常驻条、§7.3 关节字块价格 | 保留；价格改为每次输入即更新（§3.4） |
| r2 §7.2 手机「输入框底边 ≤520」 | 被 §3.5 取代 |
| fix2 文案 | 保留；首页「3D 預覽圖」图说与「客製」卡片按钮随三张卡一起删除 |
| fix3 首屏 v5 pick3 | 保留图与做法 2 深紫标题块；首屏底 `#E5D5F5`/`#E4D0F2` 不变，下接白色服务条 |

## §6 交付
- 分组提交（每组 commit + push 后回报）：① 配色 token（白底＋紫强调，含页脚、商品页、结账页样式）② 字体（子集脚本、woff2＋OFL、`@font-face`、预载、字重分配）③ 首页可玩卡 ④ 4 个小功能 ⑤ 三语与回归。
- 每组回报附：1440×900 与 390×844 截图（首页首屏与客制卡、`/custom` 三个 tab 首屏、商品页、结账页），与效果稿同位置对照；`states` 对照（名字正常／上限／超限，价格 4 个例子）；对比度扫描结果；字体 `sizes.json` 与 Network 截图（字体请求、three.js 懒加载）。
- 列出：没找到的色票、拿不到尺寸的款式、结账页改了哪些选择器、`Chiron GoRound` 是否仍有地方要用。
