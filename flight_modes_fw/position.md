# 固定翼位置模式（Position）

{{mode-icons}}

在可获得位置估计（如 GPS 定位）的情况下，位置模式是最容易掌握、最安全的手动模式。飞手可以轻松改变并保持高度。飞控会修正风偏，使飞机保持对地航迹。装有空速传感器时，飞控也会主动控制空速。

横滚杆偏离中位时，飞机做[协调转弯](https://en.wikipedia.org/wiki/Coordinated_flight)。俯仰杆控制爬升率和下降率，油门杆控制空速。在俯仰杆回中、油门约为 50% 时，飞机按预设的巡航空速保持高度飞行。

横滚、俯仰和偏航杆回中，油门约为 50% 时，飞机恢复直线平飞。即使有风，飞控也会尽量保持当前高度和对地航迹。这让飞手在操作出现偏差时容易恢复平稳飞行。横滚角和俯仰角有限制，无法在本模式下做倒飞横滚或筋斗。

偏航杆回中时，飞控根据当前横滚角自动给出平顺转弯所需的偏航角速度。飞手也可以用偏航杆增大或减小转弯中的偏航角速度。下图采用 [Mode 2 遥控器](../getting_started/rc_transmitter_receiver.md#transmitter_modes)。

![固定翼位置模式的操纵与风偏修正](../../assets/flight_modes/position_fw.png)

## 控制原理 {#technical-description}

位置模式在[高度模式](altitude.md)的基础上增加了对地航迹保持功能。除位置估计外，还需要遥控器、操纵杆等手动输入设备和高度测量来源，后者通常为气压计或 GPS。

- 三轴摇杆位于中位死区内时，飞控调平机翼，保持高度和对地航迹。装有空速传感器时还会保持空速。
- 俯仰杆改变高度。装有空速传感器时，油门杆指定空速。没有空速传感器时，平飞使用[配平油门](../advanced_config/parameter_reference.md#FW_THR_TRIM)，爬升或下降时按需增减油门。
- 横滚杆指定横滚角，飞控负责协调转弯。偏航杆给出的附加角速度与飞控计算的协调转弯角速度相加，飞手可借此改变侧滑程度。

## 参数 {#parameters}

| 参数 | 含义 | v1.17 通用默认值 |
| --- | --- | --- |
| [FW_AIRSPD_MIN](../advanced_config/parameter_reference.md#FW_AIRSPD_MIN) | 最小空速 | 10 m/s |
| [FW_AIRSPD_MAX](../advanced_config/parameter_reference.md#FW_AIRSPD_MAX) | 最大空速 | 20 m/s |
| [FW_AIRSPD_TRIM](../advanced_config/parameter_reference.md#FW_AIRSPD_TRIM) | 巡航空速 | 15 m/s |
| [FW_MAN_P_MAX](../advanced_config/parameter_reference.md#FW_MAN_P_MAX) | 姿态自稳时手动指令的最大俯仰角 | 30° |
| [FW_MAN_R_MAX](../advanced_config/parameter_reference.md#FW_MAN_R_MAX) | 姿态自稳时手动指令的最大横滚角 | 45° |
| [FW_T_CLMB_R_SP](../advanced_config/parameter_reference.md#FW_T_CLMB_R_SP) | 最大爬升率设定值 | 3 m/s |
| [FW_T_SINK_R_SP](../advanced_config/parameter_reference.md#FW_T_SINK_R_SP) | 最大下降率设定值 | 2 m/s |
| [FW_PN_R_SLEW_MAX](../advanced_config/parameter_reference.md#FW_PN_R_SLEW_MAX) | 横滚角设定值的最大变化率 | 90°/s |

::: info 译注
英文位置、高度和自稳模式页面将 `FW_MAN_P_MAX` 的默认值写为 45°。这三章统一采用 v1.17 自动生成的[参数表](../advanced_config/parameter_reference.md#FW_MAN_P_MAX)所列的 30°。机架配置可能覆盖这一默认值。
:::
