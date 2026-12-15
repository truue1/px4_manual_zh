# 环绕模式（Orbit）

{{mode-icons}}

环绕模式让多旋翼或处于多旋翼状态的 VTOL 绕指定地点做圆周飞行。[默认偏航策略](https://mavlink.io/en/messages/common.html#ORBIT_YAW_BEHAVIOUR)使机头始终朝向圆心。

::: info 进入条件
- 飞行器必须已经解锁。本模式下不能解锁。
- 至少要有有效的本地位置估计，无须全局定位。飞行中缺少本地位置估计时不能切入，进入后若失去位置估计会触发失效保护。
- 风速和飞行时间须在参数允许的范围内。当前只支持多旋翼和处于多旋翼状态的 VTOL。
- 本模式可通过 [MAV_CMD_DO_ORBIT](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_ORBIT) 启动。启动后可全自动飞行，也可用遥控器调整高度、速度、方向和半径。
:::

## 启动与操纵 {#overview}

![多旋翼环绕飞行](../../assets/flying/orbit.jpg)

用 QGroundControl、其他兼容地面站或 MAVLink API 启动环绕，并设定圆心位置、初始半径和高度。飞行器会尽快飞到指定圆周上距离自己最近的一点，随后按默认设置以 1 m/s 的速度顺时针环绕，机头朝向圆心。地面站操作见 QGroundControl 指南中的 [Fly View 地图操作](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/fly_view/fly_view.html#map_actions)。

::: info
不用遥控器也能完成上述动作。仅用遥控器切换到环绕模式无法启动环绕，飞行器会等待指令。
:::

下表和插图以 [Mode 2 遥控器](../getting_started/rc_transmitter_receiver.md#transmitter_modes)为例。

| 操作 | 飞行器的反应 |
| --- | --- |
| 左杆上推、下拉 | 与[位置模式](position.md)相同，控制上升和下降速度。回到中位死区后保持高度。 |
| 左杆左右拨动 | 按默认偏航策略，左右拨动不起作用。 |
| 右杆左右拨动 | 使飞行器沿顺时针或逆时针方向加速。回中后保持当前速度。速度上限受 [MPC_XY_VEL_MAX](#MPC_XY_VEL_MAX) 和向心加速度限制。 |
| 右杆上推、下拉 | 上推缩小半径，下拉增大半径，回中后保持当前半径。最小半径为 1 m，最大值由 [MC_ORBIT_RAD_MAX](#MC_ORBIT_RAD_MAX) 指定。 |

![环绕模式下的杆位、半径和速度控制](../../assets/flight_modes/orbit_mc.png)

用遥控器或 QGroundControl 切换到其他飞行模式即可停止环绕。

## 参数与限制 {#parameters-limits}

| 参数 | 作用 |
| --- | --- |
| <a id="MC_ORBIT_RAD_MAX"></a>[MC_ORBIT_RAD_MAX](../advanced_config/parameter_reference.md#MC_ORBIT_RAD_MAX) | 最大环绕半径，默认 1 000 m。 |
| <a id="MC_ORBIT_YAW_MOD"></a>[MC_ORBIT_YAW_MOD](../advanced_config/parameter_reference.md#MC_ORBIT_YAW_MOD) | 环绕时的偏航策略。默认 Front to Circle Center，即机头指向圆心。 |
| <a id="MPC_XY_VEL_MAX"></a>[MPC_XY_VEL_MAX](../advanced_config/parameter_reference.md#MPC_XY_VEL_MAX) | 切向速度上限。推杆无法继续加速到上限以上。飞控会接受超出上限的速度指令，但会限制实际速度。 |

程序规定的默认起始运动为顺时针 1 m/s。向心加速度上限为 2 m/s²。飞控优先保证圆形航迹，如果按指定地速飞行会超过这一加速度，就会降低速度以维持规定的半径。

## MAVLink 命令与消息 {#mavlink-messages-developers}

- [MAV_CMD_DO_ORBIT](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_ORBIT) 启动环绕，可指定圆心、半径、方向、高度、速度和[机头朝向](https://mavlink.io/en/messages/common.html#ORBIT_YAW_BEHAVIOUR)。同样适用上述默认值和限制。速度或半径超过上限时，飞控接受命令，但会把相应值限制在允许范围内。
- [ORBIT_EXECUTION_STATUS](https://mavlink.io/en/messages/common.html#ORBIT_EXECUTION_STATUS) 在环绕期间向地面站报告当前环绕参数，地面站由此能跟踪遥控器做出的调整。
