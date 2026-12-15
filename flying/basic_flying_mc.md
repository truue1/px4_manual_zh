# 多旋翼基本飞行

本主题介绍如何使用 [RC 发射机](../getting_started/rc_transmitter_receiver.md)或[操纵杆](../config/joystick.md)，以手动或自动驾驶仪辅助飞行模式操控飞行器。（自主飞行请参阅[任务](../flying/missions.md)。）

::: info
首次飞行前，请先阅读[首次飞行指南](../flying/first_flight_guidelines.md)。
:::

## 解锁飞行器

飞行前必须先[解锁](../getting_started/px4_basic_concepts.md#arming-and-disarming)飞行器。这会给所有电机和执行器通电。除非使用[抛投起飞](../flight_modes_mc/throw_launch.md)，否则螺旋桨也会开始旋转。

解锁无人机：

- 如果配有[安全开关](../getting_started/px4_basic_concepts.md#safety-switch)，先解除安全开关。
- 使用适用于飞行器的解锁命令：
  - 将油门杆推到右下角（使用[解锁手势](../advanced_config/prearm_arm_disarm.md#arm_disarm_gestures)）。
  - 或者配置一个[解锁/上锁开关](../config/safety.md#arm-disarm-switch)。
  - 也可以在 _QGroundControl_ 中解锁（PX4 的自主飞行不要求配备无线电遥控器）。

::: tip
飞行器完成[校准/配置](../config/index.md)并获得定位锁定后才能解锁。[飞行器状态通知](../getting_started/vehicle_status.md)（包括机载 LED、声音提示以及 _QGroundControl_ 更新）可以告知飞行器是否已准备好起飞；未准备就绪时，也能帮助你找出原因。
:::

::: info
如果解锁后等待过久仍未起飞，飞行器默认会自动[上锁](../advanced_config/prearm_arm_disarm.md#auto-disarming)，即关闭电机。这项安全措施可确保飞行器闲置时恢复到安全状态。
:::

## 起飞

多旋翼飞行员可以采用_手动_起飞：启用任一手动模式、解锁飞行器，然后逐渐推高油门杆，直到电机产生足以使飞行器离地的推力。

在[位置模式](../flight_modes_mc/position.md)或[高度模式](../flight_modes_mc/altitude.md)中，油门杆必须推过 62.5%，才会指令飞行器爬升并离地。超过该位置后，所有控制器都会启用，飞行器也会将推力调整到悬停所需水平（参数 [MPC_THR_HOVER](../advanced_config/parameter_reference.md#MPC_THR_HOVER)）。

PX4 也支持[抛投起飞](../flight_modes_mc/throw_launch.md)：飞行器检测到抛投到达最高点后启动电机，随后按当前模式运行。

还可以切换到自动[起飞模式](../flight_modes_mc/takeoff.md)起飞。

::: info
解锁后如果等待太久仍未起飞，飞行器可能会自动上锁。可使用 [COM_DISARM_PRFLT](../advanced_config/parameter_reference.md#COM_DISARM_PRFLT) 调整超时时间。
:::

::: info
起飞过程中如果出现问题，[故障检测器](../config/safety.md#failure-detector)会自动停止电机。
:::

## 着陆

多旋翼可以在任何手动模式下着陆。触地后应持续将油门杆拉低，直到电机停止。

默认情况下，飞行器会在着陆后自动上锁：

- 使用 [COM_DISARM_LAND](../advanced_config/parameter_reference.md#COM_DISARM_LAND) 设置着陆后自动上锁的延迟时间，也可以完全禁用自动上锁。
- 将油门杆推到左下角可手动上锁。

也可以启用[着陆模式](../flight_modes_mc/land.md)或[返航模式](../flight_modes_mc/return.md)，让飞行器自主着陆。

::: info
如果着陆时飞行器出现“抽动”（电机转速先降低，随后又立即升高），很可能是[着陆检测器配置](../advanced_config/land_detector.md)不当，特别是 [MPC_THR_HOVER](../advanced_config/parameter_reference.md#MPC_THR_HOVER) 设置有误。
:::

## 飞行控制指令

飞行器的运动由四种基本指令控制：横滚（roll）、偏航（yaw）、俯仰（pitch）和油门（throttle）。增加油门会提高旋翼转速，使飞行器上升；机头向前俯仰时，部分推力会推动飞行器向前；向左或向右横滚时，部分推力会使飞行器向左或向右移动；改变偏航则会使飞行器在地面平面上绕自身轴线旋转。

因此，这四种指令分别用于控制左/右移动、左/右转向、前/后移动以及上/下移动。下图展示了 Mode 2 遥控器上的对应操作，详见[航空器遥控器](../getting_started/rc_transmitter_receiver.md#remote-control-units-for-aircraft)。

![RC 基本指令](../../assets/flying/rc_mode2_mc_position_mode.png)

![多旋翼基本运动](../../assets/flying/basic_movements_multicopter.png)

## 辅助飞行

即使了解飞行器的控制方式，完全手动飞行仍然可能很难操作。建议新用户[配置遥控器](../config/flight_mode.md)，使用能够自动补偿不稳定输入或环境因素的飞行模式。

强烈建议新用户使用以下三种模式：

- [位置模式](../flight_modes_mc/position.md)：松开摇杆后飞行器会停止移动，并抵抗风的影响保持位置。
- [高度模式](../flight_modes_mc/altitude.md)：爬升和下降速度均受最大速率限制。
- [自稳模式](../flight_modes_mc/manual_stabilized.md)：飞行器不易翻转；松开摇杆后会恢复水平姿态，但不会保持位置。

::: info
也可以在 _QGroundControl_ 主飞行屏幕上启用自动模式。
:::

## 另请参阅

- [地形跟随/保持与测距辅助](../flying/terrain_following_holding.md)：如何启用地形跟随。
- [任务](../flying/missions.md)
