# 多旋翼加加速度受限轨迹

加加速度（jerk）表示加速度随时间的变化率。限制它的大小，可以让飞行器在摇杆输入或任务指令改变时平顺地加减速。轨迹生成器生成对称、平滑的 S 形速度曲线，同时满足加速度和加加速度上限。航拍、测绘和货运等任务常需要这种运动特性。

[任务模式](../flight_modes_mc/mission.md)始终使用这种轨迹。原文还介绍了[位置模式](../flight_modes_mc/position.md)下的 `Smoothed velocity` 选项。v1.17 已不再单独提供该选项，详见[位置模式的输入映射](mc_trajectory_tuning.md#position-mode-implementations)。对竞速四旋翼等追求快速响应的机型，过多的平滑可能影响操纵感受。

## 轨迹生成器 {#trajectory-generator}

下图是一维运动中加加速度、加速度和速度随时间变化的典型曲线。最下面的速度曲线通常称为 S 曲线。

![加加速度受限时的一维运动曲线](../../assets/config/mc/jerk_limited_trajectory_1d.png)

| 符号 | 含义 | 符号 | 含义 |
| --- | --- | --- | --- |
| `jMax` | 最大加加速度 | `aMax` | 最大加速度 |
| `a0` | 初始加速度 | `a3` | 最终加速度，始终为零 |
| `v0` | 初始速度 | `vRef` | 目标速度 |

可以通过参数设置 `jMax` 和 `aMax`。手动位置控制与自动模式可以使用不同的限制。

## 手动模式 {#manual-mode}

在原文描述的手动速度映射中，水平摇杆打满对应 [MPC_VEL_MANUAL](../advanced_config/parameter_reference.md#MPC_VEL_MANUAL)。垂直杆向上打满对应 [MPC_Z_VEL_MAX_UP](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_UP)，向下打满对应 [MPC_Z_VEL_MAX_DN](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_DN)。

### 手动轨迹限制 {#constraints}

| 方向 | 加加速度上限 `jMax` | 加速度上限 `aMax` |
| --- | --- | --- |
| 水平 XY 平面 | [MPC_JERK_MAX](../advanced_config/parameter_reference.md#MPC_JERK_MAX) | [MPC_ACC_HOR_MAX](../advanced_config/parameter_reference.md#MPC_ACC_HOR_MAX) |
| 垂直上升 | [MPC_JERK_MAX](../advanced_config/parameter_reference.md#MPC_JERK_MAX) | [MPC_ACC_UP_MAX](../advanced_config/parameter_reference.md#MPC_ACC_UP_MAX) |
| 垂直下降 | [MPC_JERK_MAX](../advanced_config/parameter_reference.md#MPC_JERK_MAX) | [MPC_ACC_DOWN_MAX](../advanced_config/parameter_reference.md#MPC_ACC_DOWN_MAX) |

::: info 译注
上表保留英文原文对平滑速度轨迹的说明。使用 v1.17 默认的 `MPC_POS_MODE=4` 时，[参数参考](../advanced_config/parameter_reference.md#MPC_ACC_HOR_MAX)明确指出水平加速度使用 [MPC_ACC_HOR](../advanced_config/parameter_reference.md#MPC_ACC_HOR)。
:::

## 自动模式 {#auto-mode}

水平目标速度由 [MPC_XY_CRUISE](../advanced_config/parameter_reference.md#MPC_XY_CRUISE) 指定。飞控会根据到下一航点的距离、通过航点时允许的最大速度，以及加速度和加加速度上限自动调整目标速度。爬升速度用 [MPC_Z_V_AUTO_UP](../advanced_config/parameter_reference.md#MPC_Z_V_AUTO_UP) 设置，下降速度用 [MPC_Z_V_AUTO_DN](../advanced_config/parameter_reference.md#MPC_Z_V_AUTO_DN) 设置。

### 自动轨迹限制 {#constraints-1}

| 方向 | 加加速度上限 `jMax` | 加速度上限 `aMax` |
| --- | --- | --- |
| 水平 XY 平面 | [MPC_JERK_AUTO](../advanced_config/parameter_reference.md#MPC_JERK_AUTO) | [MPC_ACC_HOR](../advanced_config/parameter_reference.md#MPC_ACC_HOR) |
| 垂直上升 | [MPC_JERK_AUTO](../advanced_config/parameter_reference.md#MPC_JERK_AUTO) | [MPC_ACC_UP_MAX](../advanced_config/parameter_reference.md#MPC_ACC_UP_MAX) |
| 垂直下降 | [MPC_JERK_AUTO](../advanced_config/parameter_reference.md#MPC_JERK_AUTO) | [MPC_ACC_DOWN_MAX](../advanced_config/parameter_reference.md#MPC_ACC_DOWN_MAX) |

接近航点时，[MPC_XY_TRAJ_P](../advanced_config/parameter_reference.md#MPC_XY_TRAJ_P) 决定怎样将水平位置误差转换为速度指令。

### 相关参数 {#related-parameters}

| 参数 | 作用 |
| --- | --- |
| [MPC_XY_VEL_MAX](../advanced_config/parameter_reference.md#MPC_XY_VEL_MAX) | 水平速度上限。 |
| [MPC_Z_VEL_MAX_UP](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_UP)、[MPC_Z_VEL_MAX_DN](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_DN) | 分别限制上升速度和下降速度。 |
| [MPC_TKO_SPEED](../advanced_config/parameter_reference.md#MPC_TKO_SPEED) | 起飞时的爬升速度。 |
| [MPC_LAND_SPEED](../advanced_config/parameter_reference.md#MPC_LAND_SPEED) | 着陆阶段的下降速度。 |
| [MPC_LAND_ALT1](../advanced_config/parameter_reference.md#MPC_LAND_ALT1) | 低于此高度后开始逐步限制下降速度。应高于 `MPC_LAND_ALT2`。 |
| [MPC_LAND_ALT2](../advanced_config/parameter_reference.md#MPC_LAND_ALT2) | 低于此高度后，下降速度不超过 `MPC_LAND_SPEED`。 |
