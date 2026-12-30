# 开发与发布指南

## 实现位置

项目是原生 HTML、CSS、JavaScript，直接由 GitHub Pages 托管。无需 npm、构建工具或数据库。打开 index.html 搜索下列标识即可定位。

| 搜索词 | 修改位置 |
| --- | --- |
| galaxy.js 的 galaxy、sparkle | 绘制静态银河和闪烁星点 |
| update、digits、run | 设备时区倒计时、柔光数字、暂停与恢复 |
| index.html 的 #moment、#digits | 年份、时间单位和新年寄语 |
| mail.onclick、finish()、#vault | 信封、月亮、星空、跳过动画与礼物柜 |
| palette、box.disabled、first.onclick | 九个礼物的配色、启用状态和第一格行为 |
| #caption、caption.textContent | 默认英文寄语与打开后的标题、日期 |
| id="paper"、#reading、#letter h1:before | 原信模板、海报背景与信纸日期。日期另见第一格点击逻辑 |
| music.onclick、id="bgm" | 播放、暂停及音频路径（触屏或窄屏优先 ./woyuanyi-mobile.mp3，加载失败回退 ./woyuanyi.mp3） |

## 首页维护

部署 index.html、galaxy.js、fireworks.js。galaxy.js 的 deadline 固定为设备当地 2027 元旦，preview=fireworks 仅供预览。fireworks.js 的 schedule 控制齐射时间，burst 控制形状和变色，palette 管理色板，ink 负责 CY 余烬运动，lake 画水面倒影，pause 在后台和礼物柜期间冻结演出，start 从头播放。旧版雪景脚本和 Three.js 不再加载。银河在窗口大小变化时重绘，页面隐藏或礼物柜打开时暂停动画。计时按当前时间重算，避免后台挂起造成漂移。

### 手机烟花性能

短边小于 660 CSS 像素或主指针为粗略触控时，烟花层按设备像素比绘制，最高 2 倍，大屏按约 145 万像素限制额外采样，最低保留 1 倍（设备像素比低于 1 时跟随设备）。岸景在尺寸变化后重建，倒影按帧取样一次。持续慢帧时 light 会减少新粒子并简化拖尾和倒影，恢复后自动调回。CY 粒子单独保留。

性能复测时让演出自然播放，重点看 38–43 秒的 CY 和 54–58 秒的七束金柳。不要直接跳到末尾做帧率对比，跳时会把之前的烟花同时发射。真机还需测试边播放音乐边点屏幕、横竖屏切换和后台返回。

## 第二封信

syncGift 使用独立的本地时间门槛，仅 ?preview=fireworks 预览可提前查看第二封信，正式页仍按时解锁。跨年需分别测试柜内、刷新、前后台切换。静态页面只控制入口，源码和图片公开可见。

#newYearCard 使用 qianshou.jpg，#newLetter 保存正文。只读展示，无草稿编辑器。

## 待确认的方向

1. 第三至第九格尚无内容。以后增加礼物时，同时配置按钮文案、可用状态、点击动作与返回逻辑。
2. 照片挂件、日期文字编辑和两人云端同步尚未实现。此前选定云端方向，考虑 Supabase。当前没有后端。实现前先确定两人身份、私有存储和访问策略，禁止把服务端密钥放到网页中。
3. 优先补测 iPhone Safari、Android Chrome 的触控、音频、横屏和粒子性能。

## 回归检查

- 模拟当地 12 月 31 日 23:59:59、元旦零点和 00:01:01。检查年份、祝福、不再重启倒计时、刷新整场重播和减少动态效果。
- 检查横竖屏、音乐按钮、开信和跳过、第一格原信和海报、第二格牵手照片与完整信件，七格禁用、返回星空后恢复当前场景。

## 发布与恢复

在开发分支运行 git status 和 git diff --stat。只暂存这次需要发布的文件，例如：

```sh
git add index.html galaxy.js fireworks.js README.md DEVELOPMENT.md CHANGELOG.md
git diff --cached --stat
git commit -m "Update galaxy countdown"
git push -u origin HEAD
```

在 GitHub 上将开发分支通过 PR 合并到 main，查看 [Actions](https://github.com/Moriarty0509/chauncey/actions) 中对应提交的 Pages 任务。完成后用网站地址加 ?v=短提交号 验证，检查图片和音频。静态资源使用相对路径，避免从域名根目录请求。

若要撤销一次普通提交，在以最新 main 为基础的修复分支运行 git revert 后接提交号，检查结果再合并。若只想找回原始信件，在仓库根目录运行以下命令提取独立副本，不覆盖当前首页：

```sh
git archive --format=zip -o original-letter.zip "750cd7e~1" index.html
```

恢复旧首页会同时恢复当时的功能和资源引用。不要把本地备份压缩包提交到公开仓库。

