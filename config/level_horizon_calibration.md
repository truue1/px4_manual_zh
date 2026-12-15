# 水平基准校准

通过**水平基准校准**可以补偿飞控朝向的微小安装误差，并校正 QGroundControl 飞行视图中的地平线（上方为蓝色、下方为绿色）。

:::tip
只有在飞控朝向与设定值存在明显偏差，或在非位置控制飞行模式下飞行器持续漂移时，才建议执行此校准。
:::

<a id="performing-the-calibration"></a>

## 执行校准

校正水平基准：

1. 启动 QGroundControl 并连接飞行器。
1. 在顶部工具栏中选择**齿轮图标**（飞行器设置），然后在侧栏中选择 **Sensors（传感器）**。
1. 点击 **Level Horizon（水平基准）**按钮。
   ![水平基准校准](../../assets/qgc/setup/sensor/sensor_level_horizon.png)
   ::: info
   应先设置[飞控朝向](../config/flight_controller_orientation.md)。如果尚未设置，也可以在此处设置。
   :::
1. 将飞行器以其水平飞行姿态放置在水平表面上：
   - 固定翼飞机应摆放为平飞时的姿态（飞机机翼通常会略微上仰）。
   - 多旋翼应摆放为悬停时的姿态。
1. 按 **OK** 开始校准。
1. 等待校准完成。

<a id="verification"></a>

## 验证

将飞行器放在水平表面上，检查飞行视图中人工地平线的指示线是否位于中央。

## 更多信息

- [高级朝向调校](../advanced_config/advanced_flight_controller_orientation_leveling.md)（仅适用于高级用户）
- [QGroundControl 用户指南 > 传感器](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/sensors_px4.html#level-horizon)
- [PX4 设置视频“陀螺仪” - 约 1 分 14 秒处](https://youtu.be/91VGmdSlbo4?t=1m14s)（YouTube）
