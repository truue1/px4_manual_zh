# 用夹爪执行货物配送任务

货物配送任务（Package Delivery Mission）可以让飞行器通过[夹爪](../peripherals/gripper.md)交付货物。

::: info
PX4 从 v1.14 起支持此功能，最初仅支持夹爪。英文指南将绞盘等其他释放设备列为后续扩展方向。
:::

## 配置配送机构 {#delivery-mechanism-configuration}

规划和执行任务前，先完成配送机构的配置。具体设置取决于硬件，本章所用的夹爪见[夹爪的货物配送配置](../peripherals/gripper.md#package-delivery-configuration)。

## 规划配送任务 {#mission-planning}

先按普通[航点任务](missions.md)设置任务起点、起飞航点、途经航点，必要时加入返航任务项。配送地点需要两个连续的任务项。第一项决定在地面（`Land`）还是空中（`Waypoint`）交付，第二项用 `Gripper Mechanism` 控制夹爪释放货物。

是否安排着陆，取决于空中释放货物是否安全，以及飞行器能否在交付点着陆。夹爪无法将货物缓慢下放到地面，所以使用夹爪的多旋翼和 VTOL 通常先着陆再释放货物。

配送机构[报告动作完成](#package-release-feedback)后，飞行器继续执行后续任务。若已着陆，释放货物之后应接 `Waypoint` 或 `Takeoff` 任务项，[不能紧接 `Return`](#rtl-waypoint-for-package-delivery-with-landing)。

## 在 QGroundControl 中创建任务 {#creating-a-package-delivery-mission}

1. 创建普通任务，加入 `Takeoff`（起飞）和所需的航路点。
2. 在地图上将交付地点设为一个航点。若要在空中释放，先确认地点安全，再为该航点设置合适的高度。若要着陆交付，点击任务项标题 **Waypoint**，在弹出的对话框中选择 **Land**。

   ![把航点任务项改成着陆任务项](../../assets/flying/package_delivery_land_waypoint.png)

3. 在地图任意位置再添加一个航点，用它设置夹爪动作。点击 **Waypoint** 标题，在弹窗中将分组切换到 **Advanced**（高级），再选 **Gripper Mechanism**（夹爪机构）。

   ![从高级任务项中选择夹爪机构](../../assets/flying/qgc_mission_gripper_mechanism_item_example.png)

4. 在编辑器中将夹爪动作设为 **Release**（释放）。目前无需填写夹爪 ID。

   ![夹爪动作设为 Release](../../assets/flying/qgc_mission_plan_gripper_action_setting.png)

5. 添加剩余航段的航点。若为着陆交付，在 `Gripper Mechanism` 之后、`Return` 之前要安排下一航点或起飞任务项。

### 任务计划示例 {#example-plans}

#### 空中释放 {#package-drop-mission}

下图中，交付位置由普通航点指定。右侧任务列表中紧随其后的是 `Gripper Release`（夹爪释放）。底部高度图和右侧面板都显示，释放前的航点位于空中。

![空中交付的任务计划和高度剖面](../../assets/flying/package_drop_mission_example.png)

#### 着陆后释放 {#land-and-release-mission}

下图中，飞行器先着陆再交付货物。注意底部高度图中的 `Land` 任务项。

![着陆交付的任务计划和高度剖面](../../assets/flying/land_and_release_package_delivery_mission_example.png)

## 注意事项 {#notes}

### 着陆交付之后的返航任务项 {#rtl-waypoint-for-package-delivery-with-landing}

请勿按 `LAND` → `GRIPPER` → `RETURN TO LAUNCH` 排列任务项。出于安全考虑，飞行器着陆后无法直接执行返航（见[相关变更](https://github.com/PX4/PX4-Autopilot/pull/20044)）。使用这一顺序，飞机会在释放货物后停留在着陆位置，保持怠速。

### 在任务中手动操纵夹爪 {#manual-control-of-gripper-in-missions}

如果已配置[操纵杆按钮](../peripherals/gripper.md#qgc-joystick-configuration)，就可以在任何模式下手动控制夹爪，执行任务时也可以。

任务正在打开夹爪时，若手动发出关闭指令，夹爪将无法完成打开动作。即使货物没有释放，一旦超过[任务命令等待时间](../advanced_config/parameter_reference.md#MIS_COMMAND_TOUT)，任务仍会继续。

### 任务中的自动上锁 {#auto-disarming-is-disabled-in-missions}

::: warning
按英文指南所述，执行任务期间默认禁用自动上锁。飞行器为配送货物而着陆时仍可能处于解锁状态，电机随时可能转动。切勿仅凭已经着地就判断可以靠近。
:::

### 货物释放反馈 {#package-release-feedback}

释放货物的任务项（如 `GRIPPER`）结束后，任务继续执行。夹爪等配送机构通过传感器反馈或可配置的超时时间来判定动作结束。
