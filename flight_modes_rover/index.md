# 无人车驾驶模式概览

对地面车辆来说，PX4 界面中的“飞行模式”就是驾驶模式。飞控可以辅助驾驶员手动操纵车辆，也可以自动执行任务。本章列出[无人车](../frames_rover/index.md)支持的驾驶模式。

有关如何将遥控器开关的各个挡位分配给不同模式，请参阅[飞行模式与开关设置](../config/flight_mode.md)。

::: warning
选择下表以外的模式可能导致无人车停车，或出现无法预料的行为。
:::

## 手动驾驶模式 {#manual-modes}

| 模式 | 飞控提供的辅助 |
| --- | --- |
| [手动（Manual）](manual.md#manual-mode) | 不提供辅助。驾驶员自行控制路线、车速和转弯速率。 |
| [特技（Acro）](manual.md#acro-mode) | 保持指定的偏航角速度，操纵感受更接近驾驶汽车。可限制最大偏航角速度，降低侧翻风险。 |
| [自稳（Stabilized）](manual.md#stabilized-mode) | 在特技模式的基础上增加车头朝向保持，车辆更容易直行。 |
| [位置（Position）](manual.md#position-mode) | 保持行驶路线，最适合直线行驶。上坡等情况下也能调节车速，还可限制最高车速。 |

## 自动驾驶模式 {#auto-modes}

| 模式 | 功能 |
| --- | --- |
| [任务（Mission）](auto.md#mission-mode) | 自动执行预先编制的任务。 |
| [返航（Return）](auto.md#return-mode) | 自动返回出发位置。 |
