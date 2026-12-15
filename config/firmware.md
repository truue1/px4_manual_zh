# 加载固件

可以使用 QGroundControl **桌面版**，为 [Pixhawk 系列](../getting_started/flight_controller_selection.md) 飞控板安装 PX4 固件。

:::warning
**开始安装固件前**，必须断开飞行器上的所有 USB 连接（包括直接连接和通过遥测电台建立的连接）。
飞行器**不得**由电池供电。
:::

## 安装稳定版 PX4

通常应使用最新的 PX4 **正式发布版**，以获得错误修复和最新功能。

:::tip
默认安装的就是这个版本。
:::

安装 PX4：

1. 启动 QGroundControl 并连接飞行器。
1. 选择侧栏中的 **“Q”图标 > Vehicle Setup（飞行器设置）> Firmware（固件）**，打开固件设置页面。

   ![固件尚未连接](../../assets/qgc/setup/firmware/firmware_disconnected.png)

1. 使用 USB 将飞控直接连接到计算机。

   ::: info
   请直接连接到计算机上供电的 USB 接口，不要通过 USB 集线器连接。
   :::

1. 选择 **PX4 Pro Stable Release vX.x.x**，为系统自动识别的飞控安装适用的最新稳定版 PX4。

   ![安装默认 PX4 固件](../../assets/qgc/setup/firmware/firmware_connected_default_px4.png)

1. 点击 **OK** 开始更新。

   随后固件会依次执行若干更新步骤（下载新固件、擦除旧固件等）。屏幕会显示各步骤和整体进度条。

   ![固件升级完成](../../assets/qgc/setup/firmware/firmware_upgrade_complete.png)

   固件加载完成后，设备/飞行器会重启并重新连接。

   :::tip
   如果 QGroundControl 安装了 FMUv2 目标（查看安装期间的控制台输出），而你使用的是较新的飞控板，可能需要[更新引导加载程序](#bootloader)，才能使用飞控上的全部存储空间。
   :::

接下来需要指定[飞行器机架](../config/airframe.md)，然后配置传感器、遥控器等。

<a id="custom"></a>

## 安装 PX4 Main、Beta 或自定义固件

若要安装其他 PX4 版本：

1. 按照上文连接飞行器，然后选择 **PX4 Pro Stable Release vX.x.x**。
   ![选择 PX4 固件版本](../../assets/qgc/setup/firmware/qgc_choose_firmware.png)
1. 勾选 **Advanced settings（高级设置）**，并从下拉列表中选择版本：
   - **Standard Version (stable)（标准版/稳定版）**：默认版本（安装此版本无需打开高级设置）。
   - **Beta Testing (beta)（Beta 测试版）**：Beta/候选发布版本。仅在准备新版本发布时提供。
   - **Developer Build (master)（开发构建版）**：PX4/PX4-Autopilot **main** 分支的最新构建。
   - **Custom Firmware file...（自定义固件文件）**：自定义固件文件，例如[在本机自行构建的固件](../dev_setup/building_px4.md)。选择此项后，下一步需要从文件系统中选取固件文件。

之后固件更新流程与前文相同。

<a id="bootloader"></a>

## 更新引导加载程序

Pixhawk 硬件通常预装了合适版本的引导加载程序。

一种可能需要更新引导加载程序的情况是：较新的 Pixhawk 飞控板安装了 FMUv2 固件。如果 QGroundControl 安装的是 FMUv2 目标（查看安装期间的控制台输出），而你使用的是较新的飞控板，则可能需要更新引导加载程序，以使用飞控上的全部存储空间。

![FMUv2 更新](../../assets/qgc/setup/firmware/bootloader_update.jpg)

请按照[引导加载程序更新 > FMUv2 引导加载程序更新](../advanced_config/bootloader_update.md#fmuv2-bootloader-update)中的说明操作。

## 更多信息

- [QGroundControl 用户指南 > 固件](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/firmware.html)
- [PX4 设置视频](https://youtu.be/91VGmdSlbo4)（YouTube）
