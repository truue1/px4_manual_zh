# 安装磁力计（或 GNSS/磁力计）

磁力计和 GNSS/磁力计模块应尽可能远离电机/电调电源线及其他电磁干扰源，并应保持[正确方向](#compass-orientation)：正面朝上，方向标记指向飞行器前方。还应配置 PX4，设置接收机相对于机架重心（CoG）的[位置](#position)。

多旋翼通常将磁力计安装在支架上；固定翼和 VTOL 飞行器通常将其安装在机翼上。

## 磁力计方向 {#compass-orientation}

理想情况下，磁力计应正面朝上，方向标记指向飞行器前方（默认方向）。如有需要，也可以沿任意轴相对于该姿态以 45° 的整数倍安装，具体定义参见[标准 MAVLink 方向](https://mavlink.io/en/messages/common.html#MAV_SENSOR_ORIENTATION)（其坐标系约定与[飞控方向](../config/flight_controller_orientation.md#calculating-orientation)一致）。

下图展示了 Pixhawk 4 飞控和磁力计上的航向标记。

![将磁力计/GPS 连接到 Pixhawk 4](../../assets/flight_controller/pixhawk4/pixhawk4_compass_gps.jpg)

在[磁力计校准](../config/compass.md)时，PX4 会自动检测上述标准方向（[默认启用](../advanced_config/parameter_reference.md#SENS_MAG_AUTOROT)）。

也可以采用其他“自定义欧拉角”安装磁力计，但此时必须手动配置方向。详情请参阅_飞控/传感器方向_中的[设置磁力计方向](../config/flight_controller_orientation.md#setting-the-compass-orientation)。

## 位置 {#position}

为补偿接收机相对于重心的运动，应[配置](../advanced_config/parameters.md)以下参数来设置偏移量：[EKF2_GPS_POS_X](../advanced_config/parameter_reference.md#EKF2_GPS_POS_X)、[EKF2_GPS_POS_Y](../advanced_config/parameter_reference.md#EKF2_GPS_POS_Y) 和 [EKF2_GPS_POS_Z](../advanced_config/parameter_reference.md#EKF2_GPS_POS_Z)。

这一点很重要，因为 EKF 估计的机体坐标系会收敛到 GNSS 模块所在位置，并假设该位置就是重心。如果 GNSS 模块与重心存在明显偏移，绕重心旋转会被解释为高度变化，在位置模式等某些飞行模式下会造成不必要的控制修正。

若使用厘米级精度的 [RTK GNSS](../advanced/rtk_gps.md)，设置偏移量尤为重要。若未设置，GNSS 测量值经常会因与当前 EKF 估计不一致而被拒绝。

::: details 原理说明
例如，若 GNSS 模块位于重心上方 10 cm，而 IMU 位于重心处，那么以 1 rad/s 俯仰时，GNSS 会测得 10 cm/s 的速度，尽管重心实际没有移动。如果 GNSS 接收机的速度精度为 1 cm/s，EKF 可能会因测量结果看起来不一致（误差达到标称精度的 10 倍）而停止信任这些数据。若定义偏移量，EKF 就能根据陀螺仪数据修正测量值。
:::
