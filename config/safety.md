# 安全配置与失效保护

一旦出现异常，PX4 可以采取多种措施保护飞行器，并尽可能使其安全返航或着陆。

- 通过**失效保护（Failsafe）**，可以限定飞行区域和安全飞行条件，并指定触发保护后的[应对动作](#failsafe-actions)，例如着陆、保持位置或返回指定地点。主要选项集中在 QGroundControl 的[安全设置](#qgroundcontrol-safety-setup)页面，其他选项需通过[参数](../advanced_config/parameters.md)设置。
- 遇到紧急情况时，可以使用遥控器上的[应急开关](#emergency-switches)立即停转电机，或让飞行器返航。

::: info 译校说明
本章英文正文中有个别单位、默认值和选项与 [v1.17 参数参考](../advanced_config/parameter_reference.md)不一致。相关表项按该版参数参考校订。点击表中的参数名可查阅英文定义，实际设置请以机载固件显示的参数为准。
:::

## QGroundControl 安全设置 {#qgroundcontrol-safety-setup}

点击 QGroundControl 图标，打开 **Vehicle Setup（飞行器设置）**，在侧栏选择 **Safety（安全）**。这里可以设置低电量、遥控信号丢失等常见情形的失效保护，还可以指定返航和着陆时的行为。

![QGroundControl 安全设置页面](../../assets/qgc/setup/safety/safety_setup.png)

## 失效保护动作 {#failsafe-actions}

大多数失效保护触发后，飞行器默认会先进入保持模式，等待 [COM_FAIL_ACT_T](#COM_FAIL_ACT_T) 指定的秒数，再执行相应动作。这样，操作员就有时间判断情况，并在必要时接管飞行器。通常可以用遥控器或地面站切换模式。**在这段等待时间内，仅拨动遥控器摇杆无法接管。**

下表按严重程度从低到高列出所有动作。每类失效保护可选的动作各不相同。

| 动作 | 飞行器的响应 |
| --- | --- |
| <a id="act_none"></a>无／禁用（None / Disabled） | 忽略该项失效保护。 |
| <a id="act_warn"></a>告警（Warning） | 向 QGroundControl 等地面站发送告警消息。 |
| <a id="act_hold"></a>保持（Hold） | [多旋翼](../flight_modes_mc/hold.md)悬停，[固定翼](../flight_modes_fw/hold.md)盘旋。垂直起降飞行器（VTOL）按当前的多旋翼或固定翼模式执行。 |
| <a id="act_return"></a>[返航（Return）](../flight_modes/return.md) | 进入返航模式。具体行为见[返航模式设置](#return-mode-settings)。 |
| <a id="act_land"></a>着陆（Land） | 进入[多旋翼着陆模式](../flight_modes_mc/land.md)或[固定翼着陆模式](../flight_modes_fw/land.md)并着陆。VTOL 会先转换为多旋翼模式。 |
| <a id="act_disarm"></a>上锁（Disarm） | 电机立即停转。 |
| <a id="act_term"></a>[终止飞行（Flight termination）](../advanced_config/flight_termination.md) | 关闭所有控制器，将各路 PWM 输出设为预定的失效保护值，例如 [PWM_MAIN_FAILn](../advanced_config/parameter_reference.md#PWM_MAIN_FAIL1) 和 [PWM_AUX_FAILn](../advanced_config/parameter_reference.md#PWM_AUX_FAIL1)。这些输出可用于开伞、放下起落架等。对固定翼飞机，适当的输出设置有可能使其滑翔至安全地点。 |

多项失效保护同时触发时，系统会执行其中更严厉的动作。例如，若遥控信号丢失时配置为[返航](#act_return)，地面站数据链路断开时配置为[着陆](#act_land)，两条链路同时断开时，飞行器将着陆。

::: tip
可用[失效保护状态机仿真器](safety_simulation.md)验证多种故障同时发生时系统会如何响应。
:::

### 返航模式设置 {#return-mode-settings}

返航是常用的[失效保护动作](#failsafe-actions)。飞行器进入[返航模式](../flight_modes/return.md)后，会按照设定的路线返回。多数机型可以使用默认设置。对于固定翼飞机，通常还需要在任务中定义着陆航段。

修改设置前，请仔细阅读[相应机型的返航说明](../flight_modes/return.md)，了解各选项的作用。QGroundControl（QGC）可以设置返航高度和着陆前的等待时间，例如为放下起落架预留时间。

![返航高度和着陆前等待时间设置](../../assets/qgc/setup/safety/safety_return_home.png)

### 着陆模式设置 {#land-mode-settings}

另一种常用的[失效保护动作](#failsafe-actions)是进入着陆模式，在当前位置降落。多旋翼尤其常用这一方式。多数机型可以使用默认设置。

修改设置前，请先查阅[多旋翼着陆模式](../flight_modes_mc/land.md)或[固定翼着陆模式](../flight_modes_fw/land.md)的说明。在 QGC 中可设置着陆后多久自动上锁。对多旋翼，还可以设置下降速率。

![着陆模式设置](../../assets/qgc/setup/safety/safety_land_mode.png)

## 电池失效保护 {#battery-failsafes}

### 低电量保护 {#battery-level-failsafe}

当剩余电量低于设定的阈值时，系统会触发低电量保护。各级阈值和应对动作都可以在 QGC 中设置。

![低电量告警、临界电量和紧急电量设置](../../assets/qgc/setup/safety/safety_battery.png)

常见的做法是将三个阈值按从高到低的顺序设置为告警、临界、紧急（`Warn > Failsafe > Emergency`），并选择分级[保护动作](#COM_LOW_BAT_ACT)。电量降到告警阈值时发出告警，降到临界阈值时返航，降到紧急阈值时立即着陆。

| 设置 | 参数 | 含义 |
| --- | --- | --- |
| 保护动作 | <a id="COM_LOW_BAT_ACT"></a>[COM_LOW_BAT_ACT](../advanced_config/parameter_reference.md#COM_LOW_BAT_ACT) | 可选告警、着陆，或临界时返航且紧急时着陆。 |
| 告警电量 | <a id="BAT_LOW_THR"></a>[BAT_LOW_THR](../advanced_config/parameter_reference.md#BAT_LOW_THR) | 触发低电量告警的剩余电量比例。 |
| 临界电量 | <a id="BAT_CRIT_THR"></a>[BAT_CRIT_THR](../advanced_config/parameter_reference.md#BAT_CRIT_THR) | 触发返航或所选其他动作的剩余电量比例。 |
| 紧急电量 | <a id="BAT_EMERGEN_THR"></a>[BAT_EMERGEN_THR](../advanced_config/parameter_reference.md#BAT_EMERGEN_THR) | 分级保护中触发立即着陆的剩余电量比例。 |

### 飞行时间保护 {#flight-time-failsafes}

PX4 还可以根据预计剩余飞行时间、实际飞行时长和起飞前电量采取保护措施。

- **安全返航所需的剩余时间**。PX4 估算剩余电量只够返航并着陆时，可选择不采取动作、发出告警或进入返航模式。
- **最长飞行时间**。从起飞开始计时，到达时限的 90% 时发出告警，达到时限时自动返航。这相当于为一块电池设定固定的续航时间上限。默认不启用。
- **允许解锁的最低电量**。如果起飞前电量已低于 [COM_ARM_BAT_MIN](#COM_ARM_BAT_MIN) 所设的阈值，系统会拒绝解锁。

| 参数 | 含义 |
| --- | --- |
| <a id="COM_FLTT_LOW_ACT"></a>[COM_FLTT_LOW_ACT](../advanced_config/parameter_reference.md#COM_FLTT_LOW_ACT) | 剩余时间仅够安全返航时的动作。`0` 不动作（参数表默认值），`1` 告警，`3` 返航。 |
| <a id="COM_FLT_TIME_MAX"></a>[COM_FLT_TIME_MAX](../advanced_config/parameter_reference.md#COM_FLT_TIME_MAX) | 自动返航前允许的最长飞行时间，单位为秒。默认值 `-1` 表示禁用。 |

## 手动控制信号丢失 {#manual-control-loss-failsafe}

如果当前使用的[遥控发射机](../getting_started/rc_transmitter_receiver.md)或[操纵杆](joystick.md)断开连接，且没有可用的备用输入源，PX4 就可能触发手动控制信号丢失保护。使用遥控器时，故障通常是[发射机与接收机之间的链路中断](../getting_started/rc_transmitter_receiver.md#set-signal-loss-behaviour)。如果操纵杆通过 MAVLink 数据链路接入，拔掉操纵杆和数据链路中断都可能触发保护。

::: info
有时必须同时配置接收机和 PX4，系统才能识别遥控信号丢失。请参阅[遥控器设置中的信号丢失检测](radio.md#rc-loss-detection)。
:::

![遥控信号丢失保护设置](../../assets/qgc/setup/safety/safety_rc_loss.png)

QGC 的安全页面可以设置[保护动作](#failsafe-actions)和[遥控信号丢失超时](#COM_RC_LOSS_T)。某些自动模式需要单独处理时，可通过 [COM_RCL_EXCEPT](#COM_RCL_EXCEPT) 指定例外。

| 参数 | 含义 |
| --- | --- |
| <a id="COM_RC_LOSS_T"></a>[COM_RC_LOSS_T](../advanced_config/parameter_reference.md#COM_RC_LOSS_T) | 从收到当前手动控制源的最后一条指令到判定信号丢失的时间。超时前，飞行器仍会沿用上一条指令，因此时间要短，但不能短于控制源的更新周期。 |
| <a id="COM_FAIL_ACT_T"></a>[COM_FAIL_ACT_T](../advanced_config/parameter_reference.md#COM_FAIL_ACT_T) | 从判定信号丢失到执行返航、着陆、保持等动作的延时，单位为秒。这段时间内飞行器保持位置，等待恢复连接。远距离飞行时可适当延长，以免短暂中断就触发后续动作。设为 `0` 则立即执行。 |
| [NAV_RCL_ACT](../advanced_config/parameter_reference.md#NAV_RCL_ACT) | 信号丢失后的动作，可选保持、返航、着陆、上锁或终止飞行。 |
| <a id="COM_RCL_EXCEPT"></a>[COM_RCL_EXCEPT](../advanced_config/parameter_reference.md#COM_RCL_EXCEPT) | 指定忽略手动控制信号丢失的模式，例如任务、保持或 Offboard 模式。 |

## 数据链路中断 {#data-link-loss-failsafe}

当飞行器与地面站之间的遥测链路中断时，系统会按数据链路丢失的设置采取保护措施。

![地面站数据链路中断保护设置](../../assets/qgc/setup/safety/safety_data_link_loss.png)

| 参数 | 含义 |
| --- | --- |
| [COM_DL_LOSS_T](../advanced_config/parameter_reference.md#COM_DL_LOSS_T) | 数据连接中断后，经过多长时间才触发失效保护。 |
| [NAV_DLL_ACT](../advanced_config/parameter_reference.md#NAV_DLL_ACT) | 可选择禁用、保持、返航、着陆、上锁或终止飞行。 |
| <a id="COM_DLL_EXCEPT"></a>[COM_DLL_EXCEPT](../advanced_config/parameter_reference.md#COM_DLL_EXCEPT) | 指定哪些模式下数据链路中断不会触发保护。此选项未显示在 QGC 安全页面中。 |

## 电子围栏保护 {#geofence-failsafe}

飞行器越过虚拟边界时，系统会触发电子围栏保护。最简单的围栏是以返航点（Home）为中心的圆柱体。水平距离超过半径，或飞行高度超过上限，都会触发设定的动作。

![电子围栏半径、高度和越界动作](../../assets/qgc/setup/safety/safety_geofence.png)

::: tip
PX4 还支持用多个任意多边形和圆形组合出允许进入和禁止进入的区域。详见[电子围栏](../flying/geofence.md)。
:::

以下是安全页面中的设置及其对应的[电子围栏参数](../advanced_config/parameter_reference.md#geofence)。

| 设置 | 参数 | 含义 |
| --- | --- | --- |
| 越界动作 | [GF_ACTION](../advanced_config/parameter_reference.md#GF_ACTION) | 不动作、告警、保持、返航、终止飞行或着陆。 |
| 最大半径 | [GF_MAX_HOR_DIST](../advanced_config/parameter_reference.md#GF_MAX_HOR_DIST) | 圆柱体的水平半径。`0` 表示不限制水平距离。 |
| 最大高度 | [GF_MAX_VER_DIST](../advanced_config/parameter_reference.md#GF_MAX_VER_DIST) | 圆柱体的高度。`0` 表示不限制高度。 |

::: warning 越界时终止飞行的风险
如果将 `GF_ACTION` 设为终止飞行，飞行器一旦越界就可能坠落。按 v1.17 的 [CBRK_FLIGHTTERM 参数定义](../advanced_config/parameter_reference.md#CBRK_FLIGHTTERM)，该参数不影响电子围栏保护。请勿依赖它阻止越界时的飞行终止动作。
:::

以下选项同样适用，但没有显示在 QGC 安全页面中。

| 参数 | 含义 |
| --- | --- |
| <a id="GF_SOURCE"></a>[GF_SOURCE](../advanced_config/parameter_reference.md#GF_SOURCE) | 选择用于判定越界的位置来源，可使用估算的全球位置或 GPS 设备直接提供的位置。 |
| <a id="GF_PREDICT"></a>[GF_PREDICT](../advanced_config/parameter_reference.md#GF_PREDICT) | 实验性功能。根据当前运动状态预测是否会越界，在实际越界前提前触发保护。 |

## 定位失效（GNSS） {#position-gnss-loss-failsafe}

在依赖位置估计的模式下，如果估计质量达不到要求，PX4 会触发定位失效保护。GPS 信号丢失是可能的原因之一。

### 触发条件 {#position-loss-failsafe-trigger}

PX4 主要通过两种机制判断定位是否失效。

- **观测数据超时**。自上一次融合速度或水平位置观测数据以来，经过的时间过长。这些观测值可以来自 GNSS、光流、空速、视觉惯性里程计（VIO）或辅助全球定位源。
- **水平误差过大**。估计的水平位置误差超过阈值。此项检查仅用于旋翼飞行器和处于悬停阶段的 VTOL。

| 参数 | 含义 |
| --- | --- |
| <a id="EKF2_NOAID_TOUT"></a>[EKF2_NOAID_TOUT](../advanced_config/parameter_reference.md#EKF2_NOAID_TOUT) | 允许仅依靠惯性数据推算位置的最长时间，从最后一次收到能约束速度漂移的传感器数据开始计算，单位为微秒。 |
| <a id="COM_POS_FS_EPH"></a>[COM_POS_FS_EPH](../advanced_config/parameter_reference.md#COM_POS_FS_EPH) | 多旋翼和悬停中的 VTOL 所用的水平位置误差阈值。固定翼不受该阈值限制。 |

### 定位失效后的动作 {#position-loss-failsafe-action}

多旋翼如果仍能估计高度，就切换到[高度模式](../flight_modes_mc/altitude.md)，否则切换到[自稳模式](../flight_modes_mc/manual_stabilized.md)。

固定翼飞机以及未设为悬停着陆的 VTOL，会先以固定的滚转角在当前高度盘旋，等待定位恢复，之后再尝试着陆。若 VTOL 已设为以悬停方式着陆（[NAV_FORCE_VT](../advanced_config/parameter_reference.md#NAV_FORCE_VT)），则会先转换为多旋翼模式，再下降。

以下参数适用于按固定翼方式处理定位失效的飞行器。

| 参数 | 含义 |
| --- | --- |
| <a id="FW_GPSF_LT"></a>[FW_GPSF_LT](../advanced_config/parameter_reference.md#FW_GPSF_LT) | 着陆或终止飞行前，盘旋等待 GPS 恢复的时间。设为 `0` 可取消等待。 |
| <a id="FW_GPSF_R"></a>[FW_GPSF_R](../advanced_config/parameter_reference.md#FW_GPSF_R) | 盘旋时保持的滚转角（坡度角）。 |

## Offboard 控制链路中断 {#offboard-loss-failsafe}

在 [Offboard 模式](../flight_modes/offboard.md)下，如果外部控制链路中断，就会触发相应的失效保护。此时可采取的动作还取决于遥控链路是否可用。

| 参数 | 含义 |
| --- | --- |
| [COM_OF_LOSS_T](../advanced_config/parameter_reference.md#COM_OF_LOSS_T) | 从外部控制链路中断到触发失效保护的等待时间。 |
| [COM_OBL_RC_ACT](../advanced_config/parameter_reference.md#COM_OBL_RC_ACT) | 遥控链路可用时的应对动作。可切换到位置、高度、自稳、返航、着陆或保持模式。v1.17 参数表还列有终止飞行和上锁。 |

## 空中交通避让 {#traffic-avoidance-failsafe}

执行任务时，PX4 可以根据应答机数据（例如 [ADS-B 应答机](../advanced_features/traffic_avoidance_adsb.md)提供的数据）作出避让响应。

| 参数 | 含义 |
| --- | --- |
| [NAV_TRAFF_AVOID](../advanced_config/parameter_reference.md#NAV_TRAFF_AVOID) | 可选禁用、仅告警、返航、着陆或保持位置。 |

## VTOL 紧急切回多旋翼模式（Quad-chute） {#quad-chute-failsafe}

推进电机、空速传感器或舵面失效时，VTOL 可能无法继续以固定翼模式飞行。一旦触发 Quad-chute，飞行器会立即切回多旋翼模式，再执行 [COM_QC_ACT](#COM_QC_ACT) 指定的动作。

::: info
发送 MAVLink 命令 [MAV_CMD_DO_VTOL_TRANSITION](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_VTOL_TRANSITION) 并将 `param2` 设为 `1`，也能触发这一紧急转换。
:::

| 参数 | 含义 |
| --- | --- |
| <a id="COM_QC_ACT"></a>[COM_QC_ACT](../advanced_config/parameter_reference.md#COM_QC_ACT) | 切回多旋翼模式后执行[告警](#act_warn)、[返航](#act_return)、[着陆](#act_land)或[保持](#act_hold)。 |
| <a id="VT_FW_QC_HMAX"></a>[VT_FW_QC_HMAX](../advanced_config/parameter_reference.md#VT_FW_QC_HMAX) | 允许触发紧急转换的最大高度。高空切回多旋翼后长时间下降可能耗尽电池并导致坠机。高度基准优先采用地面，其次为返航点，最后为本地坐标原点。 |
| <a id="VT_QC_ALT_LOSS"></a>[VT_QC_ALT_LOSS](../advanced_config/parameter_reference.md#VT_QC_ALT_LOSS) | 未指令下降时允许的高度损失。飞行器低于目标高度后仍持续下降，且损失量超过阈值，才会触发保护。 |
| <a id="VT_QC_T_ALT_LOSS"></a>[VT_QC_T_ALT_LOSS](../advanced_config/parameter_reference.md#VT_QC_T_ALT_LOSS) | 向固定翼模式转换期间允许的高度损失。转换完成前，相对转换起始高度的下降量达到阈值时触发。 |
| <a id="VT_FW_MIN_ALT"></a>[VT_FW_MIN_ALT](../advanced_config/parameter_reference.md#VT_FW_MIN_ALT) | 固定翼飞行允许的最低高度。按 v1.17 参数表，以本地坐标原点为基准。低于该高度时触发。 |
| <a id="VT_FW_QC_R"></a>[VT_FW_QC_R](../advanced_config/parameter_reference.md#VT_FW_QC_R) | 固定翼模式下滚转角绝对值的触发阈值。 |
| <a id="VT_FW_QC_P"></a>[VT_FW_QC_P](../advanced_config/parameter_reference.md#VT_FW_QC_P) | 固定翼模式下俯仰角绝对值的触发阈值。 |

在[保持](../flight_modes_fw/hold.md)、[位置](../flight_modes_fw/position.md)、[高度](../flight_modes_fw/altitude.md)和[任务](../flight_modes_fw/mission.md)等自动控制高度的模式下，飞行器应跟踪目标高度。如果目标高度上升得太快，飞行器仍在爬升但暂时跟不上，单凭这一点不会触发 [VT_QC_ALT_LOSS](#VT_QC_ALT_LOSS) 保护。

## 强风保护 {#high-wind-failsafe}

当风速超过告警阈值或最大风速阈值时，PX4 可以发出告警，也可以切换飞行模式或采取其他保护动作。

| 参数 | 含义 |
| --- | --- |
| <a id="COM_WIND_MAX"></a>[COM_WIND_MAX](../advanced_config/parameter_reference.md#COM_WIND_MAX) | 触发[强风保护动作](#COM_WIND_MAX_ACT)的风速阈值，单位为 m/s。 |
| <a id="COM_WIND_MAX_ACT"></a>[COM_WIND_MAX_ACT](../advanced_config/parameter_reference.md#COM_WIND_MAX_ACT) | 超过[最大风速](#COM_WIND_MAX)后的动作。`0` 无（默认），`1` [告警](#act_warn)，`2` [保持](#act_hold)，`3` [返航](#act_return)，`4` [终止飞行](#act_term)，`5` [着陆](#act_land)。 |
| <a id="COM_WIND_WARN"></a>[COM_WIND_WARN](../advanced_config/parameter_reference.md#COM_WIND_WARN) | 超过此风速时，系统周期性发出告警。 |

## 故障检测器 {#failure-detector}

飞行器意外翻转、电机发生故障，或外部故障检测系统发出通知时，故障检测器可以触发保护动作。

**飞行中**，一旦满足故障条件，检测器可以触发[飞行终止](../advanced_config/flight_termination.md)，进而打开[降落伞](../peripherals/parachute.md)或执行其他预定动作。默认设置下，检测到故障不会自动终止飞行。相关设置见 [CBRK_FLIGHTTERM](#CBRK_FLIGHTTERM)。

**起飞时**，如果飞行器翻转，[姿态检测](#attitude-trigger)会触发[上锁](#act_disarm)。上锁使电机停转，不会打开降落伞或执行其他飞行终止动作。起飞时的翻转检查始终启用，不受 `CBRK_FLIGHTTERM` 影响。

故障检测器适用于各种机型和飞行模式，但允许主动翻转的模式除外，例如[多旋翼特技模式](../flight_modes_mc/acro.md)、[固定翼特技模式](../flight_modes_fw/acro.md)和[固定翼手动模式](../flight_modes_fw/manual.md)。

### 姿态触发条件 {#attitude-trigger}

如果俯仰角或滚转角超过设定的限值，且持续时间超过该轴对应的时限，故障检测器就会判定姿态异常。

| 参数 | 含义 |
| --- | --- |
| <a id="CBRK_FLIGHTTERM"></a>[CBRK_FLIGHTTERM](../advanced_config/parameter_reference.md#CBRK_FLIGHTTERM) | 飞行终止保护开关。默认值 `121212` 禁止故障检测器或飞行管理单元（FMU）失联触发飞行终止。设为 `0` 时允许这两类触发。 |
| <a id="FD_FAIL_P"></a>[FD_FAIL_P](../advanced_config/parameter_reference.md#FD_FAIL_P) | 最大允许俯仰角，单位为度。 |
| <a id="FD_FAIL_R"></a>[FD_FAIL_R](../advanced_config/parameter_reference.md#FD_FAIL_R) | 最大允许滚转角，单位为度。 |
| <a id="FD_FAIL_P_TTRI"></a>[FD_FAIL_P_TTRI](../advanced_config/parameter_reference.md#FD_FAIL_P_TTRI) | 俯仰角持续超过 [FD_FAIL_P](#FD_FAIL_P) 多久才判定为故障，默认 0.3 秒。 |
| <a id="FD_FAIL_R_TTRI"></a>[FD_FAIL_R_TTRI](../advanced_config/parameter_reference.md#FD_FAIL_R_TTRI) | 滚转角持续超过 [FD_FAIL_R](#FD_FAIL_R) 多久才判定为故障，默认 0.3 秒。 |

### 电机故障触发条件 {#motor-failure-trigger}

飞行器处于解锁状态时，可以配置故障检测器，使其在以下任一情况下判定电机故障，并触发相应动作。

- 此前正常发送遥测数据的电调连续 300 毫秒没有发来数据。
- 电调此前报告的输入电流为正值，随后电流过低，持续时间超过 [FD_ACT_MOT_TOUT](#FD_ACT_MOT_TOUT) 指定的毫秒数。电流过低的判据如下。

```text
电调报告的电流 < FD_ACT_MOT_C2T × 归一化电机指令（0 到 1）
```

| 参数 | 含义 |
| --- | --- |
| <a id="FD_ACT_EN"></a>[FD_ACT_EN](../advanced_config/parameter_reference.md#FD_ACT_EN) | 启用或禁用电机故障检测。 |
| <a id="FD_ACT_MOT_THR"></a>[FD_ACT_MOT_THR](../advanced_config/parameter_reference.md#FD_ACT_MOT_THR) | 归一化电机指令的下限。低于该值时，忽略电流过低的情况。 |
| <a id="FD_ACT_MOT_C2T"></a>[FD_ACT_MOT_C2T](../advanced_config/parameter_reference.md#FD_ACT_MOT_C2T) | 由归一化电机指令换算出旋翼正常运转时预期最低电流的比例系数。 |
| <a id="FD_ACT_MOT_TOUT"></a>[FD_ACT_MOT_TOUT](../advanced_config/parameter_reference.md#FD_ACT_MOT_TOUT) | 电流过低的状态必须持续多长时间才判定为故障，单位为毫秒。 |
| <a id="CA_FAILURE_MODE"></a>[CA_FAILURE_MODE](../advanced_config/parameter_reference.md#CA_FAILURE_MODE) | 除了报告故障，还可以将第一个发生故障的电机从控制分配的效能矩阵中移除。系统会关停该电机，并尝试用其他电机维持飞行，直到下次上锁。 |

### 外部自动触发系统（ATS） {#external-automatic-trigger-system-ats}

[故障检测器](#failure-detector)也可以接收外部 ATS 的触发信号，相关功能需先[启用](#CBRK_FLIGHTTERM)。外部触发系统应接到飞控的 AUX5 接口。如果飞控板没有 AUX 接口，则使用 MAIN5。

::: info
英文指南引用的 [ASTM F3322-18](https://webstore.ansi.org/standards/astm/ASTMF332218) 要求使用外部 ATS。此类设备的一个例子是 [FruityChutes Sentinel 自动触发系统（SATS-MINI）](https://fruitychutes.com/uav_rpv_drone_recovery_parachutes/sentinel-automatic-trigger-system)。
:::

| 参数 | 含义 |
| --- | --- |
| <a id="FD_EXT_ATS_EN"></a>[FD_EXT_ATS_EN](../advanced_config/parameter_reference.md#FD_EXT_ATS_EN) | 启用 AUX5 或 MAIN5 的 PWM 输入，让外部 ATS 触发失效保护。默认禁用。 |
| <a id="FD_EXT_ATS_TRIG"></a>[FD_EXT_ATS_TRIG](../advanced_config/parameter_reference.md#FD_EXT_ATS_TRIG) | 外部 ATS 触发失效保护的 PWM 脉宽阈值。按 v1.17 参数表，默认值为 1900 微秒（1.9 毫秒）。 |

## 任务可行性检查 {#mission-feasibility-checks}

只有通过一系列可行性检查，任务才能启动。例如，系统会检查第一个航点是否过远，以及任务航线是否与电子围栏冲突。

这些检查在任务启动前进行。详细说明见[固定翼任务可行性检查](../flight_modes_fw/mission.md#mission-feasibility-checks)和[多旋翼任务可行性检查](../flight_modes_mc/mission.md#mission-feasibility-checks)。

## 应急开关 {#emergency-switches}

在 QGroundControl 的[飞行模式设置](flight_mode.md)中，可以为遥控器开关分配应急功能，以便在出现异常时迅速停转所有电机或[立即返航](#return-switch)。

### 紧急停机开关（Kill Switch） {#kill-switch}

::: danger 空中停机会导致坠落
拨动紧急停机开关会立即切断所有电机输出。如果飞行器还在空中，就会开始下坠。
:::

默认情况下，若在 5 秒内将开关拨回原位，电机会重新启动。超过时限后，飞行器会自动上锁，必须再次解锁才能启动电机。

| 参数 | 含义 |
| --- | --- |
| <a id="COM_KILL_DISARM"></a>[COM_KILL_DISARM](../advanced_config/parameter_reference.md#COM_KILL_DISARM) | 从拨动停机开关到自动上锁的时间，默认 5 秒。 |

另有一种[紧急停机手势](#kill-gesture)，触发后无法通过恢复摇杆位置来撤销。

### 解锁／上锁开关 {#arm-disarm-switch}

解锁／上锁开关可替代默认的摇杆手势。两种方式的目的相同，都要求操作员明确发出指令，电机才会启动或停止。有人习惯使用开关，有人则希望避免飞行中因特定的摇杆动作而误触发上锁。使用两挡开关还有一个特点，即切换时立即发出指令，无需持续保持摇杆位置。

在允许空中上锁的[飞行模式](../flight_modes/index.md#flight-modes)下，上锁开关可立即使电机停转。这类模式包括手动模式、特技模式和自稳模式。

在不允许空中上锁的模式下，飞行期间拨动上锁开关不会生效。检测到着陆后，才可以用开关上锁。这类模式包括位置模式，以及任务、着陆等自主飞行模式。

::: info
[自动上锁计时](#auto-disarming-timeouts)与开关相互独立。例如，即使开关仍在解锁位置，[COM_DISARM_LAND](#COM_DISARM_LAND) 设定的着陆后自动上锁依然有效。
:::

### 返航开关 {#return-switch}

拨动返航开关可立即进入[返航模式](../flight_modes/return.md)。

## 紧急停机手势（Kill Gesture） {#kill-gesture}

::: danger 触发后必须重新启动系统
紧急停机手势会立即切断所有电机输出。飞行器若在空中，就会下坠。使用[紧急停机开关](#kill-switch)时，还有 [COM_KILL_DISARM](#COM_KILL_DISARM) 指定的时间可以撤销操作。使用停机手势后，只有重启系统才能解除停机状态。
:::

| 参数 | 含义 |
| --- | --- |
| <a id="MAN_KILL_GEST_T"></a>[MAN_KILL_GEST_T](../advanced_config/parameter_reference.md#MAN_KILL_GEST_T) | 摇杆须在指定手势位置保持多少秒才会触发停机。默认值 `-1` 表示禁用。 |

## 解锁与上锁设置 {#arming-disarming-settings}

在 [Commander 模块](../advanced_config/parameter_reference.md#commander)中，多项以 `COM_ARM` 开头的参数决定是否允许飞行器解锁以及解锁的前提条件。部分同前缀的参数用于其他系统的解锁。以 `COM_DISARM_` 开头的参数用于设置上锁行为。

### 自动上锁时限 {#auto-disarming-timeouts}

如果解锁后迟迟没有起飞，或者已经着陆，PX4 可在指定时间后自动上锁，停止驱动电机，使螺旋桨不再旋转。可分别设置这两项[参数](../advanced_config/parameters.md)。

| 参数 | 含义 |
| --- | --- |
| <a id="COM_DISARM_LAND"></a>[COM_DISARM_LAND](../advanced_config/parameter_reference.md#COM_DISARM_LAND) | 检测到着陆后，经过多长时间自动上锁。 |
| <a id="COM_DISARM_PRFLT"></a>[COM_DISARM_PRFLT](../advanced_config/parameter_reference.md#COM_DISARM_PRFLT) | 解锁后如果没有起飞，经过多长时间自动上锁。 |

### 解锁前提条件 {#arming-pre-conditions}

下列参数决定系统在何种情况下会拒绝解锁或发出告警。

| 参数 | 含义 |
| --- | --- |
| <a id="COM_ARMABLE"></a>[COM_ARMABLE](../advanced_config/parameter_reference.md#COM_ARMABLE) | 是否允许解锁。`0` 禁止，`1` 允许（默认）。 |
| <a id="COM_ARM_BAT_MIN"></a>[COM_ARM_BAT_MIN](../advanced_config/parameter_reference.md#COM_ARM_BAT_MIN) | 解锁所需最低电量，按满电容量的比例表示。范围为 `-1` 至 `0.9`。负值表示采用 [BAT_CRIT_THR](#BAT_CRIT_THR) 的阈值，默认 `-1`。 |
| <a id="COM_ARM_WO_GPS"></a>[COM_ARM_WO_GPS](../advanced_config/parameter_reference.md#COM_ARM_WO_GPS) | GPS 飞行前检查未通过时的处理方式。`0` 拒绝解锁，`1` 仅告警（默认），`2` 禁用此检查。 |
| <a id="COM_ARM_MIS_REQ"></a>[COM_ARM_MIS_REQ](../advanced_config/parameter_reference.md#COM_ARM_MIS_REQ) | 是否要求已有有效任务才能解锁。`0` 不要求（默认），`1` 要求。 |
| <a id="COM_ARM_SDCARD"></a>[COM_ARM_SDCARD](../advanced_config/parameter_reference.md#COM_ARM_SDCARD) | 未检测到 SD 卡时，`0` 不检查，`1` 仅告警（默认），`2` 拒绝解锁。 |
| <a id="COM_ARM_AUTH_REQ"></a>[COM_ARM_AUTH_REQ](../advanced_config/parameter_reference.md#COM_ARM_AUTH_REQ) | 是否需要外部 MAVLink 系统授权才能解锁。`0` 不要求（默认），`1` 要求。相关参数以 `COM_ARM_AUTH_` 开头。 |
| <a id="COM_ARM_ODID"></a>[COM_ARM_ODID](../advanced_config/parameter_reference.md#COM_ARM_ODID) | 远程识别（Remote ID）系统缺失或异常时，`0` 不检查（默认），`1` 仅告警，`2` 拒绝解锁。 |

如果系统负载或传感器读数超出限值，PX4 也可能拒绝解锁。相关参数包括 CPU 负载上限 [COM_CPU_MAX](../advanced_config/parameter_reference.md#COM_CPU_MAX)、不同惯性测量单元之间的加速度计和陀螺仪读数差异上限 [COM_ARM_IMU_ACC](../advanced_config/parameter_reference.md#COM_ARM_IMU_ACC) 和 [COM_ARM_IMU_GYR](../advanced_config/parameter_reference.md#COM_ARM_IMU_GYR)，以及磁场方向一致性和磁场强度检查参数 [COM_ARM_MAG_ANG](../advanced_config/parameter_reference.md#COM_ARM_MAG_ANG) 和 [COM_ARM_MAG_STR](../advanced_config/parameter_reference.md#COM_ARM_MAG_STR)。

## 延伸阅读 {#further-information}

- [QGroundControl 中的 PX4 失效保护](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/px4/failsafes.html)
- [QGroundControl 中的 PX4 返航与着陆设置](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/px4/return_land.html)
- [QGroundControl 4.4 安全设置](https://docs.qgroundcontrol.com/Stable_V4.4/en/qgc-user-guide/setup_view/safety.html)与本章所示的旧版界面相对应。
