# Zox UI 宣传片

成片、封面和预览文件在本机生成，保存在 `promo/output/`。中间文件写入 `artifacts/film/`。仓库不包含这两个目录，生成方法见[重新渲染](#重新渲染)。

全片 40 秒，16∶9 横屏，每秒 60 帧。两个版本均使用中文画面文案、原创配乐和立体声交互音效，无旁白。分享版使用 H.264，4K 版使用 HEVC。

## 标志

[彩色 SVG](brand/Zox-Mark.svg) · [单色 SVG](brand/Zox-Mono.svg) · [透明底玻璃版 PNG](brand/Zox-Glass.png)

用 Zox 的首字母 Z 做轮廓。左上角的实心圆和右下角的开关滑块共享一条对角线。下横按开关滑轨的圆角和留白绘制，能直接衔接第一个组件特写。单色版用负空间保留滑块，内联时颜色跟随 `currentColor`。玻璃版使用与片尾相同的三维模型，分辨率为 1024 × 1024。

## 镜头与素材

| 时间 | 画面 | 主标题 | 对应文件 |
| --- | --- | --- | --- |
| 0–5.55 秒 | 从滑块拉远看见完整的 Z，字形收拢成开关 | Zox UI | `glass.h` |
| 5.55–10 秒 | 钴蓝开关拨到位后稍作停留，镜头用 1.8 秒拉远，六种主题色排成一行 | 你会选哪一种？ | `controls.h` |
| 10–15.52 秒 | 在雪山照片上演示液态玻璃工具栏、收藏与色调切换 | 按钮里，也有风景。 | `optics.h` |
| 15.52–19.16 秒 | 从图库拉远，展开六套整页模板 | 不用从空白页开始。 | `pages.h` |
| 19.16–23.33 秒 | 六套模板收拢，会议信息页展开，标题分两拍出现 | 一眼就懂。还想多看一眼。 | `pages.h`、`meeting/src/App.tsx` |
| 23.33–28 秒 | 输入「`$zoxui` 做个账本，看看这个月吃饭花了多少。」 | 你说一句，Agent 写一页。 | `agent.h` |
| 28–35.05 秒 | 拆解账本组件，筛出三笔餐饮开销，展示桌面、手机与深色模式 | 屏幕换了，代码一行没改。 | `ledger.h` |
| 35.05–40 秒 | 玻璃标志回到白色背景，定格品牌与定位 | 为你和 Agent 设计的 React 组件库 | `glass.h`、`film.cpp` |

六套模板、会议信息页和账本画面采集自项目里的实际页面，原图保存在 [media](media/)。开关与玻璃控件特写根据组件的尺寸、颜色和交互重新绘制。雪山照片取自 [daybreak.webp](../public/daybreak.webp)。Agent 段落用一句日常提问串起[个人账本实测](../trials/ledger/RESULTS.md)中的记账和分类筛选。完整提示词和实际耗时见实测记录。桌面、手机和深色画面展示的是同一份账本代码。

镜头的加速和减速在 [graphics.h](graphics.h) 中定义。模板按三列两排对齐，停下后不再浮动。账本的引线和面板使用相同的坐标变换。[output.h](output.h) 会在快速移动阶段对每帧的三个时间点采样。

## 会议信息页

[React 源码](meeting/src/App.tsx)对应的独立网页和 4K 定帧分别为 `promo/output/Zox-UI-Meeting.html` 和 `promo/output/Zox-UI-Meeting.png`。

「春季设计评审会」是为影片制作的示例，时间、地点和参会人均为虚构。页面用 Zox UI 的 Stack、Card、Text 和 Button 排版，跟随系统切换浅色和深色。点击「添加到日历」可以下载示例会议的 ICS 文件。

在仓库根目录运行 `node promo/meeting/build.mjs` 打包独立网页。它内嵌字体和脚本，可直接在浏览器中打开。如果修改了页面内容，以浅色模式在宽 704、高 332 CSS 像素、4 倍设备像素比的视口中等待字体加载完毕，截取完整视口并保存到 [media/meeting.png](media/meeting.png)，然后重新渲染影片。

## 配乐与音效

[单独试听配乐](media/Score.wav) · [编曲工程](score.py) · [交互音效与混音](sound.py)

全曲按 120 BPM 编排，共 20 个四拍小节。片头和片尾使用同一组钢琴音型。第 20 秒起，用两个小节的钢琴和电钢琴衬托会议信息。第 24 秒收掉大部分鼓点给输入声留空间，第 28 秒随账本展开恢复节奏。

| 声部 | 本机音源 |
| --- | --- |
| 钢琴 | Logic EXS Factory Samples 的 Steinway Piano，使用两档力度 |
| 电钢琴和短音 | Alchemy 的 EPiano Mrk II 与 Short Saw |
| 低音和背景和声 | Alchemy 的 CBass Sub、80s Digital Bass、Beautiful Sky 和 Oceaxe Pad |
| 打击乐 | Ultrabeat 的 Deep Tech、Beat Machine、Neon、Silverlake 与 Boutique 808 鼓组单音 |
| 混响 | Space Designer 的 Soft Plate 和 Prince Hall One 立体声脉冲响应 |

`media/Score.wav` 是编排完成的立体声配乐，`media/Foley.wav` 保留首版的操作音效素材。工程没有打包 Logic 原始采样。常规渲染直接读取这两份 WAV。如需改音符，在具有相同采样库的 Mac 上修改并运行 `python promo/score.py`，然后重新混音。钢琴分区对应本机的 44.1 kHz 采样文件。

## 重新渲染

在 Apple Silicon Mac 上使用 Xcode 命令行工具、FFmpeg 和 FFprobe。FFmpeg 需支持 VideoToolbox HEVC 和 libx264。Python 3 环境需有 `numpy`、`fonttools` 和 `brotli`，也可用同名命令行工具解码 Brotli。

6 秒片段摘自成片第 18 到 24 秒，保留实际播放速度，音频首尾略作淡入淡出。已有 4K 和 1080p 成片时可单独运行 `bash promo/preview.sh` 更新片段、信息页定帧和镜头总览。

在仓库根目录运行以下命令会覆盖 `promo/output/` 的两份成片、预览片段、信息页定帧、镜头总览、封面和 `promo/brand/Zox-Glass.png`，并完整解码检查两份成片。中间文件写入 `artifacts/film/`。如缺少 Geist 字体文件，脚本会调用 `npm run build:lib`，此时需要已安装项目依赖。

```sh
bash promo/render.sh
```

默认使用 `python` 和 7 个渲染线程。可通过环境变量调整，例如 `PYTHON=python3 WORKERS=4 bash promo/render.sh`。

剪辑时间线在 [film.cpp](film.cpp)，标志与封面构图在 [glass.h](glass.h)。首次渲染后，修改画面可先按秒导出单帧预览。

```sh
sh promo/compile.sh
WIDTH=1920 artifacts/film/draw 3.2 10.5 21.5 28.8 38
```

预览 PNG 按时间命名，保存在 `artifacts/film/`。

如果保留了上次渲染的 `artifacts/film/opening.mp4` 和 `ending.mp4`，只改声音时可以跳过画面渲染。

```sh
python promo/sound.py
bash promo/export.sh
python promo/check.py
```
