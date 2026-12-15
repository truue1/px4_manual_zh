# PX4 Vision 视觉开发套件

[PX4 Vision Autonomy Development Kit](https://holybro.com/collections/multicopter-kit/PX4-Vision) 是一套结构坚固、成本较低的自主飞行计算机视觉开发平台。

![PX4 Vision v1.5 正面](../../assets/hardware/px4_vision_devkit/px4_vision_v1.5_front.png)

套件以一架接近可飞状态的碳纤维四旋翼为基础。初版采用 Pixhawk 4，v1.5 采用 Pixhawk 6C。机上装有 UP Core 伴随计算机（4 GB 内存和 64 GB eMMC）以及 Occipital Structure Core 深度相机。

本章介绍如何加装遥控系统和电池、进行首次飞行，以及如何着手修改视觉处理代码。

::: warning 旧版避障软件已停止支持
PX4 已停止支持本章介绍的旧版避障软件。[PX4/PX4-Avoidance 仓库](https://github.com/PX4/PX4-Avoidance)已经归档，相关的[路径规划接口](../computer_vision/path_planning_interface.md)、任务避障和安全着陆功能也已停止支持。

套件随附的 U 盘包含基于上述软件的避障示例，供了解平台能力时参考。下文中旧版镜像的操作和预期现象不能作为 v1.17 固件具备自主绕障能力的依据。
:::

::: tip
使用独立于上述旧接口的视觉方案时，仍可利用本套件开发和测试。
:::

## 购买渠道 {#where-to-buy}

- [PX4 Vision Dev Kit v1.5](https://holybro.com/collections/multicopter-kit/products/px4-vision-dev-kit-v1-5)
- [PX4 Vision Dev Kit v1（已停产）](https://holybro.com/collections/multicopter-kit/products/px4-vision)

## 本章导航 {#px4-vision-guide-content}

[警告与注意事项](#warnings-and-notifications) · [套件清单](#what-is-inside) · [另需准备的物品](#what-else-do-you-need) · [首次设置](#first-time-setup) · [旧版避障飞行示例](#fly-the-drone-with-avoidance) · [使用套件开发](#development-using-the-kit) · [载板引脚定义](#px4-vision-carrier-board-pinouts) · [开发资料](#other-development-resources) · [技术支持](#how-to-get-technical-support)

## 警告与注意事项 {#warnings-and-notifications}

1. 套件面向使用前视相机的计算机视觉项目。原机没有下视或后视深度相机。需要下视深度图像的功能，要先改装相机才能测试。
2. 旧版示例用 GPS 坐标定义任务，必须有 GPS 定位才能测试任务避障。若 GPS 或光流能提供可靠的位置估计，则可以在位置模式下测试防碰撞功能。
3. 把 USB 3 外设插到标有 `USB1` 的接口上，可能干扰 GPS，使任务模式等依赖 GPS 的功能无法使用。随套件提供的启动盘因此采用 USB 2.0。
4. 对于 PX4 Vision v1，若工程变更编号为 ECN 010 或更高（载板 RC05 及以上），UP Core 可通过直流插座或电池供电。下图分别标出了载板编号和 ECN 编号的位置。

   ![载板 RC 编号位置](../../assets/hardware/px4_vision_devkit/rc.png) ![机身 ECN 编号位置](../../assets/hardware/px4_vision_devkit/serial_number_update.jpg)

5. 所有 PX4 Vision v1.5 的 UP Core 均支持直流插座和电池两种供电方式。

::: warning 供电限制
PX4 Vision v1 若 ECN 低于 010 或载板版本低于 RC04，UP Core 只能用电池供电。请勿拆下 UP Core 电源插座的安全盖。这一限制不适用于 v1.5。原文对 RC04 的单独适用条件没有交代清楚，无法确认板号与 ECN 的对应关系时，请先向厂商核实。

![旧版载板的电源插座安全盖，不得接入直流电源](../../assets/hardware/px4_vision_devkit/warning_power_port_update.png)
:::

## 套件清单 {#what-is-inside}

版本差异见 [Holybro 的 v1 与 v1.5 对照说明](https://docs.holybro.com/drone-development-kit/px4-vision-dev-kit-v1.5/v1-and-v1.5-difference)。下图展示 v1.5 的包装内容。初版清单见 [PX4 v1.13 英文文档](https://docs.px4.io/v1.13/en/complete_vehicles/px4_vision_kit.html#what-is-inside)。

![PX4 Vision v1.5 套件清单](../../assets/hardware/px4_vision_devkit/px4_vision_v1.5_whats_inside.jpg)

### 飞控和传感器 {#sensors}

- Pixhawk 4 或 Pixhawk 6C（v1.5）飞控一块。
- PMW3901 光流传感器一个。
- ToF 红外测距传感器一个，型号为 PSK-CM8JL65-CC5。
- Structure Core 深度相机一台，集成 160° 广角相机、双目红外相机、IMU 和 NU3000 多核深度处理器。

### UP Core 伴随计算机 {#up-core}

UP Core 采用 Intel Atom x5-Z8350 处理器，最高频率 1.92 GHz，配有 4 GB 内存、64 GB eMMC。套件软件环境包含 Ubuntu 和 PX4 避障软件。硬件支持完整版 Windows 10、Linux（ubilinux、Ubuntu、Yocto）和 Android。

| 接口 | 连接与用途 |
| --- | --- |
| FTDI UART | 连接飞控。 |
| `USB1` | USB 3.0 Type-A 插座，用于从 USB 2.0 U 盘启动避障环境。接 USB 3.0 外设可能干扰 GPS。 |
| `USB2` | JST-GH 连接器上的 USB 2.0 接口，可连接第二台相机、LTE 模块或开发时使用的键盘和鼠标。 |
| `USB3` | 名称为 `USB3`，实际为 JST-GH 形式的 USB 2.0 接口，连接深度相机。 |
| `HDMI` | 视频输出。 |
| SD 卡槽 | 外接存储卡。 |
| Wi-Fi | 2.4 GHz 802.11 b/g/n，连接外置天线 1，供伴随计算机接入无线网络、访问互联网和更新软件。 |

### 机架、动力与数传 {#airframe}

| 部件 | 规格 |
| --- | --- |
| 机架 | 5 mm 厚 3K 斜纹碳纤维板，对角轴距 286 mm |
| 电机和电调 | T-MOTOR KV1750 电机，20 A BLHeli-S 电调 |
| GPS 和电源 | M8N GPS 模块，Holybro PM07 电源模块 |
| 质量 | 854 g，不含电池和螺旋桨 |
| 数传 | ESP8266 连接飞控和外置天线 2，为地面站提供无线连接 |

### 启动盘和附件 {#software-and-accessories}

随附的 USB 2.0 U 盘已写入 Ubuntu 18.04 LTS、ROS Melodic、Occipital Structure Core 的 ROS 驱动、MAVROS 和 [PX4 Avoidance](https://github.com/PX4/PX4-Avoidance)。其他附件包括多种线缆、8 只螺旋桨、已安装的两根电池绑带及用于固定其他外设的配件。

## 另需准备的物品 {#what-else-do-you-need}

- **电池。** 配 XT60 母头的 4S LiPo 电池。长度须小于 115 mm，才能放进电源接头与 GPS 支杆之间的空间。
- **遥控系统。** 可选任一[兼容 PX4 的遥控系统](../getting_started/rc_transmitter_receiver.md)。一种常见组合是 FrSky Taranis 发射机和 R-XSR 接收机。
- **H2.0 内六角扳手。** 用于卸下机架顶板，连接遥控接收机。
- **地面站。** 安装了 [QGroundControl](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/getting_started/download_and_install.html) 的笔记本电脑或平板电脑。

## 首次设置 {#first-time-setup}

### 连接遥控接收机 {#receiver}

1. 准备一只[兼容的遥控接收机](../getting_started/rc_transmitter_receiver.md#connecting-receivers)，套件中不附带。用 H2.0 内六角扳手卸下放置电池的顶板，按[遥控接线图](../assembly/quick_start_pixhawk4.md#radio-control)把接收机接到飞控，再装回顶板。
2. 用扎带或双面胶把接收机固定在机尾的 UP Core 载板安装板上。天线周围不能有遮挡，还要与机架保持电气绝缘。可固定在载板下方、机臂或起落架上。
3. 若发射机和接收机尚未[对频](../getting_started/rc_transmitter_receiver.md#binding)，按所用接收机的说明书完成对频。
4. 对于 v1，竖起 GPS 支杆，将固定盖拧到底板的支座上。v1.5 无需这一步。

   ![竖起并固定 GPS 支杆](../../assets/hardware/px4_vision_devkit/raise_gps_mast.jpg)

5. 将随附的预装系统 USB 2.0 U 盘插入图中标出的 UP Core `USB1` 接口。

   ![UP Core 的 USB1 接口](../../assets/hardware/px4_vision_devkit/upcore_port_usb1.png)

### 上电、连接和校准 {#power-and-calibration}

::: warning
首次接电池进行配置之前，确认已拆下全部螺旋桨。
:::

1. 接入充满电的电池。等待几秒钟，让地面站连接飞机的 Wi-Fi。英文指南所述套件的出厂网络名称（SSID）和初始密码均为 `pixhawk4`。
2. 如需更改网络名称、密码等设置，连接后用浏览器打开 `http://192.168.4.1`。**波特率必须保持为 `921600`。**
3. 在地面站上启动 QGroundControl，检查并完成[基础配置和校准](../config/index.md)。固件、机架、电池和传感器通常已在出厂时设置好。刚安装的[遥控系统需要校准](../config/radio.md)，通常也值得[重新校准罗盘](../config/compass.md)。
4. 可选配[飞行模式开关](../config/flight_mode.md)，也可通过 QGroundControl 切换模式。原文建议将以下三种模式分配给遥控器开关。

| 模式 | 原套件示例中的用途 |
| --- | --- |
| [位置模式](../flight_modes_mc/position.md) | 手动操纵，测试防碰撞功能。 |
| [任务模式](../flight_modes_mc/mission.md) | 执行任务，在旧版演示环境中测试自主避障。 |
| [返航模式](../flight_modes_mc/return.md) | 让飞机返回起飞位置并着陆。 |

### 安装螺旋桨 {#propellers}

完成配置并断开动力电源后，按下图所示的电机旋向安装螺旋桨。

![电机编号及各位置的螺旋桨旋向](../../assets/hardware/px4_vision_devkit/motor_order_diagram.png)

桨叶上的 `6045` 表示正桨，逆时针旋转。`6045R` 表示反桨，顺时针旋转。辨认旋向后，用随附的螺母可靠紧固。

![根据桨叶标记辨别旋向](../../assets/hardware/px4_vision_devkit/propeller_directions.jpg) ![随附的螺旋桨螺母](../../assets/hardware/px4_vision_devkit/propeller_nuts.png)

## 旧版避障飞行示例 {#fly-the-drone-with-avoidance}

::: warning
本节描述随原套件交付的演示系统。PX4 已停止支持该套件使用的旧版任务避障接口。请勿在未验证兼容性和实际功能的情况下，依靠示例中的距离或绕障行为来保障飞行安全。
:::

1. 完成前述设置后，接入电池给飞机供电。
2. 等待引导过程结束、避障系统启动。启动期间飞机会拒绝解锁指令。使用随附 U 盘约需 1 分钟，从[内部存储器](#install_image_mission_computer)启动约需 30 秒。
3. 检查避障系统是否正常启动。原套件中，QGroundControl 通知日志应出现 **Avoidance system connected**，Structure Core 相机前部也会有红色激光发出。请勿直视光源。

   ![地面站通知日志中的 Avoidance system connected](../../assets/hardware/px4_vision_devkit/qgc_console_vision_system_started.jpg)

4. 等待 GPS 指示灯变绿，确认已定位。仍须检查地面站的飞行就绪状态。
5. 把地面站连接到飞机的 Wi-Fi 网络。
6. 选择安全的室外场地。原套件的演示使用了树木等容易辨认的障碍物。

原文用两个场景说明“防碰撞”和“自主避障”的区别。

- **手动飞行时防碰撞。** 在[位置模式](../flight_modes_mc/position.md)下，飞行员操纵飞机接近障碍物，原套件的[防碰撞功能](../computer_vision/collision_prevention.md)应使飞机减速，并在距障碍物约 6 米处停下。这是演示配置的距离，可以用[参数编辑器](../advanced_config/parameters.md)修改 [CP_DIST](../advanced_config/parameter_reference.md#CP_DIST)。
- **任务中自主绕障。** 原文规划一条有障碍物挡住去路的航线，在[任务模式](../flight_modes_mc/mission.md)中观察旧版规划器能否让飞机绕开障碍物，再回到预定航线。

## 使用套件开发视觉软件 {#development-using-the-kit}

### PX4 Avoidance 概览 {#px4-avoidance-overview}

::: warning
PX4 已经[停止支持旧版路径规划接口](../computer_vision/path_planning_interface.md)。以下说明用于理解套件随附的历史软件环境。
:::

在这套系统中，伴随计算机连接深度相机，运行计算机视觉软件。它将障碍物信息、航线信息或两者同时发送给飞控上运行的 PX4 飞行控制软件。

[PX4/PX4-Avoidance](https://github.com/PX4/PX4-Avoidance) 仓库包含伴随计算机端视觉与规划软件的说明，并提供了多种封装为 ROS 节点的规划器。

- **局部规划器（localplanner）** 为套件默认运行的规划器。原文建议从这里开始了解和修改软件。
- **全局规划器（globalplanner）** 未在该套件上测试。
- **着陆规划器（landing planner）** 需要下视相机，必须先改变相机安装方向才能使用。

PX4 和伴随计算机经由 [MAVLink](https://mavlink.io/en/) 交换数据。原套件使用[路径规划接口](../computer_vision/path_planning_interface.md)实现自动模式下的避障，使用[防碰撞接口](../computer_vision/collision_prevention.md)将障碍物地图用于手动位置模式下的机载防碰撞控制。

### 将镜像安装到伴随计算机 {#install_image_mission_computer}

可将 U 盘上的系统镜像写入 UP Core 内置 eMMC。这样能腾出一个 USB 接口，内部存储空间也可能比 U 盘更大。从 eMMC 启动约需 30 秒，随附 USB 2.0 U 盘约需 1 分钟，换用其他存储设备可能还要慢几倍。

::: warning 数据会被清除
运行以下脚本会清除 UP Core 内部存储器上原有的全部数据。执行前请备份需要保留的文件。
:::

1. 把随附的启动盘插入 UP Core 的 `USB1` 接口。
2. 按[登录伴随计算机](#login_mission_computer)一节的说明登录系统。
3. 打开终端，执行以下命令将镜像写入 eMMC。按终端提示完成各项确认。

   ```sh
   cd ~/catkin_ws/src/px4vision_ros/tools
   sudo ./flash_emmc.sh
   ```

4. 等脚本完成后拔出 U 盘。
5. 重启飞行器。UP Core 将从内部 eMMC 启动。

### 启动伴随计算机 {#boot-the-companion-computer}

若仍从 U 盘启动，先把随附的 USB 2.0 U 盘插入 `USB1`，再接入 4S 电池给飞行器供电。旧版避障系统通常会在约 1 分钟内启动，实际时间取决于 U 盘。确认方法见[旧版避障飞行示例](#fly-the-drone-with-avoidance)。

若已[将镜像写入内部存储器](#install_image_mission_computer)，直接给飞机供电即可，无需插入 U 盘。避障系统约 30 秒后可用。启动完成后，伴随计算机既可作为视觉算法开发环境，也可直接运行开发的软件。

### 登录伴随计算机 {#login_mission_computer}

1. 通过 UP Core 的 `USB2` 接口连接键盘和鼠标。用套件中的 USB-JST 转接线引出 USB Type-A 接口。如果键盘和鼠标各有一个插头，可在转接线后接入 USB 集线器。

   ![UP Core 的 USB2 接口](../../assets/hardware/px4_vision_devkit/upcore_port_usb2.png) ![随附的 USB-JST 转接线](../../assets/hardware/px4_vision_devkit/usb_jst_cable.jpg)

2. 将显示器接到 UP Core 的 HDMI 接口。显示器上应出现 Ubuntu 登录界面。

   ![UP Core 的 HDMI 输出接口](../../assets/hardware/px4_vision_devkit/upcore_port_hdmi.png)

3. 英文指南所述套件镜像的初始用户名和密码均为 `px4vision`。

### 开发和扩展 PX4 Avoidance {#developing-extending-px4-avoidance}

UP Core 上已经配置好原版避障软件的开发环境，可以在机载计算机上修改和测试代码，再同步到自己的 Git 仓库。原文建议将改进分享给 PX4 社区。由于 [PX4/PX4-Avoidance](https://github.com/PX4/PX4-Avoidance) 已归档，请留意仓库的只读状态。

原套件的 catkin 工作空间位于 `~/catkin_ws`，默认运行局部规划器。开机启动文件 `avoidance.launch` 位于 `px4vision_ros` 包内。要更换默认规划器，需要修改此文件。

::: info 译注
英文原文也提到可以开发 ROS 2 视觉算法。随附镜像列出的 ROS Melodic、catkin 工作空间及下列命令属于 ROS 1 环境。
:::

1. 集成其他规划器之前，先停止开机运行的避障服务。

   ```sh
   systemctl stop avoidance.service
   ```

   如果未禁用开机自启，重启计算机就会再次启动该服务。其他常用命令及作用如下。

   | 命令 | 作用 |
   | --- | --- |
   | `systemctl start avoidance.service` | 立即启动服务。 |
   | `systemctl disable avoidance.service` | 取消开机自启。若服务正在运行，需另行停止。 |
   | `systemctl enable avoidance.service` | 设置开机自启。若要立即运行，需另行启动。 |

2. [避障软件包的源码](https://github.com/PX4/PX4-Avoidance)位于 `~/catkin_ws/src/avoidance`。
3. 在修改前，如需按原示例同步远程仓库，可在该仓库目录执行以下命令。`git checkout origin/master` 会使工作区处于分离头指针状态。

   ```sh
   git pull origin
   git checkout origin/master
   ```

4. 修改代码后，构建局部规划器软件包。

   ```sh
   catkin build local_planner
   ```

ROS 开发和 catkin 工作空间的用法见 [ROS catkin 教程](https://wiki.ros.org/catkin/Tutorials)。

### 开发 PX4 固件 {#developing-px4-firmware}

也可以直接修改 PX4，再将构建结果[作为自定义固件安装](../config/firmware.md#custom)。更新固件时，必须用 **USB 线**将套件的 Pixhawk 飞控连接到运行 QGroundControl 的计算机。刷入新固件后，选择 **PX4 Vision DevKit** 机架。

![在 QGroundControl 中选择 PX4 Vision DevKit 机架](../../assets/hardware/px4_vision_devkit/qgc_airframe_px4_vision_devkit_platform.jpg)

## PX4 Vision 载板引脚定义 {#px4-vision-carrier-board-pinouts}

PX4 Vision v1.5 的资料见 [Holybro 产品文档](https://docs.holybro.com/drone-development-kit/px4-vision-dev-kit-v1.5)。载板引脚定义及其他资料可从[下载区](https://docs.holybro.com/drone-development-kit/px4-vision-dev-kit-v1.5/downloads)获取。

## 其他开发资料 {#other-development-resources}

- [UP Core Wiki](https://github.com/up-board/up-community/wiki/Ubuntu) 提供伴随计算机的技术资料。
- [Occipital 开发者页面](https://structure.io/developers/)提供 Structure Core 相机资料。
- [Pixhawk 4 概览](../flight_controller/pixhawk4.md)
- [Pixhawk 6C 概览](../flight_controller/pixhawk6c.md)

## 技术支持 {#how-to-get-technical-support}

如有硬件问题，请联系 Holybro 的 [productservice@holybro.com](mailto:productservice@holybro.com)。软件问题可以在 [Holybro PX4 Vision Wikifactory](https://wikifactory.com/+holybro/px4-vision) 或 [PX4 社区支持渠道](../contribute/support.md)讨论。
