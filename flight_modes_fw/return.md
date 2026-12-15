# 固定翼返航模式（Return）

{{mode-icons}}

返航模式让飞机沿无障碍航线飞往可安全着陆的地点。固定翼默认采用[任务着陆航线或集结点返航](../flight_modes/return.md#mission-landing-rally-point-return-type-rtl-type-1)。通常应事先上传包含着陆航线的任务。返航时，飞机在必要时先爬升越过障碍物，再飞往任务着陆航线的起点，沿计划航线降落。

固定翼也支持[其他返航策略](../flight_modes/return.md#return-types-rtl-type)，包括返航点或集结点返航、沿任务航线返航、返回最近的安全目的地。英文指南推荐采用默认策略。

::: info 进入条件与接管
- 已设置返航点，飞机已解锁。本模式下不能解锁。
- 需要三维全局位置估计，可由 GPS 提供或从[本地位置推算](../ros/external_position_estimation.md#enabling-auto-modes-with-a-local-position)。飞行中缺少全局位置估计时不能切入，进入后若失去位置估计会触发失效保护。
- 飞控自动完成返航。遥控器开关可以切换模式，摇杆输入被忽略。
:::

::: warning
v1.17 英文指南提到固定翼在返航模式下进近和着陆的一项已知问题，详见 [PX4-Autopilot 第 25436 号问题](https://github.com/PX4/PX4-Autopilot/issues/25436)。请先在仿真中验证返航着陆的实际行为是否安全。如有风险，可考虑使用集结点。
:::

## 默认返航过程 {#technical-summary}

1. 若飞机低于 [RTL_RETURN_ALT](#RTL_RETURN_ALT) 规定的最低安全返航高度，先爬升到该高度。若已在更高处，则保持当前高度。固定翼不使用返航锥。
2. 从[任务着陆航线](mission.md#mission-landing)起点和所有集结点中选最近的一处，等高直飞。两者都未设置时，飞回返航点。
3. 选中任务着陆航线时，飞机沿该航线降落。选中集结点或返航点时，飞机下降到等待高度，再按参数盘旋或着陆。

使用任务着陆航线是固定翼自动着陆最安全的方式，通常会通过 [MIS_TKO_LAND_REQ](#MIS_TKO_LAND_REQ) 强制要求任务包含着陆项。着陆序列从 [MAV_CMD_DO_LAND_START](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_LAND_START) 开始，经过一个或多个位置航点，最终执行 [MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND)。

若目的地为集结点或返航点，飞机到达后会快速下降到 [RTL_DESCEND_ALT](#RTL_DESCEND_ALT)，默认以 [RTL_LOITER_RAD](#RTL_LOITER_RAD) 为半径持续盘旋。若将 [RTL_LAND_DELAY](#RTL_LAND_DELAY) 从 `-1` 改为非负值，等待结束后就会按[着陆模式](land.md)的方式盘旋下降直至接地。请留意该模式对下方地形的限制。

## 参数 {#parameters}

完整定义见[返航模式参数组](../advanced_config/parameter_reference.md#return-mode)。采用任务着陆航线时，返航高度和下降等待高度是本节所列的主要高度参数。目的地为集结点或返航点时，还要核对等待时长和盘旋半径。

| 参数 | 作用及固定翼默认设置 |
| --- | --- |
| [RTL_TYPE](../advanced_config/parameter_reference.md#RTL_TYPE) | 返航策略。固定翼默认为 `1`，优先选择任务着陆航线或集结点。 |
| <a id="RTL_RETURN_ALT"></a>[RTL_RETURN_ALT](../advanced_config/parameter_reference.md#RTL_RETURN_ALT) | 相对目的地的返航高度，固定翼默认 100 m。若已高于此值，就保持原高度。 |
| <a id="RTL_DESCEND_ALT"></a>[RTL_DESCEND_ALT](../advanced_config/parameter_reference.md#RTL_DESCEND_ALT) | 从更高处下降到此高度时减速或转入盘旋等待。固定翼默认 100 m。 |
| <a id="RTL_LAND_DELAY"></a>[RTL_LAND_DELAY](../advanced_config/parameter_reference.md#RTL_LAND_DELAY) | 着陆前在等待高度盘旋的时长，单位为秒。可给自动展开起落架留出时间。固定翼默认 `-1`，表示持续盘旋。 |
| <a id="RTL_LOITER_RAD"></a>[RTL_LOITER_RAD](../advanced_config/parameter_reference.md#RTL_LOITER_RAD) | 等待期间的盘旋半径。 |
| <a id="MIS_TKO_LAND_REQ"></a>[MIS_TKO_LAND_REQ](../advanced_config/parameter_reference.md#MIS_TKO_LAND_REQ) | 是否强制要求任务包含起飞或着陆项。固定翼默认 `2`，即必须包含着陆项。 |

::: info 译注
英文模式页的参数表将返航高度、下降等待高度和着陆延时分别写为 60 m、30 m 和 0.5 秒。本章按 v1.17 的[固定翼默认配置脚本](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/ROMFS/px4fmu_common/init.d/rc.fw_defaults)列出 100 m、100 m 和 `-1`。具体机架和用户设置还可能覆盖这些值。
:::

另见[各机型的返航策略](../flight_modes/return.md)、[多旋翼返航](../flight_modes_mc/return.md)及 [VTOL 返航](../flight_modes_vtol/return.md)。
