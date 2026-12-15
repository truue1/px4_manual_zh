# VTOL 任务模式（Mission）

{{mode-icons}}

在任务模式下，飞行器自主执行已上传到飞控的[任务（飞行计划）](../flying/missions.md)。通常使用 [QGroundControl](https://docs.qgroundcontrol.com/master/en/) 等地面站软件编制并上传任务。

VTOL 处于固定翼状态（FW）时，沿用[固定翼任务模式](../flight_modes_fw/mission.md)的行为和参数。处于多旋翼状态（MC）时，沿用[多旋翼任务模式](../flight_modes_mc/mission.md)的行为和参数。本章说明 VTOL 特有的处理方式。

## 任务命令 {#mission-commands}

| MAVLink 命令 | 功能与限制 |
| --- | --- |
| [MAV_CMD_NAV_VTOL_TAKEOFF](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_VTOL_TAKEOFF) | 垂直起飞并转换到固定翼状态。PX4 忽略 `param2` 中的转换航向，使用指向下一航点的航向。 |
| [MAV_CMD_NAV_VTOL_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_VTOL_LAND) | 执行 VTOL 着陆。 |
| [MAV_CMD_DO_VTOL_TRANSITION](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_VTOL_TRANSITION) | 在多旋翼和固定翼状态之间转换。 |

除上述专用命令外，PX4 通常也接受当前飞行状态所对应机型的任务命令。固定翼状态有两条例外。

- 除非把 [NAV_FORCE_VT](../advanced_config/parameter_reference.md#NAV_FORCE_VT) 设为 `0`，否则飞控会把 [MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND) 转换成 [MAV_CMD_NAV_VTOL_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_VTOL_LAND)。
- 不支持普通起飞命令 [MAV_CMD_NAV_TAKEOFF](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_TAKEOFF)。

## 任务命令超时 {#mission-command-timeouts}

夹爪开合、绞盘收放、云台转向关注区域等动作需要一定时间。硬件提供传感器反馈时，PX4 可以据此判断动作何时完成，再执行下一项。

硬件不提供反馈或反馈中断时，可用命令超时机制避免任务一直停在同一项。将 [MIS_COMMAND_TOUT](../advanced_config/parameter_reference.md#MIS_COMMAND_TOUT) 设得比整项任务中耗时最长的单个动作略长。

## 任务起飞 {#mission-takeoff}

在地图上添加 `VTOL Takeoff` 任务项。执行时，飞机先垂直爬升到 [MIS_TAKEOFF_ALT](../advanced_config/parameter_reference.md#MIS_TAKEOFF_ALT) 指定的最低起飞高度，再按[任务命令](#mission-commands)中说明的航向转换到固定翼状态。转换完成后，飞机飞向起飞项指定的三维位置。

从地面开始任务时，需要 `VTOL Takeoff` 项。若处于多旋翼状态，也可使用 `MAV_CMD_NAV_TAKEOFF`。开始任务时已经在空中，飞控会将起飞项作为普通航点处理。

另见[任务规划](../flying/missions.md)和[包裹投递任务](../flying/package_delivery_mission.md)。
