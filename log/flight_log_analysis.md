# 飞行日志分析方法与工具

本章介绍分析 PX4 飞行日志的常用步骤和工具。各工具的详细用法见相应链接。

::: info
如何下载日志、报告飞行问题以及与开发团队讨论，参阅[下载日志与报告飞行问题](../getting_started/flight_reporting.md)。
:::

## 按顺序排查问题 {#structured-analysis}

分析日志前，先弄清这次飞行的背景，以及日志实际覆盖了哪些阶段。

1. **检查记录是否完整。** 如果发生故障，日志是否记录了坠落过程，还是在飞行器仍在空中时就已中断？
2. **检查控制器的跟踪情况。** 各控制器能否跟上设定值？最直观的做法是先将横滚、俯仰角速度与对应的角速度设定值叠加比较。
3. **检查传感器数据。** 测量值是否合理？是否存在强烈振动？加速度峰峰值超过 2～3 m/s² 时，可初步认为振动较强。
4. **报告共性问题。** 若根本原因并非这架飞行器特有，请在 [PX4 问题跟踪系统](https://github.com/PX4/PX4-Autopilot/issues/new)中报告，并附上日志链接。有视频时也请一并附上。

## 排查供电故障 {#ruling-out-power-failures}

日志在飞行途中突然结束，主要有两种可能。一种是供电中断，另一种是操作系统发生硬故障（Hard Fault）。

采用 [STM32 系列微控制器](https://www.st.com/en/microcontrollers-microprocessors/stm32-32-bit-arm-cortex-mcus.html)的飞控会在 SD 卡中记录硬故障。若日志突然中断，请检查 SD 卡根目录是否有 `fault_日期.log` 形式的文件，例如 `fault_2017_04_03_00_26_05.log`。

## 分析工具 {#analysis-tools}

### Flight Review 在线工具 {#flight-review-online-tool}

[Flight Review](https://logs.px4.io/) 接替了早期的 Log Muncher，配合 [ULog 日志格式](../dev_log/ulog_file_format.md)使用。它适合直接在浏览器中检查飞行情况。

- 通过网页上传日志，为每次飞行生成可分享的分析报告。
- 用 [upload_log.py](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/Tools/upload_log.py) 脚本批量上传日志。
- 通过交互式图表查看各阶段的数据。

![Flight Review 分析页中的交互图表](../../assets/flight_log_analysis/flight_review/flight-review-example.png)

入门说明见[使用 Flight Review 分析飞行日志](flight_review.md)。

### PlotJuggler {#plotjuggler}

[PlotJuggler](https://github.com/facontidavide/PlotJuggler) 是显示和分析时间序列的桌面应用，从 2.1.4 版起支持 `.ulg` 文件。[Flight Review](#flight-review-online-tool) 选取其中一部分数据生成常用图表，PlotJuggler 则可以查看日志中记录的全部 uORB 主题及其字段，便于深入分析。

- 将所需字段拖放到图表上即可绘图。
- 可把数据分布到多个图表、标签页或窗口中。
- 调整好图表后，可将布局保存为 **Layout** 文件，日后反复加载。
- 可在应用中自定义数据变换，直接处理记录值。

在 [GitHub 项目页](https://github.com/facontidavide/PlotJuggler)可以找到源码和下载入口。

![PlotJuggler 的多图表布局](../../assets/flight_log_analysis/plot_juggler/plotjuggler_example_view.png)

操作示例见[使用 PlotJuggler 分析日志](plotjuggler_log_analysis.md)。

### pyulog {#pyulog}

[pyulog](https://github.com/PX4/pyulog) 是解析 ULog 文件的 Python 软件包，也是多种日志分析和可视化工具使用的基础库。它随附的命令行程序可提取和显示日志内容，或将数据转换为其他格式。

| 命令 | 功能 |
| --- | --- |
| `ulog_info` | 显示 ULog 文件的基本信息和主题统计。 |
| `ulog_messages` | 显示日志中记录的消息。 |
| `ulog_params` | 提取参数。 |
| `ulog2csv` | 将日志转换为一个或多个 CSV 文件。 |
| `ulog2kml` | 将日志转换为一个或多个 KML 文件。 |

安装 Python 和这些脚本后，可以从命令行直接调用。所有脚本都支持用 `-h` 查看帮助。以下是 `ulog_info` 的帮助输出。

```sh
$ ulog_info -h
usage: ulog_info [-h] [-v] file.ulg

Display information from an ULog file

positional arguments:
  file.ulg       ULog input file

optional arguments:
  -h, --help     show this help message and exit
  -v, --verbose  Verbose output
```

下面的示例列出日志起始时间和时长、记录中断统计、系统和固件信息，以及每个主题的实例编号、单条消息大小、数据点数量和总字节数。

```sh
$ ulog_info sample.ulg
Logging start time: 0:01:52, duration: 0:01:08
Dropouts: count: 4, total duration: 0.1 s, max: 62 ms, mean: 29 ms
Info Messages:
 sys_name: PX4
 time_ref_utc: 0
 ver_hw: AUAV_X21
 ver_sw: fd483321a5cf50ead91164356d15aa474643aa73

Name (multi id, message size in bytes)    number of data points, total bytes
 actuator_controls_0 (0, 48)                 3269     156912
 actuator_outputs (0, 76)                    1311      99636
 commander_state (0, 9)                       678       6102
 control_state (0, 122)                      3268     398696
 cpuload (0, 16)                               69       1104
 ekf2_innovations (0, 140)                   3271     457940
 estimator_status (0, 309)                   1311     405099
 sensor_combined (0, 72)                    17070    1229040
 sensor_preflight (0, 16)                   17072     273152
 telemetry_status (0, 36)                      70       2520
 vehicle_attitude (0, 36)                    6461     232596
 vehicle_attitude_setpoint (0, 55)           3272     179960
 vehicle_local_position (0, 123)              678      83394
 vehicle_rates_setpoint (0, 24)              6448     154752
 vehicle_status (0, 45)                       294      13230
```

### FlightPlot {#flightplot}

[FlightPlot](https://github.com/PX4/FlightPlot) 是用 Java 编写的跨平台桌面日志分析工具。[下载页](https://github.com/PX4/FlightPlot/releases)提供 Linux、macOS 和 Windows 版本。图形界面无需编程即可使用，支持 `.ulg`、`.px4log`、`.bin` 等新旧 PX4 日志格式，也可将图表保存为图片。

![FlightPlot 绘制的日志曲线](../../assets/flight_log_analysis/flightplot_0.2.16.png)

### PX4Tools {#px4tools}

[PX4Tools](https://github.com/dronecrew/px4tools) 是用 Python 编写的 PX4 日志分析工具箱。英文指南建议通过 [Anaconda 3](https://conda.io/docs/index.html) 安装，具体步骤见 [PX4Tools 项目页](https://github.com/dronecrew/px4tools)。

- 跨平台运行，原文列出 Anaconda 2 和 Anaconda 3 两种环境。
- 可以用 IPython 或 Jupyter 笔记本分享分析过程。其他人能直接在 GitHub 查看笔记本，例如 [15-09-30 Kabir Log.ipynb](https://github.com/jgoppert/lpe-analysis/blob/master/15-09-30%20Kabir%20Log.ipynb)。
- 支持高级绘图，便于细查飞行数据。

![使用 PX4Tools 分析日志](../../assets/flight_log_analysis/px4tools.png)

### MAVGCL {#mavgcl}

[MAVGCL](https://github.com/ecmnet/MAVGCL) 可以在飞行中实时分析 PX4 数据，也可离线读取下载的 ULog 文件。它用 Java 编写，英文指南已在 macOS 和 Ubuntu 上验证可运行。

- 通过 MAVLink 消息或经 MAVLink 传输的 ULog 数据实时采集，采样间隔为 50 ms，滚动显示间隔为 100 ms。
- 在时间曲线上标注 MAVLink 和 ULog 消息。参数变更标注仅支持 MAVLink。
- 选取关键指标进行 XY 分析，从机载视角或观察者视角查看三维场景。
- 用 MAVLink 检查器查看原始消息。
- 离线导入 PX4Log 或 ULog 文件中的关键指标，也可以通过 Wi-Fi 读取设备上最近一次日志。

![MAVGCL 时间序列分析界面](../../assets/flight_log_analysis/mavgcl/time_series.png)

### Data Comets {#data-comets}

[Data Comets](https://github.com/dsaffo/DataComets) 是交互式 PX4 日志分析工具。它能把飞行数据映射到航迹上，还能按时间筛选、框选数据，联动查看相应航段。

英文指南建议小于 32 MB 的日志使用在线版。分析较长航程的日志时，可以在本地运行该工具。

![Data Comets 的航迹与时间序列联动分析](../../assets/flight_log_analysis/data_comets/data_comets_overview.gif)
