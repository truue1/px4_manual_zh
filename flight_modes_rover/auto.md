# 无人车自动驾驶模式

在自动驾驶模式下，飞控接管车辆，执行任务、返回出发点或完成其他自主导航操作。

::: info 使用前的准备
请先完成[无人车配置与整定](../config_rover/index.md)中的**所有步骤**，从[基本设置](../config_rover/basic_setup.md)一直到[位置控制整定](../config_rover/position_tuning.md)。
:::

## 任务模式（Mission） {#mission-mode}

进入任务模式后，无人车自动执行已上传到飞控的[任务计划](../flying/missions.md)。通常使用 [QGroundControl](https://docs.qgroundcontrol.com/master/en/) 等地面站软件编制并上传任务。

### 任务命令 {#mission-commands}

下表列出英文指南撰写本节时已支持的命令。v1.17 英文版在这里仍注明清单以 PX4 v1.16 为准。

| QGroundControl 任务项 | MAVLink 命令 | 作用 |
| --- | --- | --- |
| Mission start | [MAV_CMD_MISSION_START](https://mavlink.io/en/messages/common.html#MAV_CMD_MISSION_START) | 开始任务。 |
| Waypoint | [MAV_CMD_NAV_WAYPOINT](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_WAYPOINT) | 驶向指定航点。 |
| Return to launch | [MAV_CMD_NAV_RETURN_TO_LAUNCH](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_RETURN_TO_LAUNCH) | 返回出发点。 |
| Change speed | [MAV_CMD_DO_CHANGE_SPEED](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_CHANGE_SPEED) | 改变速度设定值。 |
| Set launch location | [MAV_CMD_DO_SET_HOME](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_HOME) | 将出发点改为指定坐标。 |
| Jump to item（所有跳转项） | [MAV_CMD_DO_JUMP](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_JUMP) 及其他跳转命令 | 跳到指定任务项。 |

## 返航模式（Return） {#return-mode}

无人车自动驶回出发位置。可以通过相应的[任务命令](#mission-commands)或地面站界面启动返航。
