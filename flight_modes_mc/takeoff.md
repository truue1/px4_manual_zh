# 起飞模式（Takeoff）

{{mode-icons}}

起飞模式让多旋翼自动垂直上升到指定高度，随后保持位置，等待下一条指令。飞手无须持续操纵。

::: info 进入条件与接管
- 至少需要有效的本地位置估计，无须全局定位。飞行中缺少本地位置估计时不能切入，进入后若失去位置估计会触发失效保护。
- 飞行器上锁时，即使位置估计无效也能选择此模式，但无法解锁。
- 可用遥控器开关切换模式。按[默认配置](#COM_RC_OVERRIDE)，拨杆超过阈值会切到[位置模式](position.md)。正在执行电池电量严重不足的失效保护动作时除外。
- 起飞时若发生故障，[故障检测器](../config/safety.md#failure-detector)会自动停止电机。
:::

## 控制原理 {#technical-summary}

飞行器以 [MPC_TKO_SPEED](#MPC_TKO_SPEED) 指定的速度垂直上升，到达 [MIS_TAKEOFF_ALT](#MIS_TAKEOFF_ALT) 指定的高度后定点悬停。按默认配置，飞手可通过拨杆切入[位置模式](position.md)接管飞行。

### 参数 {#parameters}

| 参数 | 作用 |
| --- | --- |
| <a id="MIS_TAKEOFF_ALT"></a>[MIS_TAKEOFF_ALT](../advanced_config/parameter_reference.md#MIS_TAKEOFF_ALT) | 起飞目标高度，默认 2.5 m。 |
| <a id="MPC_TKO_SPEED"></a>[MPC_TKO_SPEED](../advanced_config/parameter_reference.md#MPC_TKO_SPEED) | 起飞爬升速度，默认 1.5 m/s。 |
| <a id="COM_RC_OVERRIDE"></a>[COM_RC_OVERRIDE](../advanced_config/parameter_reference.md#COM_RC_OVERRIDE) | 决定多旋翼及处于多旋翼状态的 VTOL 是否允许拨杆切到[位置模式](position.md)。自动模式和 [Offboard 模式](offboard.md)可分别启用，默认对自动模式启用。 |
| <a id="COM_RC_STICK_OV"></a>[COM_RC_STICK_OV](../advanced_config/parameter_reference.md#COM_RC_STICK_OV) | 启用[拨杆接管](#COM_RC_OVERRIDE)后，触发切换所需的杆量，默认 30%。 |

## 延伸阅读 {#see-also}

- [多旋翼手抛起飞](throw_launch.md)
- [固定翼起飞模式](../flight_modes_fw/takeoff.md)
