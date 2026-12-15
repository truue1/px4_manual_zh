# 基本概念

本主题介绍无人机和 PX4 的基本知识，主要面向新手，也适合作为有经验用户的入门复习。

如果你已经熟悉这些概念，可以继续阅读[基本组装](../assembly/index.md)，了解如何连接具体的飞控硬件。若要加载固件并使用 _QGroundControl_ 配置载具，请参阅[基本配置](../config/index.md)。

## 什么是无人机？

无人机（Drone），也称无人驾驶载具（Unmanned Vehicle，UV），是可以由人手动控制或自主运行的无人“机器人”载具。它们可以在空中、地面、水面或水下运行，应用范围广泛，涵盖[消费、工业、政府和军事领域](https://px4.io/ecosystem/commercial-systems/)，例如航拍与视频拍摄、货物运输、竞速、搜索和测绘等。

更正式的名称包括：无人驾驶航空器（UAV）、无人驾驶地面车辆（UGV）、无人驾驶水面艇（USV）和无人驾驶水下航行器（UUV）。

> **说明**：“无人驾驶航空系统”（Unmanned Aerial System，UAS）通常指 UAV 及完整系统中的其他组件，包括地面控制站和／或遥控器，以及用于控制无人机、采集和处理数据的其他系统。

## 无人机类型

载具机架（类型）有很多种，同一类型也有多种构型。下面列出一些常见类型及其适用场景。

- [多旋翼](../frames_multicopter/index.md)：可以精准悬停并垂直起降，但续航时间较短、通常飞得较慢。多旋翼是最常见的飞行载具之一，部分原因是它们容易组装；PX4 也提供了便于飞行的模式，因此多旋翼很适合作为相机平台。
- [直升机](../frames_helicopter/index.md)：拥有与多旋翼类似的优点，但机械结构更复杂、效率更高，也更难操纵。
- [固定翼飞机](../frames_plane/index.md)：航程和速度通常优于多旋翼，因此适合覆盖范围较大的地面测绘等任务。但固定翼比多旋翼更难飞行和着陆，也不适合需要悬停或低速飞行的任务（例如测绘垂直结构物）。
- [垂直起降载具（VTOL）](../frames_vtol/index.md)：融合固定翼和多旋翼的特点，可以垂直起飞并像多旋翼一样悬停，再转换为前向飞行以覆盖更大区域。VTOL 通常比多旋翼或固定翼飞机更昂贵，也更难组装和调参。常见构型包括倾转旋翼、尾座式和四旋翼复合翼等。
- [飞艇](../frames_airship/index.md)／[气球](../frames_balloon/index.md)：依靠浮力飞行，通常适合高空、长时间飞行，但速度和航向的控制能力可能有限，甚至没有。
- [地面车](../frames_rover/index.md)：类似汽车的地面载具，易于控制，使用起来也很有趣。它们通常没有大多数飞机快，但能承载更重的载荷，静止时耗电也不多。
- **船艇**：在水面运行的载具。
- [潜航器](../frames_sub/index.md)：在水下运行的载具。

更多信息：

- [载具类型与配置](../airframes/index.md)
- [机架配置](../config/airframe.md)
- [机架参考](../airframes/airframe_reference.md)

## 自动驾驶仪

无人机的“大脑”称为自动驾驶仪。

自动驾驶仪至少包含一套在飞控硬件上运行、基于实时操作系统（RTOS）的_飞控软件栈_。飞控栈提供基本的姿态稳定和安全功能，通常还会为手动飞行提供一定程度的辅助，并自动执行起飞、着陆、预设任务等常见操作。

有些自动驾驶仪还集成了通用计算系统，用于执行更高层级的指令与控制，并支持更高级的网络、计算机视觉等功能。该系统可能由独立的[伴随计算机](#offboard-companion-computer)实现；未来也可能越来越多地与自动驾驶仪集成为一体。

## PX4 飞控栈 {#px4-flight-stack}

[PX4](https://px4.io/) 是一套功能强大的开源自动驾驶仪_飞控软件栈_，运行于 NuttX 实时操作系统。

PX4 的主要特性包括：

- 支持多种载具机架／类型，包括[多旋翼](../frames_multicopter/index.md)、[固定翼飞机](../frames_plane/index.md)、[VTOL](../frames_vtol/index.md)（多旋翼／固定翼混合构型）、[地面载具](../frames_rover/index.md)和[水下载具](../frames_sub/index.md)。
- 可选择多种飞行器组件，包括[飞控](#flight-controller)、[传感器](#sensors)、[载荷](#payloads)和其他外设。
- 提供灵活而强大的[飞行模式](#flight-modes)和[安全功能](#safety-settings-failsafe)。
- 与[伴随计算机](#offboard-companion-computer)及机器人 API 深度集成，例如 [ROS 2](../ros2/user_guide.md) 和 [MAVSDK](https://mavsdk.mavlink.io/main/en/index.html)。

PX4 是更广泛无人机平台的核心部分。该平台还包括 [QGroundControl](#qgc) 地面站、[Pixhawk 硬件](https://pixhawk.org/)，以及通过 MAVLink 协议将伴随计算机、相机和其他硬件接入系统的 [MAVSDK](https://mavsdk.mavlink.io/main/en/index.html)。PX4 由 [Dronecode 项目](https://dronecode.org/)支持。

## 地面控制站 {#ground-control-stations}

地面控制站（Ground Control Station，GCS）是位于地面的系统，供无人载具操作员监视和控制载具及其载荷。下面列出部分已知可与 PX4 配合使用的产品。

### QGroundControl（QGC） {#qgc}

Dronecode 的地面站软件名为 [QGroundControl](https://qgroundcontrol.com/)（简称“QGC”）。它可运行于 Windows、Android、macOS 和 Linux，并适配多种屏幕尺寸。可以从[此处](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/getting_started/download_and_install.html)免费下载。

![QGC 主界面](../../assets/concepts/qgc_fly_view.png)

QGroundControl 通过遥测电台（双向数据链路）与无人机通信，因此操作员可以实时获取飞行和安全信息，并通过图形界面控制载具、相机及其他载荷。在支持的硬件上，也可以使用摇杆控制器手动操纵载具。QGC 还可用于可视化规划、执行和监视自主任务、设置地理围栏等。

QGroundControl 桌面版还可用于安装（刷写）PX4 固件，以及在无人机的自动驾驶仪／飞控硬件上配置 PX4。

### Auterion Mission Control（AMC） {#amc}

[Auterion Mission Control](https://auterion.com/product/mission-control/) 是功能强大的地面控制站应用，侧重于_飞行员_的操作，而非载具配置。它主要为 Auterion 产品设计，但也可用于标准 PX4（“vanilla PX4”）。

更多信息：

- [AMC 文档](https://docs.auterion.com/vehicle-operation/auterion-mission-control)
- [从 Auterion Suite 下载](https://suite.auterion.com/)

## 无人机组件与零件 {#drone-components-parts}

### 飞控 {#flight-controller}

飞控（Flight Controller，FC）是加载并运行 PX4 飞控栈固件的硬件。飞控连接传感器，供 PX4 据此估算载具状态；同时连接执行器／电机，以稳定和驱动载具。

<img src="../../assets/flight_controller/cuav_pixhawk_v6x/pixhawk_v6x.jpg" width="230px" title="CUAV Pixhawk 6X" >

PX4 可运行于多种[飞控硬件](../flight_controller/index.md)，从 [Pixhawk 系列](../flight_controller/pixhawk_series.md)飞控到 Linux 计算机均有支持，其中包括[符合 Pixhawk 标准的自动驾驶仪](../flight_controller/autopilot_pixhawk_standard.md)和[由制造商支持的飞控](../flight_controller/autopilot_manufacturer_supported.md)。应根据载具的空间限制、预期用途和成本选择合适的飞控。

更多信息请参阅[飞控选型](flight_controller_selection.md)。

### 传感器 {#sensors}

PX4 使用传感器估算载具状态，以便稳定载具并支持自主控制。载具状态包括位置／高度、航向、速度、空速、姿态、各轴角速度、电池电量等。

PX4 至少需要[陀螺仪](../sensor/gyroscope.md)、[加速度计](../sensor/accelerometer.md)、[磁力计](../gps_compass/magnetometer.md)（罗盘）和[气压计](../sensor/barometer.md)。[Pixhawk 系列](../flight_controller/pixhawk_series.md)飞控已集成这组基本传感器，其他飞控也可能具备。

可以在飞控上连接额外或外置传感器。建议使用以下传感器：

- [GNSS／GPS](../gps_compass/index.md) 或其他全球位置来源：启用所有自动模式和部分手动／辅助模式所必需。通常会使用集成 GNSS 和指南针的模块；与飞控内部磁力计相比，外置指南针更不容易受到电磁干扰。
- [空速传感器](../sensor/airspeed.md)：强烈建议用于固定翼和 VTOL 载具。
- [测距传感器](../sensor/rangefinders.md)：强烈建议所有载具使用，可让着陆更平稳、可靠，并支持多旋翼地形跟随等功能。
- [光流传感器](../sensor/optical_flow.md)：在多旋翼和 VTOL 上与测距传感器配合使用，可在没有 GNSS 的环境中支持导航。

传感器相关信息请参阅[传感器硬件与设置](../sensor/index.md)。

### 输出：电机、舵机和执行器 {#outputs-motors-servos-actuators}

PX4 通过_输出_控制电机转速（例如通过[电调](#escs-motors)）、副翼和襟翼等飞行舵面、相机触发器、降落伞、夹爪以及其他类型的载荷。

输出可以是 PWM 接口，也可以是 DroneCAN 节点（例如 DroneCAN [电机控制器](../dronecan/escs.md)）。下图展示 [Pixhawk 4](../flight_controller/pixhawk4.md) 和 [Pixhawk 4 Mini](../flight_controller/pixhawk4_mini.md) 的 PWM 输出接口。

![Pixhawk 4 输出接口](../../assets/flight_controller/pixhawk4/pixhawk4_main_aux_ports.jpg) ![Pixhawk 4 Mini MAIN 接口](../../assets/flight_controller/pixhawk4mini/pixhawk4mini_pwm.png)

输出分为 `MAIN` 和 `AUX` 两组，并逐个编号，例如 `MAINn` 和 `AUXn`，其中 `n` 通常为 1 至 6 或 8。它们也可能标记为 `IO PWM Out` 和 `FMU PWM OUT`（或类似名称）。

> **警告**：有些飞控只有 `MAIN` PWM 输出（例如 _Pixhawk 4 Mini_），也有些飞控的 `MAIN` 或 `AUX` 组只有 6 个输出。请确认飞控的端口／输出数量足以支持你的[机架](../airframes/airframe_reference.md)。

在 QGroundControl 中，可以为每个输出分配相应功能（例如“Motor 1”），从而把几乎任何输出连接到任意电机或其他执行器（例如 `AUX1`）。参阅[执行器配置与测试](../config/actuators.md)。各机架所需的电机和舵面执行器位置见[机架参考](../airframes/airframe_reference.md)。

**注意：**

- Pixhawk 飞控包含 FMU 板，_可能_还带有独立的 IO 板。如果有 IO 板，`AUX` 端口直接连接到 FMU，`MAIN` 端口连接到 IO 板；如果没有 IO 板，`MAIN` 端口连接到 FMU，且没有 `AUX` 端口。
- FMU 输出端口除了 PWM 外，还可以使用 [DShot](../peripherals/dshot.md) 或 _OneShot_ 协议，以降低延迟。这对竞速机和其他追求更高性能的机架很有帮助。
- `MAIN` 和 `AUX` 通常各有 6 至 8 个输出，因为大多数飞控仅有这么多 PWM／DShot／OneShot 输出。理论上，如果总线支持，可以有更多输出（例如 UAVCAN 总线并不受此节点数量限制）。

### 电调与电机 {#escs-motors}

许多 PX4 无人机使用无刷电机，由飞控通过电子调速器（Electronic Speed Controller，ESC）驱动。ESC 将飞控发出的信号转换为适当的电能，再输送给电机。

有关 PX4 支持的电调／电机，请参阅：

- [电调与电机](../peripherals/esc_motors.md)
- [电调校准](../advanced_config/esc_calibration.md)
- [电调固件和协议概览](https://oscarliang.com/esc-firmware-protocols/)（oscarliang.com）

### 电池与供电 {#battery-power}

PX4 无人机最常使用锂聚合物（LiPo）电池供电。电池通常通过[电源模块](../power_module/index.md)或_电源管理板_接入系统，为飞控和电调（电机）分别供电。

电池和电池配置相关信息见[电池估算调参](../config/battery.md)及[基本组装](../assembly/index.md)中的指南（例如 [Pixhawk 4 接线快速入门 > 电源](../assembly/quick_start_pixhawk4.md#power)）。

### 手动控制 {#manual-control}

飞行员可以使用[遥控系统](../getting_started/rc_transmitter_receiver.md)，或通过 QGroundControl 连接的[摇杆／游戏手柄](../config/joystick.md)手动控制载具。

![Taranis X9D 遥控器](../../assets/hardware/transmitters/frsky_taranis_x9d_transmitter.jpg) <img src="../../assets/peripherals/joystick/micronav.jpg" alt="MicroNav 地面控制器，集成摇杆" width="400px">

遥控系统由地面端的无线电发射机和载具端的接收机组成，用来传输控制信息。首次调参／测试新机架设计，或飞行竞速机／特技机（以及其他对低延迟要求较高的情况）时，应始终使用遥控系统。

摇杆系统通过 QGroundControl 将“标准”电脑游戏摇杆的控制信息编码为 MAVLink 消息，再经由共用的遥测电台通道发送给载具。如果遥测通道的带宽足够高、延迟足够低，摇杆可用于大多数手动飞行场景，例如起飞和测绘。

在集成式地面控制／手动控制系统中，摇杆通常比独立遥控系统更便宜、更容易集成；在大多数使用场景下，较高的延迟也不会造成问题。摇杆也非常适合控制 PX4 仿真器，因为可以直接连接到地面站计算机。

> **说明**：PX4 的自主飞行模式_不要求_配备手动控制系统。

### 安全开关 {#safety-switch}

载具可能配有_安全开关_；在载具[解锁](#arming-and-disarming)（电机已通电，螺旋桨可能转动）之前，必须先启用该开关。

安全开关几乎总是集成在连接到 Pixhawk `GPS1` 端口的 [GPS](../gps_compass/index.md) 模块中；蜂鸣器（见[蜂鸣器](#buzzer)）和 UI LED（见 [LED](#leds)）通常也在这个模块内。

安全开关默认可能处于禁用状态，具体取决于飞控和机架配置。使用参数 [CBRK_IO_SAFETY](../advanced_config/parameter_reference.md#CBRK_IO_SAFETY) 可禁用／启用该开关。

> **说明**：安全开关是可选的。有人认为，用户最好永远不要靠近已通电的系统，即使只是为了启用或禁用这个联锁装置。

### 蜂鸣器 {#buzzer}

载具通常配有蜂鸣器，用声音提示载具状态和飞行准备情况（见[提示音含义](../getting_started/tunes.md)）。

蜂鸣器几乎总是集成在连接到 Pixhawk `GPS1` 端口的 [GPS](../gps_compass/index.md) 模块中；安全开关和 UI LED 通常也集成在该模块中。使用参数 [CBRK_BUZZER](../advanced_config/parameter_reference.md#CBRK_BUZZER) 可关闭提示音。

### LED 指示灯 {#leds}

载具应配有高亮度的 [UI RGB LED](../getting_started/led_meanings.md#ui-led)，用来指示当前飞行准备状态。

早期的飞控通常将 LED 集成在飞控板上。较新的飞控则几乎总是将其作为 [I2C 外设](../sensor_bus/i2c_general.md)，集成在连接到 Pixhawk `GPS1` 端口的 [GPS](../gps_compass/index.md) 模块内；安全开关和蜂鸣器通常也在同一模块中。

### 数据／遥测电台 {#data-telemetry-radios}

[数据／遥测电台](../telemetry/index.md)可以在地面控制站（如 _QGroundControl_）与运行 PX4 的载具之间建立无线 MAVLink 连接。这样便可在飞行过程中调节参数、实时查看遥测数据、临时修改任务等。

### 伴随计算机与外部控制 {#offboard-companion-computer}

[伴随计算机](../companion_computer/index.md)也称为“任务计算机”或“外部控制计算机”，是安装在载具上的独立计算机，可与 PX4 通信以提供更高层级的指令与控制。

伴随计算机通常运行 Linux，因为它更适合通用软件开发，也便于无人机使用现有的计算机视觉、网络等软件。

飞控和伴随计算机可能预先集成在一块底板上，以简化硬件开发；也可能是分开的，通过串口线、以太网线或 Wi-Fi 连接。伴随计算机通常使用高级机器人 API（例如 [MAVSDK](https://mavsdk.mavlink.io/) 或 [ROS 2](../ros2/user_guide.md)）与 PX4 通信。

相关主题：

- [伴随计算机](../companion_computer/index.md)
- [外部控制模式](../flight_modes/offboard.md)：从地面控制站或伴随计算机外部控制 PX4 的飞行模式。
- [机器人 API](../robotics/index.md)

### SD 卡（可移动存储） {#sd-cards-removable-memory}

PX4 使用 SD 存储卡保存[飞行日志](../getting_started/flight_reporting.md)。使用 UAVCAN 外设和执行[任务](../flying/missions.md)也需要 SD 卡。

若未插入 SD 卡，PX4 默认会在启动时播放两次[格式化失败（两声蜂鸣）](../getting_started/tunes.md#format-failed)提示音；上述功能也都将无法使用。

> **提示**：Pixhawk 飞控支持的 SD 卡最大容量为 32 GB。[SanDisk Extreme U3 32GB](../dev_log/logging.md#sd-cards) 和 _Samsung EVO Plus 32_ 是强烈推荐的型号。

不过，SD 卡并非必需。没有 SD 卡插槽的飞控可以：

- 使用参数 [CBRK_BUZZER](../advanced_config/parameter_reference.md#CBRK_BUZZER) 关闭提示蜂鸣音。
- 将[日志流](../dev_log/logging.md#log-streaming)传输到伴随计算机等其他组件。
- 将任务存储在 RAM／FLASH 中。

## 载荷 {#payloads}

载荷是载具为完成用户目标或任务而携带的设备，例如测绘任务中的相机、检查任务使用的辐射探测器，以及需要投送的货物。PX4 支持许多相机和各类载荷。

载荷连接到[飞控输出](#outputs-motors-servos-actuators)，可在任务中自动触发，也可通过遥控器、摇杆或地面站（经由 MAVLink／MAVSDK 命令）手动触发。

更多信息请参阅[载荷与相机](../payloads/index.md)。

## 解锁与上锁 {#arming-and-disarming}

当所有电机和执行器均已通电时，载具处于_已解锁_状态；电机和执行器均被禁用时，载具处于_已上锁_状态。系统还具有_预解锁_状态，此时只有舵机执行器通电，主要用于测试。

载具通常在地面上保持上锁状态；在当前飞行模式下起飞前，必须先解锁。

> **警告**：已解锁的载具很危险，因为螺旋桨可能在没有进一步用户操作的情况下随时开始旋转，而且很多情况下会立即旋转。

默认情况下，通过遥控杆_手势_触发解锁和上锁。使用 Mode 2 遥控器时，将油门／偏航摇杆保持在_右下角_一秒可解锁；将摇杆保持在左下角一秒可上锁。也可以配置 PX4，通过遥控开关或按钮解锁（地面站也可以发送 MAVLink 解锁命令）。

为减少事故，载具在地面上应尽可能少地保持解锁状态。默认情况下：

- 不使用时，载具保持_上锁_或_预解锁_（电机未通电）状态；起飞前必须明确执行_解锁_操作。
- 解锁后若未能及时起飞，载具会自动上锁／预解锁；自动上锁的等待时间可配置。
- 着陆后不久，载具会自动上锁／预解锁；等待时间可配置。
- 载具状态不正常时，不允许解锁。
- 如果载具配有尚未启用的[安全开关](#safety-switch)，则不允许解锁。
- VTOL 载具处于固定翼模式时（[默认设置](../advanced_config/parameter_reference.md#CBRK_VTOLARMING)），不允许解锁。
- 其他可选的[解锁前置条件](../config/safety.md#arming-pre-conditions)（例如电池电量过低）也可能阻止解锁。

预解锁时非推进类执行器仍可动作。上锁时电机和执行器的输出均受限。预解锁和上锁状态都应是安全的，具体载具可能支持其中一种或两种状态。

> **提示**　如果无法解锁，可以在 QGC v4.2.0 及更高版本的[飞行状态栏](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/fly_view/fly_view_toolbar.html#flight-status)打开[解锁检查报告](../flying/pre_flight_checks.md#qgc-arming-check-report)。从 PX4 v1.14 起，该报告会说明原因并给出可能的解决办法。

解锁与上锁配置的详细说明见[预解锁、解锁和上锁配置](../advanced_config/prearm_arm_disarm.md)。

## 飞行模式 {#flight-modes}

飞行模式是特殊的运行状态，为用户（飞行员）提供不同类型／程度的载具自动化能力和自动驾驶仪辅助。

_自主模式_由自动驾驶仪完全控制，无需飞行员／遥控输入。例如，可用来自动执行起飞、返航和着陆等常见操作。其他自主模式可以执行预先编程的任务、跟随 GPS 信标，或接受外部控制计算机或地面控制站发出的命令。

_手动模式_由用户（通过遥控杆／摇杆）控制，并由自动驾驶仪提供辅助。不同的手动模式具有不同的飞行特性，例如有些模式可以进行特技动作；有些模式则不允许翻转，并能抵抗风力以保持位置／航向。

> **提示**：并非所有载具类型都支持所有模式。有些模式只有在满足特定条件后才能使用（例如，很多模式要求系统能够估算全球位置）。

下面列出了 PX4 为各类载具实现的飞行模式：

- [多旋翼飞行模式](../flight_modes_mc/index.md)
- [固定翼飞行模式](../flight_modes_fw/index.md)
- [VTOL 飞行模式](../flight_modes_vtol/index.md)
- [地面车驾驶模式](../flight_modes_rover/index.md)

如何配置遥控器开关以切换飞行模式，请参阅[飞行模式配置](../config/flight_mode.md)。

PX4 还支持通过 [ROS 2](../ros2/index.md) 实现的外部模式，并使用 [PX4 ROS 2 控制接口](../ros2/px4_ros2_control_interface.md)接入。外部模式与 PX4 内置模式并无区别，可用于更高级的版本替代内置模式，或创建全新功能。注意：外部模式依赖 ROS 2，因此只能在配有[伴随计算机](#offboard-companion-computer)的系统上运行。

## 安全设置（失效保护） {#safety-settings-failsafe}

PX4 提供可配置的失效保护系统，在发生异常时保护并恢复载具。这些设置允许你指定可安全飞行的区域和条件，以及触发失效保护后应执行的操作（例如着陆、保持位置，或返回指定地点）。

> **说明**：只能指定_首次_失效事件发生时采取的操作。首次失效保护触发后，系统会进入专门的处理逻辑；之后再次触发的失效条件将交由单独的系统级和载具专用代码处理。

主要的失效保护区域／条件包括：

- 电池电量低。
- 遥控器（RC）信号丢失。
- 位置丢失（全球位置估计质量过低）。
- 外部控制丢失（例如与伴随计算机失去连接）。
- 数据链路丢失（例如与地面控制站失去遥测连接）。
- 违反地理围栏（限制载具在虚拟圆柱区域内飞行）。
- 任务失效保护（防止在新的起飞地点执行上一次任务）。
- 交通避让（例如由 ADS-B 应答机数据触发）。

更多信息请参阅[安全设置](../config/safety.md)（基本配置）。

## 航向与方向 {#heading-and-directions}

所有载具、船艇和飞机都具有航向，即根据前进方向定义的朝向。

![机架航向](../../assets/concepts/frame_heading.png)

> **说明**：对于 VTOL 尾座式构型，航向是相对于多旋翼构型定义的（即载具起飞、悬停和着陆时的姿态）。

了解载具的航向非常重要，这样才能使自动驾驶仪的方向与载具的运动方向一致。即使多旋翼从各个方向看起来对称，它仍然有航向！制造商通常会使用不同颜色的螺旋桨或机臂标示机头方向。

![机架航向俯视图](../../assets/concepts/frame_heading_top.png)

本指南的示意图使用红色标示多旋翼的前侧螺旋桨，以表示航向。

航向的详细说明见[飞控方向设置](../config/flight_controller_orientation.md)。

