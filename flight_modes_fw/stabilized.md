# 固定翼自稳模式（Stabilized）

{{mode-icons}}

自稳模式下，横滚杆和俯仰杆回中时，飞控将机翼调平，让机头回到平飞姿态。飞手用俯仰和油门共同控制升降。

::: info
与[高度模式](altitude.md)一样，松杆后飞机会回平。自稳模式不保持高度和航向，飞手还要注意风偏。由于横滚角和俯仰角受到限制，飞机无法做倒飞横滚或筋斗，需要恢复平飞姿态时只要让摇杆回中即可，因而比[全手动模式](manual.md)容易掌握。
:::

油门降到 0% 时，电机停止，飞机进入滑翔。拨动横滚杆时，飞机做[协调转弯](https://en.wikipedia.org/wiki/Coordinated_flight)。要持续转弯，整个过程中都要保持相应的杆量。一旦松开横滚杆，飞机便会停止转弯并调平机翼。俯仰指令也需要持续保持。

偏航杆回中时，飞控会根据当前横滚角自动算出平顺转弯所需的偏航角速度。转弯时也可以拨动偏航杆，增大或减小这一角速度。

下图以 [Mode 2 遥控器](../getting_started/rc_transmitter_receiver.md#transmitter_modes)为例。

![固定翼自稳模式下的杆位与机体姿态](../../assets/flight_modes/stabilized_fw.png)

## 控制原理 {#technical-description}

本模式需要遥控器或操纵杆等手动输入设备。横滚、俯仰和偏航杆位于中位死区内时，飞机恢复直线平飞姿态。风仍会改变对地航迹和高度。

| 操纵量 | 飞控的处理方式 |
| --- | --- |
| 横滚 | 杆量指定横滚角，飞控负责[协调转弯](https://en.wikipedia.org/wiki/Coordinated_flight)。 |
| 俯仰 | 以 [FW_PSP_OFF](#FW_PSP_OFF) 指定的平飞俯仰角为基准，杆量决定相对该基准的俯仰角变化。 |
| 油门 | 飞手直接控制油门。 |
| 偏航 | 杆量产生的附加偏航角速度与协调转弯所需的角速度相加，可用来手动调整侧滑。 |

## 参数 {#parameters}

| 参数 | 作用和默认值 |
| --- | --- |
| [FW_MAN_P_MAX](../advanced_config/parameter_reference.md#FW_MAN_P_MAX) | 手动控制的最大俯仰角，30°，见[参数差异说明](position.md#parameters)。 |
| [FW_MAN_R_MAX](../advanced_config/parameter_reference.md#FW_MAN_R_MAX) | 手动控制的最大横滚角，45°。 |
| [FW_MAN_YR_MAX](../advanced_config/parameter_reference.md#FW_MAN_YR_MAX) | 手动附加的最大偏航角速度，30°/s。 |
| <a id="FW_PSP_OFF"></a>[FW_PSP_OFF](../advanced_config/parameter_reference.md#FW_PSP_OFF) | 俯仰角设定值的偏置，即平飞时的俯仰角，默认 0°。 |
