# ARIEL 素材来源

本轮图片均来自用户指定、团队所属的 [ARIEL App 仓库](https://github.com/JJZHANG0/CONRAD_ARIEL)，未使用第三方图库或生成服务。参考提交：`ff721fe89d0d53d2bfa0c2bbb8fc44e85d5b9e93`（2026-11-16）。素材按团队自有素材用于其官网，不另行宣称开放许可。

| 官网 public/media 文件 | App 仓库原文件 |
| --- | --- |
| robothero.webp | CONRAD_ARIEL/Assets.xcassets/RobotHero.imageset/RobotHero.png |
| robottop.webp | CONRAD_ARIEL/Assets.xcassets/RobotTop.imageset/RobotTop.png |
| 01-home.webp | Documentation/Screenshots/01-Home.png |
| 02-control.webp | Documentation/Screenshots/02-Control.png |
| 03-map.webp | Documentation/Screenshots/03-Map.png |
| 04-vision.webp | Documentation/Screenshots/04-Vision.png |
| 07-family.webp | Documentation/Screenshots/07-Family.png |
| 08-modes.webp | Documentation/Screenshots/08-Modes.png |

转换：Pillow，RGB，最大 1000×1800，WebP quality=86 / method=6，保留比例。图片合计约 300 KiB。App 截图为中文界面的模拟演示，官网明确标注，不作为硬件、云端或真实检测的验证证据。08-modes 作为可复用素材暂未展示。

`src/scene/ArielProductModel.ts` 是依据两张产品图制作的程序化外观研究，不是 CAD 或尺寸确认模型；不可见面为合理补形。首页叙事仍使用原有模型与动作接口，未替换其场景系统。

四步海报后续接入情况见下节。原有团队产品图和截图保留为加载失败回退。后续团队照片请使用 WebP。

## 2026-11-16 · 用户海报与英文 App 截图

- `public/posters/01-follow.webp` 至 `04-notify.webp`：按用户此次提供的图 1–4 顺序接入四步轮播。
- `public/posters/05-contact.webp`：用户提供的图 5，用于 Contact Us 首屏。全部保留原图 1672×941 的画幅，WebP quality=86 / method=6；五张合计约 594 KiB。
- `public/media/en/{01-home,02-control,03-map,04-vision,07-family}.webp`：通过 Device Hub 的截图功能从正在运行的 ARIEL 英文 App 实际导出（iPhone 16 Pro Max / iOS 18.5）。原始截图为 1320×2868，保持比例缩至 828×1800，WebP quality=88 / method=6。未涂改文字、重绘 UI 或生成假截图。
- 本机 App 源码位于 `/Users/jjzhang/XCode_Projects/CONRAD_ARIEL`，提交 `ff721fe89d0d53d2bfa0c2bbb8fc44e85d5b9e93`；本轮没有修改 App 源码。
- 英语网站使用英文截图，中文使用原有中文截图；西班牙语与日语使用英文 App 截图。放大预览和轮播图片失效后的截图回退遵循同样规则。
- 中英文截图均为 App 演示状态，不同拍摄时刻的数据和成员状态可能不同。

原图与截图原稿保存在网站项目外的验收目录。海报现已接入；之前的提示词文件仅供后续制作参考。
