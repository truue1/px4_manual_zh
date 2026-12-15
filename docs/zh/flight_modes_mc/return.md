# 多旋翼返航模式（Return）

{{mode-icons}}

返航模式用于让飞行器沿无障碍的航线飞到安全地点着陆。多旋翼默认使用[返航点或集结点返航](../flight_modes/return.md#home-rally-point-return-type-rtl-type-0)。飞行器会在必要时先爬升越过沿途障碍物，再直飞最近的安全着陆点。到达后先快速下降到预定高度，按设置等待，随后着陆。

返航高度、下降后的等待高度和着陆延时通常采用保守设置，必要时可调整。多旋翼也支持[其他返航策略](../flight_modes/return.md#return-types-rtl-type)，包括使用任务着陆航线、沿任务航线返航，以及就近选择安全目的地。英文指南推荐多旋翼使用默认策略。

::: info 进入条件与接管
- 返航全程可自动完成。必须已设置返航点（Home），且飞行器已经解锁。返航模式下不能解锁。
- 需要三维全局位置估计，可由 GPS 提供，也可从[本地位置推算](../ros/external_position_estimation.md#enabling-auto-modes-with-a-local-position)。飞行中没有全局位置估计就不能切入，进入后若失去位置估计会触发失效保护。
- 各机型都可用遥控器开关切换模式。按[默认配置](#COM_RC_OVERRIDE)，多旋翼可拨杆切回[位置模式](position.md)。正在执行电池电量严重不足的失效保护动作时除外。
:::

## 默认返航过程 {#technical-summary}

当 [RTL_TYPE](../advanced_config/parameter_reference.md#RTL_TYPE) 为 `0` 时，多旋翼依次完成下列动作。

1. 爬升到足以越过预计障碍物的[最低返航高度](#minimum-return-altitude)。如果起始高度更高，就保持原高度。
2. 在返航点和所有集结点中选择最近的一处，等高直飞该点。
3. 到达目的地后，快速下降到 [RTL_DESCEND_ALT](#RTL_DESCEND_ALT) 规定的高度。
4. 等待 [RTL_LAND_DELAY](#RTL_LAND_DELAY) 指定的时间，可利用这段时间展开起落架。
5. 按设置着陆或继续悬停。

### 最低返航高度 {#minimum-return-altitude}

[RTL_RETURN_ALT](#RTL_RETURN_ALT) 规定基准返航高度。未启用返航锥且不适用近距离规则时，飞行器会在当前高度与基准返航高度中取较高者返航。

[RTL_CONE_ANG](#RTL_CONE_ANG) 和 [RTL_RETURN_ALT](#RTL_RETURN_ALT) 共同定义一个以目的地为中心、尖端朝下的圆锥。启用返航锥后，离目的地越近，所需的最低返航高度就可能越低。如果着陆点附近障碍物很少，这样可以减少不必要的爬升，节省电量和着陆时间。

![返航锥、返航高度和下降等待高度](../../assets/flying/rtl_cone.jpg)

以圆锥的最大半径和 `RTL_RETURN_ALT` 为界，想象一个包住圆锥的圆柱体。在圆柱体外，最低返航高度取 `RTL_RETURN_ALT`。在圆柱体内，沿飞行器所在位置的铅垂线找到与锥面的交点。交点高度和 `RTL_DESCEND_ALT` 中较高的一个就是最低返航高度。若已飞得更高，返航途中不必先降高。

图中 1～5 所示各位置的处理方式，见[各机型的最低返航高度](../flight_modes/return.md#minimum-return-altitude)。默认策略的完整流程见[返航点或集结点返航](../flight_modes/return.md#home-rally-point-return-type-rtl-type-0)。

## 参数 {#parameters}

下表适用于 `RTL_TYPE=0` 的多旋翼。完整列表见[返航模式参数组](../advanced_config/parameter_reference.md#return-mode)。

| 参数 | 作用 |
| --- | --- |
| <a id="RTL_RETURN_ALT"></a>[RTL_RETURN_ALT](../advanced_config/parameter_reference.md#RTL_RETURN_ALT) | 相对目的地的基准返航高度，通用值 60 m，多旋翼默认 30 m。[RTL_CONE_ANG](#RTL_CONE_ANG) 为 0 时通常爬升到此高度。如果已经更高，则保持当前高度。 |
| <a id="RTL_DESCEND_ALT"></a>[RTL_DESCEND_ALT](../advanced_config/parameter_reference.md#RTL_DESCEND_ALT) | 通用值 30 m，多旋翼默认 10 m。它是返航锥计算的高度下限，也是到达目的地后结束快速下降、减速或悬停的高度。 |
| <a id="RTL_LAND_DELAY"></a>[RTL_LAND_DELAY](../advanced_config/parameter_reference.md#RTL_LAND_DELAY) | 在 `RTL_DESCEND_ALT` 等待多少秒再着陆，便于给自动展开起落架留出时间。设为 `-1` 时持续悬停，不自动着陆。 |
| <a id="RTL_MIN_DIST"></a>[RTL_MIN_DIST](../advanced_config/parameter_reference.md#RTL_MIN_DIST) | 近距离返航的水平距离阈值。按英文模式页的说明，距离小于此值时，飞行器以当前高度和 `RTL_DESCEND_ALT` 中较高者返航，无须先爬升到 `RTL_RETURN_ALT`。 |
| <a id="RTL_CONE_ANG"></a>[RTL_CONE_ANG](../advanced_config/parameter_reference.md#RTL_CONE_ANG) | 返航锥半角，可选 0°、25°、45°、65°、80°、90°。0° 取消返航锥。90° 时，返航高度取当前高度和 `RTL_DESCEND_ALT` 中较高者。 |
| <a id="COM_RC_OVERRIDE"></a>[COM_RC_OVERRIDE](../advanced_config/parameter_reference.md#COM_RC_OVERRIDE) | 多旋翼及处于多旋翼状态的 VTOL 是否允许拨杆切到[位置模式](position.md)。自动模式和 [Offboard 模式](offboard.md)可分别启用，默认对自动模式启用。严重低电量保护期间例外。 |
| <a id="COM_RC_STICK_OV"></a>[COM_RC_STICK_OV](../advanced_config/parameter_reference.md#COM_RC_STICK_OV) | 启用[拨杆接管](#COM_RC_OVERRIDE)后触发模式切换所需的杆量。 |

::: info 译注
英文模式页列出的返航和等待高度为 60 m、30 m，着陆延时为 0.5 秒。v1.17 [多旋翼启动脚本](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/ROMFS/px4fmu_common/init.d/rc.mc_defaults)将高度设为 30 m、10 m。参数表中 [RTL_LAND_DELAY](../advanced_config/parameter_reference.md#RTL_LAND_DELAY) 默认为 0 秒，[RTL_CONE_ANG](../advanced_config/parameter_reference.md#RTL_CONE_ANG) 为 45°。飞行前请核对本机设置。
:::

## 延伸阅读 {#see-also}

[各机型的返航策略](../flight_modes/return.md) · [固定翼返航](../flight_modes_fw/return.md) · [VTOL 返航](../flight_modes_vtol/return.md)
