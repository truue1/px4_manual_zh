# 着陆检测器配置

着陆检测器通过动态模型判断飞行器处于哪个阶段，从刚接触地面一直到确认着陆。本章介绍影响着陆判定和落地动作的主要参数。

## 着陆后自动上锁 {#auto-disarming}

飞控确认着陆后会自动上锁。[COM_DISARM_LAND](parameter_reference.md#COM_DISARM_LAND) 指定着陆后等待多少秒再上锁。设为 `-1` 可关闭自动上锁。

## 多旋翼配置 {#multicopter-configuration}

多旋翼着陆检测参数以 `LNDMC` 开头，可在[着陆检测器参数组](parameter_reference.md#land-detector)中查找，并通过 QGroundControl 的[参数编辑器](parameters.md)修改。各项参数怎样影响判断，见[多旋翼着陆检测的三个状态](#mc-land-detector-states)。

为使具体机架的着陆表现更加稳定，还应检查以下推力和速度设置。

| 参数 | 作用 |
| --- | --- |
| [MPC_THR_HOVER](parameter_reference.md#MPC_THR_HOVER) | 悬停所需推力，默认 50%。正确设置有助于精确控制高度和判断着陆。竞速机或未挂载荷的大型航拍机可能只需要 35% 左右。 |
| [MPC_THR_MIN](parameter_reference.md#MPC_THR_MIN) | 系统最低推力。应保证飞行器能在控制下下降。 |
| [MPC_LAND_CRWL](parameter_reference.md#MPC_LAND_CRWL) | 自动着陆最后阶段的低速下降速度，仅在安装了测距传感器且数据有效时使用。此值必须大于 [LNDMC_Z_VEL_MAX](parameter_reference.md#LNDMC_Z_VEL_MAX)。 |

::: warning 悬停推力设置不正确
飞行器仍在空中时，检测器可能误判为“接触地面”或“可能已着陆”。在[位置模式](../flight_modes_mc/position.md)或[高度模式](../flight_modes_mc/altitude.md)下下降时尤其容易观察到这种现象。电机会突然减速又立即提速，使机体抽动。
:::

### 多旋翼着陆检测的三个状态 {#mc-land-detector-states}

飞控依次判断**接触地面、可能已着陆、已着陆**三个状态。进入下一状态时，前一状态的条件仍须满足，并且要通过更严格的检查。缺少传感器、无法判断某个条件时，检测器默认该条件成立。例如，在[特技模式](../flight_modes_mc/acro.md)下如果只有陀螺仪在工作，着陆判断主要依靠推力输出和持续时间。

每个阶段的全部条件都必须连续满足 [LNDMC_TRIG_TIME](parameter_reference.md#LNDMC_TRIG_TIME) 所规定总触发时间的三分之一。如果装有测距传感器，但暂时测不到地面，通常是因为飞得过高，触发时间会延长到原来的 3 倍。只要有一个条件不再成立，检测器就立即退出当前状态。

#### 接触地面（Ground Contact） {#ground-contact}

以下条件需同时满足。

- 垂直速度和水平速度分别低于 [LNDMC_Z_VEL_MAX](parameter_reference.md#LNDMC_Z_VEL_MAX) 和 [LNDMC_XY_VEL_MAX](parameter_reference.md#LNDMC_XY_VEL_MAX) 指定的阈值。
- 推力低于 `最低推力 + (悬停推力 − 最低推力) × 系数`。最低推力由 [MPC_THR_MIN](parameter_reference.md#MPC_THR_MIN) 指定。悬停推力估计有效时系数为 0.6，否则为 0.3。
- 在控制升降速度的模式下，飞控还必须有下降意图，即向下的速度设定值超过 `LNDMC_Z_VEL_MAX`。
- 配备测距传感器时，还要检查当前离地距离是否小于 1 m。

在位置或速度控制下，检测到接地后，位置控制器会把推力向量在机体 x、y 轴上的分量置零。

#### 可能已着陆（Maybe Landed） {#maybe-landed}

除满足[接触地面](#ground-contact)的全部条件外，还需满足以下条件。

- 机体基本不再转动，角速度阈值由 [LNDMC_ROT_MAX](parameter_reference.md#LNDMC_ROT_MAX) 指定。
- 推力低于 `MPC_THR_MIN + (MPC_THR_HOVER − MPC_THR_MIN) × 0.1`。
- 未检测到自由落体。

如果飞控只能获知推力和角速度，则必须持续 8 秒保持低推力且没有转动，才能进入下一状态。在位置或速度控制下，判定为可能已着陆后，位置控制器会将整个推力向量置零。

#### 已着陆（Landed） {#landed}

[可能已着陆](#maybe-landed)的所有条件在规定时间内持续成立，飞控才确认已经着陆。

## 固定翼配置 {#fixed-wing-configuration}

| 参数 | 仍可判定为已着陆的条件 |
| --- | --- |
| [LNDFW_AIRSPD_MAX](parameter_reference.md#LNDFW_AIRSPD_MAX) | 允许的最大空速。需在空速测量精度和及时检测着陆之间折中。传感器越准确，通常越能采用较低的阈值。 |
| [LNDFW_VEL_XY_MAX](parameter_reference.md#LNDFW_VEL_XY_MAX) | 允许的最大水平速度。 |
| [LNDFW_VEL_Z_MAX](parameter_reference.md#LNDFW_VEL_Z_MAX) | 允许的最大垂直速度。 |
| [LNDFW_XYACC_MAX](parameter_reference.md#LNDFW_XYACC_MAX) | 允许的最大水平加速度。 |
| [LNDFW_TRIG_TIME](parameter_reference.md#LNDFW_TRIG_TIME) | 上述条件必须连续满足多长时间，才能确认着陆。 |

::: info
启用[固定翼发射检测](parameter_reference.md#FW_LAUN_DETCN_ON)后，飞机会保持“已着陆”状态，直至检测到起飞。发射检测只依据加速度判定。
:::

## VTOL 着陆检测 {#vtol-land-detector}

VTOL 在悬停状态下使用与多旋翼完全相同的着陆检测逻辑。在固定翼状态下，着陆检测关闭。
