# 固定翼任务模式（Mission）

{{mode-icons}}

进入任务模式后，飞行器会自主执行已上传到飞控的[任务（飞行计划）](../flying/missions.md)。通常使用 [QGroundControl](https://docs.qgroundcontrol.com/master/en/) 等地面站软件编制并上传任务。

::: info 进入条件与接管
- 需要三维全局位置估计，可由 GPS 提供，也可根据[本地位置推算](../ros/external_position_estimation.md#enabling-auto-modes-with-a-local-position)。切入任务模式前须已解锁。
- 飞手无须持续操纵。各机型都可用遥控器开关切换模式。
:::

## 执行任务 {#description}

大多数任务在起飞前用 [QGroundControl 的 Plan View](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/plan_view/plan_view.html) 等工具编制并上传。也可以用 [MAVSDK](../robotics/mavsdk.md) 等 MAVLink API 创建任务，或在飞行中上传。飞控按机型特点执行各条[任务命令](#mission-commands)。例如，固定翼执行 `Loiter` 时会绕指定位置盘旋。

::: info
任务保存在飞控的 SD 卡上。请在**飞控上电启动前**插好 SD 卡。
:::

### 从哪一项开始执行

| 切入任务模式时的状态 | PX4 的处理方式 |
| --- | --- |
| 未存储任务、所有任务项均已执行完毕，或[可行性检查](#mission-feasibility-checks)未通过 | 在空中时盘旋，在地面时等待。 |
| 有可执行的任务，飞行器已在空中 | 从当前任务项开始执行[飞行计划](../flying/missions.md)。遇到 `TAKEOFF` 时，将其作为普通航点处理。 |
| 有可执行的任务，飞行器在地面 | 只有当前任务项为 `Takeoff` 时才会起飞。若已配置弹射起飞，还须实际发射飞机。详见[任务起飞](#mission-takeoff)。 |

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

PX4 会在上传任务时和开始执行前做基本检查。只要有一项强制检查未通过，PX4 就会通知用户，拒绝启动任务并切换到[保持模式](hold.md)。以下列出几项重要的检查。

- 是否有任务项与计划中的电子围栏或安全围栏冲突。
- 是否有多个着陆序列起点 [MAV_CMD_DO_LAND_START](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_LAND_START)。
- 固定翼着陆下滑角是否超过 [FW_LND_ANG](#FW_LND_ANG) 允许的上限。
- 着陆序列起点是否出现在返航项 [MAV_CMD_NAV_RETURN_TO_LAUNCH](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_RETURN_TO_LAUNCH) 之前。
- [MIS_TKO_LAND_REQ](#MIS_TKO_LAND_REQ) 要求包含起飞项、着陆项或两者时，计划中是否缺少这些任务项。

PX4 还会检查第一个航点与返航点之间的距离是否超过 [MIS_DIST_1WP](#MIS_DIST_1WP)。超出时只告警，不影响计划的有效性，仍可启动任务。

## QGroundControl 提供的功能 {#qgroundcontrol-support}

除了飞控自身的任务管理功能，QGroundControl 还支持[着陆后移除任务](https://docs.qgroundcontrol.com/Stable_V4.4/en/qgc-user-guide/releases/stable_v3.2_long.html#remove-mission-after-vehicle-lands)和[返航后恢复任务](https://docs.qgroundcontrol.com/Stable_V4.4/en/qgc-user-guide/releases/stable_v3.2_long.html#resume-mission)。链接指向保留这些说明的版本存档。

## 任务参数 {#mission-parameters}

完整列表见[参数参考中的 Mission 组](../advanced_config/parameter_reference.md#mission)。下表列出常用参数和与可行性检查有关的参数。

| 参数 | 作用 |
| --- | --- |
| <a id="NAV_RCL_ACT"></a>[NAV_RCL_ACT](../advanced_config/parameter_reference.md#NAV_RCL_ACT) | 遥控链路丢失时采取的失效保护动作，例如保持、返航或终止飞行。 |
| <a id="NAV_LOITER_RAD"></a>[NAV_LOITER_RAD](../advanced_config/parameter_reference.md#NAV_LOITER_RAD) | 固定翼盘旋半径。 |
| <a id="MIS_DIST_1WP"></a>[MIS_DIST_1WP](../advanced_config/parameter_reference.md#MIS_DIST_1WP) | 首个航点距返航点的水平距离超过此值时告警。设为零或负值可关闭告警。 |
| <a id="FW_LND_ANG"></a>[FW_LND_ANG](../advanced_config/parameter_reference.md#FW_LND_ANG) | 固定翼的最大着陆下滑角。 |
| <a id="MIS_TKO_LAND_REQ"></a>[MIS_TKO_LAND_REQ](../advanced_config/parameter_reference.md#MIS_TKO_LAND_REQ) | 是否要求任务包括起飞项、着陆项或两者。固定翼和 VTOL 默认设为 `2`，要求任务包含着陆项。 |

## 任务命令 {#mission-commands}

PX4 在任务模式下可解析下列 MAVLink 命令。除文中注明的差异外，其含义以所链接的 MAVLink 规范为准。飞控能解析某项命令，并不保证当前机型会执行它。

### 导航与任务流程

| 命令 | 用途与限制 |
| --- | --- |
| [MAV_CMD_NAV_WAYPOINT](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_WAYPOINT) | 飞向航点。忽略 `Param3`（穿越航点）。英文指南注明 `Param1`（`time_inside`）大于零时总是启用穿越。 |
| [MAV_CMD_NAV_LOITER_UNLIM](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LOITER_UNLIM) | 绕指定位置持续盘旋。 |
| [MAV_CMD_NAV_LOITER_TIME](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LOITER_TIME) | 盘旋指定时长。 |
| [MAV_CMD_NAV_LOITER_TO_ALT](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LOITER_TO_ALT) | 盘旋，直至达到指定高度。 |
| [MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND) | 着陆。 |
| [MAV_CMD_NAV_TAKEOFF](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_TAKEOFF) | 起飞。 |
| [MAV_CMD_DO_JUMP](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_JUMP) | 跳转到指定任务项。 |
| [MAV_CMD_DO_CHANGE_SPEED](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_CHANGE_SPEED) | 改变速度。 |
| [MAV_CMD_DO_SET_HOME](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_HOME) | 设置返航点。 |
| [MAV_CMD_DO_SET_SERVO](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_SERVO) | 设置舵机输出。 |
| [MAV_CMD_DO_LAND_START](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_LAND_START) | 标记着陆序列的起点。 |
| [MAV_CMD_NAV_DELAY](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_DELAY) | 延时执行。 |
| [MAV_CMD_NAV_RETURN_TO_LAUNCH](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_RETURN_TO_LAUNCH) | 返航。 |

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

如果还有下一航点，飞机会沿平滑的曲线转向下一航段。下图展示了[航点接受半径](../advanced_config/parameter_reference.md#NAV_ACC_RAD)对转弯轨迹的影响。

![不同接受半径下的航点转弯轨迹](../../assets/flying/acceptance_radius_mission.png)

飞机一进入当前航点的接受半径，飞控就把目标切换到下一航点。对固定翼，英文指南用 L₁ 距离描述切换距离。它取决于阻尼比 [NPFG_DAMPING](../advanced_config/parameter_reference.md#NPFG_DAMPING)、周期 [NPFG_PERIOD](../advanced_config/parameter_reference.md#NPFG_PERIOD) 和当前水平地速。原文给出的典型值约为 70 m，实际距离随地速变化。

<div class="formula">L<sub>1, distance</sub> = L<sub>1, damping</sub> × L<sub>1, period</sub> × ‖v<sub>xy, ground</sub>‖ / π</div>

## 任务起飞 {#mission-takeoff}

固定翼自主飞行时，建议用任务项安排起飞和[着陆](#mission-landing)。任务支持[跑道起飞](takeoff.md#runway_launch)和[弹射或手抛起飞](takeoff.md#hand_launch)。两种方式的配置见[固定翼起飞模式](takeoff.md)。

`Takeoff` 任务项对应 MAVLink 命令 [MAV_CMD_NAV_TAKEOFF](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_TAKEOFF)。从飞机起始位置到该任务项所指定水平位置的连线决定起飞航迹方向，任务项的高度决定起飞安全高度。飞机朝该航点爬升，达到指定高度后，飞控判定起飞项完成，开始执行下一项。

- **跑道起飞**时，启动任务并解锁后，电机自动提速，飞机开始滑跑起飞。
- **手抛起飞**时，飞机解锁后要等到检测到抛出时的加速度，电机才会提速。

无论采用哪种方式，开始任务时都要让机头朝向起飞航点。条件允许时，应始终逆风起飞。

::: info
固定翼从地面执行任务时，需要 `Takeoff` 任务项才能起飞。如果启动任务时飞机已在空中，飞控会将起飞项作为普通航点处理。
:::

## 任务着陆 {#mission-landing}

固定翼自主着陆时，推荐在 QGroundControl 中用[固定翼着陆航线工具](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/plan_view/pattern_fixed_wing_landing.html)规划任务着陆。只要条件允许，就应安排逆风进近。

### 着陆顺序 {#landing-sequence}

着陆航线由一个盘旋航点 [MAV_CMD_NAV_LOITER_TO_ALT](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LOITER_TO_ALT) 和紧随其后的着陆航点 [MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND) 组成。两点的位置决定进近航段的起点、终点和下滑坡度。

1. **飞往着陆区。** 飞机保持当前高度，飞向盘旋航点。
2. **盘旋下降至进近高度。** 进入航点的盘旋半径后，飞机盘旋下降到该航点指定的高度，随后等高盘旋，直到能沿圆的切线飞向着陆航点。
3. **进近。** 飞机沿下滑线飞向着陆航点，直至达到拉平高度。
4. **拉平。** 飞机抬头减小下降率，直至接地。

![固定翼从盘旋下降到进近、拉平和接地的过程](../../assets/flying/fixed-wing_landing.png)

### 着陆进近 {#landing-approach}

飞机沿下滑线飞行，通常比巡航时慢，直到达到拉平高度。飞控根据盘旋航点和着陆航点的三维位置计算下滑角。若超过 [FW_LND_ANG](#FW_LND_ANG)，上传时飞控就会判定任务不可行并拒绝接受。

| 参数 | 对进近的影响 |
| --- | --- |
| [FW_LND_ANG](../advanced_config/parameter_reference.md#FW_LND_ANG) | 飞机能达到的最大进近下滑角。规划着陆航线时可指定更小的角度。 |
| [FW_LND_EARLYCFG](../advanced_config/parameter_reference.md#FW_LND_EARLYCFG) | 是否在盘旋下降期间提前进入着陆构型，包括设置襟翼、扰流板和着陆空速。 |
| [FW_LND_AIRSPD](../advanced_config/parameter_reference.md#FW_LND_AIRSPD) | 着陆阶段的校准空速设定值。 |
| [FW_FLAPS_LND_SCL](../advanced_config/parameter_reference.md#FW_FLAPS_LND_SCL) | 着陆时的襟翼设置。 |
| [FW_LND_THRTC_SC](../advanced_config/parameter_reference.md#FW_LND_THRTC_SC) | 着陆时高度控制时间常数的缩放系数，覆盖 [TECS 整定](../config_fw/position_tuning_guide_fixedwing.md)中的默认设置。 |

### 拉平与着陆滑跑 {#flaring-roll-out}

开始拉平时，飞控从跟踪高度切换到跟踪较小的下降率，同时限制油门指令。飞机随之抬头，下沉速度减小，接地更柔和。

最后进近时，飞控将预计接地前的时间 [FW_LND_FL_TIME](#FW_LND_FL_TIME) 乘以当前下降率，得到拉平高度。如果算出的高度太低，飞控就采用 [FW_LND_FLALT](#FW_LND_FLALT) 指定的最低离地高度，给拉平动作留出足够空间。

机腹着陆时，飞机保持拉平状态，直到接地、检测到着陆并上锁。跑道着陆时，可用 [FW_LND_TD_TIME](#FW_LND_TD_TIME) 指定拉平开始后经过多久压低机头，让飞机以 [RWTO_PSP](#RWTO_PSP) 指定的俯仰角滑跑。例如，前三点式起落架的飞机可借此让前轮落地，避免弹跳。这个时长大致相当于从拉平开始到接地的时间。应先调好拉平动作，再针对具体机架通过试飞整定该时长。

| 参数 | 对拉平和滑跑的影响 |
| --- | --- |
| <a id="FW_LND_FL_TIME"></a>[FW_LND_FL_TIME](../advanced_config/parameter_reference.md#FW_LND_FL_TIME) | 按当前下降率估算，应在预计接地前多少秒开始拉平。 |
| <a id="FW_LND_FL_SINK"></a>[FW_LND_FL_SINK](../advanced_config/parameter_reference.md#FW_LND_FL_SINK) | 拉平期间要保持的较小下降率。 |
| <a id="FW_LND_FLALT"></a>[FW_LND_FLALT](../advanced_config/parameter_reference.md#FW_LND_FLALT) | 开始拉平的最低离地高度。仅在按时间算出的高度过低时使用。 |
| [FW_LND_FL_PMAX](../advanced_config/parameter_reference.md#FW_LND_FL_PMAX) | 拉平期间允许的最大俯仰角。 |
| [FW_LND_FL_PMIN](../advanced_config/parameter_reference.md#FW_LND_FL_PMIN) | 拉平期间允许的最小俯仰角。油门减至慢车后，通常需用此下限防止飞控为提高空速而给出低头指令。 |
| <a id="FW_LND_TD_TIME"></a>[FW_LND_TD_TIME](../advanced_config/parameter_reference.md#FW_LND_TD_TIME) | 从拉平开始到应压低机头的时长。 |
| <a id="RWTO_PSP"></a>[RWTO_PSP](../advanced_config/parameter_reference.md#RWTO_PSP) | 跑道上的俯仰角设定值。前三点式起落架通常接近零，后三点式通常为正。 |
| [FW_THR_IDLE](../advanced_config/parameter_reference.md#FW_THR_IDLE) | 慢车油门。整个拉平和着陆滑跑阶段都保持此设置。 |

### 中止着陆与复飞 {#abort}

#### 飞手主动中止 {#operator-abort}

在最后进近阶段、拉平开始之前，飞手随时可以发送 [MAV_CMD_DO_GO_AROUND](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_GO_AROUND) 命令中止着陆。QGroundControl 在着陆期间会弹出相应按钮。

中止后，飞机爬升并以着陆航点为中心盘旋。盘旋高度相对于着陆航点计算，取飞机当前相对高度和 [MIS_LND_ABRT_ALT](#MIS_LND_ABRT_ALT) 中较高的一项。飞控退出着陆构型，取消着陆时的襟翼、扰流板和空速设置，恢复巡航飞行。

::: warning
出于安全考虑，拉平期间禁用复飞命令。飞手仍可切换到[自稳模式](stabilized.md)等手动模式来中止着陆，但这样做风险很高。
:::

#### 自动中止 {#automatic-abort}

可通过位掩码参数 [FW_LND_ABORT](#FW_LND_ABORT) 选择在哪些情况下自动中止着陆。其中一种情况是测距传感器未能提供有效读数。

::: warning 测距传感器
**强烈不建议在没有测距传感器时自动着陆。** 如果通过 [FW_LND_USETER](#FW_LND_USETER) 禁用地形估计，并关闭 [FW_LND_ABORT](#FW_LND_ABORT) 中的相应检查，飞控将不再强制要求测距数据，转而依靠 GNSS 高度判断何时拉平。这样确定的拉平高度可能偏高或偏低数米，导致机体损坏。
:::

| 参数 | 作用 |
| --- | --- |
| <a id="MIS_LND_ABRT_ALT"></a>[MIS_LND_ABRT_ALT](../advanced_config/parameter_reference.md#MIS_LND_ABRT_ALT) | 中止着陆后，相对着陆点的最低盘旋高度。 |
| <a id="FW_LND_ABORT"></a>[FW_LND_ABORT](../advanced_config/parameter_reference.md#FW_LND_ABORT) | 启用哪些自动中止条件。 |
| <a id="FW_LND_USETER"></a>[FW_LND_USETER](../advanced_config/parameter_reference.md#FW_LND_USETER) | 最后进近期间是否使用测距传感器。 |

### 手动微调进近航线 {#nudging}

如果 GNSS 或地图的微小误差使进近航线偏离跑道，可启用 [FW_LND_NUDGE](../advanced_config/parameter_reference.md#FW_LND_NUDGE)，用偏航杆微调进近和滑跑方向。可以选择改变进近方向，也可以横向平移整条进近航线。

两种方式下，飞机都保持全自动飞行，跟踪调整后的进近航线。[FW_LND_TD_OFF](../advanced_config/parameter_reference.md#FW_LND_TD_OFF) 限制预计接地点相对着陆航点向左或向右的最大偏移量。偏航杆控制的是调整**速率**。松杆回中后，速率归零，航线或方向就停在调整后的位置。

![改变进近方向与平移整条进近航线的区别](../../assets/flying/fixed-wing_landing_nudge.png)

一旦开始拉平，进近航线就不再接受微调。如果使用可转向的前轮在跑道上着陆，从拉平开始，经着陆滑跑，直至上锁，偏航杆指令都会直接传给前轮。若同时启用[前轮转向控制器](#FW_W_EN)，控制器会主动把飞机引回进近航线，可能与飞手的偏航指令相互抵消。

::: info
请勿依赖微调来弥补位置控制整定不当的问题。如果飞机经常无法准确跟踪规划航线，请查阅[固定翼位置控制整定指南](../config_fw/position_tuning_guide_fixedwing.md)。
:::

| 参数 | 作用 |
| --- | --- |
| [FW_LND_NUDGE](../advanced_config/parameter_reference.md#FW_LND_NUDGE) | 启用固定翼着陆微调并选择微调方式。 |
| [FW_LND_TD_OFF](../advanced_config/parameter_reference.md#FW_LND_TD_OFF) | 允许的接地点相对指定着陆点的最大横向偏移量。 |
| <a id="FW_W_EN"></a>[FW_W_EN](../advanced_config/parameter_reference.md#FW_W_EN) | 启用前轮转向控制器。 |

### 近地安全限制 {#near-ground-safety-constraints}

着陆时，飞控根据测距传感器判断离地高度，再结合机体几何尺寸计算滚转角限制，避免翼尖触地。

![计算近地滚转限制所需的翼展和机翼高度](../../assets/flying/wing_geometry.png)

| 参数 | 含义 |
| --- | --- |
| [FW_WING_SPAN](../advanced_config/parameter_reference.md#FW_WING_SPAN) | 飞机的翼展。 |
| [FW_WING_HEIGHT](../advanced_config/parameter_reference.md#FW_WING_HEIGHT) | 机翼距起落架底部的高度。无起落架时，从机腹量起。 |

另见[任务规划](../flying/missions.md)、[包裹投递任务](../flying/package_delivery_mission.md)和[多旋翼任务模式](../flight_modes_mc/mission.md)。
