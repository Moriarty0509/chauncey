# 开发与发布指南

## 实现位置

项目是原生 HTML、CSS、JavaScript，直接由 GitHub Pages 托管。无需 npm、构建工具或数据库。打开 index.html 搜索下列标识即可定位。原有 Three.js r160 和 MIT 声明已移至 three.r160.min.js。

| 搜索词 | 修改位置 |
| --- | --- |
| snow.js 中的 make、draw、sync | 首页雪景参数、运动和暂停。memories 留空时不启用收集与雪花 CY。 |
| paint() | 二维松林和降级树 |
| #meteors、@keyframes shoot | 流星起点、延迟和轨迹 |
| tree()、particle() | WebGL 树、点云起点和心形终点 |
| hang()、ornaments | 三种挂饰各自共享纹理和实例网格，render(t) 按爱心变形进度控制淡出和恢复 |
| cam.zoom、paint() | 小于 700px 时，三维相机与二维降级树的初始比例均为 0.84。修改后检查 overStar() 的触摸命中范围 |
| h2 span、goldSweep、letterGlow、glint | 金色字形、3.8 秒扫光、呼吸光晕和字面星芒 |
| .festoon、bulb | 标题下的 SVG 灯串与蝴蝶结。调整动画时同步检查 prefers-reduced-motion |
| strokes of CY | 字母坐标。目标 z 大于 .45 标识文字粒子，与着色器判断配套修改 |
| overStar、wish()、render(t) | 星星点击区域、动画起点和约 6 秒的变形时间线 |
| mail.onclick、finish()、#vault | 信封、月亮、星空、跳过动画与礼物柜 |
| palette、box.disabled、first.onclick | 九个礼物的配色、启用状态和第一格行为 |
| #caption、caption.textContent | 默认英文寄语与打开后的标题、日期 |
| id="paper"、#reading、#letter h1:before | 原信模板、海报背景与信纸日期。日期另见第一格点击逻辑 |
| music.onclick、id="bgm" | 播放、暂停及音频路径 |

## 首页雪景维护

- 发布时将根目录的 `index.html` 、`snow.js` 和 `three.r160.min.js` 一起部署。snow.js 通过 defer 启动，三维引擎在首屏绘制后独立加载，无需安装依赖。
- 限速测试时检查雪花先于三维树绘制。阻止加载 three.r160.min.js，确认二维树、飘雪控制与信件仍可使用。
- 在 index.html 的 amount、rate 输入框调整范围与初始值。snow.js 按 winter.home.v1 读取本地设置。检查默认值时用新的浏览器上下文。
- resize() 按视口计算粒子上限，draw() 应用雪量、雪速和设备性能系数。雪晶纹理在初始化时生成，松林由 index.html 的 paint() 绘制。
- 测试滑杆两端和刷新后的数值，检查暂停、恢复、系统减少动态效果及开信后返回。不要在公开仓库写入私密回忆。

## 待确认的方向

1. 第二至第九格尚无内容。以后增加礼物时，同时配置按钮文案、可用状态、点击动作与返回逻辑。
2. 照片挂件、日期文字编辑和两人云端同步尚未实现。此前选定云端方向，考虑 Supabase。当前没有后端。实现前先确定两人身份、私有存储和访问策略，禁止把服务端密钥放到网页中。
3. 优先补测 iPhone Safari、Android Chrome 的触控、音频、横屏和粒子性能。二维降级树目前不支持 CY 变形。

## 回归检查

- 在 320 × 568 和 390 × 844 下确认标题不换行、灯串不遮挡树顶、信封文字完整。检查减少动态效果模式下的静态标题。
- 旋转树体查看挂饰，点击星星后确认挂饰淡出，约 6 秒后随树体恢复。

- 桌面和手机宽度下看首屏，确认没有倒计时，验证极光雪夜、雪量雪速滑杆、刷新后设置记忆和暂停恢复，开信后首页雪景应停止。关闭 WebGL 后仍能读信。
- 拖动、缩放、点击星星。确认 CY 清晰、自动复原、可重复触发，拖动不会误触。
- 验证暂停飘雪、音乐默认静音、手动播放和暂停。查看网络面板是否出现资源 404。
- 分别完整观看和跳过开信动画。核对英文寄语、第一格日期、海报、正文、落款及另外八格锁定状态。
- 从信件返回柜子，再回树下，重复进入。检查控制台报错和小屏滚动。

## 发布与恢复

在开发分支运行 git status 和 git diff --stat。只暂存这次需要发布的文件，例如：

```sh
git add index.html snow.js three.r160.min.js README.md DEVELOPMENT.md CHANGELOG.md
git diff --cached --stat
git commit -m "Update Christmas memory scene"
git push -u origin HEAD
```

在 GitHub 上将开发分支通过 PR 合并到 main，查看 [Actions](https://github.com/Moriarty0509/chauncey/actions) 中对应提交的 Pages 任务。完成后用网站地址加 ?v=短提交号 验证，检查图片和音频。静态资源使用相对路径，避免从域名根目录请求。

若要撤销一次普通提交，在以最新 main 为基础的修复分支运行 git revert 后接提交号，检查结果再合并。若只想找回原始信件，在仓库根目录运行以下命令提取独立副本，不覆盖当前首页：

```sh
git archive --format=zip -o original-letter.zip "750cd7e~1" index.html
```

恢复旧首页会同时恢复当时的功能和资源引用。不要把本地备份压缩包提交到公开仓库。
