# 装配无人机系统

本主题提供基本说明和链接，介绍如何连接并装配运行 PX4 的典型无人机系统（UAS）的核心部件。根据机型不同，这些部件包括飞控、GPS、外置磁力计、空速传感器（固定翼和 VTOL 通常需要）、手动控制器和/或遥测电台、电机和/或其他控制执行器、任务载荷以及电源系统。

::: tip
如果你要装配特定类型的飞行器，请参阅相应机型章节中的专题：

- [多旋翼](../assembly/assembly_mc.md)
- [VTOL](../assembly/assembly_vtol.md)
- [固定翼](../assembly/assembly_fw.md)
:::

本指南主要针对使用 [Pixhawk 系列](../flight_controller/pixhawk_series.md)飞控（FC）的系统，尤其是采用 [Pixhawk 接头标准](https://github.com/pixhawk/Pixhawk-Standards/blob/master/DS-009%20Pixhawk%20Connector%20Standard.pdf)的飞控。对于这类飞控，大部分“布线”工作只需将部件用随附线缆连接到相应标签的接口即可。

::: info 如果你的飞控不采用该接头标准……
未采用接头标准的 Pixhawk 系列飞控通常会提供连接 Pixhawk 标准部件所需的线缆。对于其他飞控，你可能需要手工制作线缆和接头。

[飞控专用装配指南](#flight-controller-specific-assembly-guides)包含特定飞控的接线与配置说明；制造商网站上的指南也可能提供相关信息。
:::

## 飞控概览

下图展示了 CUAV 和 Holybro 的 Pixhawk v6x 飞控。它们的接口非常相似，因为二者都是采用了 [Pixhawk 接头标准](https://github.com/pixhawk/Pixhawk-Standards/blob/master/DS-009%20Pixhawk%20Connector%20Standard.pdf)的 [Pixhawk 标准自动驾驶仪](../flight_controller/autopilot_pixhawk_standard.md)。

<img src="../../assets/assembly/pixhawk6x_holybro.jpg" width="300px" title="Holybro Pixhawk6x" /><img src="../../assets/assembly/pixhawk6x_cuav.jpg" width="300px" title="Cuav Pixhawk6x" />

下表列出了标准接口、各飞控上的接口标签及用途。不同飞控的接口大体相同、名称相近，核心外设的连接方式也一致。

| Pixhawk 接头标准 | Holybro | CUAV | 连接设备…… |
| --- | --- | --- | --- |
| 完整 GPS + 安全开关 | GPS1 | GPS&SAFETY | 主 GNSS 模块（GPS、磁力计、安全开关、蜂鸣器、LED） |
| 基本 GPS | GPS2 | GPS2 | 辅助 GNSS 模块（GNSS/磁力计） |
| CAN | CAN1/CAN2 | CAN1/CAN2 | DroneCAN 设备，例如 GNSS 模块、电机等 |
| 遥测 | TELEM (1,2,3) | TELEM (1,2,3) | 遥测电台、伴随计算机、MAVLink 相机等 |
| 模拟电源 | POWER (1,2) | POWER (1,2) | SMBus（I2C）电源模块 |
| I2C | I2C | 无 | 其他 I2C 外设 |
| SPI | SPI | SPI6 | SPI 设备（注意：接口为 11 针，不是标准中的 6 针） |
| PX4 完整调试接口 | FMU DEBUG | FMU DEBUG、IO DEBUG | 调试 Pixhawk “x”系列飞控 |
| Pixhawk Mini 调试接口 | 无 | 无 | 调试其他 Pixhawk 型号 |

还有一些不属于标准但两款飞控共有的接口：以太网口（`ETH`）、`SBUS OUT`、`AD&IO`、`USB` 和 USB-C。

二者也存在一些重要区别，尤其是 RC 控制协议和 PWM 输出的接线方式。相应章节会详细说明。

::: tip
连接外设前，请先断开飞控电源！即使在某些情况下并非绝对必要，这仍是推荐的最佳做法。
:::

## 安装和调整飞控方向

理想情况下，应将飞控安装在[机架](../assembly/mount_and_orient_controller.md)上尽可能靠近飞行器重心的位置，正面朝上，箭头指向飞行器前方。

为降低振动对飞控内部 IMU 和陀螺仪的影响，如果随飞控提供了安装泡棉，应使用该泡棉；否则请遵循制造商的建议。

::: info
若因空间限制等原因无法按推荐/默认方向安装飞控，必须在自动驾驶仪软件中配置实际安装方向：[飞控方向](../config/flight_controller_orientation.md)。
:::

## GNSS/磁力计（以及蜂鸣器、安全开关和 LED）

Pixhawk 自动驾驶仪系统通常包含一个主 [GNSS/磁力计模块](../gps_compass/#supported-gnss)，并集成[蜂鸣器](../getting_started/px4_basic_concepts.md#buzzer)、[安全开关](../getting_started/px4_basic_concepts.md#safety-switch)和[用户界面 LED](../getting_started/led_meanings.md#ui-led)；系统也可能配备第二个 GPS/磁力计模块。PX4 还支持具有厘米级精度的 [RTK GNSS](../gps_compass/rtk_gps.md) 模块。

GNSS/磁力计模块应安装在机架上尽可能远离其他电子设备的位置，以减少磁力计受到的电磁干扰。只要方向标记正面朝上并指向飞行器前方，或相对于该方向沿任一轴偏转 45° 的整数倍，校准时就会自动检测安装方向。如果采用其他角度，则需要手动设置方向。详情参阅[安装磁力计（或 GNSS/磁力计）](../assembly/mount_gps_compass.md)。

模块通过串口或 CAN 总线连接。

### 串口 GNSS 模块

主 GNSS/磁力计模块连接到飞控上标有 `GPS1` 或 `GPS&SAFETY` 的接口，该接口应为 10 针 JST GH 接头。若有第二个 GNSS/磁力计模块，则连接到标有 `GPS2` 的 6 针接口。

![GPS 接线](../../assets/assembly/gnss_connections.png)

::: details
Pixhawk 接头标准中的 10 针_完整 GPS + 安全开关接口_用于连接主 GNSS。它包含 GNSS 使用的 UART、磁力计使用的 I2C，以及用于[蜂鸣器](../getting_started/px4_basic_concepts.md#buzzer)、[安全开关](../getting_started/px4_basic_concepts.md#safety-switch)和[用户界面 LED](../getting_started/led_meanings.md#ui-led)的引脚。PX4 默认将该 UART 配置为主 GPS。

若飞控上有 6 针_基本 GPS 接口_，它只提供 UART 和 I2C。PX4 不一定会将其配置为第二个 GPS 接口。你可以按照[串口配置](../peripherals/serial_configuration.md)中的说明自行检查和配置。

也可以使用其他 UART 接口连接此类 GPS 模块，但可能需要自行制作合适的线缆，并按照上述链接中的说明配置接口。你还可以使用其他 I2C 接口连接独立磁力计，或连接 GNSS/磁力计模块中的磁力计。
:::

### DroneCAN GNSS 模块

DroneCAN GNSS/磁力计模块连接到 CAN 总线接口，这类接口通常标记为 `CAN1` 和 `CAN2`（如上图所示）。连接和配置说明参见 [DroneCAN](../dronecan/index.md) 主题。

### RTK GNSS 模块

[RTK GNSS](../gps_compass/rtk_gps.md) 模块与普通 GNSS 模块一样，连接到飞控专用串口或 CAN 接口。请注意，地面站还需要一个独立的基站模块（详见 [RTK GNSS](../gps_compass/rtk_gps.md)）。

## 空速传感器

[空速传感器](../sensor/airspeed.md)是固定翼和 VTOL 机架的强烈推荐配置。它们非常重要，因为自动驾驶仪没有其他方法来检测失速。

几乎所有空速传感器都支持通过 [I2C 总线](../sensor_bus/i2c_general.md)连接，可以像下图中的 Holybro 空速传感器与 Pixhawk 6C 一样插入 Pixhawk 标准 I2C 接口。无需单独为传感器供电。

![连接到 Pixhawk 6C 的空速传感器](../../assets/assembly/airspeed_sensor_i2c.png)

如果可用的 I2C 接口不足以连接所有外设，可以使用 I2C 总线分线器将一个接口扩展为多个接口。

::: warning
部分 I2C 设备的 SCL/SDA 信号线采用 5 V 电平，而 Pixhawk 标准 I2C 接口要求 3.3 V。将这类设备连接到 Pixhawk 飞控时，可以使用 I2C 电平转换器。
:::

## 测距传感器

[测距传感器](../sensor/rangefinders.md)可以显著提升飞行器的可靠性和性能，某些应用场景还必须使用测距传感器：

- 测距传感器能够显著改善着陆效果：
  - 提高着陆检测的可靠性。
  - 传感器可以帮助检测触地前适当减速的时机，从而使着陆更平稳。
  - 若高度估计不准确或触地点高度设置错误，可降低发生严重撞击着陆的风险。
- 支持地形跟随。
- 在 GNSS 拒止环境中飞行时，若配合[光流传感器](#optical-flow)，可实现可靠的状态估计。
- 对 VTOL 而言，在靠近地面时可以停用“推力辅助”（pusher assist）。

对于固定翼飞机，强烈建议使用[测距传感器](../sensor/rangefinders.md)，因为它可以支持正确的着陆拉平动作；没有该传感器，固定翼的自动平稳着陆几乎无法实现。

测距传感器不像某些其他部件那样有通用接口。不同测距仪可能通过 I2C、CAN、串口甚至 PWM 输入连接！

如何将特定传感器接入 PX4，请参阅[测距传感器](../sensor/rangefinders.md)主题和制造商文档。

## 光流传感器 {#optical-flow}

[光流](../sensor/optical_flow.md)是一种计算机视觉技术，利用朝下的摄像头和朝下的测距传感器来估计飞行器相对于地面的速度。在建筑物内、地下或其他 GNSS 拒止环境中导航时，可以用它准确估计速度。

光流传感器可能同时集成摄像头和测距传感器，也可能只集成摄像头（此时还需要单独的测距传感器）。光流传感器的连接方式没有统一标准，可能使用 I2C、CAN、通过串口传输的 MAVLink 等接口。

如何将特定光流传感器接入 PX4，请参阅[光流传感器](../sensor/optical_flow.md)主题和制造商文档。

## 无线电控制（可选）

[遥控（RC）系统](../getting_started/rc_transmitter_receiver.md)可用于手动控制 UAS。RC 系统由两部分组成：连接到飞控的机载无线电接收机，以及集成在手持遥控器中的地面无线电发射机。

::: tip
PX4 的自主飞行模式_不要求_配备手动遥控器。但在新机架首次调试时，RC 系统必不可少；对于其他需要低延迟手动控制的用途，也强烈建议配备 RC 系统。
:::

Spektrum/DSM、S.BUS、PPM 等是多种 RC 标准中的一部分。[遥控发射机和接收机](../getting_started/rc_transmitter_receiver.md)介绍如何选择并对频兼容的发射机/接收机。

RC 接口不属于 Pixhawk 接头标准的一部分。[连接接收机](../getting_started/rc_transmitter_receiver.md#connecting-receivers)一节说明如何识别适合所用接收机的接口。

通常可以根据飞控上的标签轻松判断正确接口：

- Spektrum/DSM 接收机通常连接到标签中含 `DSM` 的输入，例如 `DSM`、`DSM/SBUS RC`、`DSM RC`、`DSM/SBUS/RSSI`。
- PPM 或 SBUS 接收机连接到 RC 输入，通常标为 `RC IN`，也可能标为 `SBUS` 或 `PPM`。
- Pixhawk 飞控通常会附带连接常见 RC 接收机所需的线缆。

## 遥测电台（可选）

[遥测电台](../telemetry/index.md)可供[地面控制站](../getting_started/px4_basic_concepts.md#ground-control-stations)（GCS）在飞行中与飞行器通信。GCS 能通过图形界面监视和控制 UAS、编辑/上传/执行任务、查看连接的相机视频、拍摄视频和照片等。

如图所示，将机载电台连接到 `TELEM1` 接口。另一部电台连接到地面站计算机或移动设备（通常通过 USB）。

![遥测接线](../../assets/assembly/telemetry_connections.png)

低功率遥测电台（<1.5 A）由接口供电，通常无需额外配置。

如果使用功率/传输距离更大的电台或其他接口，则需要通过 BEC 单独供电，并调整遥测接口的数据速率。你可能还需要配置电台本身；如果使用 IP 电台，可能需要通过以太网连接电台。具体配置请查阅电台专用文档。

::: details

- `TELEM1` 已配置为适用于低功率电台（例如 [SIK 电台](../telemetry/sik_radio.md)）的常见数据速率。
- 如果电台支持更高的数据速率，可以根据 PX4 和制造商文档调整[串口配置](../peripherals/serial_configuration.md)。
- 低功率电台，例如大多数 [SIK 电台](../telemetry/sik_radio.md)和传输距离约 300 m 的 [Wi-Fi 遥测电台](../telemetry/telemetry_wifi.md)，由飞控供电。
- [Microhard 串口电台](../telemetry/microhard_serial.md)等大功率电台需要单独供电，且可能需要配置（参见 PX4 和制造商文档）。
- 也可以将遥测电台连接到 `TELEM2` 和 `TELEM3`（如果有）。但请注意，`TELEM2` 默认配置为连接伴随计算机，若要连接地面站，可能需要[重新配置](../peripherals/mavlink_peripherals.md)。

:::

## SD 卡

强烈建议安装 SD 卡。SD 卡还用于[记录和分析飞行数据](../getting_started/flight_reporting.md)以及使用 DroneCAN/UAVCAN 总线硬件。许多飞控出厂时已安装 SD 卡，但仍应查阅飞控文档确认。

:::tip
详情参见[基本概念 > SD 卡（可移动存储）](../getting_started/px4_basic_concepts.md#sd-cards-removable-memory)。
:::

## 电源与执行器

下图展示了飞控、电机、飞行控制舵机、其他执行器及系统之间可能采用的接线方式，包含电源连接和 PWM 控制信号连接。具体飞行器的电机和执行器数量可能不同，但使用 PWM 输出时的布线_方法_大致相同！

![固定翼电机与舵机、PM、BEC 接线](../../assets/assembly/power_all_fw.png)
![电机与舵机、PM、PDB、BEC 接线](../../assets/assembly/power_all.png)

以下各节将详细说明每个部分。

::: tip
如果使用 [DroneCAN 电调](../peripherals/esc_motors.md#dronecan)，控制信号将连接到 CAN 总线，而不是图中的 PWM 输出。
:::

### 飞控供电

Pixhawk 飞控需要稳压电源，能够持续提供约 5 V/3 A（请检查具体飞控的要求）！这足以为飞控本身和少量低功耗外设供电，例如 GNSS 模块、RC 接收机和低功率遥测电台；但不足以为电机、执行器和其他外设供电。

通常使用[电源模块](../power_module/index.md)为飞控分出稳压电源，同时测量整个系统的电池电压和总电流，供 PX4 估算电源状态。电源模块连接到飞控的电源接口，通常标为 `POWER`；有冗余电源的飞控可能标为 `POWER 1` 或 `POWER 2`。下图展示了一种连接方式。

![连接到 CUAV Pixhawk 6x 的电源模块](../../assets/assembly/power_module_cuav_analog.jpg)

电源模块的另一个输出为其他部件提供电池电源，包括电机和执行器、大功率电台，以及摄像头、夹爪等部分任务载荷。

::: tip
飞控制造商通常会推荐适用于其飞控的电源模块，有时还会推荐包含合适电源模块的_电源分配板_（PDB）。你不必一定使用制造商推荐的电源模块（或 PDB），但这样通常最容易确保供电满足飞控要求，并符合其电源接口预期的通信协议。
:::

::: info
有些飞控的电源接口通过 CAN 总线传输电源信息。例如，CUAV Pixhawk 6x 有 I2C 电源接口 `POWER 1` 和 `POWER 2`，以及 CAN 接口 `POWER C1` 和 `POWER C2`。尽管电源接口属于 Pixhawk 接头标准的一部分，仍应查阅具体飞控文档了解供电设置。
:::

### 电源分配板（PDB）

本例中，电池输出首先连接到电源分配板（PDB），再由 PDB 将输入电源分配到多个并联输出。PDB 并非必需，但它可以简化布线，尤其适用于电机较多的飞行器。

功能更强的 PDB 可能集成电源模块（此时可取代独立电源模块）、用于控制多个电机的电调，以及为舵机和其他外设供电的 BEC（电池消除电路）。

### 电机

无刷电机通过电调（ESC，电子调速器）供电和控制。PWM 电调通过两根输入线从电池取电，通过三针连接器中的两根输入线接收飞控控制信号，并通过三根输出线连接电机。

电源线应绞合，以减少电磁干扰，并尽可能缩短、整齐地布置在机架上。

PWM 输出总线上的任意输出都可以连接到执行器、电机或其他 PWM 控制硬件；随后可在配置[执行器输出](../config/actuators.md#actuator-outputs)时，将输出映射到 PX4 控制的具体执行器。

注意：

- 建议将电调连接到 FMU PWM 总线输出，因为其延迟低于 IO PWM 输出。PWM 输出通常标为 `AUX` 或 `MAIN`。如果两者都有，优先使用 `AUX`；否则使用 `MAIN`。
- [DShot 电调](../peripherals/dshot.md)（推荐）只能使用 FMU PWM 输出。
- 电机输出应尽可能集中在一起，而不要随意分散到 FMU 和 IO 总线两侧。这是因为若为某个输出分配了特定功能（例如 DShot 电调），相邻的空闲引脚就不能再分配给 DShot 电调以外的用途。

### 舵机

舵机用于操纵飞行控制面和任务载荷执行器。下图展示了典型的电源和控制接线方式。

![舵机接线](../../assets/assembly/servos.png)

PWM 舵机采用三线连接器，同时提供电源和 PWM 控制信号（中间引脚为电源/电压正极）。舵机输出可以连接到任意引脚或总线，之后在 PX4 中配置输出功能即可。

飞控本身不能为电源轨供电！可以使用电池消除电路（BEC）将电池电压转换为稳压电压，供给 PWM 输出总线中间的“Power”电源轨，进而为所有连接的舵机供电。

::: warning
电源轨只能使用 BEC 提供的一种电压。如果所用舵机不能全部接受相同电压，就必须为使用不同电压的舵机单独供电。
:::

## 其他外设

大功率电台、摄像头等其他外设有各自的供电要求，通常由独立 BEC 供电。

可选或较少见部件的接线与配置说明，见[硬件选择与设置](../hardware/drone_parts.md)中针对各类外设的专题。

## 装机教程

在特定机架上装配自动驾驶系统，取决于所用硬件，包括尺寸、几何形状、材料、安装点及具体部件。因此，无法用一套通用说明涵盖所有情况。

我们提供了一些具体装机示例，说明实际装配过程。以下教程展示了多种飞行器从头到尾的设置与配置过程。

- [多旋翼套件](../frames_multicopter/kits.md)
- [多旋翼 DIY 装机](../frames_multicopter/diy_builds.md)
- [固定翼 DIY 装机](../frames_plane/diy_builds.md)
- [标准 VTOL](../frames_vtol/standardvtol.md)
- [尾座式 VTOL](../frames_vtol/tailsitter.md)
- [倾转旋翼 VTOL](../frames_vtol/tiltrotor.md)
- 查看[机架装机示例](../airframes/index.md)，了解不同机架的完整装配案例。

## 飞控专用装配指南 {#flight-controller-specific-assembly-guides}

::: tip
你的[飞控](../flight_controller/index.md)制造商文档中可能还包含下列清单之外的专用指南，或比以下指南更新的内容。
:::

这些指南介绍如何在机架外连接自动驾驶系统的核心部件，适用于多款热门[飞控](../flight_controller/index.md)，并会推荐同一制造商的传感器、电源系统和其他部件。

- [CUAV Pixhawk V6X 接线快速入门](../assembly/quick_start_cuav_pixhawk_v6x.md)
- [CUAV V5+ 接线快速入门](../assembly/quick_start_cuav_v5_plus.md)
- [CUAV V5 nano 接线快速入门](../assembly/quick_start_cuav_v5_nano.md)
- [Holybro Pixhawk 6C 接线快速入门](../assembly/quick_start_pixhawk6c.md)
- [Holybro Pixhawk 6X 接线快速入门](../assembly/quick_start_pixhawk6x.md)
- [Holybro Pixhawk 5X 接线快速入门](../assembly/quick_start_pixhawk5x.md)
- [Holybro Pixhawk 4 接线快速入门](../assembly/quick_start_pixhawk4.md)
- [Holybro Pixhawk 4 Mini（已停产）接线快速入门](../assembly/quick_start_pixhawk4_mini.md)
- [Holybro Durandal 接线快速入门](../assembly/quick_start_durandal.md)
- [Holybro Pix32 v5 接线快速入门](../assembly/quick_start_holybro_pix32_v5.md)
- [Cube 接线快速入门](../assembly/quick_start_cube.md)（适用于所有 Cube 型号）
- [Pixracer 接线快速入门](../assembly/quick_start_pixracer.md)
- [mRo（3DR）Pixhawk 接线快速入门](../assembly/quick_start_pixhawk.md)

## 另请参阅

- [无人机组件与零部件](../getting_started/px4_basic_concepts.md#drone-components-parts)（基本概念）
- [任务载荷](../getting_started/px4_basic_concepts.md#payloads)（基本概念）
- [硬件选择与设置](../hardware/drone_parts.md)：了解如何连接和配置特定飞控、传感器和其他外设（例如固定翼使用的空速传感器）。
  - [安装飞控](../assembly/mount_and_orient_controller.md)
  - [减振](../assembly/vibration_isolation.md)
  - [安装磁力计](../assembly/mount_gps_compass.md)
- [多旋翼竞速机设置](../config_mc/racer_setup.md)：竞速机专用装配和配置说明（竞速机通常不安装 GNSS 模块）。
