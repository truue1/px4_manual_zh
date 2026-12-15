# 使用 PlotJuggler 分析日志

[PlotJuggler](https://github.com/facontidavide/PlotJuggler) 适合开发人员深入分析 ULog 日志。它能列出并绘制日志中记录的所有 uORB 主题，还允许自定义函数变换数据，例如将四元数转换成横滚角、俯仰角和偏航角。

## 安装 {#installation}

从 [PlotJuggler 发布页](https://github.com/facontidavide/PlotJuggler/releases)下载适合操作系统的版本。

### Windows 版本说明 {#notes-on-windows-distribution}

如果下载的 Windows 版本无法运行，英文指南给出的备用方案是 [v2.8.4](https://github.com/facontidavide/PlotJuggler/releases/tag/2.8.4)。该版本曾在 Windows 上验证可用。

### Linux 的 AppImage 说明 {#notes-on-appimage-for-linux-distributions}

如果下载的 AppImage 无法打开，先检查该文件是否有执行权限。可在终端运行以下命令，把引号内的路径替换为实际文件路径。

```sh
chmod u+x "/path/to/PlotJuggler.AppImage"
```

::: info 译注
英文原文使用 `chmod 777`，会同时赋予所有用户写入权限。这里仅为文件所有者添加所需的执行权限。
:::

## 基本操作 {#general-usage}

最常用的操作有两个。先在时间序列列表中搜索记录的 uORB 主题，再把所需字段拖到绘图区。下图标出了搜索框和拖放位置。后续各节的操作动图可以在配套离线 HTML 中查看。

![在时间序列列表中查找主题并拖入绘图区](../../assets/flight_log_analysis/plot_juggler/plotjuggler_timeseries_search_and_drop.svg)

### 水平或垂直拆分绘图区 {#splitting-horizontally-vertically-multi-panel}

绘图区可以沿水平或垂直方向拆分，从而同时显示多个图表。移动底部的时间游标时，各面板上的时间标记会同步移动。

![拆分面板并拖入多个时间序列的示例](../../assets/flight_log_analysis/plot_juggler/plotjuggler_dragdrop_multipanel.gif)

示例中先把屏幕分成三部分，分别绘制 `vehicle_local_position` 主题中的加速度估计值 `ax`、`ay`、`az`。随后在右侧面板下方加入垂直速度估计值 `vz`，最后在中间面板下方加入 `battery_status` 主题中的电池电流 `current_a`。

沿时间轴对照这些曲线，可以看出每次飞行器开始运动时，电池电流都会增大，加速度和速度也随之变化。各个图表共用同一条时间轴，因此能在同一时刻比较不同信号。单独一张图难以解释的现象，放在一起就容易看清发生顺序和可能的原因。

### 绘制二维数据 {#displaying-data-in-2d}

要绘制 XY 平面上的散点图，按住 `Ctrl` 依次选择两个字段，例如 `vehicle_local_position` 中的 `x` 和 `y`。按住**鼠标右键**将选中的字段拖到绘图区，让两个字段分别作为横坐标和纵坐标。

![将本地位置的 x、y 分量拖入 XY 平面](../../assets/flight_log_analysis/plot_juggler/plotjuggler_2d_graph.gif)

示例左侧显示本地坐标系中的二维位置估计轨迹，右侧显示速度估计分量 `vx` 和 `vy`，右下方的拆分面板显示垂直速度 `vz`。从图中能直接看出位置与速度的关系。飞行器沿 X 轴方向运动时，`vx` 增大。转向 Y 轴方向时，`vy` 也开始变化。

### 回放数据 {#using-the-play-button}

点击 **Play** 按实际时间回放记录，也可以在右下角调整播放倍速。下图展示了回放时位置轨迹与速度曲线之间的对应关系。

![回放位置和速度数据，观察游标同步移动](../../assets/flight_log_analysis/plot_juggler/plotjuggler_2d_graph_pos_vel_analysis.gif)

::: info
可以下载这次无人船试验的 [ULog 日志](https://github.com/PX4/PX4-Autopilot/raw/v1.17.0/docs/assets/flight_log_analysis/plot_juggler/sample_log_boat_testing_2022-7-28-13-31-16.ulg)和[分析布局文件](https://raw.githubusercontent.com/PX4/PX4-Autopilot/v1.17.0/docs/assets/flight_log_analysis/plot_juggler/sample_log_boat_testing_layout.xml)，自行复现上述分析。
:::

### 布局模板 {#layout-templates}

PX4 开发者分享了多种 PlotJuggler 布局，可用于多旋翼整定、VTOL 整定、无人船调试等场景。[多面板示例](#splitting-horizontally-vertically-multi-panel)使用的是 [Sample View 布局模板](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/docs/assets/flight_log_analysis/plot_juggler/plotjuggler_sample_view.xml)。

## 进阶操作 {#advanced-usage}

### 用 Lua 脚本创建自定义时间序列 {#creating-custom-time-series-using-lua-script}

PlotJuggler 可以通过 Lua 脚本处理和显示数据。例如，对曲线积分、计算两条曲线的均值，或去除固定偏置。

#### 将姿态四元数转换为横滚角、俯仰角或偏航角 {#calculating-roll-pitch-yaw-from-quaternion}

PX4 将姿态估计值以四元数的形式记录在 `vehicle_attitude` 主题的浮点数组 `q[4]` 中。从四个分量的数值很难直接看出横滚角等姿态信息，需要用三角函数进行变换。以下以计算横滚角为例。

![用 Lua 函数将四元数转换为横滚角](../../assets/flight_log_analysis/plot_juggler/plotjuggler_quaternion_to_roll_lua_script.png)

1. 在左侧 **Timeseries List** 面板中搜索 `vehicle_attitude`。
2. 先点击 `q.00`，再按住 `Shift` 点击 `q.03`。确认 `q.00`、`q.01`、`q.02`、`q.03` 四个分量均已选中。
3. 点击左下方 **Custom Series** 区域的 `+`，新建时间序列。
4. 再次选择四个四元数分量，拖到左上角的 **Input timeseries + Additional source timeseries** 标签页中。
5. 双击 **Function Library** 中的 `quat_to_roll`。上方应出现预览曲线。
6. 在右上角文本框中给曲线命名，例如 `roll`。
7. 点击 **Create New Timeseries**。新曲线应出现在 **Custom Series** 列表中。

下图是 PlotJuggler 3.5.0 的显示效果。自定义序列 `Roll` 与其他时间序列一起显示，右侧保留了不便直接解读的原始四元数，方便对照。

![自定义横滚角曲线与右侧四元数原始分量的对比](../../assets/flight_log_analysis/plot_juggler/plotjuggler_quaternion_roll_plotted.png)

`quat_to_roll` 函数的原始代码如下。

```lua
w = value
x = v1
y = v2
z = v3

dcm21 = 2 * (w * x + y * z)
dcm22 = w*w - x*x - y*y + z*z

roll = math.atan(dcm21, dcm22)

return roll
```
