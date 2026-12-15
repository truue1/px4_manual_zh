# PX4 用户指南导读

PX4 是一套面向多种无人驾驶载具的开源自动驾驶系统。来自工业界和学术界的开发者与世界各地的社区成员共同维护这套系统。它既可用于竞速无人机、货运无人机，也可用于地面车辆和水下航行器。

[版本发布记录](https://github.com/PX4/PX4-Autopilot/releases)　[社区论坛](https://discuss.px4.io/)　[Discord 社区](https://discord.gg/dronecode)

## 从哪里开始？

建议所有读者先读[基本概念](getting_started/px4_basic_concepts.md)，了解 PX4 飞控栈提供的飞行模式和安全功能，以及飞控、机型、遥测和遥控系统等硬件。接下来可以根据自己的目标选择阅读顺序。

### 选购或组装飞行器

在[多旋翼](frames_multicopter/index.md)、[垂直起降飞行器（VTOL）](frames_vtol/index.md)和[固定翼飞机](frames_plane/index.md)各节中，都可以找到以下几类资料。这里以多旋翼为例。

- [整机](complete_vehicles_mc/index.md)列出了已经组装好、开箱即可准备飞行的机型（RTF）。
- [套件](frames_multicopter/kits.md)提供配套选好的零部件，需要自行组装。
- [自行选件装机](frames_multicopter/diy_builds.md)展示了分别采购零部件后组装飞行器的实例。

整机和套件通常已包含电池和遥控系统以外的大部分必需部件。套件一般比较便宜，装配难度也不高，适合用来熟悉飞行器的结构。除了[通用装配说明](assembly/index.md)，大多数套件还附有专门的操作指南。

如果没有合适的套件或整机，也可以自行设计和装配，这需要更多经验。可先查看[支持的机架](airframes/index.md)，了解有哪些设计可供参考。选定飞行器后，还要配置系统并校准传感器。各机型都有专门的说明，例如[多旋翼配置与调参](config_mc/index.md)。

### 添加相机、载荷或其他部件

[载荷](payloads/index.md)一节介绍如何安装相机、如何为包裹投送配置 PX4。若要改装已有机型或增添部件，建议从[硬件选型与设置](hardware/drone_parts.md)读起。该节既有硬件概览，也提供具体产品的配置说明。

### 准备飞行

起飞前请先阅读[运行与操作](config/operations.md)，了解各机架通用的操作方式，并完成[安全设置](config/safety_intro.md)。各机型的基本飞行方法见对应章节，例如[多旋翼基本飞行](flying/basic_flying_mc.md)。

### 适配新飞控或扩展 PX4

[开发指南](development/development.md)介绍如何适配新的机架和载具类型、修改飞行算法、添加模式、集成硬件、从飞控外部与 PX4 通信，以及如何参与项目开发。

## 获取帮助与报告问题

在[技术支持](contribute/support.md)中，你可以找到[论坛与聊天频道](contribute/support.md#forums-and-chat)、[问题诊断方法](contribute/support.md#diagnosing-problems)、[缺陷报告流程](contribute/support.md#issue-bug-reporting)和[每周开发者会议](contribute/support.md#weekly-dev-call)的说明。

有些问题源于飞行器配置。遇到问题时，先到[支持论坛](contribute/support.md#forums-and-chat)说明情况。如果开发团队建议提交代码缺陷报告，再到 [GitHub Issues](https://github.com/PX4/PX4-Autopilot/issues) 提交。请尽量附上[飞行日志](getting_started/flight_reporting.md)和模板要求的其他信息。

## 参与项目与翻译

欢迎参与[代码开发](contribute/index.md)、[文档编写](contribute/docs.md)和[翻译](contribute/translation.md)。网站右上角的语言菜单可切换不同语种的指南。

![网站语言选择菜单](../assets/vuepress/language_selector.png)

## 社区活动与项目治理

Dronecode 日历列出了面向用户和开发者的社区活动。默认时区为欧洲中部时间（CET）。点击相应时区即可查看或添加日历。

- [瑞士苏黎世](https://calendar.google.com/calendar/embed?src=linuxfoundation.org_g21tvam24m7pm7jhev01bvlqh8%40group.calendar.google.com&ctz=Europe%2FZurich)
- [北美太平洋时间（蒂华纳）](https://calendar.google.com/calendar/embed?src=linuxfoundation.org_g21tvam24m7pm7jhev01bvlqh8%40group.calendar.google.com&ctz=America%2FTijuana)
- [澳大利亚墨尔本、悉尼、霍巴特](https://calendar.google.com/calendar/embed?src=linuxfoundation.org_g21tvam24m7pm7jhev01bvlqh8%40group.calendar.google.com&ctz=Australia%2FSydney)

PX4 飞控栈由 [Dronecode 项目](https://dronecode.org/)负责治理。另见 [Linux 基金会项目](https://www.linuxfoundation.org/projects)。

## 来源与许可

PX4 代码按照 [BSD 三条款许可](https://opensource.org/license/BSD-3-Clause)授权使用和修改。英文用户指南由 PX4 项目及贡献者编写，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。详见[许可说明](contribute/licenses.md)。

原指南中的定位图标由 [Smashicons](https://www.flaticon.com/authors/smashicons) 设计，自动模式图标由 [Freepik](https://www.freepik.com) 设计，均来自 [Flaticon](https://www.flaticon.com/)，按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 单独授权。

本卷依据 [PX4 v1.17 英文指南](https://docs.px4.io/v1.17/en/)独立翻译和编排，选取入门、装配、配置、安全与首飞相关章节。保留原图、界面名称和参数标识，视频、日历和仿真器改为在线链接。遇到英文正文与同版参数表不一致的地方，译文标明校订依据。实际界面和默认值可能因固件、机型和地面站版本有所不同。
