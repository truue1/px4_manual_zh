# Offboard 模式与外部控制接口

{{mode-icons}}

在 Offboard 模式下，飞行器按飞行控制软件栈以外的系统（如伴随计算机）给出的设定值运动。外部控制器可以指定位置、速度、加速度、姿态、姿态角速度，或推力和力矩。传输方式包括 MAVLink、[MAVSDK](https://mavsdk.mavlink.io/) 等 MAVLink API，以及 [ROS 2](../ros2/index.md)。

PX4 要求外部控制器连续发送在线信号。使用 MAVLink 时，支持的设定值消息本身就是在线信号。使用 ROS 2 时，在线信号由 [OffboardControlMode](../msg_docs/OffboardControlMode.md) 消息提供。**应以高于 2 Hz 的频率持续发送，超过 1 秒后再请求进入 Offboard 模式。** 信号中断后，PX4 会收回控制权。

::: info 使用条件
- 根据控制层级，飞行器需要相应的位置、位姿或姿态信息，可由 GPS、光流、视觉惯性里程计或动作捕捉系统等提供。
- 默认情况下，遥控器仅用于切换模式。若完全不使用手动控制器，可将 [COM_RC_IN_MODE](../advanced_config/parameter_reference.md#COM_RC_IN_MODE) 设为 `4`（Stick input disabled，禁用摇杆输入）。
- 在 Offboard 模式下解锁，或飞行中切换到此模式之前，飞控就必须已经在接收连续的 MAVLink 设定值或 ROS 2 `OffboardControlMode` 消息。消息频率不足会导致飞控退出本模式。
- PX4 对坐标系、消息字段及取值的支持取决于机型和消息类型。使用前请逐项核对下文所列的组合。
:::

## 在线信号和控制指令 {#description}

Offboard 用于控制飞行器的运动和姿态。外部控制期间，如果在线信号频率降到 2 Hz 以下，持续时间超过 [COM_OF_LOSS_T](#COM_OF_LOSS_T)，PX4 就会退出 Offboard，尝试着陆或执行其他失效保护动作。具体动作取决于遥控输入是否可用以及 [COM_OBL_RC_ACT](#COM_OBL_RC_ACT) 的设置。

以让飞行器保持当前位置为例，两个接口对消息发送的要求如下。

| 接口 | 如何持续表明控制器在线 | 如何保持位置 |
| --- | --- | --- |
| MAVLink | 设定值消息同时携带在线信号和指令。 | 持续发送以当前位置为目标的设定值消息。 |
| ROS 2 | 持续发布 [OffboardControlMode](../msg_docs/OffboardControlMode.md)。 | 另向相应的 uORB 设定值主题发布指令。目标不变时，[TrajectorySetpoint](../msg_docs/TrajectorySetpoint.md) 只需发布一次，在线信号仍须持续发送。 |

Offboard 只支持有限的 MAVLink 命令和消息。执行[起飞](../flight_modes_mc/takeoff.md)、[着陆](../flight_modes_mc/land.md)、[返航](return.md)等操作时，通常可直接使用相应的飞行模式。上传、下载任务则在任何模式下都能进行。

## ROS 2 消息 {#ros-2-messages}

除提供心跳外，`OffboardControlMode` 还有两个作用。

1. 指定外部设定值从 [PX4 控制架构](../flight_stack/controller_diagrams.md)中的哪个层级接入，并停用被跳过的控制器。
2. 确定需要哪些有效估计值（位置或速度），以及应使用哪些设定值消息。

`OffboardControlMode` 的消息字段如下。`timestamp` 是自系统启动以来的微秒数。

```text
uint64 timestamp

bool position
bool velocity
bool acceleration
bool attitude
bool body_rate
bool thrust_and_torque
bool direct_actuator
```

::: warning
下表适用于多旋翼、固定翼和 VTOL。无人车支持的标志和组合见[无人车](#rover)一节。
:::

布尔字段按从上到下的顺序判定，`position` 优先于 `velocity`，`velocity` 又优先于 `acceleration`，依此类推。**第一个为真的字段**决定所需的有效估计和设定值消息。下表每一行都要求排在该字段之前的标志为假，之后的标志取值不影响选择。

| 控制量 | 第一个为真的字段 | 所需估计 | 消息 |
| --- | --- | --- | --- |
| 位置（NED） | `position` | 位置 | [TrajectorySetpoint](../msg_docs/TrajectorySetpoint.md) |
| 速度（NED） | `velocity` | 速度 | [TrajectorySetpoint](../msg_docs/TrajectorySetpoint.md) |
| 加速度（NED） | `acceleration` | 速度 | [TrajectorySetpoint](../msg_docs/TrajectorySetpoint.md) |
| 姿态（FRD） | `attitude` | 无位置或速度要求 | [VehicleAttitudeSetpoint](../msg_docs/VehicleAttitudeSetpoint.md) |
| 机体角速度（FRD） | `body_rate` | 同上 | [VehicleRatesSetpoint](../msg_docs/VehicleRatesSetpoint.md) |
| 推力和力矩（FRD） | `thrust_and_torque` | 同上 | [VehicleThrustSetpoint](../msg_docs/VehicleThrustSetpoint.md) 和 [VehicleTorqueSetpoint](../msg_docs/VehicleTorqueSetpoint.md) |
| 直接控制电机、舵机 | `direct_actuator` | 同上 | [ActuatorMotors](../msg_docs/ActuatorMotors.md) 和 [ActuatorServos](../msg_docs/ActuatorServos.md) |

例如，`position` 和 `velocity` 都为假而 `acceleration` 为真时，PX4 需要有效的**速度估计**，设定值通过 `TrajectorySetpoint` 发送。

::: info
使用 ROS 2 控制飞行器前，请先熟悉 [ROS 2 与 PX4 的坐标系约定](../ros2/user_guide.md#ros-2-px4-frame-conventions)。NED 为北、东、地（向下），FRD 为前、右、下。
:::

### 多旋翼 {#copter}

**[px4_msgs::msg::TrajectorySetpoint](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/msg/versioned/TrajectorySetpoint.msg)** 支持以下三种输入组合。各量均在 NED 坐标系中表示，位置、速度、加速度的单位依次为 m、m/s 和 m/s²。

| 控制目标 | 字段取值 | 前馈项 |
| --- | --- | --- |
| 位置 | `position` 有效 | `velocity` 和 `acceleration` 中非 `NaN` 的值作为内环控制器的前馈项。 |
| 速度 | `position` 为 `NaN`，`velocity` 有效 | `acceleration` 中非 `NaN` 的值作为内环前馈项。 |
| 加速度 | `position`、`velocity` 均为 `NaN`，`acceleration` 有效 | 直接指定加速度设定值。 |

**[px4_msgs::msg::VehicleAttitudeSetpoint](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/msg/versioned/VehicleAttitudeSetpoint.msg)** 使用四元数 `q_d` 和推力设定值 `thrust_body`。`q_d` 表示机体 FRD 坐标系与 NED 坐标系之间的旋转。推力在机体 FRD 坐标系中表示，归一化范围为 `[-1, 1]`。当 `yaw_sp_move_rate` 不是 `NaN` 时，它作为地球坐标系下的偏航角速度前馈项，单位为 rad/s。

**[px4_msgs::msg::VehicleRatesSetpoint](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/msg/versioned/VehicleRatesSetpoint.msg)** 同时使用 `roll`、`pitch`、`yaw` 和 `thrust_body`。所有量均在机体 FRD 坐标系下表示。三轴角速度单位为 rad/s，推力归一化到 `[-1, 1]`。

### 无人车 {#rover}

无人车模块同样使用 `OffboardControlMode` 选择控制模式，再用相应的消息设置目标值。可用组合与飞行器有所不同。

| 接口 | 适用场景 |
| --- | --- |
| [无人车专用设定值](#rover-setpoints)（推荐） | 常规驾驶控制，可选位置、速度、油门、姿态、角速度和转向。 |
| [执行器设定值](#actuator-setpoints) | 通过 [ActuatorMotors](../msg_docs/ActuatorMotors.md) 和 [ActuatorServos](../msg_docs/ActuatorServos.md) 直接控制执行器。 |
| [轨迹设定值](#deprecated-trajectory-setpoint)（已弃用） | 使用通用的 [TrajectorySetpoint](../msg_docs/TrajectorySetpoint.md) 消息。 |

#### 无人车专用设定值 {#rover-setpoints}

无人车模块按图中的层级向下传递设定值。

![无人车控制层级与设定值传递关系](../../assets/middleware/ros2/px4_ros2_interface_lib/rover_control_structure.svg)

PX4 采用收到的最高层设定值来生成下层设定值。这样生成的值会覆盖外部提供的下层值。因此，有效输入有两种形式。

- 单独提供[位置](../msg_docs/RoverPositionSetpoint.md)设定值。
- 从左侧分支选[速度](../msg_docs/RoverSpeedSetpoint.md)或[油门](../msg_docs/RoverThrottleSetpoint.md)，再从右侧分支选[姿态](../msg_docs/RoverAttitudeSetpoint.md)、[角速度](../msg_docs/RoverRateSetpoint.md)或[转向](../msg_docs/RoverSteeringSetpoint.md)。左右分支可以任意配对。

下表列出所有有效组合。仅将 [OffboardControlMode](../msg_docs/OffboardControlMode.md) 中表列的一个标志设为 `true`，其余标志均设为 `false`。某些组合还须发布值为 `NaN` 的上层设定值，以免无人车模块覆盖实际要控制的量。

| 发布有效值的消息 | 设为 `true` 的标志 | 另须发布 `NaN` 的消息 |
| --- | --- | --- |
| `RoverPositionSetpoint` | `position` | 无 |
| `RoverSpeedSetpoint` + `RoverAttitudeSetpoint` | `velocity` | 无 |
| `RoverSpeedSetpoint` + `RoverRateSetpoint` | `velocity` | `RoverAttitudeSetpoint` |
| `RoverSpeedSetpoint` + `RoverSteeringSetpoint` | `velocity` | `RoverAttitudeSetpoint` 和 `RoverRateSetpoint` |
| `RoverThrottleSetpoint` + `RoverAttitudeSetpoint` | `attitude` | 无 |
| `RoverThrottleSetpoint` + `RoverRateSetpoint` | `body_rate` | 无 |
| `RoverThrottleSetpoint` + `RoverSteeringSetpoint` | `thrust_and_torque` | 无 |

::: info
推荐使用 [PX4 ROS 2 接口库](../ros2/px4_ros2_interface_lib.md)，它可以简化无人车专用设定值的发布过程。
:::

#### 执行器设定值 {#actuator-setpoints}

可用 [ActuatorMotors](../msg_docs/ActuatorMotors.md) 和 [ActuatorServos](../msg_docs/ActuatorServos.md) 直接控制电机和舵机。在 [OffboardControlMode](../msg_docs/OffboardControlMode.md) 中将 `direct_actuator` 设为 `true`，其他标志均设为 `false`。

::: info
这种方式跳过了无人车控制模块中的转向速率限制、加速度限制和逆运动学计算。低层控制推荐使用 [RoverSteeringSetpoint](../msg_docs/RoverSteeringSetpoint.md) 和 [RoverThrottleSetpoint](../msg_docs/RoverThrottleSetpoint.md)，详见[无人车专用设定值](#rover-setpoints)。
:::

#### 轨迹设定值（已弃用） {#deprecated-trajectory-setpoint}

::: warning
[无人车专用设定值](#rover-setpoints)已取代 [TrajectorySetpoint](../msg_docs/TrajectorySetpoint.md)。专用接口的行为定义更明确，可选组合也更灵活，建议优先使用。
:::

无人车模块支持 `TrajectorySetpoint` 的 `position`、`velocity` 和 `yaw` 字段。同一时刻只有一个字段生效，由 [OffboardControlMode](../msg_docs/OffboardControlMode.md) 中的标志决定。

| 控制模式标志 | 生效的轨迹字段 |
| --- | --- |
| `position` | `position` |
| `velocity` | `velocity` |
| `attitude` | `yaw` |

采用阿克曼转向机构的无人车不支持偏航角设定值。

### 各类载具的底层接口 {#generic-vehicle}

下列两种外部控制方式会跳过 PX4 内部的所有控制回路，使用时须格外谨慎。

- **推力与力矩**　同时使用 [px4_msgs::msg::VehicleThrustSetpoint](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/msg/VehicleThrustSetpoint.msg) 和 [px4_msgs::msg::VehicleTorqueSetpoint](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/msg/VehicleTorqueSetpoint.msg)。两个消息分别通过 `xyz` 给出推力和力矩。各分量均在机体 FRD 坐标系中表示，并归一化到 `[-1, 1]`。
- **电机与舵机**　通过 [px4_msgs::msg::ActuatorMotors](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/msg/versioned/ActuatorMotors.msg) 和 [px4_msgs::msg::ActuatorServos](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/msg/versioned/ActuatorServos.msg) 直接控制电机、舵机或两者的输出。该接口位于 `control_allocator` 模块下层。**未进入 Offboard 模式时，切勿发布这些消息。** 所有值均归一化到 `[-1, 1]`。对不支持负值的输出，负值映射为 `NaN`，`NaN` 对应上锁状态下的输出。

## MAVLink 消息 {#mavlink-messages}

下文按机型列出可用的 MAVLink 消息、字段组合以及 `coordinate_frame` 的取值。

### 多旋翼与 VTOL {#copter-vtol}

**[SET_POSITION_TARGET_LOCAL_NED](https://mavlink.io/en/messages/common.html#SET_POSITION_TARGET_LOCAL_NED)** 仅支持 [MAV_FRAME_LOCAL_NED](https://mavlink.io/en/messages/common.html#MAV_FRAME_LOCAL_NED) 与 [MAV_FRAME_BODY_NED](https://mavlink.io/en/messages/common.html#MAV_FRAME_BODY_NED) 两种坐标系。可以采用以下任一组合。

| 输入 | 使用的字段和处理方式 |
| --- | --- |
| 仅位置 | `x`、`y`、`z`。 |
| 仅速度 | `vx`、`vy`、`vz`。 |
| 仅加速度 | `afx`、`afy`、`afz`。 |
| 位置和速度 | 速度设定值用作前馈。它与位置控制器的输出相加，结果送入速度控制器。 |
| 位置、速度和加速度 | 速度前馈的处理同上。加速度设定值也用作前馈，与速度控制器输出相加，所得结果用于计算推力向量。 |

**[SET_POSITION_TARGET_GLOBAL_INT](https://mavlink.io/en/messages/common.html#SET_POSITION_TARGET_GLOBAL_INT)** 的 `coordinate_frame` 仅支持 [MAV_FRAME_GLOBAL](https://mavlink.io/en/messages/common.html#MAV_FRAME_GLOBAL)。

- 单独给出位置 `lat_int`、`lon_int`、`alt`，或单独给出速度 `vx`、`vy`、`vz`。
- 通过 `afx`、`afy`、`afz` 单独给出推力设定值。
- 同时给出位置与速度。速度设定值作为前馈，与位置控制器输出相加，再送入速度控制器。

::: info
在这个全局位置消息中，PX4 会把加速度字段的值映射成归一化推力设定值，因而不能直接按物理加速度设定值使用。
:::

**[SET_ATTITUDE_TARGET](https://mavlink.io/en/messages/common.html#SET_ATTITUDE_TARGET)** 可同时给出姿态四元数 `q` 和推力 `thrust`，也可同时给出三轴机体角速度 `body_roll_rate`、`body_pitch_rate`、`body_yaw_rate` 和推力 `thrust`。

### 固定翼 {#fixed-wing}

固定翼的位置目标消息通过 `type_mask` 区分设定值类型。如果没有设置相应的类型位，飞行器可能飞出花瓣状航迹。

- [SET_POSITION_TARGET_LOCAL_NED](https://mavlink.io/en/messages/common.html#SET_POSITION_TARGET_LOCAL_NED) 使用位置字段 `x`、`y`、`z`，忽略速度和加速度设定值。坐标系可以是 [MAV_FRAME_LOCAL_NED](https://mavlink.io/en/messages/common.html#MAV_FRAME_LOCAL_NED) 或 [MAV_FRAME_BODY_NED](https://mavlink.io/en/messages/common.html#MAV_FRAME_BODY_NED)。
- [SET_POSITION_TARGET_GLOBAL_INT](https://mavlink.io/en/messages/common.html#SET_POSITION_TARGET_GLOBAL_INT) 使用 `lat_int`、`lon_int`、`alt` 指定位置。坐标系仅支持 [MAV_FRAME_GLOBAL](https://mavlink.io/en/messages/common.html#MAV_FRAME_GLOBAL)。

::: info
下表中的起飞、着陆、盘旋和空闲类型值是 PX4 的扩展，不属于 MAVLink 标准 `type_mask` 字段的定义。滑翔组合仅适用于本地位置消息。
:::

| `type_mask` | 适用消息 | 飞行行为 |
| --- | --- | --- |
| `292` | 本地 | 滑翔。总能量控制系统（TECS）优先保持空速，调整俯仰以便在无推力时滑翔。等效于同时设置 `POSITION_TARGET_TYPEMASK_Z_IGNORE`、`POSITION_TARGET_TYPEMASK_VZ_IGNORE` 和 `POSITION_TARGET_TYPEMASK_AZ_IGNORE`。 |
| `4096` | 本地、全局 | 起飞。 |
| `8192` | 本地、全局 | 着陆。 |
| `12288` | 本地、全局 | 以设定位置为圆心盘旋。 |
| `16384` | 本地、全局 | 空闲。油门为零，横滚角和俯仰角均为零。 |

固定翼的 [SET_ATTITUDE_TARGET](https://mavlink.io/en/messages/common.html#SET_ATTITUDE_TARGET) 同样支持两种组合。可以给出姿态四元数 `q` 和推力 `thrust`，也可给出机体角速度 `body_roll_rate`、`body_pitch_rate`、`body_yaw_rate` 和推力 `thrust`。

### 无人车的 MAVLink 支持 {#rover-1}

无人车不支持 MAVLink Offboard API，可使用 [ROS 2 接口](#rover)。

## Offboard 参数 {#offboard-parameters}

| 参数 | 作用 |
| --- | --- |
| <a id="COM_OF_LOSS_T"></a>[COM_OF_LOSS_T](../advanced_config/parameter_reference.md#COM_OF_LOSS_T) | 外部控制连接中断后等待的秒数。超时后触发 [COM_OBL_RC_ACT](#COM_OBL_RC_ACT) 所指定的失效保护动作。 |
| <a id="COM_OBL_RC_ACT"></a>[COM_OBL_RC_ACT](../advanced_config/parameter_reference.md#COM_OBL_RC_ACT) | 外部控制丢失时的动作。`0` 为位置模式，`1` 为高度模式，`2` 为自稳模式，`3` 为返航，`4` 为着陆，`5` 为保持，`6` 为终止飞行，`7` 为上锁。 |
| <a id="COM_RC_OVERRIDE"></a>[COM_RC_OVERRIDE](../advanced_config/parameter_reference.md#COM_RC_OVERRIDE) | 决定多旋翼及处于多旋翼状态的 VTOL 是否允许拨杆切到[位置模式](../flight_modes_mc/position.md)。Offboard 模式默认不启用拨杆接管。 |
| <a id="COM_RC_STICK_OV"></a>[COM_RC_STICK_OV](../advanced_config/parameter_reference.md#COM_RC_STICK_OV) | 启用[拨杆接管](#COM_RC_OVERRIDE)后触发切换所需的杆量。 |
| <a id="COM_RCL_EXCEPT"></a>[COM_RCL_EXCEPT](../advanced_config/parameter_reference.md#COM_RCL_EXCEPT) | 选择忽略遥控信号丢失、不触发相应保护的模式。位号 `2` 对应 Offboard。该项针对遥控信号丢失，外部控制链路超时由前两项处理。 |

**译注**　英文模式页仅列出 `COM_OBL_RC_ACT` 的取值 0～4，且将 2 写为 Manual。表中按 v1.17 [参数定义](../advanced_config/parameter_reference.md#COM_OBL_RC_ACT)列出完整取值及名称。

## 开发资料 {#developer-resources}

开发者通常使用 [MAVSDK](https://mavsdk.mavlink.io/) 或 [ROS](https://www.ros.org/) 等机器人软件接口。它们负责建立和维护连接、发送消息、跟踪响应，简化了使用 MAVLink 和 Offboard 模式的工作。

- [在 Linux 上进行 Offboard 控制](../ros/offboard_control.md)
- [ROS/MAVROS Offboard 示例（C++）](../ros/mavros_offboard_cpp.md)
- [ROS/MAVROS Offboard 示例（Python）](../ros/mavros_offboard_python.md)
