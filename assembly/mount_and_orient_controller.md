# 安装飞控

飞控应尽可能安装在靠近机架重心（CoG）的位置，正面朝上，并使_航向标记箭头_指向飞行器前方。通常需要进行[减振](#vibration-isolation)，并应遵循制造商的建议。若按此方式安装，无需对 PX4 进行额外配置。

## 方向

几乎所有飞控都有一个_航向标记箭头_（如下图所示）。在所有类型的飞行器机架上——包括飞机、多旋翼、VTOL 和地面车辆——飞控都应正面朝上安装，箭头指向飞行器前方。

![飞控航向标记](../../assets/qgc/setup/sensor/fc_heading_mark_1.png)

![飞控方向](../../assets/qgc/setup/sensor/fc_orientation_1.png)

::: info
如果受物理空间限制，无法按建议/默认方向安装飞控，则必须按照实际安装方向配置自动驾驶仪软件：[飞控方向](../config/flight_controller_orientation.md)。
:::

## 安装位置

飞控应尽可能安装在靠近机架重心的位置。

如果无法将飞控安装在该位置，则应[配置](../advanced_config/parameters.md)以下参数，设置飞控相对重心的偏移量：默认 EKF2 状态估计器使用的 [EKF2_IMU_POS_X](../advanced_config/parameter_reference.md#EKF2_IMU_POS_X)、[EKF2_IMU_POS_Y](../advanced_config/parameter_reference.md#EKF2_IMU_POS_Y) 和 [EKF2_IMU_POS_Z](../advanced_config/parameter_reference.md#EKF2_IMU_POS_Z)。

如果不设置这些偏移量，EKF2 的位置/速度估计将以 IMU 位置而非重心为参考。IMU 离重心越远，越可能出现不必要的振荡。

::: details 原理说明
例如，若飞控（IMU）位于重心前方，飞行器处于位置模式并绕重心向前俯仰，IMU 实际上会向下移动，因此高度估计值会下降。高度控制器随即会增加推力进行补偿。IMU 与重心相距越远，影响越明显。这种影响可能很小，但仍会持续产生不必要的控制动作。若正确设置偏移量，单纯的俯仰运动就不会改变高度估计，从而减少这种寄生补偿。
:::

## 减振 {#vibration-isolation}

集成加速度计或陀螺仪的飞控板对振动很敏感。有些板载减振装置；另一些则配有可用于隔离飞控与机体的_安装泡棉_。

![Pixhawk 安装泡棉](../../assets/hardware/mounting/3dr_anti_vibration_mounting_foam.png)
_减振泡棉_

请采用飞控文档建议的安装方式。

:::tip
[使用 Flight Review 分析日志 > 振动](../log/flight_review.md#vibration)介绍如何测试振动水平是否可接受；[减振](../assembly/vibration_isolation.md)提供出现问题时可采用的多种解决方案。
:::
