# 任务模式（Mission）

{{mode-icons}}

进入任务模式后，飞行器会自主执行已上传到飞控的[任务（飞行计划）](../flying/missions.md)。通常使用 [QGroundControl](https://docs.qgroundcontrol.com/master/en/) 等地面站软件编制并上传任务。

::: info 进入条件与接管
- 需要三维全局位置估计，可由 GPS 提供，也可根据[本地位置推算](../ros/external_position_estimation.md#enabling-auto-modes-with-a-local-position)。切入任务模式前须已解锁。
- 飞手无须持续操纵。各机型都可用遥控器开关切换模式。
- 对多旋翼及处于多旋翼状态的 VTOL，按[默认设置](#COM_RC_OVERRIDE)拨杆超过阈值可切到[位置模式](position.md)。正在执行电池电量严重不足的失效保护动作时除外。
:::

## 执行任务 {#description}

大多数任务在起飞前用 [QGroundControl 的 Plan View](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/plan_view/plan_view.html) 等工具编制并上传。也可以用 [MAVSDK](../robotics/mavsdk.md) 等 MAVLink API 创建任务，或在飞行中上传。飞控按机型特点执行各条[任务命令](#mission_commands)。例如，`Loiter` 对多旋翼意味着悬停。

::: info
任务保存在飞控的 SD 卡上。请在**飞控上电启动前**插好 SD 卡。
:::

### 从哪一项开始执行

| 切入任务模式时的状态 | PX4 的处理方式 |
| --- | --- |
| 未存储任务、所有任务项均已执行完毕，或[可行性检查](#mission-feasibility-checks)未通过 | 在空中时保持位置，在地面时等待。 |
| 有可执行的任务，飞行器已在空中 | 从当前任务项开始执行[飞行计划](../flying/missions.md)。遇到 `TAKEOFF` 时，将其作为普通航点处理。 |
| 有可执行的任务，飞行器在地面 | 执行任务。若没有 `TAKEOFF` 项，则先爬升到最低起飞高度，再从当前任务项继续。 |

可以在 QGroundControl 中手动选择当前任务项。只有飞行器上锁或上传新任务，任务状态才会重置。

::: info 跳转计数
如果任务中有 **Jump to item** 跳转命令，手动选择其他任务项不会清零循环计数器。因此，把当前任务项改为第 1 项，仍会保留已经执行的循环次数。
:::

::: tip 着陆后自动上锁
在 QGroundControl 的 [Vehicle Setup > Safety](https://docs.qgroundcontrol.com/Stable_V4.4/en/qgc-user-guide/setup_view/safety.html) 页面找到 **Land Mode Settings**，勾选 **Disarm after** 并填写着陆后等待多少秒再上锁。链接指向与原文界面相符的 4.4 版说明。
:::

### 暂停与恢复

切换到[保持模式](hold.md)、[位置模式](position.md)等其他模式即可暂停任务，切回任务模式即可恢复。恢复时飞向哪个航点，取决于暂停时相机是否正在按任务指令拍照。

- **没有拍照**时，从当前位置直接飞向暂停前正在前往的航点。
- **正在触发相机拍照**时，先从当前位置返回暂停前最后经过的航点，再按原速度和相机触发设置重飞这一航段。这样能避免测绘或航拍任务漏拍。
- **暂停期间上传新任务**时，当前任务项改为新任务的第 1 项。

相机正在触发时，PX4 会在暂停任务的同时把当前任务项退回上一个航点，并记下已执行部分中最后生效的速度和相机触发设置。恢复时，PX4 重新应用这些设置。

::: warning
切换到任何遥控模式前，务必确认油门杆不在零位，否则飞行器可能坠落。建议在切换到其他模式前先把操纵杆回中。
:::

有关编制计划的操作，参阅[任务规划](../flying/missions.md)和 QGroundControl 的 [Plan View 指南](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/plan_view/plan_view.html)。

## 任务可行性检查 {#mission-feasibility-checks}

PX4 会在上传任务时和开始执行前做基本检查。只要有一项强制检查未通过，PX4 就会通知用户，拒绝启动任务并切换到[保持模式](hold.md)。重点检查的内容包括以下两项。

- 是否有任务项与计划中的电子围栏或安全围栏冲突。
- [MIS_TKO_LAND_REQ](#MIS_TKO_LAND_REQ) 要求包含起飞项、着陆项或两者时，计划中是否缺少这些任务项。

PX4 还会检查第一个航点与返航点之间的距离是否超过 [MIS_DIST_1WP](#MIS_DIST_1WP)。超出时只告警，不影响计划的有效性，仍可启动任务。

## QGroundControl 提供的功能 {#qgroundcontrol-support}

除了飞控自身的任务管理功能，QGroundControl 还支持[着陆后移除任务](https://docs.qgroundcontrol.com/Stable_V4.4/en/qgc-user-guide/releases/stable_v3.2_long.html#remove-mission-after-vehicle-lands)和[返航后恢复任务](https://docs.qgroundcontrol.com/Stable_V4.4/en/qgc-user-guide/releases/stable_v3.2_long.html#resume-mission)。链接指向保留这些说明的版本存档。

## 任务参数 {#mission-parameters}

完整列表见[参数参考中的 Mission 组](../advanced_config/parameter_reference.md#mission)。下表列出常用参数和与可行性检查有关的参数。

| 参数 | 作用 |
| --- | --- |
| <a id="NAV_RCL_ACT"></a>[NAV_RCL_ACT](../advanced_config/parameter_reference.md#NAV_RCL_ACT) | 遥控链路丢失时采取的失效保护动作，例如保持、返航或终止飞行。 |
| <a id="COM_RC_OVERRIDE"></a>[COM_RC_OVERRIDE](../advanced_config/parameter_reference.md#COM_RC_OVERRIDE) | 多旋翼及处于多旋翼状态的 VTOL 是否允许飞手拨杆切入[位置模式](position.md)接管。自动模式和 [Offboard 模式](offboard.md)可分别启用，默认对自动模式启用。 |
| <a id="COM_RC_STICK_OV"></a>[COM_RC_STICK_OV](../advanced_config/parameter_reference.md#COM_RC_STICK_OV) | 启用[拨杆接管](#COM_RC_OVERRIDE)后触发切换所需的杆量。 |
| <a id="MIS_DIST_1WP"></a>[MIS_DIST_1WP](../advanced_config/parameter_reference.md#MIS_DIST_1WP) | 首个航点距返航点的水平距离超过此值时告警。设为零或负值可关闭告警。 |
| <a id="FW_LND_ANG"></a>[FW_LND_ANG](../advanced_config/parameter_reference.md#FW_LND_ANG) | 固定翼的最大着陆下滑角。 |
| <a id="MIS_TKO_LAND_REQ"></a>[MIS_TKO_LAND_REQ](../advanced_config/parameter_reference.md#MIS_TKO_LAND_REQ) | 是否要求任务包括起飞项、着陆项或两者。多旋翼默认不作要求。 |

## 任务命令 {#mission_commands}

PX4 在任务模式下可解析下列 MAVLink 命令。除文中注明的差异外，其含义以所链接的 MAVLink 规范为准。飞控能解析某项命令，并不保证当前机型会执行它。

### 导航与任务流程

| 命令 | 用途与限制 |
| --- | --- |
| [MAV_CMD_NAV_WAYPOINT](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_WAYPOINT) | 飞向航点。忽略 `Param3`（穿越航点）。英文指南注明 `Param1`（`time_inside`）大于零时总是启用穿越。 |
| [MAV_CMD_NAV_LOITER_UNLIM](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LOITER_UNLIM) | 在指定位置无限期等待。 |
| [MAV_CMD_NAV_LOITER_TIME](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LOITER_TIME) | 等待指定时长。 |
| [MAV_CMD_NAV_LOITER_TO_ALT](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LOITER_TO_ALT) | 盘旋或保持水平位置，直至达到指定高度。 |
| [MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND) | 着陆。 |
| [MAV_CMD_NAV_TAKEOFF](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_TAKEOFF) | 起飞。 |
| [MAV_CMD_DO_JUMP](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_JUMP) | 跳转到指定任务项。 |
| [MAV_CMD_DO_CHANGE_SPEED](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_CHANGE_SPEED) | 改变速度。 |
| [MAV_CMD_DO_SET_HOME](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_HOME) | 设置返航点。 |
| [MAV_CMD_DO_SET_SERVO](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_SERVO) | 设置舵机输出。 |
| [MAV_CMD_DO_LAND_START](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_LAND_START) | 标记着陆序列的起点。 |
| [MAV_CMD_NAV_DELAY](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_DELAY) | 延时执行。 |
| [MAV_CMD_NAV_RETURN_TO_LAUNCH](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_RETURN_TO_LAUNCH) | 返航。 |
| [MAV_CMD_NAV_VTOL_TAKEOFF](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_VTOL_TAKEOFF) | VTOL 起飞。忽略 `param2` 指定的转换航向，使用指向下一航点的航向。 |

### 关注区域、相机与云台

| 命令 | 用途 |
| --- | --- |
| [MAV_CMD_NAV_ROI](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_ROI) | 指定关注区域（ROI）。 |
| [MAV_CMD_DO_SET_ROI](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_ROI) | 设置关注区域。 |
| [MAV_CMD_DO_SET_ROI_LOCATION](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_ROI_LOCATION) | 按地理位置指定关注区域。 |
| [MAV_CMD_DO_SET_ROI_WPNEXT_OFFSET](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_ROI_WPNEXT_OFFSET) | 相对下一航点方向设置指向偏移。 |
| [MAV_CMD_DO_SET_ROI_NONE](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_ROI_NONE) | 取消关注区域。 |
| [MAV_CMD_DO_TRIGGER_CONTROL](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_TRIGGER_CONTROL) | 控制相机触发。 |
| [MAV_CMD_DO_DIGICAM_CONTROL](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_DIGICAM_CONTROL) | 控制数码相机。 |
| [MAV_CMD_DO_MOUNT_CONFIGURE](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_MOUNT_CONFIGURE) | 配置相机挂架。 |
| [MAV_CMD_DO_MOUNT_CONTROL](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_MOUNT_CONTROL) | 控制相机挂架。 |
| [MAV_CMD_IMAGE_START_CAPTURE](https://mavlink.io/en/messages/common.html#MAV_CMD_IMAGE_START_CAPTURE) | 开始拍照。 |
| [MAV_CMD_IMAGE_STOP_CAPTURE](https://mavlink.io/en/messages/common.html#MAV_CMD_IMAGE_STOP_CAPTURE) | 停止拍照。 |
| [MAV_CMD_VIDEO_START_CAPTURE](https://mavlink.io/en/messages/common.html#MAV_CMD_VIDEO_START_CAPTURE) | 开始录像。 |
| [MAV_CMD_VIDEO_STOP_CAPTURE](https://mavlink.io/en/messages/common.html#MAV_CMD_VIDEO_STOP_CAPTURE) | 停止录像。 |
| [MAV_CMD_DO_SET_CAM_TRIGG_DIST](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_CAM_TRIGG_DIST) | 按距离设置拍照间隔。 |
| [MAV_CMD_DO_SET_CAM_TRIGG_INTERVAL](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_CAM_TRIGG_INTERVAL) | 按时间设置拍照间隔。 |
| [MAV_CMD_SET_CAMERA_MODE](https://mavlink.io/en/messages/common.html#MAV_CMD_SET_CAMERA_MODE) | 设置相机工作模式。 |
| [MAV_CMD_DO_CONTROL_VIDEO](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_CONTROL_VIDEO) | 控制视频功能。 |
| [MAV_CMD_DO_GIMBAL_MANAGER_PITCHYAW](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_GIMBAL_MANAGER_PITCHYAW) | 通过云台管理器控制俯仰与偏航。 |
| [MAV_CMD_DO_GIMBAL_MANAGER_CONFIGURE](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_GIMBAL_MANAGER_CONFIGURE) | 配置云台控制权。 |
| [MAV_CMD_OBLIQUE_SURVEY](https://mavlink.io/en/messages/common.html#MAV_CMD_OBLIQUE_SURVEY) | 倾斜摄影测量。 |
| [MAV_CMD_SET_CAMERA_ZOOM](https://mavlink.io/en/messages/common.html#MAV_CMD_SET_CAMERA_ZOOM) | 调节变焦。 |
| [MAV_CMD_SET_CAMERA_FOCUS](https://mavlink.io/en/messages/common.html#MAV_CMD_SET_CAMERA_FOCUS) | 调节对焦。 |

### 电子围栏和集结点

| 命令 | 用途 |
| --- | --- |
| [MAV_CMD_NAV_FENCE_RETURN_POINT](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_FENCE_RETURN_POINT) | 指定围栏返航点。 |
| [MAV_CMD_NAV_FENCE_POLYGON_VERTEX_INCLUSION](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_FENCE_POLYGON_VERTEX_INCLUSION) | 多边形允许区顶点。 |
| [MAV_CMD_NAV_FENCE_POLYGON_VERTEX_EXCLUSION](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_FENCE_POLYGON_VERTEX_EXCLUSION) | 多边形禁入区顶点。 |
| [MAV_CMD_NAV_FENCE_CIRCLE_INCLUSION](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_FENCE_CIRCLE_INCLUSION) | 圆形允许区。 |
| [MAV_CMD_NAV_FENCE_CIRCLE_EXCLUSION](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_FENCE_CIRCLE_EXCLUSION) | 圆形禁入区。 |
| [MAV_CMD_NAV_RALLY_POINT](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_RALLY_POINT) | 集结点（Rally Point）。 |

::: info 实现限制
- 部分命令仅对特定机型有效。任务命令不支持 [MAV_FRAME_LOCAL_NED](https://mavlink.io/en/messages/common.html#MAV_FRAME_LOCAL_NED) 等本地坐标系。QGroundControl 界面也只提供其中一部分命令。
- 支持的命令会随代码变化。可在 [v1.17.0 的 mavlink_mission.cpp](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/modules/mavlink/mavlink_mission.cpp) 中查阅 `MavlinkMissionManager::parse_mavlink_mission_item`。如果发现清单有遗漏或错误，欢迎向 PX4 提交问题报告或改动请求。
:::

## 任务命令超时 {#mission-command-timeouts}

有些动作需要时间才能完成，例如夹爪开合、绞盘收放、云台转向关注区域。硬件提供传感器反馈时，PX4 可以据此判断动作是否完成，再执行下一项。

如果硬件不提供反馈，或飞行中反馈中断，可用命令超时机制让任务继续，避免一直停在同一项。将 [MIS_COMMAND_TOUT](../advanced_config/parameter_reference.md#MIS_COMMAND_TOUT) 设得比整项任务中耗时最长的单个动作略长。

## 航点之间的航迹与圆滑转弯 {#rounded-turns-inter-waypoint-trajectory}

PX4 以从上一航点到当前目标航点的直线作为计划航段。若需逼近其他形状的路线，可以插入更多航点。

多旋翼接近或离开航点时，按[加加速度受限轨迹设置](../config_mc/mc_jerk_limited_type_trajectory.md#auto-mode)调整速度。如果后面还有航点，飞行器会沿平滑曲线转向下一航点。曲线与航点接受半径 [NAV_ACC_RAD](../advanced_config/parameter_reference.md#NAV_ACC_RAD) 有关。

![不同航点接受半径下的转弯轨迹](../../assets/flying/acceptance_radius_mission.png)

只要进入当前航点的[接受半径](../advanced_config/parameter_reference.md#NAV_ACC_RAD)，飞控就会把目标切换到下一航点。

## 任务起飞 {#mission-takeoff}

在地图上添加 `TAKEOFF` 任务项即可规划多旋翼起飞。它对应 MAVLink 命令 [MAV_CMD_NAV_TAKEOFF](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_TAKEOFF)。

- 从地面开始任务时，飞行器先垂直爬升到 [MIS_TAKEOFF_ALT](../advanced_config/parameter_reference.md#MIS_TAKEOFF_ALT) 指定的最低起飞高度，再飞向起飞项指定的三维位置。
- 如果任务没有起飞项，飞行器先爬升到最低起飞高度，再飞向第一个 `Waypoint` 航点。
- 如果启动任务时飞行器已经在空中，起飞项按普通航点处理。

另见[任务规划](../flying/missions.md)、[包裹投递任务](../flying/package_delivery_mission.md)和[固定翼任务模式](../flight_modes_fw/mission.md)。
