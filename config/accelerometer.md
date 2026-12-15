# 加速度计校准

首次使用时，或更改飞控朝向后，必须校准加速度计。除此之外通常无需重新校准（除非在冬季使用，且飞控出厂时未进行[温度校准](../advanced_config/sensor_thermal_calibration.md)）。

::: info
如果加速度计校准不佳，通常会被起飞前检查发现，并显示拒绝解锁信息（QGroundControl 警告通常会提到“加速度计偏置过高”或“一致性检查失败”）。
:::

:::tip
该流程与[罗盘校准](../config/compass.md)类似，但每个朝向下都要保持飞行器静止，而不是旋转飞行器。
:::

<a id="performing-the-calibration"></a>

## 执行校准

QGroundControl 会引导你将飞行器依次摆放并保持在多个朝向（界面会提示何时切换姿态）。

校准步骤如下：

1. 启动 QGroundControl 并连接飞行器。
1. 选择侧栏中的 **“Q”图标 > Vehicle Setup（飞行器设置）> Sensors（传感器）**，打开传感器设置页面。
1. 点击 **Accelerometer（加速度计）**传感器按钮。

   ![加速度计校准](../../assets/qgc/setup/sensor/accelerometer.png)

   ::: info
   应先设置[飞控朝向](../config/flight_controller_orientation.md)。如果尚未设置，也可以在此处设置。
   :::

1. 点击 **OK** 开始校准。
1. 按屏幕上的_图示_调整飞行器姿态。界面提示后（对应的朝向图标变为黄色），保持飞行器静止。当前姿态校准完成后，屏幕上的对应图标会变为绿色。

   ::: info
   校准采用最小二乘“拟合”算法，因此无需将飞行器精确摆成 90°。只要在校准过程中每个轴都曾大致朝上或朝下，并且飞行器保持静止，具体角度不必完全准确。
   :::

   ![加速度计校准姿态](../../assets/qgc/setup/sensor/accelerometer_positions_px4.png)

1. 对所有飞行器姿态重复此过程。

所有姿态校准完成后，QGroundControl 会显示 **Calibration complete（校准完成）**（所有朝向图示均变为绿色，进度条也会填满）。随后可以继续校准下一个传感器。

## 更多信息

- [QGroundControl 用户指南 > 传感器](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/sensors_px4.html#accelerometer)
- [PX4 设置视频 - 约 1 分 46 秒处](https://youtu.be/91VGmdSlbo4?t=1m46s)（YouTube）
