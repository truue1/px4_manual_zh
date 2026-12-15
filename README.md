# PX4 v1.17 中文用户指南

目前已整理七卷，共 126 章。下载或克隆仓库后，直接打开 PDF 阅读或打印，打开 HTML 可查看动图和播放内嵌提示音。卷外链接和在线视频需要联网。

| 卷册 | 主题 | PDF | 离线 HTML |
| --- | --- | --- | --- |
| 第一卷 | 入门、装配与基础配置 | [PDF](books/pdf/PX4_v1.17用户指南_第一卷_入门装配与基础配置.pdf) | [HTML](books/html/第一卷-入门装配与基础配置.html) |
| 第二卷 | 多旋翼飞行模式与外部控制 | [PDF](books/pdf/PX4_v1.17用户指南_第二卷_多旋翼飞行模式与外部控制.pdf) | [HTML](books/html/第二卷-多旋翼飞行模式与外部控制.html) |
| 第三卷 | 固定翼、VTOL 与无人车模式 | [PDF](books/pdf/PX4_v1.17用户指南_第三卷_固定翼VTOL与无人车模式.pdf) | [HTML](books/html/第三卷-固定翼VTOL与无人车模式.html) |
| 第四卷 | 多旋翼高级功能与控制整定 | [PDF](books/pdf/PX4_v1.17用户指南_第四卷_多旋翼高级功能与控制整定.pdf) | [HTML](books/html/第四卷-多旋翼高级功能与控制整定.html) |
| 第五卷 | 固定翼与 VTOL 配置及整定 | [PDF](books/pdf/PX4_v1.17用户指南_第五卷_固定翼与VTOL配置及整定.pdf) | [HTML](books/html/第五卷-固定翼与VTOL配置及整定.html) |
| 第六卷 | 飞行作业、状态提示与日志分析 | [PDF](books/pdf/PX4_v1.17用户指南_第六卷_飞行作业状态提示与日志分析.pdf) | [HTML](books/html/第六卷-飞行作业状态提示与日志分析.html) |
| 第七卷 | 整机与自主飞行开发套件 | [PDF](books/pdf/PX4_v1.17用户指南_第七卷_整机与自主飞行开发套件.pdf) | [HTML](books/html/第七卷-整机与自主飞行开发套件.html) |

## 编辑和构建

从[编辑指南](agent.md)开始，按需修改译文、添加笔记、调整排版或自选章节。完整构建命令仍为 `npm run build`，通过 `PX4_VOLUME` 选择卷号，默认生成第一卷。

| 路径 | 用途 |
| --- | --- |
| [docs/zh/](docs/zh/) | 中文 Markdown 源稿，按上游主题组织，从[导读](docs/zh/index.md)开始 |
| [scripts/volumes.js](scripts/volumes.js) | 卷名、章节顺序、目录分组及输入输出路径 |
| [scripts/build_volume.js](scripts/build_volume.js) | 生成 HTML，处理样式、插图和链接 |
| [scripts/render_pdf.js](scripts/render_pdf.js) | 生成 PDF，检查目录、书签和链接 |
| [books/html/](books/html/) 和 [books/pdf/](books/pdf/) | 随仓库分发的手册成品 |
| `.local/` | 本机的预览文件和会话存档，由 Git 忽略 |

本项目根据 PX4 项目及贡献者的 [v1.17 英文指南](https://docs.px4.io/v1.17/en/)翻译、分卷和排版。上游文档采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。
