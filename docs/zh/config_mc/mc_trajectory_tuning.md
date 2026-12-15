# 多旋翼设定值整定与轨迹生成器

拨动摇杆后，飞行器多快作出响应？任务中改变方向时，转弯有多平顺？最高飞行速度是多少？这些操纵特性都与设定值的生成方式有关。负责计算这些设定值的算法称为**轨迹生成器**。

::: warning 适用范围
本章面向有经验的用户。请先按[多旋翼 PID 整定进阶](pid_tuning_guide_multicopter.md)完成控制器整定。遇到跟踪误差大或机体振动的问题，应先排查相应的控制器和硬件。
:::

## 从摇杆输入到控制器设定值 {#overview}

手动飞行时，摇杆位置给出飞手的请求。自动飞行时，任务命令给出请求。请求值可能瞬间发生很大的变化。例如，把摇杆从中位快速推到底，就相当于给出了一个阶跃信号。如果交给控制器的目标值沿斜坡逐步变化，飞行器的运动通常会更平顺。

轨迹生成器把请求值转换为控制器要跟踪的设定值。P 或 PID 控制器随后根据设定值与飞行器当前状态估计之间的误差计算控制输出。

| 整定层级 | 调整内容 | 设置不当的表现 |
| --- | --- | --- |
| [底层控制器整定](pid_tuning_guide_multicopter.md) | 调整 P、I、D 等增益，使实际运动准确跟踪设定值。 | 可能出现振荡或失稳。 |
| 上层设定值整定 | 调整请求值与设定值的映射，决定设定值以多快的速度、怎样的曲线跟随请求。 | 动作可能突兀，也可能显得迟钝。 |

## 支持轨迹整定的飞行模式 {#modes}

- [任务模式](../flight_modes_mc/mission.md)始终使用[加加速度受限轨迹](mc_jerk_limited_type_trajectory.md)。
- [位置模式](../flight_modes_mc/position.md)默认使用基于加速度的映射。可用 [MPC_POS_MODE](../advanced_config/parameter_reference.md#MPC_POS_MODE) 选择[摇杆输入的解释方式](#position-mode-implementations)。
- [高度模式](../flight_modes_mc/altitude.md)也读取 `MPC_POS_MODE`，但只用它选择[垂直方向的平滑方式](#altitude-mode-implementations)。

英文指南所述的轨迹整定不适用于其他模式。

## 位置模式的输入映射 {#position-mode-implementations}

### 基于加速度（Acceleration based）

这是 v1.17 的默认设置，`MPC_POS_MODE=4`。水平方向的杆量映射到加速度设定值，操纵感受像是推着飞行器移动。达到飞行速度后，机体倾角不会意外突变。垂直方向的输入则由加加速度受限的轨迹生成器平滑处理。

### 加加速度受限的平滑速度（Smoothed velocity）

英文原文介绍的这种方式会生成平滑、对称的 S 形速度曲线，确保加速度和加加速度都不越限。它适合航拍、测绘和运送货物等重视平稳运动的场景。竞速四旋翼等需要快速响应的机型可能不适合这种方式。

::: info 译注　v1.17 可用的参数值
英文轨迹页仍写着可通过 `Smoothed velocity` 启用这一选项。v1.17 的 [MPC_POS_MODE 参数表](../advanced_config/parameter_reference.md#MPC_POS_MODE)只列出 `0` 和 `4`。[飞行模式管理器](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/modules/flight_mode_manager/FlightModeManager.cpp)在进入位置模式时会将其他值重置为 `4`。因此，不能再把 `Smoothed velocity` 作为独立的水平输入选项来设置。
:::

### 简单位置控制（Direct velocity）

将 `MPC_POS_MODE` 设为 `0`。摇杆输入直接映射到速度设定值，不做平滑处理，便于产生整定速度控制器所需的阶跃输入。

## 高度模式的输入映射 {#altitude-mode-implementations}

高度模式只处理垂直杆量。选择 `Acceleration based` 时，飞控会平滑垂直速度指令，生成[加加速度受限轨迹](mc_jerk_limited_type_trajectory.md)。选择 `Direct velocity` 时，飞控采用简单高度控制，直接使用未平滑的垂直输入。
