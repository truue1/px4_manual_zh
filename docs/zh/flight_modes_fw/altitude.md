# 固定翼高度模式（Altitude）

{{mode-icons}}

没有 GPS 定位时，高度模式是最容易掌握、最安全的手动模式。它能帮助飞手爬升或下降到指定高度并保持平飞。装有空速传感器时，飞控还会主动控制空速。飞手需要自行修正风偏。

::: tip
在高度模式和[位置模式](position.md)下，松杆都会使机翼回平并保持高度。有侧风时，高度模式下飞机可以保持机头指向，但对地航迹会随风偏移。位置模式则会主动修正航迹。
:::

拨动横滚杆时，飞机做[协调转弯](https://en.wikipedia.org/wiki/Coordinated_flight)。俯仰杆控制爬升率和下降率，油门杆控制空速。油门约为 50% 且俯仰杆回中时，飞机以预设的巡航空速定高飞行。

横滚、俯仰和偏航杆回中，油门约为 50% 时，飞机恢复平飞并保持高度，便于飞手从操作偏差中恢复。姿态角受限，不能做倒飞横滚或筋斗。转弯时，偏航杆回中会让飞控根据横滚角自动协调转弯，拨杆则可使偏航角速度增大或减小。

下图以 [Mode 2 遥控器](../getting_started/rc_transmitter_receiver.md#transmitter_modes)为例。

![固定翼高度模式的杆位与侧风影响](../../assets/flight_modes/altitude_fw.png)

## 控制原理 {#technical-summary}

高度模式在[自稳模式](stabilized.md)的基础上增加高度控制。需要遥控器或操纵杆等手动输入设备，并需要气压计或 GPS 等高度测量来源。

- 三轴摇杆位于中位死区内时，飞控调平机翼并维持高度。装有空速传感器时，还会稳定空速。
- 俯仰杆改变高度。有空速传感器时，油门杆指定空速。未安装空速传感器时，飞控以[配平油门](../advanced_config/parameter_reference.md#FW_THR_TRIM)平飞，爬升或下降时按需增减油门。
- 横滚杆指定横滚角，飞控自动协调转弯。偏航杆指定的附加角速度叠加到飞控计算的偏航角速度上，可用于手动调整侧滑。

## 参数 {#parameters}

| 参数 | 作用和默认值 |
| --- | --- |
| [FW_AIRSPD_MIN](../advanced_config/parameter_reference.md#FW_AIRSPD_MIN) | 最小空速，10 m/s。 |
| [FW_AIRSPD_MAX](../advanced_config/parameter_reference.md#FW_AIRSPD_MAX) | 最大空速，20 m/s。 |
| [FW_AIRSPD_TRIM](../advanced_config/parameter_reference.md#FW_AIRSPD_TRIM) | 巡航空速，15 m/s。 |
| [FW_MAN_P_MAX](../advanced_config/parameter_reference.md#FW_MAN_P_MAX) | 姿态自稳时手动指令的最大俯仰角，30°，见[参数差异说明](position.md#parameters)。 |
| [FW_MAN_R_MAX](../advanced_config/parameter_reference.md#FW_MAN_R_MAX) | 姿态自稳时手动指令的最大横滚角，45°。 |
| [FW_T_CLMB_R_SP](../advanced_config/parameter_reference.md#FW_T_CLMB_R_SP) | 最大爬升率设定值，3 m/s。 |
| [FW_T_SINK_R_SP](../advanced_config/parameter_reference.md#FW_T_SINK_R_SP) | 最大下降率设定值，2 m/s。 |
