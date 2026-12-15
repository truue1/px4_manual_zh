# PX4 v1.17 中文手册编辑指南

想改几句话、加入自己的笔记，或把常用章节编成一本小册子，都可以从这里开始。只读手册时，从[七卷索引](README.md)选择 HTML 或 PDF。只改文字时，用支持 UTF-8 的编辑器打开 [docs/zh/](docs/zh/) 下的 Markdown 文件即可。重新生成整卷时再安装构建工具。

## 先找到要改的文件

打开 [scripts/volumes.js](scripts/volumes.js)，搜索目录中的章名。每条 `chapters` 记录左边是相对于 `docs/zh/` 的路径，右边是目录显示名。例如第一卷的“基本概念”对应 [docs/zh/getting_started/px4_basic_concepts.md](docs/zh/getting_started/px4_basic_concepts.md)。正文标题取自该文件的第一个 `#` 标题，改名时可以一起更新目录。

| 卷号 | 内容 | 可从这里开始 |
| --- | --- | --- |
| 1 | 入门、装配与基础配置 | [用户指南导读](docs/zh/index.md) |
| 2 | 多旋翼飞行模式与外部控制 | [飞行模式导读](docs/zh/flight_modes/index.md) |
| 3 | 固定翼、VTOL 与无人车模式 | [固定翼飞行模式](docs/zh/flight_modes_fw/index.md) |
| 4 | 多旋翼高级功能与控制整定 | [多旋翼配置](docs/zh/config_mc/index.md) |
| 5 | 固定翼与 VTOL 配置及整定 | [固定翼配置](docs/zh/config_fw/index.md) |
| 6 | 飞行作业、状态提示与日志分析 | [提示音](docs/zh/getting_started/tunes.md) |
| 7 | 整机与自主飞行开发套件 | [整机资料](docs/zh/complete_vehicles/index.md) |

`books/html/` 和 `books/pdf/` 里的成品由脚本生成，直接在成品上改的内容会在下次构建时丢失。修改正文用 `.md`，修改卷册编排用 `scripts/volumes.js`，修改版式用 [scripts/build_volume.js](scripts/build_volume.js)，修改 PDF 导出和校验用 [scripts/render_pdf.js](scripts/render_pdf.js)。

## 试着加一条笔记

在“基本概念”一章的段落之间插入下面的文字，前后各留一个空行。可以先在编辑器中预览文字，提示框、内嵌素材和跨章跳转以整卷 HTML 为准。

```markdown
## 我的阅读记录 {#my-reading-notes}

::: tip 个人笔记
下次从[硬件与部件概览](../hardware/drone_parts.md)继续阅读。
:::

[回到阅读记录](#my-reading-notes)
```

可以自由调整用词、详略和章节顺序。`info`、`tip`、`warning`、`danger` 和 `details` 都可用作提示框。建议标明哪些内容是个人经验或译注，保留原文警告的级别、适用条件和含义。

## 第一次生成手册

以下命令从本仓库根目录运行。示例使用 Node.js 22 和 npm。构建 HTML 需要依赖包及上游文档素材，生成 PDF 还需要 Chromium 和中文字体。宿主机已经克隆仓库时，在容器里编辑和构建无需安装 Git。

### 1. 准备对应版本的英文原文和素材

