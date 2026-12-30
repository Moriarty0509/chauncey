# 银河跨年 · CY

[打开网站](https://moriarty0509.github.io/chauncey/) · [更新记录](CHANGELOG.md) · [开发与发布指南](DEVELOPMENT.md) · [Codex 协作说明](AGENTS.md)

首页以蓝紫色旋涡星系为背景，柔光数字按设备当地时间显示距离 2027 年 1 月 1 日零点的剩余时间。最后十秒切换为大数字，零点后永久停用倒计时，每次打开都播放约一分钟烟花。结束后可重播、点击夜空放烟花或打开信封。减少动态效果模式直接显示祝福。

本地预览在 index.html 后加 ?preview=fireworks，从十秒开始，第二格可以直接打开。正式链接去掉参数。

随时点击信封进入星夜礼物柜。第一格打开《长沙碎碎念》，第二格在设备当地时间 2027 年 1 月 1 日零点后开放，打开《元旦碎碎念》，第三至第九格暂时锁定。音乐由右上角按钮控制。

## 换电脑后继续开发

安装 Git 和 Python 3，打开终端，逐行运行：

```sh
git clone https://github.com/Moriarty0509/chauncey.git
cd chauncey
git switch -c feature/next-memory
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器打开 [本地预览](http://127.0.0.1:8000/)。Windows 也可以用 py -3，macOS 或 Linux 可以用 python3。按 Ctrl+C 停止服务。仅预览也可以直接打开 index.html。

在 Codex 里打开整个 chauncey 文件夹，新对话可以从这句话开始：

> 先读 AGENTS.md、README.md、DEVELOPMENT.md 和 CHANGELOG.md，检查当前分支、工作区改动和最新提交。以现有页面为准，保留原信和已有交互。这次我想改……

换机前将需要保留的修改提交并推送到远程分支。未推送的本地修改和聊天记录不会随 Git 克隆。若工作还未合入 main，在新电脑上用 git branch -r 找到原分支，再用 git switch 切换到对应分支。

## 网站文件

| 文件 | 用途 |
| --- | --- |
| index.html | 页面、样式、礼物柜和信件 |
| fireworks.js | 烟花时间线、粒子和触控 |
| galaxy.js | 银河、星光、粒子倒计时和跨年祝福 |
| changsha.jpg | 第一封信的演唱会海报 |
| woyuanyi.mp3 | 桌面版及备用音频（去掉原曲前 30 秒），点击播放后加载并循环 |
| woyuanyi-mobile.mp3 | 触屏或宽度不超过 900px 时优先使用的轻量版（同样去掉前 30 秒） |
| music1.mp3 | 原八音盒配乐备份 |

替换海报或音乐时将有权使用的同格式文件放在根目录，保留文件名和大小写。换歌时请同步替换两个 MP3 文件，避免手机和电脑播出不同歌曲。

这是公开静态站点。源码和上传的文件均可公开访问，界面上的锁不提供隐私保护。不要把私人相册、密钥或账号凭据提交进仓库。


第二封信使用根目录 qianshou.jpg，正文随网页发布。
