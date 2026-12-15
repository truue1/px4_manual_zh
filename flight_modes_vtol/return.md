# VTOL 返航模式（Return）

{{mode-icons}}

返航模式让飞行器沿无障碍的路径飞到安全地点，在那里悬停、盘旋或着陆。触发返航时处于多旋翼状态（MC），就以多旋翼状态返航。处于固定翼状态（FW），就以固定翼状态返航，必要时在着陆前转换到多旋翼状态。

默认且推荐的策略是[任务着陆航线或集结点](../flight_modes/return.md#mission-landing-rally-point-return-type-rtl-type-1)。如有必要，飞机先爬升到足以越过障碍物的最低安全高度，再直飞最近的集结点或任务着陆航线起点。两者都没有时，飞机飞回返航点。VTOL 也支持[其他返航策略](../flight_modes/return.md#return-types-rtl-type)，包括返回返航点或集结点、沿任务航线返航和飞往最近的安全目的地。

::: info 进入条件与操纵
- 需要三维全局位置估计，可由 GPS 提供，也可根据[本地位置推算](../ros/external_position_estimation.md#enabling-auto-modes-with-a-local-position)。飞行中若没有全局位置，便无法切入返航模式。返航途中丢失位置估计会触发失效保护。
- 必须已设置返航点，切入前必须已解锁。在返航模式下不能解锁。
- 飞控自动执行返航，无须飞手操纵。飞控忽略摇杆输入，仍可通过遥控器开关切换飞行模式。
:::

## 默认返航流程 {#technical-summary}

### 以固定翼状态返航 {#fixed-wing-mode-fw-return}

1. 爬升到 [RTL_RETURN_ALT](#RTL_RETURN_ALT) 指定的最低安全返航高度。如果已经更高，就保持当前高度。
2. 在任务着陆航线起点和各集结点中选择最近的一处，等高直飞。两者都没有时，等高直飞返航点。
3. 根据选定的目的地，按以下方式完成着陆或等待。

**任务着陆航线**由 [MAV_CMD_DO_LAND_START](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_LAND_START)、一个或多个位置航点和 [MAV_CMD_NAV_VTOL_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_VTOL_LAND) 组成。飞机从序列起点开始沿航线飞行并着陆。

**集结点或返航点**上空，飞机盘旋下降到 [RTL_DESCEND_ALT](#RTL_DESCEND_ALT)，按 [RTL_LAND_DELAY](#RTL_LAND_DELAY) 设定的时长盘旋。准备着陆时，将机头转向盘旋圆心处的目的地，转换到多旋翼状态后着陆。飞控在这两类地点都会忽略 [NAV_FORCE_VT](../advanced_config/parameter_reference.md#NAV_FORCE_VT)，始终以多旋翼状态着陆。

## 以多旋翼状态返航 {#multicopter-mode-mc-return}

整体流程相似，飞行器全程按多旋翼方式飞行，并使用多旋翼的相关设置。返回集结点或返航点时，飞控结合 [RTL_CONE_ANG](#RTL_CONE_ANG) 和 [RTL_RETURN_ALT](#RTL_RETURN_ALT) 计算最低安全返航高度。返航锥的原理见[最低返航高度](../flight_modes/return.md#minimum-return-altitude)。

::: info 目的地选择
v1.17 的 [RTL_TYPE 参数说明](../advanced_config/parameter_reference.md#RTL_TYPE)特别指出，设为 `1` 时，处于悬停状态的 VTOL 总是选择最近的安全着陆点。
:::

## 参数 {#parameters}

完整定义见[返航模式参数组](../advanced_config/parameter_reference.md#return-mode)。采用任务着陆航线时，主要关注返航高度和下降等待高度。返回集结点或返航点时，还要核对返航锥、等待时长及盘旋半径等设置。

| 参数 | 含义与默认设置 |
| --- | --- |
| [RTL_TYPE](../advanced_config/parameter_reference.md#RTL_TYPE) | 返航策略。VTOL 默认为 `1`。 |
| <a id="RTL_RETURN_ALT"></a>[RTL_RETURN_ALT](../advanced_config/parameter_reference.md#RTL_RETURN_ALT) | 相对目的地的返航高度，默认 60 m。如果已经更高，则保持当前高度。 |
| <a id="RTL_CONE_ANG"></a>[RTL_CONE_ANG](../advanced_config/parameter_reference.md#RTL_CONE_ANG) | 返航锥半角，可选 0°、25°、45°、65°、80° 或 90°。0° 表示不使用返航锥，至少爬升到返航高度。90° 表示取当前高度和下降等待高度中较高的一项。 |
| <a id="RTL_DESCEND_ALT"></a>[RTL_DESCEND_ALT](../advanced_config/parameter_reference.md#RTL_DESCEND_ALT) | 最低返航高度的下限，也是从高处下降后减速或开始等待的高度。默认 30 m。 |
| <a id="RTL_LAND_DELAY"></a>[RTL_LAND_DELAY](../advanced_config/parameter_reference.md#RTL_LAND_DELAY) | 着陆前在下降等待高度停留的时长，可为自动展开起落架留出时间。默认 0 秒。设为 `-1` 时持续等待，不自动着陆。 |
| [RTL_LOITER_RAD](../advanced_config/parameter_reference.md#RTL_LOITER_RAD) | 仅用于固定翼状态，指定等待期间的盘旋半径。 |
| [MIS_TKO_LAND_REQ](../advanced_config/parameter_reference.md#MIS_TKO_LAND_REQ) | 是否要求任务包含起飞项或着陆项。VTOL 默认设为 `2`，即必须包含着陆项。 |

::: info 译注
英文模式页写的是着陆延时 0.5 秒，并称 VTOL 通常不强制要求着陆项。表中采用 v1.17 的[参数表](../advanced_config/parameter_reference.md#RTL_LAND_DELAY)和 [VTOL 启动脚本](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/ROMFS/px4fmu_common/init.d/rc.vtol_defaults)中的设置。具体机架和用户配置可能覆盖这些值。
:::

另见[各机型的返航策略](../flight_modes/return.md)、[多旋翼返航](../flight_modes_mc/return.md)和[固定翼返航](../flight_modes_fw/return.md)。
