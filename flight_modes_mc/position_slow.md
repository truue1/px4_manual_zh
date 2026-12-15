# 低速位置模式（Position Slow）

<Badge type="tip" text="PX4 v1.15" />

{{mode-icons}}

低速位置模式在[位置模式](position.md)的基础上限制移动速度和偏航角速度。操作方法相同，但相同的摇杆行程对应更低的速度上限，加速度也按比例减小。

切换时，如果某个方向的速度已超过新上限，飞行器就会减速。较小的速度范围便于精细操纵，适合靠近障碍物飞行，也可用于满足[欧洲航空安全局（EASA）的低速模式要求](https://www.easa.europa.eu/en/light/topics/flying-drones-close-people)等规定。

可以分别为水平速度、垂直速度和偏航角速度设置上限。对每一项，**遥控器输入优先，其次是 MAVLink，最后才采用参数值**。低速模式只能在普通位置模式的上限以内调整。

## 用参数设置固定上限 {#set-limits-using-parameters}

如果希望每次都切换到相同的低速范围，可以预先设置参数，飞行中用遥控器开关切换模式。下表列出两种模式的参数及默认值。

| 控制量 | 低速位置模式 | 普通位置模式 |
| --- | --- | --- |
| 水平速度 | [MC_SLOW_DEF_HVEL](../advanced_config/parameter_reference.md#MC_SLOW_DEF_HVEL)　3 m/s | [MPC_VEL_MANUAL](../advanced_config/parameter_reference.md#MPC_VEL_MANUAL)　10 m/s |
| 垂直速度 | [MC_SLOW_DEF_VVEL](../advanced_config/parameter_reference.md#MC_SLOW_DEF_VVEL)　1 m/s | [MPC_Z_VEL_MAX_UP](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_UP)　上升 3 m/s<br>[MPC_Z_VEL_MAX_DN](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_DN)　下降 1.5 m/s |
| 偏航角速度 | [MC_SLOW_DEF_YAWR](../advanced_config/parameter_reference.md#MC_SLOW_DEF_YAWR)　45°/s | [MPC_MAN_Y_MAX](../advanced_config/parameter_reference.md#MPC_MAN_Y_MAX)　150°/s |

例如，按默认配置切到低速位置模式时，水平速度上限从 10 m/s 降到 3 m/s。若当时水平速度超过 3 m/s，飞行器就会减速到 3 m/s。只有遥控器和 MAVLink 都未指定该项上限时，才采用表中的低速参数。

## 用遥控器调节上限 {#set-limits-using-rc-control}

如果飞行中需要随时调整限速，可将[遥控器](../getting_started/rc_transmitter_receiver.md)上的旋钮、滑块或开关映射到相应控制量。调到最高端时，上限与普通位置模式相同。调到最低端时，上限由相应的 `MC_SLOW_MIN_` 参数决定。该项一旦映射给遥控器，就优先使用遥控输入。

| 控制量 | 选择辅助输入 | 可调上限的最小值 |
| --- | --- | --- |
| 水平速度 | [MC_SLOW_MAP_HVEL](../advanced_config/parameter_reference.md#MC_SLOW_MAP_HVEL) | [MC_SLOW_MIN_HVEL](../advanced_config/parameter_reference.md#MC_SLOW_MIN_HVEL) |
| 垂直速度 | [MC_SLOW_MAP_VVEL](../advanced_config/parameter_reference.md#MC_SLOW_MAP_VVEL) | [MC_SLOW_MIN_VVEL](../advanced_config/parameter_reference.md#MC_SLOW_MIN_VVEL) |
| 偏航角速度 | [MC_SLOW_MAP_YAWR](../advanced_config/parameter_reference.md#MC_SLOW_MAP_YAWR) | [MC_SLOW_MIN_YAWR](../advanced_config/parameter_reference.md#MC_SLOW_MIN_YAWR) |

1. 确认遥控器上有空闲控件，并有一个空闲通道可以传送它的位置。
2. 在 6 个辅助直通输入中选一个，把相应的 [RC_MAP_AUXn](../advanced_config/parameter_reference.md#RC_MAP_AUX1) 设为该遥控通道号。
3. 按上表找到想调节的 `MC_SLOW_MAP_` 参数，填入刚选定的辅助输入编号。

例如，要用遥控通道 8 限制水平速度，可设 [RC_MAP_AUX1](../advanced_config/parameter_reference.md#RC_MAP_AUX1) 为 `8`，再设 [MC_SLOW_MAP_HVEL](../advanced_config/parameter_reference.md#MC_SLOW_MAP_HVEL) 为 `1`。此时，通道 8 可在 [MC_SLOW_MIN_HVEL](../advanced_config/parameter_reference.md#MC_SLOW_MIN_HVEL) 和 [MPC_VEL_MANUAL](../advanced_config/parameter_reference.md#MPC_VEL_MANUAL) 之间调节水平速度上限。

## 用 MAVLink 调节上限 {#set-limits-using-mavlink}

自动化系统可以发送 [SET_VELOCITY_LIMITS](https://mavlink.io/en/messages/development.html#SET_VELOCITY_LIMITS) 消息来调整限速，例如在相机变焦时让飞行器减速。

对需要设置上限的轴，给出一个非 `NaN` 的值即可。消息中的值覆盖参数值。如果该轴已经映射到遥控器控件，PX4 会忽略消息中这一轴的值。限速可以随时更新，当前值会一直保留到收到下一条消息或切换模式为止。

PX4 不提供速度上限遥测，也就是不支持持续发送 [VELOCITY_LIMITS](https://mavlink.io/en/messages/development.html#VELOCITY_LIMITS) 消息。

另见[位置模式](position.md)。
