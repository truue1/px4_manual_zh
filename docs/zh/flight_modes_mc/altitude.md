# 高度模式（Altitude）

{{mode-icons}}

高度模式比较容易掌握。以机头方向为前方，横滚杆控制左右移动，俯仰杆控制前后移动。偏航杆控制机头在水平面内转动的速率，油门杆控制升降速度。

松杆回中后，飞行器自动回平并保持当前高度。如果飞行器原本在水平移动，它还会靠惯性滑行，直至空气阻力使其慢下来。遇到风时，飞行器会顺风漂移。

::: tip
没有 GPS 定位时，高度模式是新手最安全的手动飞行模式。它的操纵方式与[自稳模式](manual_stabilized.md)相近，油门杆回中后还能自动定高。
:::

下图以 [Mode 2 遥控器](../getting_started/rc_transmitter_receiver.md#transmitter_modes)为例。右侧的虚线表示受风影响后实际飞过的路线。

![高度模式下的杆位、定高和随风漂移](../../assets/flight_modes/altitude_mc.png)

## 控制原理 {#technical-summary}

飞手必须使用遥控器或操纵杆等设备提供手动控制输入。飞控稳定机体姿态和偏航角速度，还会调整推力以抵消垂直方向上的扰动。飞手需要自行修正水平方向的漂移。

- **摇杆回中**时，机体回平，机头停止转动。油门杆在中位（约 50%）时，飞行器保持当前高度。
- **横滚杆和俯仰杆**的偏移量分别对应横滚角和俯仰角。机体向相应方向倾斜，从而向左右或前后移动。
- **油门杆**控制升降速度，最大速度由参数限制。改变推力也会影响其他方向的运动。
- **偏航杆**的偏移量对应机头在水平面内转动的角速度。
- **起飞**时，从油门最低点算起，将油门推过全行程的 62.5%，已着陆的飞行器就会起飞。

高度通常由气压计测量。在极端天气下，气压计的测量误差可能增大。配备激光雷达或其他测距传感器，有助于提高高度控制的精度和可靠性。

## 参数 {#parameters}

| 参数 | 作用 |
| --- | --- |
| <a id="MPC_Z_VEL_MAX_UP"></a>[MPC_Z_VEL_MAX_UP](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_UP) | 最大上升速度，默认 3 m/s。 |
| <a id="MPC_Z_VEL_MAX_DN"></a>[MPC_Z_VEL_MAX_DN](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_DN) | 最大下降速度，v1.17 参数表的默认值为 1.5 m/s，见[位置模式参数及译注](position.md#parameters)。 |
| <a id="MPC_xxx"></a>`MPC_XXXX` | 多数 `MPC_` 参数都会在一定程度上影响本模式。例如 [MPC_THR_HOVER](../advanced_config/parameter_reference.md#MPC_THR_HOVER) 指定维持悬停所需的推力。 |
