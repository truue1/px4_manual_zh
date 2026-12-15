# 保持模式（Hold）

{{mode-icons}}

进入保持模式后，多旋翼会停住，在当前定位点和高度悬停。飞控自动抵消风等外力，无须飞手持续操纵。

::: tip
保持模式可用于暂停任务，也能在紧急情况下给飞手留出时间重新接管飞行。通常可预先为它分配一个遥控器开关。
:::

::: info 进入条件与接管
- 需要三维全局位置估计。可直接使用 GPS，也可从[本地位置推算全局位置](../ros/external_position_estimation.md#enabling-auto-modes-with-a-local-position)。
- 飞行中没有全局位置估计就不能切入。进入后若失去位置估计会触发失效保护。飞行器上锁时，即使没有有效定位也能选择本模式，但无法解锁。
- 风速和飞行时间须在参数允许的范围内。
- 各机型均可用遥控器开关切换飞行模式。按[默认配置](#COM_RC_OVERRIDE)，拨杆超过阈值会切到[位置模式](position.md)。正在执行电池电量严重不足的失效保护动作时除外。
:::

## 控制原理 {#technical-summary}

飞行器通常在当前位置和高度悬停。如果启用了[最低保持高度](#NAV_MIN_LTR_ALT)，且切换时低于这一高度，飞行器会先爬升到最低保持高度。飞手通常可拨杆切到[位置模式](position.md)接管。

### 参数 {#parameters}

| 参数 | 作用 |
| --- | --- |
| <a id="NAV_MIN_LTR_ALT"></a>[NAV_MIN_LTR_ALT](../advanced_config/parameter_reference.md#NAV_MIN_LTR_ALT) | 相对返航点（Home）的最低保持高度。切入模式时未指定高度（例如用遥控器开关切入）才使用此值。负值关闭限制，默认 `-1`。任务中的盘旋或悬停以及通过 Go to 指定位置时不受此项影响。 |
| <a id="COM_RC_OVERRIDE"></a>[COM_RC_OVERRIDE](../advanced_config/parameter_reference.md#COM_RC_OVERRIDE) | 决定多旋翼及处于多旋翼状态的 VTOL 是否允许拨杆切到[位置模式](position.md)。自动模式和 [Offboard 模式](offboard.md)可分别启用，默认对自动模式启用。 |
| <a id="COM_RC_STICK_OV"></a>[COM_RC_STICK_OV](../advanced_config/parameter_reference.md#COM_RC_STICK_OV) | 启用[拨杆接管](#COM_RC_OVERRIDE)后触发切换所需的杆量，默认 30%。 |

另见[固定翼保持模式](../flight_modes_fw/hold.md)。
