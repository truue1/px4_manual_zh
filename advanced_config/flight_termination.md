# 飞行终止配置

触发飞行终止（Flight Termination）这一[失效保护动作](../config/safety.md#failsafe-actions)后，PX4 会关闭控制器，并将各路 PWM 输出置为参数指定的失效保护值。本次通电期间无法恢复飞行控制。

::: info
与[紧急停机（Kill）](../config/safety.md#kill-switch)不同，飞行终止状态会一直保持到系统重新启动。
:::

::: warning
这项功能依赖飞控正常运行，不能替代独立的飞行终止系统。一旦断电或飞控完全崩溃，PX4 将无法触发安全装置。
:::

## 工作概览 {#overview}

### 哪些情况可以触发飞行终止 {#termination-triggers}

- 遥控信号丢失、电子围栏越界等[安全检查](../config/safety.md)触发了事先配置的飞行终止动作。适用于各种机型和飞行模式。
- [故障检测器](../config/safety.md#failure-detector)触发。
- 飞行员拨动遥控器上的飞行终止开关。用 [RC_MAP_TERM_SW](../advanced_config/parameter_reference.md#RC_MAP_TERM_SW) 指定对应通道。
- 地面站或伴随计算机发送 MAVLink 命令 [MAV_CMD_DO_FLIGHTTERMINATION](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_FLIGHTTERMINATION)，详见[通过 MAVLink 触发](#mavlink-trigger)。

飞行终止一旦触发就无法撤销。在确保人身安全的前提下，应尽快断开电池。必须重新启动飞控或断电重启飞行器，才能再次使用。

### 触发后会发生什么 {#termination-actions}

PX4 同时关闭所有控制器，将全部 PWM 输出切换到各自的失效保护值。根据所接设备的不同，这些输出可以用来打开[降落伞](../peripherals/parachute.md)、放下可收放起落架、让 PWM 云台转到保护相机的安全位置或收回云台、触发安全气囊等充气装置，或启动警报器。

::: tip
PX4 不识别输出端接入的是哪种安全装置，只负责输出事先设定的 PWM 值。
:::

::: tip
飞行终止时，所有输出同时切换。无法为电机和各个安全装置分别指定延时或其他独立触发条件。
:::

## 硬件配置 {#hardware-configuration}

凡是可通过改变 PWM 信号触发的安全装置，例如[降落伞](../peripherals/parachute.md)，都可以连接到空闲的 MAIN 或 AUX PWM 端口。

::: info
使用 Pixhawk 系列飞控时，需要为舵机电源轨单独供电。例如，可使用 5 V BEC，许多电调也内置了这种稳压电源。
:::

## 软件配置 {#software-configuration}

参照[安全配置](../config/safety.md)，为相应检查项目选择飞行终止作为[失效保护动作](../config/safety.md#failsafe-actions)。也可以配置[故障检测器](../config/safety.md#failure-detector)，让飞行器翻转、姿态超限或外部自动触发系统（ATS）检测到故障时触发飞行终止。

1. 将 [CBRK_FLIGHTTERM](../advanced_config/parameter_reference.md#CBRK_FLIGHTTERM) 设为 `0`，允许故障检测器在飞行中触发飞行终止。
2. 参照[姿态触发条件](../config/safety.md#attitude-trigger)，设置会触发飞行终止的姿态限制。
3. 使用外部设备时，参阅[外部自动触发系统（ATS）](../config/safety.md#external-automatic-trigger-system-ats)。

::: info
起飞期间姿态超限会触发锁止（Lockdown），即停转电机，但不打开降落伞。此项保护始终生效，不受 `CBRK_FLIGHTTERM` 取值影响。
:::

对接有安全装置的每个端口，按下表设置相应参数。`n` 表示 PWM 端口编号，链接以第 1 路为例。

| 输出端口 | 上锁输出，应让装置保持关闭 | 失效保护输出，应触发装置 |
| --- | --- | --- |
| MAIN | [PWM_MAIN_DISn](../advanced_config/parameter_reference.md#PWM_MAIN_DIS1) | [PWM_MAIN_FAILn](../advanced_config/parameter_reference.md#PWM_MAIN_FAIL1) |
| AUX | [PWM_AUX_DISn](../advanced_config/parameter_reference.md#PWM_AUX_DIS1) | [PWM_AUX_FAILn](../advanced_config/parameter_reference.md#PWM_AUX_FAIL1) |

最后，为所有连接电机的输出端口分别设置 `PWM_AUX_FAILn` 或 `PWM_MAIN_FAILn` 对应的失效保护值。

::: info
只有飞控板固件包含 `drivers/pwm_input` 驱动，ATS 才能触发飞行终止。如果当前固件没有此驱动，需要使用 [boardconfig](../hardware/porting_guide_config.md#px4-menuconfig-setup) 手动将其加入板级配置。
:::

## 通过 MAVLink 触发 {#mavlink-trigger}

地面站或伴随计算机可以发送 [MAV_CMD_DO_FLIGHTTERMINATION](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_FLIGHTTERMINATION) 命令触发飞行终止。例如，调用 [MAVSDK Action 插件](https://mavsdk.mavlink.io/main/en/cpp/api_reference/classmavsdk_1_1_action.html#classmavsdk_1_1_action_1a47536c4a4bc8367ccd30a92eb09781c5)的 `terminate()` 或 `terminate_async()` 方法时就会发送这一命令。

## 逻辑框图 {#logic-diagram}

下图展示了从检查触发条件到执行飞行终止动作的逻辑流程。

![飞行终止逻辑框图](../../assets/config/flight_termination_logic_diagram.png)
