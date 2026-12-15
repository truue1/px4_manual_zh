# 规划电子围栏

电子围栏（Geofence）用虚拟边界划定飞行器的活动范围。利用围栏可以降低飞行器飞出遥控器有效范围，或进入危险空域、受限空域的风险。

PX4 提供两种相互独立的设置方法。基础失效保护围栏是一个简单的圆柱体。需要更复杂的边界时，可以在 QGroundControl 中绘制围栏计划。

::: info
电子围栏在所有飞行模式下都生效，包括自主任务和手动飞行。
:::

## 失效保护围栏 {#failsafe-geofence}

[电子围栏失效保护](../config/safety.md#geofence-failsafe)以返航点为中心，用最大半径和最大高度限定一个圆柱形区域。

还需要指定越界时的处置动作。可以只发出警告，更常见的设置是让飞行器立即[返航](../flight_modes/return.md)，飞往安全地点。设置方法见[安全配置中的电子围栏失效保护](../config/safety.md#geofence-failsafe)。

## 在地图上规划围栏 {#geofence-plan}

PX4 支持由多个圆形或多边形区域组成的复杂围栏。每个区域都可以设为允许区（Inclusion，须在区内飞行）或排除区（Exclusion，须在区外飞行）。

在 QGroundControl 中，围栏、[任务](missions.md)和[集结点](plan_safety_points.md)可以一起规划。

![QGroundControl 中的围栏计划和航线](../../assets/qgc/plan_geofence/geofence_overview.jpg)

完整说明见 QGroundControl 用户指南的 [Plan View → GeoFence](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/plan_view/plan_geofence.html)。基本步骤如下。

1. 打开 QGroundControl 的 **Plan View**（规划视图）。
2. 在 **Plan Type**（计划类型）中选择 **Fence**，打开 **GeoFence Editor**（围栏编辑器）。

   ![围栏编辑器中的类型、编辑和删除选项](../../assets/qgc/plan_geofence/geofence_editor.jpg)

3. 选择 **Polygon Fence**（多边形围栏）或 **Circular Fence**（圆形围栏）。地图上会出现一个初始围栏，编辑器中也会增加对应的条目。
4. 在地图上调整围栏的位置和形状。
   - 拖动中心标记，移动整个围栏。
   - 拖动圆形边界上的标记，改变半径。
   - 拖动多边形的顶点，改变边界形状。点击相邻顶点连线的中点可添加新顶点。
5. 在编辑器中将各围栏设为允许区或排除区。选中 **Edit** 可编辑相应围栏，点击 **Del** 可将其删除。
6. 按需要重复添加围栏。
7. 完成后点击右上角的 **Upload**，将围栏连同集结点和任务一起上传到飞行器。
8. 在[电子围栏失效保护](../config/safety.md#geofence-failsafe)中设置越界时的处置动作。

::: info
如果围栏计划把返航点排除在允许飞行的范围之外，飞控会拒绝接收该计划。飞行中上传围栏时，如果新围栏一生效飞行器就会处于越界状态，飞控也会拒绝接收。
:::

::: info
PX4 实现了 MAVLink 的[任务微服务](https://mavlink.io/en/services/mission.html)，其中包含对电子围栏的支持。
:::
