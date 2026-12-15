# VTOL 着陆模式（Land）

{{mode-icons}}

进入着陆模式后，飞行器会在切入该模式的位置着陆。默认情况下，飞控检测到着陆后会短暂等待，然后自动上锁。

VTOL 处于固定翼状态时，采用[固定翼着陆模式](../flight_modes_fw/land.md)的行为和参数。处于多旋翼状态时，采用[多旋翼着陆模式](../flight_modes_mc/land.md)的行为和参数。

默认情况下，如果 VTOL 正以固定翼状态飞行，会在着陆前转回多旋翼状态。

## 参数 {#parameters}

| VTOL 专用参数 | 作用 |
| --- | --- |
| [NAV_FORCE_VT](../advanced_config/parameter_reference.md#NAV_FORCE_VT) | 强制 VTOL 以多旋翼状态起飞和着陆。默认启用（`1`）。 |

返航目的地为集结点或返航点时，着陆方式另有规定，详见 [VTOL 返航模式](return.md#fixed-wing-mode-fw-return)。
