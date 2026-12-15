# Aion Robotics R1 差速无人车

<Badge type="tip" text="PX4 v1.15" /> <Badge type="info" text="已停产" />

::: warning
R1 已停产，制造商不再供货。英文指南提到，其他渠道可能还有库存或二手设备。
:::

PX4 曾使用 [Aion R1](https://www.aionrobotics.com/) 测试和改进差速驱动功能，以及 [RoboClaw 2×15 A](https://www.basicmicro.com/RoboClaw-2x15A-Motor-Controller_p_10.html) 等电机控制器的驱动程序。其他车辆如果也使用 RoboClaw，可参考本章的接线和驱动配置。英文指南对本套配置列出的驾驶模式为手动模式（MANUAL）。

![Aion Robotics R1 无人地面车辆](../../assets/airframes/rover/aion_r1/r1_rover_no_bg.png)

## 部件清单 {#parts-list}

- Aion R1 底盘（已停产）。
- [RoboClaw 2×15 A 电机控制器](https://www.basicmicro.com/RoboClaw-2x15A-Motor-Controller_p_10.html)，另见 [R1 所用 RoboClaw 的规格说明](https://resources.basicmicro.com/aion-robotics-r1-autonomous-robot/)。
- [Auterion Skynode](../companion_computer/auterion_skynode.md)。

## 装配 {#assembly}

飞控系统各部件安装在一个 3D 打印支架上。本例将 [Auterion Skynode](../companion_computer/auterion_skynode.md) 接到 Pixhawk 转接板，再通过转接板的串口连接 RoboClaw 电机控制器。

![R1 上的 3D 打印安装支架和飞控部件](../../assets/airframes/rover/aion_r1/r1_assembly.png)

::: info
如果使用标准 Pixhawk，可以将 RoboClaw 直接连接到飞控，无需转接板。
:::

将 RoboClaw 接到飞控上合适的串口（UART），例如 `GPS2` 或 `TELEM1`。其余接线见 [RoboClaw 用户手册](https://downloads.basicmicro.com/docs/roboclaw_user_manual.pdf)中的 **Packet Serial Wiring** 一节。下图是原文已经验证过的接法。

![RoboClaw 串口、编码器与电机接线图](../../assets/airframes/rover/aion_r1/wiring_r1.jpg)

## PX4 配置 {#px4-configuration}

### 选择无人车机架 {#rover-configuration}

在 QGroundControl 的[基础配置](../config/index.md)中打开[机架](../config/airframe.md)选项卡，在 **Rover** 类别下选择 **Aion Robotics R1 UGV**。

![在 Rover 分类中选择 Aion Robotics R1 UGV](../../assets/airframes/rover/aion_r1/r1_airframe.png)

### 配置 RoboClaw {#roboclaw-configuration}

先打开 QGroundControl 的[参数编辑器](../advanced_config/parameters.md)，设置串行通信和编码器参数。

| 参数 | 设置方法 |
| --- | --- |
| [RBCLW_SER_CFG](../advanced_config/parameter_reference.md#RBCLW_SER_CFG) | 选择 RoboClaw 实际连接的串口，例如 `GPS2`。 |
| [RBCLW_COUNTS_REV](../advanced_config/parameter_reference.md#RBCLW_COUNTS_REV) | 车轮转一圈对应的编码器计数。原文测试的 RoboClaw 2×15 A 配置使用 `1200`，其他底盘应按编码器和车轮传动关系调整。 |
| [RBCLW_ADDRESS](../advanced_config/parameter_reference.md#RBCLW_ADDRESS) | 控制器在总线上的地址，默认为 `128`。通常无需更改。若修改控制器地址，请同时修改 PX4 参数，使两端一致。 |

::: info
同一总线上的各个 RoboClaw 控制器都必须使用唯一地址。PX4 只有一个地址参数 `RBCLW_ADDRESS`，因而本驱动不支持在同一辆车上配置多个 RoboClaw 控制器。
:::

接着进入[执行器配置与测试](../config/actuators.md)，在 **Actuator Outputs** 列表中选择 RoboClaw 驱动。图中给出了各通道所分配的功能、上锁值、最小值和最大值。

![QGroundControl 中的 RoboClaw 执行器输出设置](../../assets/airframes/rover/aion_r1/roboclaw_actuator_config_qgc.png)

如果车辆装有两个以上的电机，可以给多个电机分配同一功能。输出值看上去与常规 PWM 值不同，原因可参阅 [RoboClaw 用户手册](https://downloads.basicmicro.com/docs/roboclaw_user_manual.pdf)中 **Packet Serial → Compatibility Commands** 一节。前进指令的数据范围是 0～127，其中 `127` 为全速前进，`64` 约为半速前进，`0` 为完全停止。

## 相关资料 {#see-also}

- [roboclaw 驱动模块](../modules/modules_driver.md#roboclaw)
- [RoboClaw 用户手册](https://downloads.basicmicro.com/docs/roboclaw_user_manual.pdf)
