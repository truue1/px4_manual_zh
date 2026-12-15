# 固定翼保持模式（Hold）

{{mode-icons}}

进入保持模式后，固定翼飞机以当前 GPS 定位点为圆心，保持高度盘旋。

::: tip
可以用保持模式暂停任务，或在紧急情况下为重新接管飞机争取时间。通常可预先为它分配一个遥控器开关。
:::

::: info 进入条件与操纵
- 本模式可全自动飞行。需要三维全局位置估计，可由 GPS 提供，也可从[本地位置推算](../ros/external_position_estimation.md#enabling-auto-modes-with-a-local-position)。
- 飞行中缺少全局位置估计时不能切入，进入后若失去位置估计会触发失效保护。飞机上锁时，即使没有有效定位也能选择该模式，但无法解锁。
- 风速和飞行时间须在参数允许的范围内。
- 遥控器开关可以切换飞行模式。飞控会忽略摇杆输入。
:::

## 控制原理 {#technical-summary}

飞机通常保持切入时的高度，绕当前定位点盘旋。若设置了[最低盘旋高度](#NAV_MIN_LTR_ALT)，切入时飞机又低于该高度，就会先爬升到最低盘旋高度。用摇杆不能改变盘旋航迹，飞手需切换模式才能接管。

### 参数 {#parameters}

| 参数 | 作用 |
| --- | --- |
| [NAV_LOITER_RAD](../advanced_config/parameter_reference.md#NAV_LOITER_RAD) | 盘旋半径。 |
| <a id="NAV_MIN_LTR_ALT"></a>[NAV_MIN_LTR_ALT](../advanced_config/parameter_reference.md#NAV_MIN_LTR_ALT) | 切入保持模式且未另行指定高度时，相对返航点的最低盘旋高度。设为负值关闭这一限制。 |

另见[多旋翼保持模式](../flight_modes_mc/hold.md)。
