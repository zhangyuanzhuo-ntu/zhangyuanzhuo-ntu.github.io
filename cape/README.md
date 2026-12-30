# CAPE DiffLocomotion 科研项目页

这是一个静态网页。完整解压后，双击 index.html 即可查看。所有媒体、字体及脚本随页面提供。网页首次打开播放首屏动画，向下滚动一次显示项目名，下一次滚动进入论文正文。也可以点击「Scroll to explore」或使用键盘的下方向键。

## 可视化编辑

在网页地址末尾添加 `?edit=1`，例如 `index.html?edit=1`。若网址已有 # 开头的章节标识，先删除这一部分。

1. 在下拉框选择「首屏与项目信息」或具体章节。可改标题、作者、论文地址和代码链接。论文地址为空时会自动隐藏该按钮。
2. 点击「更换素材」或「添加图片或视频」。同一章节放入多个素材时，会自动出现切换按钮。首屏视频建议使用 16∶9 横版 H.264 MP4。为保证手机端完整显示主体，建议主体居中。
3. 点击「预览」检查。点击右侧「编辑网页」继续编辑，可以新增、排序和删除章节。修改保存在当前标签页内，刷新页面会丢失未导出的修改。
4. 选择「下载完整网页 ZIP」。直接双击本地文件时，浏览器可能需要你选择原始网页文件夹，以读取未修改的静态资源。选择包含 index.html 的文件夹即可。也可以用下方本地服务器方式编辑。
5. 解压新 ZIP 并打开 index.html。下载或编辑均不会修改线上页面。发布时把解压出的全部文件按原有结构放到静态站点根目录或子目录。

## 直接改文件

- 页面文字、章节次序、作者、链接、视频或图片和引用均在 content.js 中。请保留每个章节唯一的英文 id。正文可用两个换行分段。
- 在 media 文件夹加入素材，修改对应的 src、type（video 或 image）、label 和 caption。更换视频时要同步改 poster 路径，或删掉该字段。
- 复制 sections 里的普通章节即可新增章节。将 media 设为空数组可显示纯文字。首屏素材和正文素材可以分别更换。
- 方法图取自 media/architecture.svg，步态时间轴与 media/intro.mp4 的一个周期配套。使用新文件名替换素材后，这些专属叠加效果自动隐藏。中文版编辑器选取本地文件后会使用新文件名。
- style.css 控制字体、页面配色和布局，app.js 负责交互，editor.js 与 editor.css 用于编辑器。

可在此目录执行 `python3 -m http.server 3000`，打开 `http://localhost:3000/?edit=1` 编辑。页面无需编译。将文件放在个人 GitHub Pages 仓库的 cape/ 文件夹即可保留原首页。若网址需要公开可见，请在发布前核实论文信息、视频中的实验表述与授权。

## 素材与说明

- 英文项目名和方法设定依据项目仓库 https://github.com/zhangyuanzhuo-ntu/CAPE-DiffLoco 。论文标题、作者顺序、摘要与引用信息依据项目页 Paper 所链接的十页稿。
- media/full.mp4 为原 CAPE.gif 的视频转码，保留原字幕和图表。草地、室外台阶、室内楼梯和斜坡片段均裁剪自该动图。原素材为 490×240、10 fps，剪辑后部分边缘被裁切。架构图和六组数据图展示独立的降阶模型实验。
- Failure cases 收录了 Go1 在室内楼梯滑退、在高草中向前翻倒及在金属楼梯上侧摔的三段实拍。草地视频自带半速回放。这些视频用于展示单次试验，不能据此计算失败率。网页内置的离线 ZIP 使用相同时长的压缩版视频。
- 首屏为原创三维步态示意动画，使用 Unitree Go1 几何模型、逆运动学和程序生成的地形。橙色落点与时序仅用于演示，不能作为策略性能数据。模型来源为 https://github.com/google-deepmind/mujoco_menagerie/tree/main/unitree_go1 ，授权说明见 media/Go1-LICENSE.txt。
- 交互参考 https://agentic-wam.github.io/ 。字体为 Source Serif 4、Inter，授权文件在 fonts/ 中。ZIP 打包使用 fflate，许可证见 fflate-LICENSE.txt。

## 研究数据

CAPE-DiffLoco.pdf 为十页英文论文《CAPE-DiffLoco: Extending Quadruped Locomotion to Diverse Terrains via Differentiable Simulation》。media/timing-logs.zip 收录降阶仿真 CSV 和局部梯度检查。media/seed_summary.csv 按种子汇总。延迟交互表使用 content.js 的 timingData，单位为毫秒。若替换实验结果，请同步重算各延迟的五种子均值。
