# 更新记录

按发布顺序倒序排列。具体时间和版本以 [Git 历史](https://github.com/Moriarty0509/chauncey/commits/main/) 为准。

## 首页冬夜雪景

- 移除首页倒计时，标题改为 Merry Christmas, CY，加入流光和星芒。重绘三层覆雪松林。
- 首页采用极光雪夜。四种六角雪晶、雪粒、小爱心与星芒随风下落，支持鼠标和触摸避让、底部积雪。
- 左上角可调雪量（30%～160%）和雪速（0.5×～4.0×），默认速度为原来的两倍。保留暂停和继续，移除关闭选项。开信时自动暂停首页雪景。
- 回忆收集与雪花 CY 默认关闭，保留树顶星星原有交互。
- Chrome 390 × 844 和 1280 × 800 检查首页、飘雪控制、开信、读信与返回。未测手机真机和音乐播放。

## 粒子圣诞树、CY 爱心和流星

- 分层松针粒子、暖金灯带、发光五角星和间歇流星。
- 点星星或按 Enter 触发爱心。800 颗粒子组成 CY，心形短暂停留后还原。
- 保留礼物柜、原信、倒计时、飘雪控制和独立音乐。
- 已在 Chrome 390 × 844 模拟触摸下检查星星、CY 和自动还原。尚未在 iPhone 和 Android 真机上验证本版。
- 新增项目说明、开发指南和 Codex 协作约定。

## [7f35c7d](https://github.com/Moriarty0509/chauncey/commit/7f35c7d36a792be75ddcf242d09f560b37755f1f) · 星夜礼物柜

取消信封时间锁。增加月升、星光、跳过动画和九格礼物柜。第一格显示长沙海报、2026.11.08 和原信，其他八格禁用。

## [c51a683](https://github.com/Moriarty0509/chauncey/commit/c51a683fd350e3d70f1ff525ba04877e91bbb0d9) · 独立配乐

首页改为引用根目录 music1.mp3，点击后播放。

## [ee634a5](https://github.com/Moriarty0509/chauncey/commit/ee634a5dd3805b1f674b1d93b1c2a47bbd6f13b5) · 慢网首屏

优先启动倒计时和飘雪，先画二维树，再初始化 Three.js。

## [750cd7e](https://github.com/Moriarty0509/chauncey/commit/750cd7e6aabfd5de913bb095e7dc689064e6efb7) · 首次圣诞改造

在原信上增加冬夜、三维树、雪景和倒计时信封。该提交的父版本保存了改造前的原始首页。
