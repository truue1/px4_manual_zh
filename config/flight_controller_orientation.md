# 飞控/传感器朝向

默认情况下，飞控和外置罗盘（如果有）应正面朝上安装在机架上，并使板上的箭头指向飞行器前方。如果飞控板或任何外置罗盘采用了其他安装朝向，则需要在固件中配置相应朝向。

<a id="calculating-orientation"></a>

## 计算朝向

飞控的横滚（ROLL）、俯仰（PITCH）和/或偏航（YAW）偏移，是相对于飞行器的前（x）、右（y）、下（z）轴计算的。

![机架航向](../../assets/concepts/frame_heading.png)

每一步旋转所绕的轴都保持不变，因此执行这些旋转时所采用的参考坐标系也是固定的。这种方式也称为**外禀旋转**（extrinsic rotation）。

![飞行器朝向](../../assets/qgc/setup/sensor/fc_orientation_1.png)

例如，下图中的飞行器仅绕 z 轴旋转（即仅改变偏航），对应的朝向分别为：`ROTATION_NONE`、`ROTATION_YAW_90`、`ROTATION_YAW_180`、`ROTATION_YAW_270`。

![偏航旋转](../../assets/qgc/setup/sensor/yaw_rotation.png)

::: info
对于 VTOL 尾座式机架，进行所有传感器校准时，应按多旋翼构型设置飞行器朝向（即以起飞、悬停和着陆期间的飞行器朝向为准）。

通常，轴向是相对于飞行器稳定向前飞行时的朝向定义的。更多信息请参阅[基本概念](../getting_started/px4_basic_concepts.md#heading-and-directions)。
:::

<a id="setting-the-flight-controller-orientation"></a>

## 设置飞控朝向

设置朝向：

1. 启动 QGroundControl 并连接飞行器。
1. 选择侧栏中的 **“Q”图标 > Vehicle Setup（飞行器设置）> Sensors（传感器）**，打开传感器设置页面。
1. 选择 **Orientations（朝向）**按钮。

   ![设置传感器朝向](../../assets/qgc/setup/sensor/sensor_orientation_set_orientations.jpg)

1. 选择 **AutoPilot Orientation（飞控朝向）**（按[上文计算](#calculating-orientation)的结果设置）。

   ![朝向选项](../../assets/qgc/setup/sensor/sensor_orientation_selector_values.jpg)

1. 按 **OK**。

::: info
可以使用[水平基准校准](../config/level_horizon_calibration.md)，补偿飞控朝向的微小安装误差，并校正飞行视图中的地平线。
:::

<a id="setting-the-compass-orientation"></a>

## 设置罗盘朝向

PX4 会在[罗盘校准](../config/compass.md)过程中自动检测罗盘朝向（[默认启用](../advanced_config/parameter_reference.md#SENS_MAG_AUTOROT)）。支持的朝向为[标准 MAVLink 传感器朝向](https://mavlink.io/en/messages/common.html#MAV_SENSOR_ORIENTATION)：传感器正面朝上且朝前，或任意轴上按 45° 的整数倍偏转。

::: info
可查看 [CAL_MAGn_ROT](../advanced_config/parameter_reference.md#CAL_MAG0_ROT) 参数，确认自动检测是否成功。
:::

如果罗盘采用了非标准朝向，则需要为每个罗盘分别设置 [CAL_MAGx_ROLL](../advanced_config/parameter_reference.md#CAL_MAG0_ROLL)、[CAL_MAGx_PITCH](../advanced_config/parameter_reference.md#CAL_MAG0_PITCH) 和 [CAL_MAGx_YAW](../advanced_config/parameter_reference.md#CAL_MAG0_YAW) 参数，填入实际使用的角度。

这会自动将 [CAL_MAGn_ROT](../advanced_config/parameter_reference.md#CAL_MAG0_ROT) 设置为“custom euler angle”（自定义欧拉角），并阻止所选罗盘执行自动校准（即使已设置 [SENS_MAG_AUTOROT](../advanced_config/parameter_reference.md#SENS_MAG_AUTOROT) 也是如此）。

## 更多信息

- [高级朝向调校](../advanced_config/advanced_flight_controller_orientation_leveling.md)（仅适用于高级用户）
- [QGroundControl 用户指南 > 传感器](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/sensors_px4.html#flight_controller_orientation)
