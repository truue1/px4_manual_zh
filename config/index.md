# PX4 标准配置

本节介绍大多数 PX4 飞行器都需要进行的软件配置和校准。开始前，先[安装固件](firmware.md)并[选择机架类型](airframe.md)。除调参必须放在最后外，其余步骤通常可以按适合设备的顺序完成。

## 准备工作

在开始配置前，先在**桌面计算机**上下载并安装 [QGroundControl](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/getting_started/download_and_install.html)。启动 QGroundControl，点击左上角的“Q”菜单图标，在工具选择窗口中打开 **Vehicle Setup（飞行器设置）**。

![QGroundControl 主菜单中的飞行器设置入口](../../assets/qgc/setup/menu_setup.png)

## 建议配置步骤

### 固件与机架

- [加载固件](firmware.md)
- [选择飞行器机架](airframe.md)

### 电机和执行器

- [电调校准](../advanced_config/esc_calibration.md)
- [执行器配置与测试](actuators.md)

### 传感器校准

- [飞控安装方向](flight_controller_orientation.md)
- [磁力计（罗盘）](compass.md)
- [陀螺仪](gyroscope.md)
- [加速度计](accelerometer.md)
- [水平校准](level_horizon_calibration.md)
- [空速计](airspeed.md)（仅固定翼/VTOL）
  - [空速验证](../advanced_config/airspeed_validation.md)

这些及其他传感器的安装和设置说明，参见[传感器硬件与设置](../sensor/index.md)。

### 手动控制

使用遥控器时：

- [遥控发射机与接收机设置](radio.md)
- [飞行模式配置](flight_mode.md)

使用摇杆或游戏手柄时：

- [摇杆设置](joystick.md)

### 安全设置

- [电池估算与告警调校](battery.md)（需要[电源模块](../power_module/index.md)）
- [安全与失效保护配置](safety.md)

### 调参

以下机型支持并推荐使用自动调参：

- [多旋翼自动调参](autotune_mc.md)
- [固定翼自动调参](autotune_fw.md)
- [VTOL 自动调参](autotune_vtol.md)

## 视频指南

视频演示了大部分校准流程。视频使用的是较旧版本的 QGroundControl，但大部分步骤仍然适用：[PX4 设置教程](https://youtu.be/91VGmdSlbo4)。

## 获取帮助

如果配置过程中遇到问题，可以在 [QGroundControl 支持论坛](https://discuss.px4.io/c/qgroundcontrol/qgroundcontrol-usage/18)寻求帮助。

## 另请参阅

- [QGroundControl 设置指南](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/setup_view.html)
- [飞控外设](../peripherals/index.md)介绍各类传感器、可选传感器和执行器的设置。
- [高级配置](../advanced_config/index.md)介绍出厂校准、高级功能和较少用到的设置。
- 各机型的配置与调参可参阅[多旋翼](../config_mc/index.md)、[直升机](../config_heli/index.md)、[固定翼](../config_fw/index.md)和[垂直起降飞行器](../config_vtol/index.md)。

