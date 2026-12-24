# Christmas Memory Tree

[打开网站](https://moriarty0509.github.io/chauncey/) · [更新记录](CHANGELOG.md) · [开发与发布指南](DEVELOPMENT.md) · [Codex 协作说明](AGENTS.md)

冬夜里的私人纪念页。拖动圣诞树可旋转，双指或滚轮可缩放。点树顶五角星，粒子会聚成写着 CY 的爱心，约 6 秒后回到树上。聚焦树后也可以按 Enter。

点击信封进入星夜礼物柜。第一格打开《长沙碎碎念》，其余八格暂时锁定。首页倒计时仅作展示，信封随时可以打开。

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
| index.html | 页面、信件、样式、交互和内嵌 Three.js |
| changsha.jpg | 第一封信的演唱会海报 |
| music1.mp3 | 点击播放后加载的循环音乐 |

替换海报或音乐时将有权使用的同格式文件放在根目录，保留文件名和大小写。只提交要替换的文件即可。

这是公开静态站点。源码和上传的文件均可公开访问，界面上的锁不提供隐私保护。不要把私人相册、密钥或账号凭据提交进仓库。
