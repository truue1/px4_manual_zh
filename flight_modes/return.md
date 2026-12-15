# 各机型的返航策略（Return）

{{mode-icons}}

返航模式让飞行器沿无障碍航线到达安全地点，以便着陆。了解本机型的典型配置时，建议先读[多旋翼返航](../flight_modes_mc/return.md)、[固定翼返航](../flight_modes_fw/return.md)或 [VTOL 返航](../flight_modes_vtol/return.md)。

::: info 进入条件与接管
- 返航可全自动完成。必须已设置返航点，并在切入前解锁。返航模式下不能解锁。
- 需要三维全局位置估计，可以由 GPS 提供，也可根据[本地位置推算](../ros/external_position_estimation.md#enabling-auto-modes-with-a-local-position)。飞行中没有全局位置估计时不能切入，进入后若失去位置估计会触发失效保护。
- 各机型均可用遥控器开关切换模式。对多旋翼及处于多旋翼状态的 VTOL，按[默认配置](#COM_RC_OVERRIDE)拨杆会切到[位置模式](../flight_modes_mc/position.md)。正在执行电池电量严重不足的失效保护动作时除外。
- VTOL 以触发返航时的飞行状态返航。多旋翼状态使用多旋翼参数，包括返航锥。固定翼状态使用固定翼参数，忽略返航锥。若没有采用任务着陆航线，VTOL 会在目的地上方降到等待高度，盘旋后转为多旋翼状态着陆。
:::

## 概览 {#overview}

PX4 可以利用返航点、集结点（预先指定的安全点）、任务航线和任务中定义的着陆序列来选择返航路径、目的地及着陆方式。

各机型原则上都支持这些机制，但常用配置有所区别。多旋翼可以在很多地点垂直降落，很少需要专门的进近航线。固定翼需要安全的进近和着陆航线，可以飞回返航点，但默认不会尝试直接在那里落地。

配置时依次确定[返航策略](#return-types-rtl-type)、[最低返航高度](#minimum-return-altitude)和[到达后的动作](#loiter-landing-at-destination)。各机型专章介绍其默认或推荐方案。

## 返航策略（RTL_TYPE） {#return-types-rtl-type}

英文指南正文介绍了 [RTL_TYPE](#RTL_TYPE) 的以下四种设置。

| 取值 | 目的地与路径 |
| --- | --- |
| [0　返航点或集结点](#home-rally-point-return-type-rtl-type-0) | 爬升到安全高度，直飞返航点和各集结点中最近的一处。 |
| [1　任务着陆航线或集结点](#mission-landing-rally-point-return-type-rtl-type-1) | 爬升到安全高度，直飞最近的集结点或任务着陆航线起点。两者都没有时才直飞返航点。 |
| [2　沿任务航线](#mission-path-return-type-rtl-type-2) | 有着陆航线时沿任务航线快速向前执行，否则沿任务航线快速反向返回。没有任务时直飞返航点。忽略集结点。 |
| [3　最近的安全目的地](#closest-safe-destination-return-type-rtl-type-3) | 爬升到安全高度，在返航点、任务着陆航线起点和集结点中选最近的一处直飞。若选中着陆航线，则沿该航线着陆。 |

::: info 译注
v1.17 [参数表](../advanced_config/parameter_reference.md#RTL_TYPE)还列出 `RTL_TYPE=4`。此策略按途经的航点数比较两条路径，选择继续飞往任务着陆点或逆向沿任务航线飞回返航点，忽略集结点。这里的比较依据是航点数。
:::

### 返航点或集结点（RTL_TYPE=0） {#home-rally-point-return-type-rtl-type-0}

这是[多旋翼](../flight_modes_mc/return.md)的默认策略。

1. 必要时爬升至足以越过预计障碍物的[最低返航高度](#minimum-return-altitude)。
2. 在返航点和各集结点中选择最近的一处，直飞该点。
3. [到达后](#loiter-landing-at-destination)下降到等待高度，按设定的时间等待，可利用这段时间展开起落架。
4. 根据参数着陆或继续等待。多旋翼及处于多旋翼状态的 VTOL 默认着陆，固定翼在等待高度盘旋。固定翼状态的 VTOL 将机头对准目的地，转换到多旋翼状态后着陆。

没有设置集结点时，这种策略就相当于返回起飞点（Return to Launch，RTL）或返回返航点（Return to Home，RTH）。

### 任务着陆航线或集结点（RTL_TYPE=1） {#mission-landing-rally-point-return-type-rtl-type-1}

这是[固定翼](../flight_modes_fw/return.md)和 [VTOL](../flight_modes_vtol/return.md) 的默认策略。

1. 必要时爬升到[最低返航高度](#minimum-return-altitude)。如果当前高度更高，则保持当前高度。
2. 在集结点和[任务着陆航线](#mission-landing-pattern)起点中选最近的一处，等高直飞。若两者都未定义，则直接返回返航点。
3. 若目的地是任务着陆航线起点，就沿该航线着陆。
4. 若目的地是集结点或返航点，则在下降到等待高度后按参数[着陆或等待](#loiter-landing-at-destination)。通常多旋翼及处于多旋翼状态的 VTOL 着陆，固定翼盘旋。固定翼状态的 VTOL 将机头对准目的地，转换到多旋翼状态后着陆。

固定翼还常用 [MIS_TKO_LAND_REQ](#MIS_TKO_LAND_REQ) 强制要求任务包含着陆航线。v1.17 参数表另有说明，悬停状态的 VTOL 使用此策略时总是选择最近的安全着陆点。

### 沿任务航线返航（RTL_TYPE=2） {#mission-path-return-type-rtl-type-2}

这种策略利用已有任务提供返航路径。任务中有着陆航线时，用它完成着陆。没有着陆航线时，飞行器可沿任务航线反向返回。整个过程忽略集结点。具体行为取决于触发返航时的飞行模式。

这里的“快速执行”表示跳过跳转、延时等不含位置的命令，将盘旋等带位置的任务项按普通航点处理。

**任务中有着陆航线时**

| 触发返航时的模式 | 后续动作 |
| --- | --- |
| 任务模式 | 沿任务航线快速向前执行，最后着陆。 |
| 其他自动模式 | 爬升到[最低返航高度](#minimum-return-altitude)，直飞最近的航点（固定翼排除着陆航点），下降到该航点高度，再从那里快速向前执行。 |
| 手动模式 | 爬升到最低返航高度，直飞着陆序列起始位置，下降到相应航点高度，沿任务着陆航线着陆。 |

**任务中没有着陆航线时**

| 触发返航时的模式 | 后续动作 |
| --- | --- |
| 任务模式 | 从上一个航点开始快速反向执行，忽略非位置命令。VTOL 如有必要先转为固定翼状态。到达第 1 个航点后，爬升到[最低返航高度](#minimum-return-altitude)，再飞回返航点[着陆或等待](#loiter-landing-at-destination)。 |
| 其他自动模式 | 直飞最近的航点（固定翼排除着陆航点），下降到该航点高度，再按上一行的方式反向执行。 |
| 手动模式 | 直飞返航点并着陆。 |

如果根本没有任务，PX4 就直接返回返航点并着陆，忽略集结点。返航过程中若任务发生变化，PX4 会按同一套规则重新判断。例如，原本正在执行任务，新任务没有着陆序列时，就会反向执行任务。

### 最近的安全目的地（RTL_TYPE=3） {#closest-safe-destination-return-type-rtl-type-3}

飞行器先爬升到[最低返航高度](#minimum-return-altitude)，在返航点、[任务着陆航线](#mission-landing-pattern)起点和集结点中选出最近的一处直飞。

选中任务着陆航线时，飞行器沿该航线着陆。选中返航点或集结点时，飞行器会下降到 [RTL_DESCEND_ALT](#RTL_DESCEND_ALT)，再按机型和参数[着陆或等待](#loiter-landing-at-destination)。通常多旋翼着陆，固定翼盘旋，固定翼状态的 VTOL 会对准目的地并切回多旋翼状态着陆。

## 最低返航高度 {#minimum-return-altitude}

多数[返航策略](#return-types-rtl-type)会让飞行器先爬升到最低安全高度，以越过当前位置与目的地之间的障碍物。如果已经高于该高度，就保持原高度。

::: info
在任务模式中触发[沿任务航线返航](#mission-path-return-type-rtl-type-2)时例外。此时飞行器按任务航点飞行，前提是规划航线时已考虑沿途障碍物。
:::

固定翼以及处于固定翼状态的 VTOL 使用 [RTL_RETURN_ALT](#RTL_RETURN_ALT)，不使用返航锥。多旋翼以及处于多旋翼状态的 VTOL 则用 [RTL_RETURN_ALT](#RTL_RETURN_ALT) 与 [RTL_CONE_ANG](#RTL_CONE_ANG) 定义返航锥。锥体以目的地（返航点或安全点）为中心。

![返航锥的五种相对位置](../../assets/flying/rtl_cone.jpg)

| 图中位置 | 返航高度的确定方法 |
| --- | --- |
| 1　高于 `RTL_RETURN_ALT` | 保持当前高度返航。 |
| 2　在锥面下方 | 取当前位置上方锥面的高度与 [RTL_DESCEND_ALT](#RTL_DESCEND_ALT) 中较高者。 |
| 3　在锥体最大水平范围以外 | 先爬升到 [RTL_RETURN_ALT](#RTL_RETURN_ALT)。 |
| 4　在锥体内，且高于 `RTL_DESCEND_ALT` | 保持当前高度返航。 |
| 5　在锥体内，但低于 `RTL_DESCEND_ALT` | 先爬升到 `RTL_DESCEND_ALT`。 |

返航锥半角为 0° 时取消锥形限制，通常在 `RTL_RETURN_ALT` 或更高处返航。半角为 90° 时，取 `RTL_DESCEND_ALT` 与当前高度中较高者。使用返航锥时，飞行器至少要达到 `RTL_DESCEND_ALT` 才返航。

## 到达目的地后等待或着陆 {#loiter-landing-at-destination}

没有执行[任务着陆航线](#mission-landing-pattern)时，飞行器到达目的地后先快速下降到 [RTL_DESCEND_ALT](#RTL_DESCEND_ALT)。等待 [RTL_LAND_DELAY](#RTL_LAND_DELAY) 规定的时间后再着陆。设为 `-1` 则持续等待。

- **多旋翼**可短暂悬停，必要时展开起落架，然后着陆。
- **固定翼**默认通过任务着陆航线完成自动着陆。没有使用这类航线时，默认持续盘旋，等待飞手接管并手动着陆。
- **多旋翼状态的 VTOL** 与多旋翼采用相同的飞行和着陆方式。
- **固定翼状态的 VTOL** 飞向着陆点，切换到多旋翼状态后在目的地着陆。

## 任务着陆航线 {#mission-landing-pattern}

任务着陆航线是飞行计划中预先安排的着陆序列。它从 [MAV_CMD_DO_LAND_START](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_LAND_START) 开始，经过一个或多个位置航点，以 [MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND) 结束。VTOL 使用 [MAV_CMD_NAV_VTOL_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_VTOL_LAND) 结束序列。

在 PX4 中，按任务预先定义的着陆航线降落是固定翼最安全的自动着陆方式。因此固定翼默认采用[任务着陆航线或集结点返航](#mission-landing-rally-point-return-type-rtl-type-1)。

## 参数 {#parameters}

完整定义见[返航模式参数组](../advanced_config/parameter_reference.md#return-mode)。下表中给出的默认值为 v1.17 参数表的通用值，机架配置可能覆盖这些值。

| 参数 | 作用 |
| --- | --- |
| <a id="RTL_TYPE"></a>[RTL_TYPE](../advanced_config/parameter_reference.md#RTL_TYPE) | 选择返航路径和目的地。`0` 就近直飞返航点或集结点，`1` 优先选择任务着陆航线或集结点，`2` 沿任务路径返航，`3` 直飞最近的安全目的地，`4` 按途经航点数选择任务路径。详见[返航策略](#return-types-rtl-type)。 |
| <a id="RTL_RETURN_ALT"></a>[RTL_RETURN_ALT](../advanced_config/parameter_reference.md#RTL_RETURN_ALT) | 相对目的地的基准返航高度，默认 60 m。若已高于此值，保持当前高度。多旋翼还会考虑返航锥及近距离规则。 |
| <a id="RTL_DESCEND_ALT"></a>[RTL_DESCEND_ALT](../advanced_config/parameter_reference.md#RTL_DESCEND_ALT) | 快速下降后减速或等待的高度，也是返航锥的高度下限，默认 30 m。 |
| <a id="RTL_LAND_DELAY"></a>[RTL_LAND_DELAY](../advanced_config/parameter_reference.md#RTL_LAND_DELAY) | 在 `RTL_DESCEND_ALT` 等待的秒数，可为展开起落架留出时间。`-1` 表示无限期等待。英文模式页写作 0.5 秒，v1.17 参数表的通用默认值为 0 秒。 |
| <a id="RTL_MIN_DIST"></a>[RTL_MIN_DIST](../advanced_config/parameter_reference.md#RTL_MIN_DIST) | 近距离返航的水平距离阈值。按模式页说明，进入这一范围后，取当前高度和 `RTL_DESCEND_ALT` 中较高者返航。 |
| <a id="RTL_CONE_ANG"></a>[RTL_CONE_ANG](../advanced_config/parameter_reference.md#RTL_CONE_ANG) | 返航锥半角，可选 0°、25°、45°、65°、80°、90°，默认 45°。两端取值的含义见[最低返航高度](#minimum-return-altitude)。 |
| <a id="COM_RC_OVERRIDE"></a>[COM_RC_OVERRIDE](../advanced_config/parameter_reference.md#COM_RC_OVERRIDE) | 是否允许多旋翼或处于多旋翼状态的 VTOL 拨杆切到[位置模式](../flight_modes_mc/position.md)。自动模式和 [Offboard 模式](offboard.md)可分别设置。默认对自动模式启用，严重低电量保护期间例外。 |
| <a id="COM_RC_STICK_OV"></a>[COM_RC_STICK_OV](../advanced_config/parameter_reference.md#COM_RC_STICK_OV) | 启用[拨杆接管](#COM_RC_OVERRIDE)后触发切换所需的杆量。 |
| <a id="RTL_LOITER_RAD"></a>[RTL_LOITER_RAD](../advanced_config/parameter_reference.md#RTL_LOITER_RAD) | 固定翼在目的地等待时的盘旋半径。 |
| <a id="MIS_TKO_LAND_REQ"></a>[MIS_TKO_LAND_REQ](../advanced_config/parameter_reference.md#MIS_TKO_LAND_REQ) | 是否要求任务包含起飞项或着陆序列。按 v1.17 机型启动脚本，固定翼和 VTOL 均默认要求包含着陆项。 |

**译注**　v1.17 机型启动脚本会覆盖通用默认值。[固定翼](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/ROMFS/px4fmu_common/init.d/rc.fw_defaults)的返航和等待高度均为 100 m，着陆延时为 `-1`。[多旋翼](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/ROMFS/px4fmu_common/init.d/rc.mc_defaults)的两项高度分别为 30 m 和 10 m。[VTOL](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/ROMFS/px4fmu_common/init.d/rc.vtol_defaults) 与固定翼均将 `MIS_TKO_LAND_REQ` 设为 `2`。请以本机实际设置为准。
