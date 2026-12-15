# 地形跟随与离地高度保持

装有[测距传感器](../sensor/rangefinders.md)的多旋翼以及处于多旋翼状态的 VTOL，可在[位置模式](../flight_modes_mc/position.md)和[高度模式](../flight_modes_mc/altitude.md)下使用这两项功能。选择哪一项取决于飞行器在水平移动时是否也需要随地形升降。

| [MPC_ALT_MODE](../advanced_config/parameter_reference.md#MPC_ALT_MODE) | 飞行器怎样保持高度 |
| --- | --- |
| `1`，地形跟随 | 在有效测距范围内，即使水平移动，也随地面起伏调整高度。 |
| `2`，离地高度保持 | 低空悬停时保持离地高度。水平速度超过阈值后，改为保持相对于固定参考面的高度。 |

::: info 任务飞行的限制
PX4 的任务模式不直接支持实时地形跟随。QGroundControl 可以用地图数据库中的地形高程和期望离地高度计算各航点的高度，让航线大致贴合地形。航点之间的实际地形仍可能发生变化。
:::

## 地形跟随（Terrain Following） {#terrain_following}

将 [MPC_ALT_MODE](../advanced_config/parameter_reference.md#MPC_ALT_MODE) 设为 `1`。低空飞行时，飞行器会自动保持大致恒定的离地高度。这有助于越过地形起伏，在地势变化较大的区域航拍时也能维持相近的拍摄高度。

飞控用扩展卡尔曼滤波器（EKF）估计飞行器高度。另一套估计器根据测距数据估计地面高程，飞控再据此计算高度设定值。当地面与飞行器之间的距离改变时，高度设定值随之调整，使离地高度保持稳定。

飞得较高、估计器判定测距数据无效时，飞控会切回常规高度控制。此时通常借助绝对高度传感器，让海拔高度（AMSL）大致不变。具体使用哪些高度数据，取决于 [EKF2 高度源设置](../advanced_config/tuning_the_ecl_ekf.md#height)。

## 离地高度保持（Terrain Hold） {#terrain_hold}

将 [MPC_ALT_MODE](../advanced_config/parameter_reference.md#MPC_ALT_MODE) 设为 `2`。飞行器在低空且水平方向基本静止时，飞控用测距数据维持离地高度，减小气压计漂移和旋翼下洗气流干扰气压计所造成的高度变化。

水平速度超过 [MPC_HOLD_MAX_XY](../advanced_config/parameter_reference.md#MPC_HOLD_MAX_XY)，或飞行高度超出有效测距范围时，飞控会切回常规高度控制。

::: info 工作原理
与[地形跟随](#terrain_following)相同，飞控用 EKF 的输出估计飞行器高度，并用独立的单状态地形估计器根据测距数据估算地面高程。如果外力使离地距离发生变化，飞控就调整高度设定值，使离地高度恢复到原来的水平。
:::
