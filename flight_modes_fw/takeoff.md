# 固定翼起飞模式（Takeoff）

{{mode-icons}}

起飞模式使飞机自动起飞，爬升到指定高度后进入[保持模式](hold.md)盘旋。默认使用[弹射或手抛起飞](#hand_launch)。硬件支持时，也可以通过 [RWTO_TKOFF](#RWTO_TKOFF) 改用[跑道起飞](#runway_launch)。

::: info 进入条件与操纵
- 起飞过程中飞控自动控制飞机，至少需要有效的高度估计。飞行中高度估计无效时不能切入，进入后若丢失高度估计会触发失效保护。飞机上锁时可以在没有有效高度估计的情况下选择此模式，但无法解锁。
- 可用遥控器开关切换飞行模式。弹射起飞期间飞控忽略摇杆输入，跑道起飞期间可用摇杆微调滑跑方向。
- 若起飞时发生故障，[故障检测器](../config/safety.md#failure-detector)会自动停止电机。
:::

## 航迹和起飞高度 {#technical-summary}

独立起飞模式和[固定翼任务起飞](mission.md#mission-takeoff)都支持弹射或手抛起飞，以及跑道起飞。使用跑道时将 [RWTO_TKOFF](#RWTO_TKOFF) 设为 `1`。

使用起飞模式时，可以先选择该模式，再解锁飞机。英文指南还介绍了使用 [MAV_CMD_NAV_TAKEOFF](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_TAKEOFF) 发起起飞的方式。启用弹射或手抛检测后，飞控根据发射时的加速度启动电机。跑道起飞时，飞机一经解锁，电机便开始自动提速。

两种起飞方式都需要确定起飞航线和需要爬升到的安全高度。

| 项目 | 默认值 | 已指定有效目标航点时 |
| --- | --- | --- |
| 起点 | 首次进入起飞模式时飞机所在的位置 | 相同 |
| 起飞航迹方向 | 解锁时的机头朝向 | 从起点指向航点经纬度所确定的位置 |
| 起飞安全高度 | [MIS_TAKEOFF_ALT](#MIS_TAKEOFF_ALT) 指定的相对高度 | 航点指定的高度 |

默认情况下，飞机沿起点和航迹方向确定的直线，以 [FW_T_CLMB_MAX](#FW_T_CLMB_MAX) 规定的最大爬升率爬升。达到安全高度后切入[保持模式](hold.md)。

若通过 `MAV_CMD_NAV_TAKEOFF` 或 uORB 的 [VehicleCommand](../msg_docs/VehicleCommand.md) 主题指定有效目标，飞机会飞向该航点。到达航点高度并满足接受范围要求后，飞机切入保持模式。

::: tip
如果起飞时本地位置估计无效，或在起飞过程中变为无效，飞控将无法跟踪指定航迹。此时会保持机翼水平，继续爬升到安全高度。
:::

::: info 版本说明
英文原文将“向指定位置起飞”和“本地位置无效时保持机翼水平爬升”标为主分支新增、计划用于 v1.17 的功能。原文撰写时，QGroundControl 尚不支持直接发送 `MAV_CMD_NAV_TAKEOFF`。
:::

### 两种起飞方式共用的参数 {#parameters}

| 参数 | 作用 |
| --- | --- |
| <a id="MIS_TAKEOFF_ALT"></a>[MIS_TAKEOFF_ALT](../advanced_config/parameter_reference.md#MIS_TAKEOFF_ALT) | 未另行指定时，相对起飞位置的目标高度。v1.17 [固定翼启动脚本](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/ROMFS/px4fmu_common/init.d/rc.fw_defaults)将其设为 25 m。 |
| <a id="FW_TKO_AIRSPD"></a>[FW_TKO_AIRSPD](../advanced_config/parameter_reference.md#FW_TKO_AIRSPD) | 起飞爬升阶段的目标空速。未指定正值时采用 [FW_AIRSPD_MIN](../advanced_config/parameter_reference.md#FW_AIRSPD_MIN)。 |
| <a id="FW_TKO_PITCH_MIN"></a>[FW_TKO_PITCH_MIN](../advanced_config/parameter_reference.md#FW_TKO_PITCH_MIN) | 起飞爬升阶段的最小俯仰角设定值。 |
| <a id="FW_T_CLMB_MAX"></a>[FW_T_CLMB_MAX](../advanced_config/parameter_reference.md#FW_T_CLMB_MAX) | 爬升到起飞高度时使用的爬升率设定值。 |
| [FW_FLAPS_TO_SCL](../advanced_config/parameter_reference.md#FW_FLAPS_TO_SCL) | 起飞时的襟翼设定值。 |
| [FW_AIRSPD_FLP_SC](../advanced_config/parameter_reference.md#FW_AIRSPD_FLP_SC) | 襟翼完全放下时作用于最小空速的系数。若起飞空速低于 [FW_AIRSPD_MIN](../advanced_config/parameter_reference.md#FW_AIRSPD_MIN)，需相应设置此项。 |

起飞全程仍受固定翼常规油门上下限 [FW_THR_MIN](../advanced_config/parameter_reference.md#FW_THR_MIN) 和 [FW_THR_MAX](../advanced_config/parameter_reference.md#FW_THR_MAX) 约束。

## 弹射或手抛起飞 {#hand_launch}

启用自动发射检测后，飞机先等待向前的加速度满足触发条件。检测到发射后，飞控启动电机，按 [FW_T_CLMB_MAX](#FW_T_CLMB_MAX) 爬升，同时将俯仰角设定值保持在 [FW_TKO_PITCH_MIN](#FW_TKO_PITCH_MIN) 以上。达到 [MIS_TAKEOFF_ALT](#MIS_TAKEOFF_ALT) 后，飞机自动切到[保持模式](hold.md)盘旋。此起飞序列全程忽略摇杆输入。

原文在本节列出的顺序是先解锁，再切入起飞模式，随后迎风有力地将飞机弹射或平抛出去。原文另提到，可先借助晃动触发发射检测，待电机启动后再抛出。

::: warning 译注　电机何时启动
起飞方式与自动发射检测分别由两个参数控制。v1.17 [FW_LAUN_DETCN_ON](#FW_LAUN_DETCN_ON) 的通用默认值为关闭。关闭时，电机可能在解锁时就启动。启用后，搬动或晃动机体也可能触发检测。操作前请核实本机配置，身体始终避开螺旋桨。
:::

### 发射检测参数 {#parameters-launch-detector}

| 参数 | 作用 |
| --- | --- |
| <a id="FW_LAUN_DETCN_ON"></a>[FW_LAUN_DETCN_ON](../advanced_config/parameter_reference.md#FW_LAUN_DETCN_ON) | 启用基于加速度的发射检测，用于手抛或弹射，与跑道起飞不兼容。关闭时电机可在解锁时启动。 |
| [FW_LAUN_AC_THLD](../advanced_config/parameter_reference.md#FW_LAUN_AC_THLD) | 触发加速度阈值，机体向前的加速度须超过该值。 |
| [FW_LAUN_AC_T](../advanced_config/parameter_reference.md#FW_LAUN_AC_T) | 加速度须连续超过阈值的时间，单位为秒。 |
| [FW_LAUN_MOT_DEL](../advanced_config/parameter_reference.md#FW_LAUN_MOT_DEL) | 检测到发射至电机开始转动的延时。 |

## 跑道起飞 {#runway_launch}

只有配备起落架和可转向机轮的飞机才能采用跑道起飞。先用 [FW_W_EN](#FW_W_EN) 启用机轮转向控制器。开始起飞前，将飞机放在跑道中心线上并对正跑道。滑跑时可通过 [RWTO_NUDGE](#RWTO_NUDGE) 允许的方向微调，使飞机保持对正。

1. **逐渐增加油门。** 在 [RWTO_RAMP_TIME](#RWTO_RAMP_TIME) 规定的时间内，将油门逐步增加到 [RWTO_MAX_THR](#RWTO_MAX_THR)。
2. **沿跑道滑跑。** 飞控保持俯仰角固定、横滚角为零，并控制滑跑轨迹，直到达到[抬轮空速](#RWTO_ROT_AIRSPD)。飞手可用偏航杆向左右微调。
3. **抬轮爬升。** 飞控增大俯仰角设定值，让飞机爬升至起飞目标高度。为避免翼尖触地，贴近地面时横滚角设定值锁定为零，爬升时逐渐放宽限制。限制根据[翼展](#FW_WING_SPAN)和[机翼离地高度](#FW_WING_HEIGHT)计算。

::: info
为使滑跑平稳，可能需要整定机轮转向控制器。其角速度控制器包括比例、积分和前馈三项，对应 [FW_WR_P](../advanced_config/parameter_reference.md#FW_WR_P)、[FW_WR_I](../advanced_config/parameter_reference.md#FW_WR_I) 和 [FW_WR_FF](../advanced_config/parameter_reference.md#FW_WR_FF)。
:::

### 跑道起飞参数 {#parameters-runway-takeoff}

| 参数 | 作用 |
| --- | --- |
| <a id="RWTO_TKOFF"></a>[RWTO_TKOFF](../advanced_config/parameter_reference.md#RWTO_TKOFF) | 启用跑道起飞。 |
| <a id="FW_W_EN"></a>[FW_W_EN](../advanced_config/parameter_reference.md#FW_W_EN) | 启用机轮转向控制器。 |
| <a id="RWTO_MAX_THR"></a>[RWTO_MAX_THR](../advanced_config/parameter_reference.md#RWTO_MAX_THR) | 跑道起飞的最大油门。 |
| <a id="RWTO_RAMP_TIME"></a>[RWTO_RAMP_TIME](../advanced_config/parameter_reference.md#RWTO_RAMP_TIME) | 油门从初始值逐渐增大到目标值的时间。 |
| <a id="RWTO_ROT_AIRSPD"></a>[RWTO_ROT_AIRSPD](../advanced_config/parameter_reference.md#RWTO_ROT_AIRSPD) | 开始抬轮的空速阈值。未指定时取起飞空速的 90%。 |
| [RWTO_ROT_TIME](../advanced_config/parameter_reference.md#RWTO_ROT_TIME) | 抬轮时将俯仰角限制线性调整到起飞要求所用的时间。 |
| [FW_TKO_AIRSPD](#FW_TKO_AIRSPD) | 抬轮后爬升阶段的目标空速。未指定时取 `FW_AIRSPD_MIN`。 |
| <a id="RWTO_NUDGE"></a>[RWTO_NUDGE](../advanced_config/parameter_reference.md#RWTO_NUDGE) | 允许滑跑时微调机轮转向。 |
| <a id="FW_WING_SPAN"></a>[FW_WING_SPAN](../advanced_config/parameter_reference.md#FW_WING_SPAN) | 翼展，用于计算防止翼尖触地的横滚角限制。 |
| <a id="FW_WING_HEIGHT"></a>[FW_WING_HEIGHT](../advanced_config/parameter_reference.md#FW_WING_HEIGHT) | 机翼离地高度，同样用于防止翼尖触地。 |

另见[多旋翼起飞模式](../flight_modes_mc/takeoff.md)和[规划固定翼任务起飞](mission.md#mission-takeoff)。
