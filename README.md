# ARIEL 品牌官网

线上地址：https://jjzhang0.github.io/CONRAD_ARIEL_WEBSITE/

## GitHub Pages 发布

这是 Vite / React / Three.js 静态网站，支持英文、中文、西班牙语和日语，首次访问默认英文。
推送到 `main` 后，`.github/workflows/pages.yml` 会安装依赖、检查代码与翻译、构建并发布 `dist` 到 GitHub Pages。无需服务器或部署密钥。

使用相对资源地址（Vite `base: './'`）和 HashRouter，适配仓库子目录；可直接打开或刷新 `#/product`、`#/about`、`#/contact`。`qa.html` 及 QA 源码不会进入生产构建。联系表单仍为前端复制咨询内容，不会发送邮件。

团队照片与个人资料可在 `src/data/team.ts` 配置；照片可放入 `public/team/`，使用相对于站点根的 `team/member-01.webp` 路径，以兼容 Pages 子目录。

## 项目记录


“ARIEL”移动陪伴机器人的英文概念官网第一版。包含 Home、Product、About Us、Contact Us 四个独立路由，以及首页叙事模型和依据 App 原图重建的产品外观模型。

## 本地运行

```bash
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

静态预览使用 HashRouter，四个地址分别为 `#/`、`#/product`、`#/about`、`#/contact`。它们可以独立刷新，并支持浏览器前进、后退；这种路由形式避免静态托管时子路径刷新 404。

## 已完成

- 首页五阶段滚动成长旅程：连续道路、五个人生阶段、步态与车轮联动、昼夜光线变化、树干／门廊／公交车／机器人近景转场、长椅结尾。
- 产品页：App 原图外观研究模型、拖动旋转、三个热点、五张 App 截图预览、四步图片轮播，以及隐私、验证与采用说明。
- About Us：五人团队卡片、简短项目介绍、三项设计关注点、研发进度与交流入口。
- Contact Us：三类咨询预选、必填与邮箱校验、复制咨询内容、常见问题；不会发送消息。
- 响应式导航、移动菜单、键盘焦点、减少动态效果支持、三维加载与失败备用画面。
- 首页场景按页面懒加载，非首页不会强制下载首页完整环境。

## 概念素材与事实边界

机器人、人物、建筑、道路、树木、公交车与家具均为本项目内参数化生成的概念视觉，不是已确认的产品外观或研发证据。现有产品原图和 App 演示截图来自团队指定的 App 仓库，来源见 `docs/ASSET-SOURCES.md`。没有虚构价格、测试数值、团队成员、合作机构、认证或用户评价。

Manrope 字体通过 `@fontsource-variable/manrope` 本地打包，采用 SIL Open Font License 1.1；许可文本见 `LICENSE-Manrope.txt`。

## 如何替换机器人模型

首页叙事模型入口为 `src/scene/Robot.ts` 的 `createRobot()`；产品页独立使用 `src/scene/ArielProductModel.ts`，避免修改产品外观时破坏首页携物和动作结构。

1. 将后续确认的 GLB 放入 `public/models/`，使用 Three.js `GLTFLoader` 加载，避免临时外链。
2. 保持模型前方为 `+X`、落地平面为 `Y=0`，按现有机器人约为成人腰部的比例缩放。
3. 保留或适配 `RobotRig` 返回结构：`group`、`wheels`、`cargo` 和 `anchors`。若真实模型结构不同，可同步修改 `animateRobot()`、`setCargo()`。
4. 产品页热点位置由 `anchors.sensing`、`anchors.carrying`、`anchors.base` 决定；替换模型后需在真实结构上重新放置这三个锚点。
5. 替换后检查首页四个转场距离、产品页热点投影、移动端帧率，以及所有页面的 `Concept Visualization` 标注是否仍然符合证据状态。

## 后续待补充

真实产品模型与参数、研发验证结果、团队信息、确认后的联系渠道、试点范围与价格。当前表单为纯前端复制功能，接入后端时可保留字段结构并替换 `src/pages/Contact.tsx` 中的提交处理。

## 2026-11-02 首页人物精细化

本轮仅接入首页主角：`src/scene/JourneyCharacter.ts` 提供五阶段独立比例、连续截面造型、共享资源和脚底约束步态；`src/scene/JourneyCanvas.tsx` 负责阶段接入、沿路步态相位、局部补光和资源释放。`Character.ts` 保留原样，陪同成人及 About 场景继续使用原版。机器人、道路、环境、首页结构、文案及阶段区间未改动。

使用 Node 22.13.0（`.nvmrc`；本机已有该版本），避免默认 Node 20.11.0 不满足 Vite 7 的要求：

```bash
nvm use
npm ci   # 首次安装；已有 node_modules 时不需要重复
npm run dev -- --host 127.0.0.1
```

首页：`http://127.0.0.1:3000/`。同光照五阶段原版/新版对比：`http://127.0.0.1:3000/qa.html`。验收入口和测试启动页只用于开发，不进入正式生产构建。

```bash
npm run build
node qa/check-character.mjs
npx eslint src/scene/JourneyCharacter.ts src/scene/JourneyCanvas.tsx
```

