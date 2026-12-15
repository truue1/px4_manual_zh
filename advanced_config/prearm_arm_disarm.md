# 预解锁、解锁与上锁

飞行器的运动部件在通电后可能造成危险，尤其是电机和螺旋桨。为了减少意外，PX4 把执行器的工作状态分为三种。

| 状态 | 电机和执行器的行为 |
| --- | --- |
| 上锁（Disarmed） | 电机和执行器处于上锁状态，正常控制指令不会驱动它们。 |
| 预解锁（Pre-armed） | 电机和螺旋桨仍然锁定。副翼、襟翼等非推进类执行器可以动作。 |
| 解锁（Armed） | 全部电机和执行器都可动作。螺旋桨随时可能转动。 |

::: info
有些地面站将预解锁也显示为“上锁”。此时推进电机处于锁定状态，但其他执行器可能仍会动作。
:::

机身上的[安全开关](../getting_started/px4_basic_concepts.md#safety-switch)和操作员发出的解锁指令承担不同的作用。安全开关通常集成在 GPS 模块内，也可以是独立部件。启用安全联锁的飞行器必须先按下安全开关，才允许解锁。根据设置，安全开关也可能决定能否进入预解锁状态。

::: warning
安全开关可以降低意外解锁的风险。飞行器一旦解锁，就应随时防范电机启动。
:::

满足解锁条件后，可使用遥控器上的[开关或按钮](#arm_disarm_switch)、[摇杆手势](#arm_disarm_gestures)，也可由地面站发送 MAVLink 命令进行解锁和上锁。解锁后长时间未起飞，或着陆后未手动上锁，PX4 会[自动上锁](#auto-disarming)，尽量缩短飞行器在地面保持解锁的时间。

可以在 QGroundControl 的[参数编辑器](../advanced_config/parameters.md)中修改这些设置。要查找对应参数，可在 [Commander 参数表](../advanced_config/parameter_reference.md#commander)中搜索 `COM_ARM_*` 和 `COM_DISARM_*`。

## 解锁与上锁手势 {#arm_disarm_gestures}

默认情况下，将油门置于最低位，同时将偏航推到最大值可解锁，推到最小值可上锁。摇杆需在相应位置保持 1 秒。由于[遥控器布局](../getting_started/rc_transmitter_receiver.md#types-of-remote-controllers)不同，实际手势也不同。

| 布局 | 解锁 | 上锁 |
| --- | --- | --- |
| Mode 2 | 左摇杆推至右下角 | 左摇杆推至左下角 |
| Mode 1 | 左摇杆推至最右，右摇杆拉到底 | 左摇杆推至最左，右摇杆拉到底 |

::: warning
对多旋翼而言，在手动直接控制推力的模式下，默认允许使用手势、开关或按钮在空中上锁。可通过 [COM_DISARM_MAN](#COM_DISARM_MAN) 限制此操作以防误触。
:::

| 参数 | 含义 |
| --- | --- |
| [MAN_ARM_GESTURE](../advanced_config/parameter_reference.md#MAN_ARM_GESTURE) | 摇杆手势。`0` 禁用，`1` 启用（默认）。 |
| <a id="COM_DISARM_MAN"></a>[COM_DISARM_MAN](../advanced_config/parameter_reference.md#COM_DISARM_MAN) | 多旋翼手动推力模式下是否允许空中上锁。`0` 禁止，`1` 允许（默认）。 |
| <a id="COM_RC_ARM_HYST"></a>[COM_RC_ARM_HYST](../advanced_config/parameter_reference.md#COM_RC_ARM_HYST) | 手势或瞬时按钮必须保持的时间，默认 1000 毫秒，即 1 秒。 |

## 解锁按钮与两挡开关 {#arm_disarm_switch}

可以用瞬时按钮代替[摇杆手势](#arm_disarm_gestures)。按住按钮达到[设定时间](#COM_RC_ARM_HYST)后，已上锁的飞行器会解锁，已解锁的飞行器会上锁。使用两挡开关时，则在切换挡位的瞬间发出相应指令。两挡开关主要用于竞速无人机。

| 参数 | 含义 |
| --- | --- |
| <a id="RC_MAP_ARM_SW"></a>[RC_MAP_ARM_SW](../advanced_config/parameter_reference.md#RC_MAP_ARM_SW) | 选择解锁开关使用的遥控通道。`0` 表示未分配（默认）。指定通道后会禁用摇杆解锁及上锁手势。这个设置仅适用于遥控器，不适用于经 QGroundControl 接入的操纵杆。 |
| <a id="COM_ARM_SWISBTN"></a>[COM_ARM_SWISBTN](../advanced_config/parameter_reference.md#COM_ARM_SWISBTN) | `0` 表示两挡开关，切换时立即发送指令。`1` 表示瞬时按钮，需按住 [COM_RC_ARM_HYST](#COM_RC_ARM_HYST) 所指定的时间。 |

也可以在 QGroundControl 的[飞行模式设置](../config/flight_mode.md)中分配开关。

## 自动上锁 {#auto-disarming}

| 参数 | 含义 |
| --- | --- |
| [COM_DISARM_LAND](../advanced_config/parameter_reference.md#COM_DISARM_LAND) | 着陆后自动上锁的等待时间，默认 2 秒。设为 `-1` 可禁用。 |
| [COM_DISARM_PRFLT](../advanced_config/parameter_reference.md#COM_DISARM_PRFLT) | 解锁后仍未起飞时自动上锁的等待时间，默认 10 秒。设为负值可禁用。 |

## 解锁前检查 {#pre-arm-checks}

只有符合相应条件时，PX4 才允许解锁。以下情况可能导致解锁被拒绝。

- 飞行器状态异常，例如尚未校准或传感器报错。
- 飞行器启用了机身[安全开关](../getting_started/px4_basic_concepts.md#safety-switch)，但还没有按下它。
- 需要检查的[远程识别系统](../peripherals/remote_id.md)异常或尚未就绪。
- VTOL 处于固定翼模式。[默认设置](../advanced_config/parameter_reference.md#CBRK_VTOLARMING)下，此时不允许解锁。
- 当前飞行模式要求可靠的全球位置估计，但 GPS 尚未定位。
- 未满足其他[解锁安全条件](../config/safety.md#arming-disarming-settings)。

从 QGroundControl v4.2.0 起，可在[解锁检查报告](../flying/pre_flight_checks.md#qgc-arming-check-report)中查看未通过的项目。另见[飞行视图工具栏中的飞行状态](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/fly_view/fly_view_toolbar.html#flight-status)。

PX4 每秒执行 10 次解锁检查并保存未通过的项目列表。列表发生变化时，PX4 会通过[事件接口](../concept/events_interface.md)发送更新。地面站刚连接时也会收到当前列表。因此，无论飞行器是否已解锁，地面站都能及时显示检查结果。

::: details 开发者参考
客户端实现在 [libevents](https://github.com/mavlink/libevents) 中，可参阅[事件分组](https://github.com/mavlink/libevents#event-groups)和 [health_and_arming_checks.h](https://github.com/mavlink/libevents/blob/main/libs/cpp/parse/health_and_arming_checks.h)。QGC 中的对应实现见 [HealthAndArmingCheckReport.cc](https://github.com/mavlink/qgroundcontrol/blob/master/src/MAVLink/LibEvents/HealthAndArmingCheckReport.cc)。
:::

PX4 还会通过 [SYS_STATUS](https://mavlink.io/en/messages/common.html#SYS_STATUS) 消息发送部分解锁检查信息。相关字段定义见 [MAV_SYS_STATUS_SENSOR](https://mavlink.io/en/messages/common.html#MAV_SYS_STATUS_SENSOR)。

## 从上电到解锁 {#arming-sequence-pre-arm-mode-safety-button}

启动顺序取决于安全开关、预解锁模式 [COM_PREARM_MODE](#COM_PREARM_MODE) 和 I/O 安全联锁设置 [CBRK_IO_SAFETY](#CBRK_IO_SAFETY)。下表假定其他解锁前检查均已通过。发出解锁指令并获准后，所有电机和执行器都可动作。

| 安全开关与预解锁模式 | 刚上电时 | 按下安全开关后 |
| --- | --- | --- |
| 有开关，Safety（`1`） | 全部执行器锁定，不能解锁。 | 进入预解锁状态，副翼等非推进类执行器可动作。此时允许解锁。 |
| 有开关，Disabled（`0`） | 全部执行器锁定，不能解锁。 | 全部执行器仍锁定，但允许发出解锁指令。 |
| 有开关，Always（`2`） | 立即预解锁，非推进类执行器可动作，不能解锁电机。 | 允许解锁电机。 |
| 无开关，Safety 或 Disabled | 全部执行器锁定。没有预解锁阶段，可直接请求解锁。 | 无此步骤。 |
| 无开关，Always | 立即预解锁，非推进类执行器可动作，可直接请求解锁。 | 无此步骤。 |

### 对应参数

| 参数 | 含义 |
| --- | --- |
| <a id="COM_PREARM_MODE"></a>[COM_PREARM_MODE](../advanced_config/parameter_reference.md#COM_PREARM_MODE) | `0` 禁用预解锁，`1` 按下安全开关后预解锁，`2` 从上电时起预解锁。 |
| <a id="CBRK_IO_SAFETY"></a>[CBRK_IO_SAFETY](../advanced_config/parameter_reference.md#CBRK_IO_SAFETY) | I/O 安全联锁。表中有开关的示例使用 `0`，无开关的示例使用 `22027`。后者会禁用 I/O 安全联锁。 |

::: warning 译校说明
英文操作指南将有安全开关且由开关触发预解锁的组合称为默认方案。v1.17 通用参数表列出的默认值则为 `COM_PREARM_MODE=0` 和 `CBRK_IO_SAFETY=22027`。请核对实际机型和固件中的值，切勿仅凭开关是否安装来判断电机或舵机能否动作。
:::
