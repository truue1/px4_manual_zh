# 设置集结点与备选返航目的地

安全点（Safety Point）在 QGroundControl 中称为集结点（Rally Point）。它可以作为[返航模式](../flight_modes/return.md)下的备选目的地或着陆点。使用就近返航策略时，飞行器会比较返航点、任务着陆航线的起点和各集结点，选择距离最近的一处。

![QGroundControl 地图上的集结点和编辑面板](../../assets/qgc/plan/rally_point/rally_points.jpg)

## 创建和编辑集结点 {#creating-defining-safety-points}

1. 打开 QGroundControl 的 **Plan View**（规划视图）。
2. 在屏幕右侧的 **Plan Editor**（计划编辑器）中选择 **Rally**。
3. 点击左侧工具栏中的 **Rally Point**。
4. 在地图上点击目标位置，添加集结点。当前点以绿色的 **R** 标出，右侧编辑器显示它的属性。要编辑其他点，点击地图上橙黄色的 **R** 即可切换。
5. 点击 **Upload Required**，将集结点连同已有的[任务](missions.md)和[电子围栏](geofence.md)一起上传到飞行器。

::: tip
详细操作见 QGroundControl 用户指南的 [Plan View → Rally Points](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/plan_view/plan_rally_points.html)。
:::

## 在返航时使用集结点 {#using-safety-points}

要让飞行器在返航点、任务着陆航线起点和集结点中就近选择，请打开 [QGroundControl 参数编辑器](../advanced_config/parameters.md)，将 [RTL_TYPE](../advanced_config/parameter_reference.md#RTL_TYPE) 设为 `3`。

::: info 译注
英文原文称集结点默认不启用。实际上，是否考虑已上传的集结点取决于[返航策略](../flight_modes/return.md#return_types)。v1.17 的 `RTL_TYPE=0` 和 `1` 也会考虑集结点，候选目的地与优先顺序有所不同。`2` 和 `4` 则忽略集结点。
:::
