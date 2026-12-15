# 着陆模式（Land）

{{mode-icons}}

进入着陆模式后，飞行器在切换时所在的位置自动降落。按默认设置，落地后不久就会自动上锁。

::: info 进入条件与接管
- 可直接切换到着陆模式，也可发送 MAVLink 命令 [MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND)。此后飞手无须持续操纵。
- 切入前须已解锁。本模式下不能解锁。
- 至少需要有效的本地位置估计，无须全局定位。飞行中缺少本地位置估计时不能切入，进入后若失去位置估计会触发失效保护。
- 各机型都可用遥控器开关切换模式。多旋翼及处于多旋翼状态的 VTOL 按[默认配置](#COM_RC_OVERRIDE)还可拨杆切到[位置模式](position.md)。正在执行电池电量严重不足的失效保护动作时除外。
:::

## 控制原理 {#technical-summary}

飞行器保持切入模式时的水平位置，以 [MPC_LAND_SPEED](#MPC_LAND_SPEED) 规定的速度下降。确认着陆后，等待 [COM_DISARM_LAND](#COM_DISARM_LAND) 指定的时间再自动上锁。下降途中，飞手通常可以拨杆切到[位置模式](position.md)接管。

### 参数 {#parameters}

| 参数 | 作用 |
| --- | --- |
| <a id="MPC_LAND_SPEED"></a>[MPC_LAND_SPEED](../advanced_config/parameter_reference.md#MPC_LAND_SPEED) | 着陆时的下降速度。考虑到地面状况可能未知，应保持较低的下降速度。 |
| <a id="COM_DISARM_LAND"></a>[COM_DISARM_LAND](../advanced_config/parameter_reference.md#COM_DISARM_LAND) | 确认着陆到自动上锁的延时，单位为秒，默认 2 秒。设为 `-1` 可关闭这项功能。按 v1.17 参数表，零或负值均表示关闭。 |
| <a id="COM_RC_OVERRIDE"></a>[COM_RC_OVERRIDE](../advanced_config/parameter_reference.md#COM_RC_OVERRIDE) | 决定多旋翼及处于多旋翼状态的 VTOL 是否允许拨杆切到[位置模式](position.md)。自动模式和 [Offboard 模式](offboard.md)可分别启用，默认对自动模式启用。 |
| <a id="COM_RC_STICK_OV"></a>[COM_RC_STICK_OV](../advanced_config/parameter_reference.md#COM_RC_STICK_OV) | 启用[拨杆接管](#COM_RC_OVERRIDE)后触发切换所需的杆量，默认 30%。 |

## 延伸阅读 {#see-also}

- [固定翼着陆模式](../flight_modes_fw/land.md)
- [VTOL 着陆模式](../flight_modes_vtol/land.md)
