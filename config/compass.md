# 罗盘校准

此流程用于校准和配置所有[磁力计](../gps_compass/index.md)。QGroundControl 会引导你将飞行器摆放到指定姿态，并绕指定轴旋转飞行器。

::: info
校准时还会自动检测外置磁力计的朝向（[默认启用](../advanced_config/parameter_reference.md#SENS_MAG_AUTOROT)）。如果[罗盘](../assembly/mount_gps_compass.md#compass-orientation)以非标准角度安装，则必须在校准前[手动设置罗盘朝向](../config/flight_controller_orientation.md#setting-the-compass-orientation)。
:::

<a id="overview"></a>

## 概述

首次配置飞行器时需要校准罗盘。如果飞行器曾暴露在很强的磁场中，或工作区域的磁性特征异常，也可能需要重新校准。

:::tip
罗盘校准不佳的迹象包括：多旋翼悬停时绕圈、出现“马桶效应”（绕圈半径逐渐增大/螺旋外飞，通常高度不变，可能导致飞行器飞离），或尝试直线飞行时偏离航线。QGroundControl 也可能提示 `mag sensors inconsistent`（磁传感器不一致）。
:::

校准过程会校准所有罗盘，并自动检测外置罗盘的朝向。如果存在外置磁力计，PX4 随后会禁用内置磁力计（内置磁力计主要用于自动检测外置磁力计的旋转朝向）。

有以下几种罗盘校准方式：

1. [完整校准](#complete-calibration)：首次将飞控安装到机架上后，或飞行器配置发生重大改变后，必须执行此校准。该校准通过估算每个轴的偏移量和比例因子，补偿硬铁和软铁效应。
1. [部分（快速）校准](#partial-quick-calibration)：可在飞行前准备过程中定期执行，例如更换载荷后，或罗盘指示看起来不准确时。此类校准只估算偏移量，用于补偿硬铁效应。
1. [大型飞行器校准](#large-vehicle-calibration)：当飞行器过大或过重，无法执行完整校准时使用。此类校准只估算偏移量，用于补偿硬铁效应。

<a id="performing-the-calibration"></a>

## 执行校准

<a id="preconditions"></a>

### 前置条件

开始校准前：

1. 选择远离大型金属物体和磁场的位置。
   :::tip
   金属并不总是显而易见！不要在办公桌上校准（桌子里往往有金属横梁），也不要在车辆旁校准。如果站在钢筋分布不均的混凝土板上，校准也可能受影响。
   :::
1. 尽可能使用遥测电台连接，而不是 USB。USB 可能造成明显的磁干扰。
1. 如果使用外置罗盘（或集成 GPS/罗盘模块），请确保其[安装位置](../assembly/mount_gps_compass.md)尽可能远离其他电子设备，以减少磁干扰，并采用受支持的朝向。

<a id="complete-calibration"></a>

### 完整校准

校准步骤如下：

1. 启动 QGroundControl 并连接飞行器。
1. 选择侧栏中的 **“Q”图标 > Vehicle Setup（飞行器设置）> Sensors（传感器）**，打开传感器设置页面。
1. 点击 **Compass（罗盘）**传感器按钮。

   ![选择 PX4 罗盘校准](../../assets/qgc/setup/sensor/sensor_compass_select_px4.png)

   ::: info
   应先设置[飞控朝向](../config/flight_controller_orientation.md)。如果尚未设置，也可以在此处设置。
   :::

1. 点击 **OK** 开始校准。
1. 将飞行器摆到任意一个红色（未完成）姿态并保持静止。界面提示后（对应姿态图标变为黄色），按指定轴向一个或两个方向旋转飞行器。当前姿态校准完成后，屏幕上的对应图标会变为绿色。

   ![PX4 罗盘校准步骤](../../assets/qgc/setup/sensor/sensor_compass_calibrate_px4.png)

1. 对所有飞行器姿态重复此过程。

所有姿态校准完成后，QGroundControl 会显示 **Calibration complete（校准完成）**（所有姿态图示均变为绿色，进度条也会填满）。随后可以继续校准下一个传感器。

<a id="partial-quick-calibration"></a>

### 部分“快速”校准

这种校准与手机上常见的“画 8 字”罗盘校准类似：

1. 将飞行器拿在身前，围绕所有轴随意做一些不完整的旋转。通常，每个方向摆动约 30°、往复 2～3 次就足够。
1. 等待航向估计稳定，并确认罗盘方位盘指向正确方向（可能需要几秒钟）。

注意事项：

- 无需手动开始或停止校准。飞行器处于上锁状态时，校准算法持续运行。
- 校准结果立即生效，无需重启。校准后，飞行器须经历一次解锁、再上锁的过程，结果才会写入校准参数。在此之前关机，校准结果会丢失。
- 第 1 步中部分旋转的幅度和速度会影响校准质量。通常按上述建议操作即可。

<a id="large-vehicle-calibration"></a>

### 大型飞行器校准

<Badge type="tip" text="PX4 v1.15" />

此校准过程利用飞行器朝向和位置的外部信息，以及世界磁场模型（WMM），来校准硬铁偏置。

1. 确保 GNSS 已定位。系统需要据此从 WMM 表中查找预期地球磁场。
1. 将飞行器对准**真北**。为了获得最佳效果，应尽可能准确。
1. 打开 [QGroundControl MAVLink 控制台](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/analyze_view/mavlink_console.html)，并发送以下命令：

   ```sh
   commander calibrate mag quick
   ```

注意事项：

- 此方法专为无法或不便进行完整旋转校准的飞行器设计。如果可以完整旋转飞行器，请改用[完整校准](#complete-calibration)。
- 飞行器无需精确调平；系统会利用倾斜估计自动补偿。
- 也可以使用 MAVLink 命令 [MAV_CMD_FIXED_MAG_CAL_YAW](https://mavlink.io/en/messages/common.html#MAV_CMD_FIXED_MAG_CAL_YAW)触发此校准。

<a id="verification"></a>

## 验证

校准完成后，检查航向指示器和地图上的箭头是否稳定，并在转动飞行器（例如分别指向各个基本方位）时与飞行器朝向一致。

<a id="additional-calibrationconfiguration"></a>

## 其他校准/配置

上述流程会自动检测所有可用磁力计、[设置默认旋转朝向](../advanced_config/parameter_reference.md#SENS_MAG_AUTOROT)、执行校准并设定优先级。如果存在外置磁力计，内置磁力计会被禁用。

一般不需要进一步配置罗盘。

<a id="enabledisable-a-compass"></a>

### 启用/禁用罗盘

虽然通常**无需**进一步配置，但开发者可以通过罗盘参数启用或禁用罗盘，例如用于测试。相关参数前缀为 [`CAL_MAGx_`](../advanced_config/parameter_reference.md#CAL_MAG0_ID)（其中 `x=0-3`）：

- [CAL_MAGn_ROT](../advanced_config/parameter_reference.md#CAL_MAG0_ROT) 可用于判断罗盘是内置还是外置。按 v1.17 参数表，`-1` 表示内置罗盘，非负值表示外置罗盘的安装方向。
- [CAL_MAGx_PRIO](../advanced_config/parameter_reference.md#CAL_MAG0_PRIO) 用于设置罗盘的相对优先级，也可用于禁用罗盘。

<a id="debugging"></a>

## 调试

设置 [SDLOG_MODE=1](../advanced_config/parameter_reference.md#SDLOG_MODE) 和 [SDLOG_PROFILE=64](../advanced_config/parameter_reference.md#SDLOG_PROFILE)，即可记录磁力计（实际上也包括所有传感器）的原始对比数据。更多信息请参阅[日志记录](../dev_log/logging.md)。

## 更多信息

- [外设 > GPS 与罗盘](../gps_compass/index.md)
- [基本组装](../assembly/index.md)（各飞控的设置指南）
- [罗盘电源补偿](../advanced_config/compass_power_compensation.md)（高级配置）
- [QGroundControl 用户指南 > 传感器](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/sensors_px4.html#compass)
- [PX4 设置视频 - 约 2 分 38 秒处](https://youtu.be/91VGmdSlbo4?t=2m38s)（YouTube）
