# 执行器配置与测试

<Badge type="tip" text="PX4 v1.14" />

**Actuators Setup（执行器设置）**页面用于自定义飞行器的具体几何结构、将执行器和电机分配给飞控输出，并测试执行器和电机的响应。

<a id="overview"></a>

## 概述

在 _QGroundControl_ 中打开此页面：**“Q”（应用程序菜单）> Vehicle Setup（飞行器设置）> Actuators（执行器）**选项卡。页面上显示的项目取决于[选定的机架](../config/airframe.md)；默认输出映射见[机架参考](../airframes/airframe_reference.md)。

此页面分为三个部分：

- [几何结构](#geometry)：配置[选定机架](../config/airframe.md)的几何结构，包括[电机](#motor-geometry)的数量、位置和属性，以及[操纵面](#control-surfaces-geometry)和[电机倾转舵机](#motor-tilt-servo-geometry)的数量及属性。
- [执行器输出](#actuator-outputs)：将电机、操纵面和其他执行器分配给指定输出。
- [执行器测试](#actuator-testing)：测试电机和执行器的运动方向/速度是否符合预期。

下图展示了一种四旋翼飞行器的设置页面：该飞行器采用 X 型布局，将 4 个电机映射到 AUX1 至 AUX4 输出，并指定连接的是 DShot1200 电调；同时也将 PWM400 AUX 输出映射为降落伞和起落架的控制输出。

![多旋翼执行器（QGC）](../../assets/config/actuators/qgc_actuators_mc_aux.png)

::: info
默认只显示最常用的设置。勾选右上角的 **Advanced（高级）**复选框可显示全部设置。
:::

<a id="geometry"></a>

## 几何结构

几何结构部分用于设置与所选[机架](../config/airframe.md)相关的可配置参数，包括[电机](#motor-geometry)的数量和位置，以及[操纵面](#control-surfaces-geometry)的数量、功能和属性。对于 VTOL 倾转旋翼飞行器，还会显示[倾转舵机](#motor-tilt-servo-geometry)的数量和属性。

::: info
界面会根据所选机架定制：

- 只显示所选机架类型中**可配置**的字段；不能在此机架上配置的字段会隐藏。
- 目前，电机位置示意图只适用于多旋翼机架。
:::

<a id="motor-geometry"></a>

### 电机几何结构

电机几何结构部分允许设置电机数量、相对位置以及其他电机属性。

大多数电机属性适用于所有机架，少数属性只适用于特定机架。例如，`Tilted by`（倾转舵机）仅适用于[倾转旋翼 VTOL](#motor-geometry-vtol-tiltrotor)，而 `Axis`（轴向）仅适用于[标准 VTOL](#motor-geometry-standard-vtol)。

多旋翼机架的几何设置会显示各电机相对 x、y 位置的示意图。其他机架的电机位置概览请参阅[机架参考](../airframes/airframe_reference.md)。

下面各节介绍几何结构的核心概念，以及若干不同机架的具体配置。

<a id="motor-geometry-multicopter"></a>

#### 电机几何结构：多旋翼

下图显示了四旋翼多旋翼机架在启用和未启用高级设置时的几何配置。

![多旋翼几何结构（QGC）](../../assets/config/actuators/qgc_actuators_mc_geometry_marked.png)

首先，通过 **Motors（电机）**下拉选项设置电机数量（上图示例为 4 个）。

随后可分别为每台电机设置：

- `Position X`：以米为单位的 [X 位置](#motor-position-coordinate-system)。
- `Position Y`：以米为单位的 [Y 位置](#motor-position-coordinate-system)。
- `Position Z`：以米为单位的 [Z 位置](#motor-position-coordinate-system)。
- （高级）`Direction CCW`：勾选表示电机逆时针旋转；不勾选则表示顺时针旋转。
- （高级）`Bidirectional`：勾选表示电机为[双向电机](#bidirectional-motors)。
- （高级）`Slew Rate`：设置电机输出从当前值到达最大值所允许的最短时间。更多信息见[操纵面几何结构](#control-surfaces-geometry)。

::: info
`X`、`Y`、`Z` 位置使用 [FRD 坐标系，并以**重心**为参考](#motor-position-coordinate-system)。注意，这个参考点不一定与飞控位置相同！
:::

<a id="motor-geometry-vtol-quadrotor-tailsitter"></a>

#### 电机几何结构：VTOL 四旋翼尾座式

下图展示了 [VTOL 四旋翼尾座式](../airframes/airframe_reference.md#vtol-tailsitter)的电机几何结构（其他 VTOL 尾座式飞行器的配置方法也类似）。

其电机配置字段与[多旋翼几何结构](#motor-geometry-multicopter)相同。

![尾座式 VTOL 电机几何结构](../../assets/config/actuators/qgc_geometry_tailsitter_motors.png)

<a id="motor-geometry-vtol-tiltrotor"></a>

#### 电机几何结构：VTOL 倾转旋翼

下图展示了[通用四旋翼飞机 VTOL 倾转旋翼](../airframes/airframe_reference.md#vtol_vtol_tiltrotor_generic_quadplane_vtol_tiltrotor)的电机几何结构（其他[VTOL 倾转旋翼](../airframes/airframe_reference.md#vtol_vtol_tiltrotor_generic_quadplane_vtol_tiltrotor)的配置方法也类似）。

![倾转旋翼 VTOL 电机几何结构](../../assets/config/actuators/qgc_geometry_tiltrotor_motors.png)

- `Tilted by`：对应的倾转舵机。舵机属性在[电机倾转舵机几何结构](#motor-tilt-servo-geometry)中定义。

<a id="motor-geometry-standard-vtol"></a>

#### 电机几何结构：标准 VTOL

下图展示了[通用标准 VTOL](../airframes/airframe_reference.md#vtol_standard_vtol_generic_standard_vtol)的电机几何结构（其他“标准 VTOL”的配置方法也类似）。

![标准 VTOL 电机几何结构](../../assets/config/actuators/qgc_geometry_standard_vtol_motors.png)

其电机配置字段大多与[多旋翼几何结构](#motor-geometry-multicopter)相同。另外还有用于指定电机对飞行器施力方向的字段（标准 VTOL 的悬停电机通常设为“向上”，推进电机设为“向前”）。

- `Axis`：可选 `Upwards`（向上）、`Downwards`（向下）、`Forwards`（向前）、`Backwards`（向后）、`Leftwards`（向左）、`Rightwards`（向右）或 `Custom`（自定义）。
  - 选择 `Custom` 后，界面会显示另外三个字段，用于设置电机朝向。

<a id="motor-geometry-other-vehicles"></a>

#### 电机几何结构：其他飞行器

其他类型的飞行器会根据其机架类型定义合适的电机几何结构。这些电机通常也具有上文所述的属性。

例如，固定翼可能只有一个推进电机；而采用差速转向的地面车辆则会有油门电机和转向电机。

<a id="motor-position-coordinate-system"></a>

#### 电机位置坐标系

电机位置使用机体 FRD 坐标系：X 轴朝前，Y 轴朝右，Z 轴朝下。

坐标系原点位于飞行器**重心**（COG）。这**不一定**与自动驾驶仪所在位置相同。

![执行器重心参考示意图](../../assets/config/actuators/quadcopter_actuators_cg_reference.png)

<a id="bidirectional-motors"></a>

#### 双向电机

有些飞行器会使用双向电机（即能够正转和反转的电机）。例如，既需要前进也需要后退的地面车辆，或使用可双向旋转推进电机的 VTOL 飞行器。

如果使用双向电机，请务必勾选相应电机的 **Reversible（可反转）**复选框（该选项显示在“高级”设置中）。

![可反转](../../assets/config/actuators/qgc_geometry_reversible_marked.png)

还必须确保对应电调配置正确（例如，DShot 电调须启用 3D 模式；可通过 [DShot 命令](../peripherals/dshot.md#commands)进行设置）。

<a id="control-surfaces-geometry"></a>

### 操纵面几何结构

几何结构面板中的操纵面部分用于设置飞行器所装操纵面的数量和类型。有些情况下还需要设置微调值和转换速率。高级用户也可以配置横滚、偏航和俯仰比例系数（通常默认值即可，无需调整）。下图是具有两个副翼的飞行器示例。副翼只影响横滚，因此俯仰和偏航字段处于禁用状态。

![操纵面设置示例](../../assets/config/actuators/control_surfaces_geometry.png)

::: info
默认只显示最常用的设置。勾选页面右上角的 **Advanced（高级）**复选框可显示全部设置。
:::

字段说明：

- `Control Surfaces`：操纵面数量（请先设置此项）。
- `Type`：每个操纵面的类型：`LeftAileron`（左副翼）、`RightAileron`（右副翼）、`Elevator`（升降舵）、`Rudder`（方向舵）、`Left Elevon`（左升降副翼）、`Right Elevon`（右升降副翼）、`Left V-Tail`（左 V 尾）、`Right V-Tail`（右 V 尾）、`Left Flap`（左襟翼）、`Right Flap`（右襟翼）、`Airbrakes`（减速板）或 `Custom`（自定义）。
- `Roll Torque`：执行器绕横滚轴的控制效能（归一化范围为 -1 到 1）。[通常使用默认执行器值](#actuator-roll-pitch-and-yaw-scaling)。
- `Pitch Torque`：执行器绕俯仰轴的控制效能（归一化范围为 -1 到 1）。[通常使用默认执行器值](#actuator-roll-pitch-and-yaw-scaling)。
- `Yaw Torque`：执行器绕偏航轴的控制效能（归一化范围为 -1 到 1）。[通常使用默认执行器值](#actuator-roll-pitch-and-yaw-scaling)。
- `Trim`：添加到执行器的偏移量，使其在无输入时保持居中。此值可能需要反复试调。优先使用改进后的 `PWM_CENT` 设置：[PWM 操纵面](#pwm-control-surfaces-that-move-both-directions-about-a-neutral-point)。
- <a id="slew_rate"></a>（高级）`Slew Rate`：限制电机/舵机信号通过其完整输出范围所需的最短时间，单位为秒。
  - 此设置限制执行器的变化速率（未设置时不限制速率）。对于移动过快可能受损或扰乱飞行的执行器，例如 VTOL 倾转旋翼的倾转执行器或快速移动的襟翼，建议使用此设置。
  - 例如，设置为 2.0 时，电机/舵机输出从 0 到 1 的变化不能在少于 2 秒的时间内完成（对于可反转电机，范围为 -1 到 1）。
- （高级）`Flap Scale`：执行器在“全襟翼”状态下的偏转程度，范围为 [0, 1]（见下文[襟翼和扰流板比例配置](#flap-scale-and-spoiler-scale-configuration)）。可将气动操纵面配置为襟翼，或补偿主襟翼产生的力矩。
- （高级）`Spoiler Scale`：执行器在“全扰流板”状态下的偏转程度，范围为 [0, 1]（见下文[襟翼和扰流板比例配置](#flap-scale-and-spoiler-scale-configuration)）。可将气动操纵面配置为扰流板，或补偿主扰流板产生的力矩。
- （仅 VTOL）`Lock control surfaces in hover`（悬停时锁定操纵面）：
  - `Enabled`：大多数飞行器悬停时不使用操纵面。可启用此项锁定操纵面，避免其影响飞行动力学。
  - `Disabled`：对于悬停时需要使用操纵面的飞行器，应禁用此项，例如使用升降副翼控制俯仰和偏航的双尾座式飞行器。若飞行器在高速或强风下悬停时使用操纵面提供额外稳定性，也应禁用此项。

<a id="flap-scale-and-spoiler-scale-configuration"></a>

#### 襟翼和扰流板比例配置

“襟翼控制”和“扰流板控制”是气动配置，可由飞行员手动发出命令（例如通过 RC），也可由控制器自动设置。例如，飞行员或着陆系统可能会启用“扰流板控制”，以便在着陆前降低空速。

这些配置是一种**抽象**控制方式：控制器通过它告知分配器，翼面气动特性应相对于“全襟翼”或“全扰流板”状态调整多少，范围为 [0,1]，其中 `1` 表示全行程。分配器随后会使用任意可用操纵面来实现所需配置，通常包括襟翼、副翼和升降舵。

执行器界面中的 `Flap Scale` 和 `Spoiler Scale` 设置会告知分配器：副翼、升降舵、襟翼、扰流板及其他操纵面分别对所请求的“襟翼控制”和/或“扰流板控制”值贡献多少。具体而言，它们表示控制器要求“全襟翼”或“全扰流板”时，每个操纵面应偏转多少。

以下示例飞行器有两个副翼、一个升降舵、一个方向舵和两个襟翼：

![襟翼和扰流板执行器配置示例](../../assets/config/actuators/qgc_actuators_tab_flaps_spoiler_setup.png)

- 两个襟翼的 `Flap Scale` 都设为 1，表示襟翼控制达到 1 时，它们会完全偏转。襟翼的[转换速率](#slew_rate)为 0.5/s，意味着完全偏转需要 2 秒（通常建议为襟翼设置转换速率，以减小其运动造成的扰动）。
- 副翼的主要职责是提供所请求的横滚力矩。它们的 `Spoiler Scale` 另设为 0.5，因此控制器请求全扰流板时，副翼还会额外向上偏转 50%。因此，副翼总偏转量等于提供横滚力矩的（非对称）偏转，加上用于满足扰流板设定值的（对称）偏转。
- 升降舵的主要职责是提供俯仰力矩。它的 `Flap Scale` 和 `Spoiler Scale` 字段也设有非零值，用于补偿襟翼和扰流板执行器产生的俯仰力矩。此例中，当襟翼完全展开时，升降舵会向上偏转 0.3，以抵消襟翼造成的低头力矩。

<a id="actuator-roll-pitch-and-yaw-scaling"></a>

#### 执行器横滚、俯仰和偏航比例

::: info
对于绝大多数机架配置，不应更改各操纵面类型的默认值。
:::

`Roll scale`、`Pitch scale` 和 `Yaw scale` 值表示执行器绕对应轴的归一化控制效能。

调节这些值属于低层/高级设置，通常只有在调校耦合操纵面（例如同时控制俯仰和横滚的升降副翼）时才需要。需要了解：

- 输入的数值会直接写入控制分配矩阵，之后通过求逆将期望力矩（归一化值）转换为控制信号。
- 增大比例系数会**减小**操纵面的偏转量（因为矩阵会被求逆）。

<!-- For more information see: []() (PX4 Dev Summit, 2022) -->

<a id="control-surface-deflection-convention"></a>

#### 操纵面偏转约定

可从中立位置向两个方向偏转的操纵面包括：副翼、升降副翼、V 尾、A 尾和方向舵。

为了确保控制器给出正向或负向输入时，这些操纵面始终按预期方向运动，必须定义一种与舵机实际安装方式无关的偏转方向约定。

正输入会使操纵面产生正偏转。下图展示了正输入对应的运动方向：

![操纵面偏转](../../assets/config/actuators/plane_control_surface_convention.png)

总结如下，正输入会导致：

- **水平操纵面：**向上运动，包括副翼和升降副翼。
- **垂直操纵面：**向右运动，包括方向舵。
- **混合操纵面：**向上/向右运动，包括 V 尾和 A 尾。

::: tip
减速板、扰流板和襟翼等操纵面只能从中立位置朝一个方向偏转。

对此类操纵面，正输入始终表示从中立位置开始偏转（0：无效果，1：最大效果），与操纵面本身运动的方向无关。它们不会响应负输入。
:::

<!-- Also see this comment: https://github.com/PX4/PX4-Autopilot/blob/96b03040491e727752751c0e0beed87f0966e6d4/src/modules/control_allocator/module.yaml#L492 -->

<a id="motor-tilt-servo-geometry"></a>

### 电机倾转舵机几何结构

[VTOL 倾转旋翼飞行器](../frames_vtol/tiltrotor.md)可通过倾转电机，在悬停和向前飞行之间转换。本节用于定义倾转舵机的属性。在倾转旋翼的电机几何设置中，会将这些舵机映射到指定电机。

下图展示了[上文所示倾转旋翼电机几何结构](../config/actuators.md#motor-geometry-vtol-tiltrotor)的倾转舵机设置示例。

![倾转舵机几何结构设置示例](../../assets/config/actuators/tilt_servo_geometry_config.png)

可设置的值：

- `Tilt servos`：舵机（可倾转电机）的数量。
- `Angle at min tilt`：相对于 z 轴的[最大倾转角](#tilt-servo-coordinate-system)，单位为度。
- `Angle at max tilt`：相对于 z 轴的[最小倾转角](#tilt-servo-coordinate-system)，单位为度。
- `Tilt direction`：`Towards front`（朝前，x 轴正方向）或 `Towards right`（朝右，y 轴正方向）。
- `Use for control`：[用于偏航/俯仰控制的倾转舵机](#tilt-servos-for-yawpitch-control)：
  - `None`：不使用力矩控制。
  - `Yaw`：使用倾转舵机控制偏航。
  - `Pitch`：使用倾转舵机控制俯仰。
  - `Both Yaw and Pitch`：同时用倾转舵机控制偏航和俯仰。

<a id="tilt-servo-coordinate-system"></a>

#### 倾转舵机坐标系

下图显示了倾转旋翼角度的坐标系。倾转角的参考方向是正上方（0°）。电机朝飞行器前方或右方倾转时角度为正；朝后方或左方倾转时角度为负。

![倾转轴](../../assets/config/actuators/tilt_axis.png)

`Angle at min tilt` 和 `Angle at max tilt` 表示倾转舵机的运动范围。最小倾转角是两个角度中**数值较小者**（不取绝对值）。

如上图，最小/最大倾转向量为 **P<sub>0</sub>** 和 **P<sub>1</sub>**，两个倾转角都为正，但 **θ<sub>0</sub>** 较小，则：

- `Angle at min tilt` = **θ<sub>0</sub>**
- `Angle at max tilt` = **θ<sub>1</sub>**

::: info
如果将图像镜像，使 **P<sub>0</sub>** 和 **P<sub>1</sub>** 倾转到 -x、-y 象限，则两个倾转角都为负。由于 **θ<sub>1</sub>** 比 **θ<sub>0</sub>** 更负（数值更小），它就是 `Angle at min tilt`。

类似地：

- 舵机在竖直向上与向前位置之间运动时，`min=0`、`max=90`。
- 舵机围绕竖直向上位置对称移动 45° 时，`min=-45`、`max=45`。
- 舵机在竖直向上与向后位置之间运动时，`min=-90`、`max=0`。
:::

`Tilt direction` 表示舵机在飞行器的哪个平面内倾转：朝 `Front`（前方）或 `Right`（右方）。在图中，这由 **α** 表示，其值只能是 0（前）或 90（右）。

<a id="tilt-servos-for-yawpitch-control"></a>

#### 用于偏航/俯仰控制的倾转舵机

倾转舵机可以绕一个或多个轴提供力矩，用于控制飞行器的偏航或俯仰：

- 常见做法是用此方式控制偏航，不过有四台或更多电机的飞行器通常会直接使用电机控制偏航。
- 俯仰通常通过差动电机推力控制。对于无法采用差动推力的机架（例如[双旋翼飞行器](https://www.youtube.com/watch?v=hfss7nCN40A)），用倾转舵机控制俯仰会很有用。

是否启用此功能由 `Use for control` 设置决定。

<a id="actuator-outputs"></a>

## 执行器输出

**Actuator Outputs（执行器输出）**部分用于将当前机架使用的电机、操纵面舵机和其他执行器分配到飞控的物理输出，并设置这些输出的参数。

![执行器输出 - 多旋翼示意图](../../assets/config/actuators/qgc_actuators_mc_outputs.png)

系统会为连接的飞控所支持的每条输出总线显示单独选项卡：PWM MAIN（I/O 板输出）、PWM AUX（FMU 板输出）和 UAVCAN。

电机和执行器（也称为[功能](#output-functions)）可以分配到任意可用总线上的任意物理输出。

::: info
控制电机时，优先使用 PWM AUX 输出，而不是 PWM MAIN 输出（前者延迟较低）。
:::

PWM 输出按硬件定时器分组。同组所有输出必须使用相同协议和频率工作（例如，组内所有输出均使用 400 Hz 的 PWM 信号）。因此，通常以不同频率工作的舵机和电机不能映射到同一输出组。

PWM AUX 选项卡上的 CAP 输出通常用于[相机拍摄/触发输入](../camera/fc_connected_camera.md#trigger-configuration)。不过，也可以将 CAP 输出映射到其他输出功能，其他 AUX 输出也可以用作相机拍摄/触发输入。

::: info
配置相机拍摄/触发输入后，必须重启才能生效。
:::

应根据电机和舵机的实际接线，将功能分配给对应输出；随后使用下文介绍的[执行器测试](#actuator-testing)确定合适的输出参数值。详细步骤见[输出分配与配置](#output-assignment-and-configuration)。

<a id="output-functions"></a>

### 输出功能

输出功能用于将机架的“逻辑功能”（例如 `Motor 1` 或 `Landing gear`）映射到物理输出（例如 FMU 输出引脚 2）。因此，几乎任何用途都可以使用某个物理输出引脚。

有些功能只适用于特定机架或输出类型，其他机架/类型不会显示这些功能。

可选功能包括：

- `Disabled`：输出未分配功能。
- `Constant_Min`：输出恒定最小值（-1）。
- `Constant_Max`：输出恒定最大值（+1）。
- `Motor 1` 至 `Motor 12`：输出对应编号的电机。只显示当前机架允许的电机。
- `Servo 1` 至 `Servo 8`：舵机输出。根据机架具体分配功能，例如“倾转舵机”“左副翼”。
- `Peripheral via Actuator Set 1` 至 `Peripheral via Actuator Set 6`：参见 [MAVLink 通用执行器控制](../payloads/generic_actuator_control.md#generic-actuator-control-with-mavlink)。
- `Landing Gear`：起落架输出。
- `Parachute`：降落伞输出。正常使用时输出最小值；触发故障保护时输出最大值。
- `RC Roll`：RC 横滚直通输出（[RC_MAP_ROLL](../advanced_config/parameter_reference.md#RC_MAP_ROLL) 将 RC 通道映射到此输出）。
- `RC Pitch`：RC 俯仰直通输出（[RC_MAP_PITCH](../advanced_config/parameter_reference.md#RC_MAP_PITCH) 将 RC 通道映射到此输出）。
- `RC Throttle`：RC 油门直通输出（[RC_MAP_THROTTLE](../advanced_config/parameter_reference.md#RC_MAP_THROTTLE) 将 RC 通道映射到此输出）。
- `RC Yaw`：RC 偏航直通输出（[RC_MAP_YAW](../advanced_config/parameter_reference.md#RC_MAP_YAW) 将 RC 通道映射到此输出）。
- `RC Flaps`：RC 襟翼直通输出（[RC_MAP_FLAPS](../advanced_config/parameter_reference.md#RC_MAP_FLAPS) 将 RC 通道映射到此输出）。
- `RC AUXn` 至 `RC AUX1`：用于[通过 RC 直通控制任意载荷](../payloads/generic_actuator_control.md#generic-actuator-control-with-rc)的输出。
- `Gimbal Roll`：控制云台横滚。
- `Gimbal Pitch`：控制云台俯仰。
- `Gimbal Yaw`：控制云台偏航。
- `Gripper` <Badge type="tip" text="PX4 v1.14" />：控制夹爪开/关。
- `Landing_Gear_Wheel` <Badge type="tip" text="PX4 v1.14" />：控制起落架轮的展开。

以下功能只能用于 FMU 输出：

- `Camera_Trigger`：相机触发输出。通过 [`TRIG_MODE==0`](../advanced_config/parameter_reference.md#TRIG_MODE) 启用，并通过 `TRIG_*` 参数配置。
- `Camera_Capture`：接收图像拍摄通知的输入。通过 [`CAM_CAP_FBACK==0`](../advanced_config/parameter_reference.md#CAM_CAP_FBACK) 启用，并通过 `CAM_CAP_*` 参数配置。
- `PPS_Input`：每秒脉冲（PPS）输入捕获，用于 GPS 同步。通过 [`PPS_CAP_ENABLE==0`](../advanced_config/parameter_reference.md#PPS_CAP_ENABLE) 启用。

::: info
功能列表在源代码 [/src/lib/mixer_module/output_functions.yaml](https://github.com/PX4/PX4-Autopilot/blob/main/src/lib/mixer_module/output_functions.yaml) 中定义。此列表对应 PX4 v1.15。
:::

<a id="actuator-testing"></a>

## 执行器测试

右下角的 **Actuator Testing（执行器测试）**部分提供滑块，用于测试执行器和电机，并确定合适的设置值。为[执行器输出](#actuator-outputs)部分中定义的每项输出提供一个滑块。下图展示了典型 VTOL 倾转旋翼机架对应的滑块。

![执行器测试滑块](../../assets/config/actuators/vtol_tiltrotor_sliders_example.png)

必须先启用 **Enable Sliders（启用滑块）**开关才能使用滑块。滑块可驱动电机/舵机在整个行程范围内运动，并可“吸附”到上锁和最小位置。

::: info
启用 **Enable sliders（启用滑块）**开关后，除非移动对应滑块，否则执行器/电机不会动作。这是一项安全功能，可防止打开开关时电机突然运动。
:::

可通过滑块验证以下项目：

1. 执行器（电机、操纵面等）已分配给预期的输出。
1. 电机处于 `disarmed`（已上锁）PWM 输出值时不会转动。
1. 电机处于 `minimum`（最小）PWM 输出值时仅以极低速度转动。
1. 电机能沿预期方向产生**正推力**。
1. 操纵面处于 `disarmed` 输出值时位于正确的空闲位置。
1. 操纵面沿[操纵面偏转约定](#control-surface-deflection-convention)所定义的方向运动。
1. 电机倾转舵机处于 `disarmed` 输出值时位于正确的空闲位置。
1. 电机倾转舵机沿[倾转舵机约定](#tilt-servo-coordinate-system)所定义的方向运动。

<a id="output-assignment-and-configuration"></a>

## 输出分配与配置

在[执行器输出](#actuator-outputs)部分分配输出功能并配置输出；通常使用[执行器测试](#actuator-testing)滑块确定合适的配置值：

- 若多旋翼电机连接到 PWM 输出，可使用[识别并分配电机](#multicopter-pwm-motor-assignment)按钮，**半自动**完成电机分配。
- 可使用滑块分配/检查电机和其他执行器的输出，见[手动分配输出](#output-assignment-manual)。
- 也可使用滑块确定所有输出的上锁值、最小值和最大值，详见[电机配置](#motor-configuration)、[操纵面设置](#control-surface-setup)和[倾转舵机设置](#tilt-servo-setup)。

<a id="multicopter-pwm-motor-assignment"></a>

### 多旋翼 PWM：电机分配

可使用 **Identify & Assign Motors（识别并分配电机）**按钮，通过半自动流程将电机分配给 PWM 输出。

::: info
这是最简单的电机分配方法，但目前只支持**多旋翼飞行器**上连接到 PWM 输出的电机（UAVCAN 输出和其他机架类型不支持此功能）。其他机架请按照[手动分配输出](#output-assignment-manual)中的说明操作。
:::

:::warning
分配输出或进行任何测试前，请先从电机上拆下螺旋桨。
:::

![识别电机按钮](../../assets/config/actuators/identify_motors_button.png)

点击此按钮后，QGC 会向一个电机发送命令使其旋转。要将该电机分配到某个输出，只需在屏幕上选择对应的电机。随后 QGC 会转动下一个电机供你分配，依次进行。

操作步骤：

1. 设置与机架电机相符的电机几何结构。
1. 选择要分配电机的 PWM 选项卡。
1. 点击 **Identify & Assign Motors（识别并分配电机）**按钮。
1. 某个电机开始旋转（如果停止得太快，来不及辨认，可点击 **Spin Motor Again（再次旋转电机）**）。

   在几何结构部分选择对应的电机。

   ![识别/分配电机过程截图](../../assets/config/actuators/identify_motors_in_progress.png)

1. 分配完所有电机后，此工具会设置正确的输出映射，然后退出。

<a id="output-assignment-manual"></a>

### 手动分配输出

:::warning
分配输出或进行任何测试前，请先从电机上拆下螺旋桨。
:::

可以使用[执行器测试](#actuator-testing)部分中的滑块，**手动**分配电机和舵机的执行器输出。

分配执行器：

1. 首先，在 **Actuator Outputs（执行器输出）**部分，将功能分配给你认为**可能**正确的输出。
1. 在 **Actuator Testing（执行器测试）**部分打开 **Enable sliders（启用滑块）**开关。
1. 移动要测试的执行器对应滑块：
   - 将电机滑块移到最小推力位置。
   - 将舵机滑块移到接近中间的位置。
1. 检查飞行器上哪个执行器发生运动。它应与几何配置中的执行器位置相符（[机架参考](../airframes/airframe_reference.md)展示了多种标准机架的电机位置）。
   - 如果正确的执行器运动，则继续下一步。
   - 如果错误的执行器运动，则调换输出分配。
   - 如果没有任何部件运动，先将滑块调到行程中间位置；如仍无动作，再继续增加。若依然没有动作，可能是输出未连接、电机未供电或输出配置错误。需要进一步排查（例如尝试其他执行器输出，检查是否有任何部件运动）。
1. 将滑块返回“已上锁”位置（电机滑块底部，舵机滑块中间）。
1. 对所有执行器重复以上步骤。

<a id="motor-configuration"></a>

### 电机配置

::: info
如果使用 PWM 或 OneShot 电调，应先执行[电调校准](../advanced_config/esc_calibration.md)（该主题也介绍 PWM 专用电机配置）。

[DShot](../peripherals/dshot.md) 电调无需配置指令范围，只需设置旋转方向。
:::

:::warning
拆下螺旋桨！
:::

电机配置的目标是设置合适的输出值，使电机满足以下要求：

- 已上锁时（PWM 输出值为 `disarmed`）不转动。
- 在 `minimum`（最小）PWM 输出值时能够以极低但可靠的速度转动。
- `maximum`（最大）PWM 输出值尽可能低，同时能使电机达到最高转速。
- 沿预期方向产生**正推力**。

对每个电机：

1. 将电机滑块拉到底，使其吸附到最低位置。此时电机输出为 `disarmed` 值。
   - 确认此位置下电机不转。
   - 如果电机仍在转动，在[执行器输出](#actuator-outputs)部分将对应 PWM `disarmed` 值调低，直到电机停止。
2. 缓慢向上移动滑块，直到吸附到 `minimum`（最小）位置。此时电机输出为 `minimum` 值。
   - 确认电机在此位置下非常缓慢地转动。
   - 如果电机不转或转得太快，则在[执行器输出](#actuator-outputs)中调整对应 PWM `minimum` 值，直到电机几乎刚好能够转动。

     ![PWM 最小输出](../../assets/config/actuators/pwm_minimum_output.png)
     ::: info
     DShot 输出无需此项设置。
     :::

3. 增大滑块值，直到能够确认电机旋转方向正确，并且能够沿预期方向产生正推力。
   - 预期推力方向取决于飞行器类型。例如，多旋翼推力应始终朝上；固定翼的推力则应使飞行器向前运动。
   - 对 VTOL，当倾转舵机处于[倾转舵机约定](#tilt-servo-coordinate-system)定义的 0° 位置时，推力应朝上。下文也介绍如何测试[倾转舵机](#tilt-servo-setup)。
   - 如果推力方向错误，可能需要[反转电机](#reversing-motors)。
4. 将滑块增至最大值，使电机快速转动。将 PWM 输出的 `maximum` 值从默认值开始逐渐调低。每次以 25 μs 为步长小幅增加数值，并听电机声音的音调变化。“最佳”最大值是最后一次仍能听到音调变化时所对应的数值。

<a id="control-surface-setup"></a>

### 操纵面设置

首先设置每组输出中舵机使用的**帧率**。通常设为舵机支持的最高值。下文以最常见的 PWM50 为例说明如何设置。

![操纵面上锁值 1500 设置](../../assets/config/actuators/control_surface_disarmed_1500.png)

::: info
你几乎肯定需要将默认 400 Hz 帧率调低，因为舵机很少支持该频率（若不支持，舵机通常会发出“异常”噪声）。PWM 舵机更常使用 PWM50。如果确实需要高速舵机，DShot 通常更合适。
:::

<a id="pwm-control-surfaces-that-move-both-directions-about-a-neutral-point"></a>

#### PWM：可围绕中立点双向运动的操纵面

为便于设置舵机中立点，可为每个舵机使用 `PWM_MAIN_CENTx` / `PWM_AUX_CENTx` 参数定义双线性曲线。这样正向和负向偏转量可以不同：

![舵机非对称偏转](../../assets/config/actuators/servo_pwm_center.png)

设置方法：

1. 将所有操纵面的 `Trim` 设为 `0.00`：

   ![PWM 微调](../../assets/config/actuators/control_surface_trim.png)

1. 设置 `PWM_MAIN_CENTx` / `PWM_AUX_CENTx`，使操纵面保持在中立位置（与翼型对齐）。对于 PWM 舵机，该值通常约为 `1500`（接近舵机行程中点）。

   ![操纵面微调](../../assets/config/actuators/pwm_center_output.png)

2. 逐渐增大各舵机的 `Maximum`，直到达到所需偏转量。可使用遥控手动模式检查偏转（此时 [`COM_PREARM_MODE`](../advanced_config/parameter_reference.md#COM_PREARM_MODE) 应设为 `Always`），也可使用滑块。
3. 逐渐减小各舵机的 `Minimum`，直到达到所需偏转量。
4. 设置 `Disarmed` 值。通常最好让它与 `Center` 值相同。

::: info
如果要在设置 `Center` 后保留舵机的线性运动特性，应调整 `Minimum` 或 `Maximum`，使两个区间（`min` 至 `cent` 和 `cent` 至 `max`）长度相等。

![线性 PWM 调整](../../assets/config/actuators/servo_pwm_linear.png)
:::

<a id="non-pwm-control-surfaces-that-move-both-directions-about-a-neutral-point"></a>

#### 非 PWM：可围绕中立点双向运动的操纵面

可围绕中立点双向运动的操纵面包括：副翼、升降副翼、V 尾、A 尾和方向舵。

设置方法：

0. 将所有 `PWM_MAIN_CENTx` 和 `PWM_AUX_CENTx` 设为默认值（-1），否则无法进行微调。

1. 设置 `Disarmed` 值，使操纵面在上锁时保持中立。对于 PWM 舵机，该值通常约为 `1500`（接近舵机行程中点）。

   ![操纵面上锁值 1500 设置](../../assets/config/actuators/control_surface_aileron_setup.png)

2. 向上移动操纵面滑块（正向命令），检查其运动方向是否符合[操纵面约定](#control-surface-deflection-convention)。
   - 副翼、升降副翼、V 尾、A 尾和其他水平操纵面应向上运动。
   - 方向舵和其他“纯垂直”操纵面应向右运动。

   ::: tip
   滑块运动方向必须符合操纵面约定，才能消除不同舵机安装方式造成的差异并统一控制方向。向上移动滑块时，发送给舵机的输出值实际上可能会降低。
   :::

   如果操纵面运动方向相反，勾选 `Rev Range`（反转范围）复选框。

3. 再次移动滑块，使其回到中间位置，检查操纵面是否与机翼中立位置对齐。
   - 如果没有对齐，可为操纵面设置 **Trim（微调）**值。

     ::: info
     此操作在几何结构面板的 `Trim` 设置中完成，通常需要通过“试错”找到合适值。
     ![操纵面微调](../../assets/config/actuators/control_surface_trim.png)
     :::

   - 为操纵面设置微调值后，将其滑块移离中心再松开，然后再移回中间的上锁位置。确认操纵面现在处于中立位置。

::: tip
如果任一舵机的 `PWM_MAIN_CENTx` 或 `PWM_AUX_CENTx` 未设为默认值（-1），系统会自动移除所有操纵面的 `Trim` 值，防止新旧微调工具混用。
:::

::: info
除了使用滑块外，还可以将 [`COM_PREARM_MODE`](../advanced_config/parameter_reference.md#COM_PREARM_MODE) 参数设为 `Always` 来进行测试：

- 这样即使飞行器已上锁，仍可控制舵机，并持续将 `Trim` 设置应用到操纵面。
- 可以尝试设置不同的 `Trim` 值并检查对齐情况，直到满意为止。
:::

<a id="control-surfaces-that-move-from-neutral-to-full-deflection"></a>

#### 从中立位置单向运动到全偏转的操纵面

只能从中立位置朝一个方向偏转的操纵面包括：减速板、扰流板和襟翼。

对此类操纵面，应根据其完整运动范围设置 PWM 最小值和最大值。然后将 `Disarmed` 值设为最小值或最大值中与操纵面“中立”位置相对应的那个值。对于襟翼，中立位置是襟翼完全收回并与机翼齐平的位置。

一种设置方法如下：

0. 将所有 `PWM_MAIN_CENTx` 和 `PWM_AUX_CENTx` 设为默认值（-1），否则无法进行微调。
1. 将 `Disarmed` 设为 `1500`、`Min` 设为 `1200`、`Max` 设为 `1700`，使这些值处于舵机行程中间附近。
2. 向上移动对应滑块，检查操纵面是否运动并向外伸出（即离开上锁位置）。若不是，勾选 `Rev Range`（反转范围）复选框。
3. 将滑块启用在上锁位置，然后调整 `Disarmed` 信号值，直到操纵面收回/与机翼齐平。这可能需要增大或减小 `Disarmed` 值：
   - 如果该值向 `Min` 方向减小，则将 `Min` 设为与 `Disarmed` 相同。
   - 如果该值向 `Max` 方向增大，则将 `Max` 设为与 `Disarmed` 相同。
4. 未设置为与 `Disarmed` 相同的另一个值决定操纵面可伸出的最大行程。将滑块移到最高位置，然后调整该值（`Max` 或 `Min`），使滑块到顶时操纵面完全伸出。
5. （仅适用于 PWM 舵机）将 `Center` 设为 `Min` 和 `Max` 的中间值。

::: info 特别提示：襟翼
在某些飞行器构型中，两个襟翼可能由同一个输出控制。此时，必须确认向上移动对应滑块时两个襟翼都会展开。如果一个舵机工作正常而另一个不工作，则需要使用第三方舵机编程器改变舵机方向。也可以将运动方向不正确的舵机移到独立舵机输出通道，再通过 `Rev range` 复选框反转其方向。
:::

<a id="tilt-servo-setup"></a>

### 倾转舵机设置

首先设置每组输出中舵机使用的**帧率**。通常设为舵机支持的最高值。下文以最常见的 PWM50 为例。注意，此处设置方法与上文操纵面设置相同。

![倾转舵机设置](../../assets/config/actuators/tilt_servo_setup.png)

对每个倾转舵机：

1. 设置 `Disarmed` 值（例如 PWM 舵机可设为 `1000` 或 `2000`），确保上锁时舵机位于预期方向。
2. 将舵机滑块置于最低位置，确认增大数值会使舵机指向几何结构部分定义的 `Angle at Min Tilt`。

   ![倾转舵机几何结构设置](../../assets/config/actuators/tilt_servo_geometry_config.png)

3. 将舵机滑块置于最高位置，确认电机正推力会指向几何结构部分定义的 `Angle at Max Tilt`。

<a id="other-notes"></a>

### 其他说明

- 如果使用安全按钮，必须先按下该按钮，才能测试执行器。
- 仍可使用紧急停止开关立即停止电机。
- 只有移动对应滑块，舵机才会实际运动。
- 可使用参数 [COM_MOT_TEST_EN](../advanced_config/parameter_reference.md#COM_MOT_TEST_EN) 完全禁用执行器测试。
- 也可以在 Shell 中使用 [actuator_test](../modules/modules_command.md#actuator-test) 进行执行器测试。
- VTOL 在**固定翼飞行**期间会自动关闭朝上的电机：
  - 标准 VTOL：关闭定义为多旋翼电机的电机。
  - 倾转旋翼：关闭未关联倾转舵机的电机。
  - 尾座式飞行器在固定翼飞行期间不会关闭任何电机。
- 可使用以下公式，将操纵面微调转换为 PWM 微调：

  `PWM_MAIN_CENTx = ((PWM_MAX - PWM_MIN) / 2) * CA_SV_CSx_TRIM + PWM_MIN + ((PWM_MAX - PWM_MIN) / 2)`

<a id="reversing-motors"></a>

### 反转电机

电机必须按照几何配置中定义的方向旋转（通过 **Direction CCW** 复选框设置）。如果有电机旋转方向不正确，必须将其反转。

有以下几种方法：

- 如果将电调配置为 [DShot](../peripherals/dshot.md)，可通过界面永久反转旋转方向。如果使用 DShot 电机，执行器滑块下方会显示 **Set Spin Direction（设置旋转方向）**按钮。点击后会弹出对话框，可在其中选择要设置方向的电机。

  ![设置旋转方向按钮](../../assets/config/actuators/reverse_dshot.png)

  注意，系统无法读取电机当前旋转方向，因此可能需要尝试两种设置。

- 交换三根电机线中的任意两根（交换哪两根都可以）。

  ::: info
  如果电机没有使用子弹头连接器，则需要重新焊接。这也是推荐使用 DShot 电调的原因之一。
  :::
