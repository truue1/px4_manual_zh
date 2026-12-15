# 规划和执行自主任务

任务（Mission）是一份预先制定的飞行计划。在 QGroundControl 中规划好任务并上传到飞控后，飞行器就可以在[任务模式](../flight_modes_mc/mission.md)下自主执行。

任务通常包含起飞、依次飞越航点、拍照或录像、交付货物和着陆等任务项。可以逐项手动规划，也可以用 QGroundControl 的高级工具生成区域测绘、走廊测绘或建筑物扫描航线。

## 规划任务 {#planning-missions}

1. 切换到任务规划视图。
2. 点击左上角带加号的 **Add Waypoint**（添加航点）图标。
3. 在地图上依次点击要添加航点的位置。
4. 在右侧航点列表中修改各航点的类型和参数。通过底部的高度图可以比较各航点的相对高度。
5. 完成后，点击右上角的 **Upload** 将任务发送到飞行器。

也可以通过 **Pattern**（航线图案）工具自动生成网格测绘航线。

::: tip
详细操作见 [QGroundControl 用户指南中的规划视图](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/plan_view/plan_view.html)。
:::

![在 QGroundControl 中规划航线和编辑航点](../../assets/flying/planning_mission.jpg)

### 任务可行性检查 {#mission-feasibility-checks}

PX4 会进行基本检查，判断任务是否可行。例如，任务航线离飞行器是否过远、是否与电子围栏冲突、在要求设置任务着陆航线时是否遗漏了这段航线。

上传任务时和即将开始执行任务时都会进行检查。任何一项未通过，系统都会通知用户，并阻止任务启动。各项检查和处理方法见[固定翼任务模式](../flight_modes_fw/mission.md#mission-feasibility-checks)和[多旋翼任务模式](../flight_modes_mc/mission.md#mission-feasibility-checks)中的相应小节。

### 设置机头朝向 {#setting-vehicle-yaw}

如果目标航点指定了 **Heading**（航向），多旋翼会转到该航向。对应的协议字段为 [MAV_CMD_NAV_WAYPOINT 的 param4](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_WAYPOINT)。

目标航点未明确指定航向时（`param4=NaN`），多旋翼按 [MPC_YAW_MODE](../advanced_config/parameter_reference.md#MPC_YAW_MODE) 确定机头朝向，默认朝向下一个航点。固定翼等无法独立控制偏航和飞行方向的机型会忽略这一设置。

### 设置航点接受半径和转弯半径 {#setting-acceptance-turning-radius}

以航点为圆心、接受半径（Acceptance Radius）为半径画一个圆。飞行器一进入这个圆，系统就判定它已到达该航点，立即切换目标，开始转向下一航点。

多旋翼用 [NAV_ACC_RAD](../advanced_config/parameter_reference.md#NAV_ACC_RAD) 调整接受半径。默认半径较小，以便尽量从航点正上方飞过。增大半径可以让飞行器在抵达航点中心前就开始转弯，使航迹更平滑。下图比较了同一任务在不同接受半径下的实际航迹。

![同一任务采用不同航点接受半径时的航迹对比](../../assets/flying/acceptance_radius_comparison.jpg)

系统根据接受半径（这里也用作转弯半径）、最大允许加速度和加加速度自动计算过弯速度，参阅[多旋翼加加速度受限轨迹的自动模式](../config_mc/mc_jerk_limited_type_trajectory.md#auto-mode)。

::: tip
有关接受半径对航点间航迹的影响，还可参阅[固定翼任务模式中的圆弧转弯](../flight_modes_fw/mission.md#rounded-turns-inter-waypoint-trajectory)。
:::

### 货物配送任务 {#package-delivery-cargo-missions}

PX4 支持在任务中使用夹爪交付货物。与普通[航点任务](#planning-missions)一样，先规划任务起点、起飞航点、途经航点，必要时还可加入返航任务项。配送任务还要指定在哪里、以何种方式释放货物以及使用哪种机构。详见[用夹爪执行货物配送任务](package_delivery_mission.md)。

## 执行任务 {#flying-missions}

任务上传后，切换到飞行视图（Fly View）。该视图显示航线和任务进度，便于跟踪执行情况。在这里无法修改任务。

![在飞行视图中跟踪任务进度](../../assets/flying/flying_mission.jpg)
