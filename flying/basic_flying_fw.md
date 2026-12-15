# 固定翼基础飞行

本章介绍如何使用[遥控发射机](../getting_started/rc_transmitter_receiver.md)，以手动或飞控辅助的方式驾驶固定翼飞机。自主飞行的规划方法见[任务规划](missions.md)。

::: info
首次飞行前请先阅读[首次飞行指南](first_flight_guidelines.md)。
:::

## 解锁飞行器 {#arm-the-vehicle}

飞行前必须先[解锁](../getting_started/px4_basic_concepts.md#arming-and-disarming)。解锁会使电机和其他执行器通电，螺旋桨可能立即转动。

如果机上装有[安全开关](../getting_started/px4_basic_concepts.md#safety-switch)，请先用它解除安全锁定，再通过以下任一种方式发出解锁指令。

- 将油门杆拨到右下角，执行[解锁摇杆组合](../advanced_config/prearm_arm_disarm.md#arm_disarm_gestures)。
- 使用事先配置好的[解锁与上锁开关](../config/safety.md#arm-disarm-switch)。
- 在 QGroundControl 中解锁。PX4 执行自主飞行时可以不配遥控器。

::: tip
起飞前应完成[校准和配置](../config/index.md)，并确认已完成定位。机载指示灯、提示音和 QGroundControl 的[状态通知](../getting_started/vehicle_status.md)会告诉你飞机是否已准备好飞行，未就绪时也可借此查找原因。
:::

::: warning 译注　起飞前的自动上锁
英文基础飞行页介绍了[起飞前超时自动上锁](../advanced_config/prearm_arm_disarm.md#auto-disarming)功能。启用后，解锁后长时间未起飞会使电机关闭。但 v1.17 的[固定翼默认配置](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/ROMFS/px4fmu_common/init.d/rc.fw_defaults)为适应外部发射装置，将 [COM_DISARM_PRFLT](../advanced_config/parameter_reference.md#COM_DISARM_PRFLT) 设为 `-1`，关闭了该功能。放弃起飞时，请主动上锁并确认电机已停转。
:::

## 起飞 {#takeoff}

手动起飞和着陆都有一定难度。英文指南建议优先使用自动起降，特别是经验尚少的飞手。

手动起飞通常选用[自稳](../flight_modes_fw/stabilized.md)、[特技](../flight_modes_fw/acro.md)或[全手动](../flight_modes_fw/manual.md)模式。也可使用[位置](../flight_modes_fw/position.md)或[高度](../flight_modes_fw/altitude.md)模式，但这些模式可能优先保证空速，因此离地前要充分加速。手抛时需有足够的初速度，跑道起飞时要留出足够的滑跑距离。

### 手抛起飞

- 逐渐提高电机转速，沿水平方向把飞机抛出。
- 不要过快拉起机头，否则飞机可能失速。
- 手抛前务必做好配平。如果飞机不能平飞，从离手到撞地留给飞手的反应时间可能很短。

### 跑道起飞

1. 沿跑道加速，直至达到足以起飞的速度。
2. 滑跑期间，若飞机装有可转向的机轮，用偏航杆修正方向。
3. 速度足够后，用俯仰杆拉起机头。

[任务模式](../flight_modes_fw/mission.md#mission-takeoff)和[起飞模式](../flight_modes_fw/takeoff.md)都支持自动起飞。起飞过程中或起飞后，飞手可随时切换到手动飞行模式接管。

## 着陆 {#landing}

手动着陆同样推荐使用[自稳](../flight_modes_fw/stabilized.md)、[特技](../flight_modes_fw/acro.md)或[全手动](../flight_modes_fw/manual.md)模式。飞手在这些模式下能直接控制电机推力，便于在接近地面时手动拉平，即在不增加油门的情况下抬高机头。应尽量迎风着陆，以降低接地时的地速。

自动着陆宜采用[固定翼任务着陆航线](../flight_modes_fw/mission.md#mission-landing)。在任务中规划好这条航线后，[任务模式](../flight_modes_fw/mission.md)和[返航模式](../flight_modes_fw/return.md)都可以使用。独立的[着陆模式](../flight_modes_fw/land.md)不会判断下方地形是否适合着陆，只有在迫不得已时才考虑使用。

飞机落地后默认自动上锁。可通过 [COM_DISARM_LAND](../advanced_config/parameter_reference.md#COM_DISARM_LAND) 设置等待时间或关闭此功能。若使用默认的摇杆上锁方式，落地后将油门杆拨到左下角即可手动上锁。

## 四个基本操纵量 {#flight-controls-commands}

从起飞到着陆，飞手都通过横滚、偏航、俯仰和油门这四个基本操纵量控制飞机。

![遥控器上四个基本操纵量的分布](../../assets/flying/rc_basic_commands.png)

固定翼飞机和处于前飞状态的 VTOL 对各操纵量的响应如下图所示。

![前飞时俯仰、横滚、偏航和油门对飞机运动的影响](../../assets/flying/basic_movements_forward.png)

- 俯仰使机头抬起或下俯，影响爬升和下降。
- 横滚使机翼向左或向右倾斜，飞机随之转弯。
- 偏航使机尾左右摆动，改变机头指向。
- 油门改变向前飞行的速度。

::: info
固定翼飞机通常采用协调转弯，即操纵横滚的同时配合少量偏航。手动完成这一动作需要练习。
:::

## 辅助飞行 {#assisted-flight}

即使已经熟悉基本操作，全手动飞行时留给飞手纠错的余地也很小。建议新手先[设置遥控器的模式开关](../config/flight_mode.md)，使用能补偿操纵偏差和外界扰动的模式。

- [自稳模式](../flight_modes_fw/stabilized.md)限制机体倾角，松杆会回平，位置仍会变化。
- [高度模式](../flight_modes_fw/altitude.md)限制最大爬升率和下降率，并能自动定高。
- [位置模式](../flight_modes_fw/position.md)松杆后保持高度和对地航迹，自动修正风偏。

**译注**　英文基础飞行页将位置模式下的松杆动作写成停住并定点。按固定翼位置模式专章，飞机会继续向前平飞。还可在 QGroundControl 的主飞行界面选择自动模式。
