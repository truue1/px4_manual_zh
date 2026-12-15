# 固定翼着陆模式（Land）

{{mode-icons}}

进入着陆模式后，固定翼飞机以切换时所在的位置为中心，沿螺旋航迹下降，直至接地。按默认设置，飞机落地后经过短暂延时会自动上锁。

::: warning 仅供紧急情况使用
固定翼着陆模式不会检查下方地形是否适合降落。飞机将在当前位置附近持续盘旋下降，甚至在转弯过程中接地。条件允许时，应使用[返航模式](return.md)，配合预先规划的[固定翼任务着陆航线](mission.md#mission-landing)。
:::

::: info 进入条件与操纵
- 飞机须已解锁，本模式下不能解锁。可直接切换模式，也可发送 MAVLink 命令 [MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND)。
- 至少需要有效的本地位置估计，无须全局定位。飞行中没有本地位置估计就不能切入，进入后若失去位置估计会触发失效保护。
- 着陆由飞控自动完成。可用遥控器开关切换模式，飞控忽略摇杆输入。
:::

## 控制原理 {#technical-summary}

飞机以 [NAV_LOITER_RAD](#NAV_LOITER_RAD) 为半径绕当前位置盘旋，以恒定下降率降低高度。飞控根据[下滑角](#FW_LND_ANG)和[着陆空速](#FW_LND_AIRSPD)计算下降率。

若已配置[拉平动作](mission.md#flaring-roll-out)，飞机会在接近地面时拉平。否则会一直按恒定下降率盘旋，直到检测到已着陆。

本模式不提供任务着陆中的[手动微调](mission.md#nudging)和[自动中止着陆](mission.md#automatic-abort)功能。

### 参数 {#parameters}

| 参数 | 作用 |
| --- | --- |
| <a id="NAV_LOITER_RAD"></a>[NAV_LOITER_RAD](../advanced_config/parameter_reference.md#NAV_LOITER_RAD) | 整个着陆过程中控制器跟踪的盘旋半径。 |
| <a id="FW_LND_ANG"></a>[FW_LND_ANG](../advanced_config/parameter_reference.md#FW_LND_ANG) | 下滑航迹角设定值。 |
| <a id="FW_LND_AIRSPD"></a>[FW_LND_AIRSPD](../advanced_config/parameter_reference.md#FW_LND_AIRSPD) | 着陆空速设定值。 |
| [FW_AIRSPD_FLP_SC](../advanced_config/parameter_reference.md#FW_AIRSPD_FLP_SC) | 襟翼完全放下时作用于最小空速的系数。若 `FW_LND_AIRSPD` 低于 `FW_AIRSPD_MIN`，需相应设置此项。 |

另见[多旋翼着陆模式](../flight_modes_mc/land.md)和 [VTOL 着陆模式](../flight_modes_vtol/land.md)。