截图与验证记录保存在项目外一层的 `../verification/`；完整交付说明见 `../verification/REPORT.md`。


## 2026-11-03 五阶段生活场景与人物收尾

在上一轮 `JourneyCharacter.ts` 的成果上继续完成首页：五段环境分别为社区游乐区、校园活动区、城市书店街角、河滨运动绿道、邻里生鲜店。保持原有五等分滚动区间、连续主路线、机器人造型和页面结构。

- `LifeScenes.ts`：五段生活设施、背景人物、少量微动画、按阶段显示相邻区域。
- `SceneKit.ts`：共享几何体与材质、静态物件按材质合批；无外部模型或贴图下载。
- `WorldAssets.ts`：提取并复用原有树木、建筑、长椅、路灯和公交。
- `Environment.ts`：原主路与五段生活区域连接，调整遮挡物的投影位置。
- `JourneyCanvas.tsx`：日夜局部补光、儿童/河岸/手机镜头微调、机器人近景转场、可逆菜袋状态。
- `JourneyCharacter.ts`：中年运动外套、收短的领巾、适度屈肘、随鞋位置变化的接触阴影。其余精修比例和脚底约束沿用上一轮。
- `src/data/content.ts`：仅中年段标题与说明对应河岸运动主题。

中年为健步走，不使用未经验证的跑步动画；公交停在独立停靠位。老年主角沿人行道经过商店、来到长椅附近，过街设施位于侧街，不演示机器人控制交通或保障过街安全。

运行方式仍为上节命令。完整截图、验证数据、限制说明见 `../verification/scene-upgrade/REPORT.md`；截图不加入正式站点。

## 2026-11-03 四语网站

整站支持 English、中文、Español、日本語。首次访问默认英语，不根据浏览器语言自动切换；导航中的语言控件会保存主动选择，刷新及切换页面后沿用。存储不可用时仍可在本次访问中切换。

- `src/i18n/LanguageProvider.tsx`、`useTranslation.ts`：共享语言状态、文本插值、英语回退与本地偏好。
- `src/i18n/catalog.json`：265 条英语原文对应 795 条中／西／日译文。品牌名称保留；表单选项的内部值保持稳定。
- `src/components/LanguageSwitcher.tsx`：桌面和手机的原生可键盘操作选择器。菜单打开后也可切换。
- 四个页面、页头页脚、产品热点、工作流程、表单验证与复制文本、加载／失败提示、无障碍标签、页面标题与描述均已接入。
- `SceneKit.ts` / `LifeScenes.ts` / `Environment.ts` / `JourneyCanvas.tsx`：书店与生鲜店招牌仅重绘现有纹理；切换语言不重建 3D 场景、不改变人物动作或叙事进度。
- `src/index.css`：针对中文／日文字体、西语长度和手机导航做局部排版适配。没有引入翻译服务或新依赖。

除既有构建与 lint 外，可运行 `node qa/check-i18n.mjs` 检查翻译覆盖、插值与未接入的界面文本，`node qa/check-character.mjs` 回归人物动作。浏览器验证记录与截图见 `../verification/languages/REPORT.md`。之前的动作打磨记录见 `../verification/motion-polish/REPORT.md`。

### 2026-11-03 · 生活动作与连续关节

保留四语和既有页面，新增儿童实际滑梯支路、少年双手持书及小车承载书包、青年短袖短裤跑步服与克制的车身发光条、老人经过长椅后等灯过街。肘膝使用随角度变形的连续连接面，坡道脚底单独求解。所有关键动作与灯色由滚动进度决定，正反向均可恢复；手机游玩镜头保证主角和小车同框。

实现、验收截图、数值检查与限制见 `../verification/life-actions/REPORT.md`。验收页新增四种动作片段播放，不进入正式网站。

## 2026-11-16 · App 视觉与内容更新

- 全站界面采用 App 的炭黑、石墨灰、银白和柔蓝色系；首页原有日夜场景保留。
- 每次完整打开或刷新显示四语欢迎层，记住上次语言；站内路由切换不重复弹窗。导航使用支持键盘的自定义菜单。
- 中文少年、中年标题按指定位置断行；首页底部改为产品图与简短入口。
- 产品页模型按 RobotHero / RobotTop 两张原图重建，隐藏面仍为推定形体，不是尺寸确认 CAD。
- 五组真实 App 演示截图可以切换、放大。英文网站显示实际英文截图，中文网站显示中文截图；西语、日语网站使用英文截图。所有新增位图为 WebP。
- 四步轮播支持按钮、方向键、触摸滑动，现已按顺序接入用户提供的四张海报。海报提示词和后续替换步骤：`docs/ARIEL-poster-prompts.txt`。
- About 文案精简，保留五张团队卡片。

素材记录：`docs/ASSET-SOURCES.md`。本轮验收截图：`../verification/revision-brief/final/`。

### 海报与语言截图更新

Contact Us 首屏使用用户提供的第五张图；轮播与联系页保留原始宽屏比例。英文 App 图片保存在 `public/media/en/`，中文图片继续使用 `public/media/`。来源和导出说明见 `docs/ASSET-SOURCES.md`。
