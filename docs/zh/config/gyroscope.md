# 陀螺仪校准

QGroundControl 会引导你将飞行器放在平整表面上并保持静止。

<a id="performing-the-calibration"></a>

## 执行校准

校准步骤如下：

1. 启动 QGroundControl 并连接飞行器。
1. 选择侧栏中的 **“Q”图标 > Vehicle Setup（飞行器设置）> Sensors（传感器）**，打开传感器设置页面。
1. 点击 **Gyroscope（陀螺仪）**传感器按钮。

   ![选择 PX4 陀螺仪校准](../../assets/qgc/setup/sensor/gyroscope_calibrate_px4.png)

1. 将飞行器放在平面上并保持静止。
1. 点击 **OK** 开始校准。

   顶部的进度条会显示校准进度：

   ![PX4 陀螺仪校准进行中](../../assets/qgc/setup/sensor/gyroscope_calibrate_progress_px4.png)

1. 校准完成后，QGroundControl 会显示进度条和 **Calibration complete（校准完成）**。
   ![PX4 陀螺仪校准完成](../../assets/qgc/setup/sensor/gyroscope_calibrate_complete_px4.png)

::: info
如果移动飞行器，QGroundControl 会自动重新开始陀螺仪校准。
:::

## 更多信息

- [QGroundControl 用户指南 > 陀螺仪](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/sensors_px4.html#gyroscope)