将 PX4-Autopilot 的 `v1.17.0` 源码放在本仓库旁边。已有源码可直接使用。没有 Git 时，下载并解压 [v1.17.0 源码压缩包](https://github.com/PX4/PX4-Autopilot/archive/refs/tags/v1.17.0.zip)。有 Git 时也可以运行以下命令。

```sh
git clone --depth 1 --branch v1.17.0 https://github.com/PX4/PX4-Autopilot.git ../PX4-Autopilot-1.17.0
```

将 `PX4_DOCS_DIR` 设为解压后包含 `en/` 和 `assets/` 的 `docs` 目录。使用容器时，先把这个目录挂载到容器内，再填写容器中可见的路径。下面两种终端写法选一种，在同一个终端中继续运行后续命令。

**Linux 或 macOS**

```sh
export PX4_DOCS_DIR="$(cd ../PX4-Autopilot-1.17.0/docs && pwd)"
export PX4_VOLUME=1
```

**Windows PowerShell**

```powershell
$env:PX4_DOCS_DIR = (Resolve-Path '..\PX4-Autopilot-1.17.0\docs').Path
$env:PX4_VOLUME = '1'
```

### 2. 安装依赖并预览 HTML

```sh
npm ci
node scripts/build_volume.js .local/preview/vol-1.html
```

打开 `.local/preview/vol-1.html`，搜索“我的阅读记录”，试点章内和跨章链接。每次修改 Markdown 或版式后，重新运行第二条命令并刷新浏览器即可。脚本会自动创建输出目录并覆盖同名文件。Git 会忽略 `.local/` 中的个人预览和会话存档。

### 3. 生成带目录页码的 PDF

安装中文字体，例如文泉驿正黑或 Noto Sans CJK SC。没有可用的 Chromium 时，运行项目依赖自带的安装命令。

```sh
node node_modules/playwright-core/cli.js install chromium
```

如果已经安装浏览器，也可以设置 `PX4_CHROMIUM` 指向可执行文件。Linux 示例为 `export PX4_CHROMIUM=/usr/bin/chromium`，PowerShell 示例为 `$env:PX4_CHROMIUM = 'C:\Program Files\Google\Chrome\Application\chrome.exe'`。按本机实际位置修改。

```sh
node scripts/render_pdf.js .local/preview/vol-1.html .local/preview/vol-1.pdf
```

这一步只读取指定的 HTML。若只想用现有 HTML 重新生成 PDF，可跳过下载上游素材和生成 HTML 的步骤，保留 `npm ci`、浏览器和字体准备步骤。脚本会两次排版，先取得章首页码，再填入 PDF 目录。磁盘上的 HTML 不会被回写。

### 4. 确认后更新正式成品

`npm run build` 会按 `PX4_VOLUME` **覆盖 `books/html/` 和 `books/pdf/` 中对应卷的成品**。默认是第一卷。预览其他卷时，同时修改卷号和预览文件名，文件名中的数字不会自动选择卷册。

```sh
PX4_VOLUME=5 npm run build
```

```powershell
$env:PX4_VOLUME = '5'
npm run build
```

如需更新现有七卷，在 Bash 中可以运行下面的循环。某卷失败时循环会停止。

```bash
for volume in 1 2 3 4 5 6 7; do
  PX4_VOLUME="$volume" npm run build || break
done
```

## 自选章节和版式

想保留原有七卷，同时生成一本阅读选集，可以在 `scripts/volumes.js` 的 `const volumes = {` 后加入下面的条目，再选择卷号 `8` 构建。若该编号已用，换一个空闲的正整数。章节路径省略 `docs/zh/` 前缀。

```js
8: {
  name: '个人选集', subtitle: '入门速读',
  sections: [[0, '从这里开始'], [2, '认识硬件']],
  chapters: [
    ['index.md', '导读'],
    ['getting_started/px4_basic_concepts.md', '基本概念'],
    ['hardware/drone_parts.md', '硬件与部件'],
  ],
},
```

- `chapters` 按数组顺序排版。`sections` 的数字从 0 开始，`[2, '认识硬件']` 表示在第三章前插入分组标题。增删或移动章节后同步调整这些数字。
- `name` 和 `subtitle` 参与生成文件名。给选集取独立的名字，避免覆盖其他卷。卷内不要重复列出同一路径，否则会生成重复的跳转目标。
- 多卷可以共享同一个源文件。想只改选集里的文字，可以另存一份再修改路径。构建器会按路径生成“查看英文原文”链接，纯自编章节或改名后的副本需要在 `scripts/build_volume.js` 里另行映射或省略该链接。
- 每个章节用一个 `#` 主标题，下面用 `##`、`###` 分级。当前导出器要求整卷目录放在一页内，章节过多时可缩短目录标题或拆分卷册。

在 `scripts/build_volume.js` 的 `<style>` 中，`html` 控制字体，`body` 控制字号和行距，`@page` 控制纸张及页边距。`@media screen` 和 `@media print` 分别控制屏幕和打印。只想让“基本概念”一章的图片在 PDF 中小一些，可以在现有 `@media print` 内加入以下规则。

```css
#doc-getting_started-px4_basic_concepts img {
  max-height: 85mm;
}
```

章节选择器可在生成的 HTML 中搜索 `<article class="chapter"` 获取。字体、纸张或通用样式变化可能影响所有卷的分页。封面日期也写在 `scripts/build_volume.js` 的封面模板中，发布时可按需更新。

## 链接和素材怎么写

- **章内跳转**　用 `## 我的标题 {#stable-id}` 和 `[跳转](#stable-id)` 配对。改译文标题时保留已有英文锚点，便于其他章节继续引用。
- **跨章跳转**　按当前 Markdown 文件的位置写相对路径，例如从 `getting_started/` 写 `[固件](../config/firmware.md)`。同卷目标会转为内部跳转，卷外目标会指向 PX4 v1.17 英文网站。重新分卷后复查这些链接。
- **外部资料**　网页和视频使用完整的 `https://` 链接，邮件使用 `mailto:`。参数链接保留原始参数名及大小写，例如 `[参数表](../advanced_config/parameter_reference.md)` 适用于一级子目录中的章节。
- **图片**　按上游 `docs/en/` 中同路径的英文文件计算相对路径。例如 `getting_started/px4_basic_concepts.md` 中的 `![QGC 主界面](../../assets/concepts/qgc_fly_view.png)` 读取 `$PX4_DOCS_DIR/assets/concepts/qgc_fly_view.png`。脚本会内嵌 PNG、JPEG、SVG、WebP 和 GIF，PDF 使用 GIF 最后一帧。
- **个人图片**　可将图片放入 `$PX4_DOCS_DIR/assets/personal/`，再按上面的相对路径引用。这个目录在仓库外。要让其他人复现，需把自有图片一并分发，并说明应复制到哪个目录。
- **图标和提示音**　独占一行的 `{{mode-icons}}` 从上游同路径英文页面读取图标。`{{tune:1_startup_tone:startup-tone}}` 从 `assets/tunes/` 读取 MP3，HTML 可播放，PDF 保留在线试听链接。可参考 [提示音章节](docs/zh/getting_started/tunes.md)。
- **公式**　当前构建器支持原生 HTML，可写 `<div class="formula">面积 = 长 × 宽</div>`，上下标可用 `<sup>`、`<sub>`。没有配置 LaTeX 渲染器。

## 译文和协作习惯

沿用本项目译风时，从 [PX4 v1.17 英文指南](https://docs.px4.io/v1.17/en/) 或本地 `docs/en/` 独立翻译。保留参数名、单位、命令、代码和软件界面英文标签。遇到原文与同版本源码或参数表不一致的地方，用译注说明差异和核对依据。个人版可以维护自己的术语表。

| 原文 | 本项目常用译法 |
| --- | --- |
| Arm / Disarm | 解锁 / 上锁 |
| Failsafe / Geofence | 失效保护 / 电子围栏 |
| Home / Rally Point | 返航点 / 集结点 |
| Position / Altitude / Stabilized | 位置模式 / 高度模式 / 自稳模式 |
| Companion Computer | 伴随计算机 |
| Tuning / Trim | 整定 / 配平 |
| Forward / Back Transition | 前转换 / 后转换 |

上游文档的许可说明见源码中的 `docs/LICENSE` 和 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。分享改编版时保留 PX4 项目及贡献者署名、来源和许可链接，注明翻译、删节或增补内容。另加的第三方素材请核对各自的授权说明。

**交给 AI 助手时**，可以直接说明卷号、改动范围、风格和期望输出。例如“把第一卷的基本概念改成问答形式，保留原图、警告和锚点，只输出预览 PDF”。助手应先核对卷册和已有改动，按用户偏好编辑源文件，保留其他人的工作。完成后说明改了哪些文件、验证了哪些输出和哪些部分尚未检查。

## 检查和排错

PDF 脚本会检查图片解码、重复锚点、内部目标、目录覆盖范围、书签数量、链接保留情况和两次排版的章首页码。它不会确认外部网站能否访问。发布前抽查目录、修改过的页面及其前后页，留意中文缺字、标题落在页尾、表格溢出、图片裁切和多余空白。

| 现象 | 优先检查 |
| --- | --- |
| 找不到 `/tmp/px4-docs-path` | 当前终端没有设置 `PX4_DOCS_DIR`。按上面的步骤指定本机 `docs` 目录。 |
| `Cannot find module` | 在包含 `package-lock.json` 的仓库根目录执行 `npm ci`。 |
| `Unknown volume` 或 `Missing translations` | 检查卷号、`chapters` 路径和文件名大小写。 |
| `Unsupported image` 或找不到素材 | 检查路径能否解析到上游 `docs/assets/`，以及图片扩展名和源码版本。 |
| `Set PX4_CHROMIUM` | 安装 Chromium 或指定实际可执行文件路径。 |
| `Missing target` 或 `Duplicate HTML destination` | 对照目标标题的 `{#id}`，检查重复章节及重复锚点。 |
| `TOC must fit on one page` | 检查目录换行、字体和分组数，必要时调整 `.entry`、`.group` 或拆卷。 |

使用 Git 时可在提交前运行 `git status --short` 和 `git diff -- '*.md' '*.js'`，单独核对新增文件和生成物。仓库已忽略 `node_modules/` 和 `.local/`，需要随仓库分发的文件请放在这些目录以外。容器内没有 Git 时可以在宿主机执行这些检查。
