# 多旋翼手动 PID 整定进阶

本章详解 PX4 控制器的结构和整定方法。多数飞行器只需在悬停推力附近调好响应，建议先使用[自动整定](../config/autotune_mc.md)，既直观又省时。

如果悬停稳定，但增大推力后出现振荡等非线性问题，可以按本章进一步整定。这里还介绍[手动整定基础](pid_tuning_guide_multicopter_basic.md)背后的原理和 [Airmode](#airmode) 的作用。

## 整定顺序与注意事项 {#tuning-steps}

出于安全考虑，默认增益通常偏低。要获得更快的控制响应，一般需要逐步提高增益。

- 增益过大可能引发危险的振荡。每轮只做小幅调整，原文给出的常用增幅为 20% 至 30%，最后微调时缩小到 5% 至 10%。
- 修改参数前先着陆。再次试飞时缓慢增加油门，留意是否出现振荡。
- 先在悬停推力附近整定。高推力下的振荡或推力非线性问题，可通过[推力曲线](#thrust-curve)补偿。
- 可以通过 [SDLOG_PROFILE](../advanced_config/parameter_reference.md#SDLOG_PROFILE) 启用高速率日志，评估角速度和姿态的跟踪表现。整定结束后可关闭该选项。

::: warning
整定期间务必关闭 [MC_AIRMODE](../advanced_config/parameter_reference.md#MC_AIRMODE)。
:::

### 角速度控制器 {#rate-controller}

角速度环位于控制系统最内层，由三个相互独立的 PID 控制器分别调节机体的横滚、俯仰和偏航角速度。它的表现影响所有飞行模式。例如，在[位置模式](../flight_modes_mc/position.md)下，角速度环整定不佳的飞机可能轻微抽动或振荡，无法平稳悬停。

#### 控制器的结构与形式 {#rate-controller-architecture-form}

PX4 用同一套混合结构实现数学上等价的[并联式](#parallel-form)和[标准式](#standard-form) PID。将下图的 **K** 设为 1 即得到并联式，将 **P** 设为 1 即得到标准式。增益为 1 的方框相当于一条直连线。

![角速度 PID 控制器的混合结构](../../assets/mc_pid_tuning/PID_algorithm_Mixed.png)

图中 `G(s)` 表示机体角速度的动态特性，`r` 是角速度设定值，`y` 是陀螺仪测得的机体角速度，`e` 是设定值与测量值之差，`u` 是 PID 控制器的输出。

::: info 微分项的位置
微分项 D 放在反馈通道中，避免设定值突然变化时出现[微分冲击（derivative kick）](https://brettbeauregard.com/blog/2011/04/improving-the-beginners-pid-derivative-kick/)。
:::

进一步阅读可参阅[不同 PID 控制器的差别](https://www.controleng.com/not-all-pid-controllers-are-the-same/)和[标准式与并联式 PID 的比较](<https://en.wikipedia.org/wiki/PID_controller#Standard_versus_parallel_(ideal)_form>)。

##### 并联式（Parallel Form） {#parallel-form}

并联式结构最简单，常见于教科书。控制器输出等于比例、积分和微分三项作用之和。

![并联式 PID 控制结构](../../assets/mc_pid_tuning/PID_algorithm_Parallel.png)

##### 标准式（Standard Form） {#standard-form}

标准式与并联式数学上等价。它的主要优点是可以单独调整整体增益 K，同时保留比例、积分和微分作用之间的相对关系。因此，整定新机型时，可以先借用尺寸和惯量相近机型的参数，再调整 K，使飞机具备良好的基本飞行能力。

![标准式 PID 控制结构](../../assets/mc_pid_tuning/PID_algorithm_Standard.png)

#### 角速度 PID 整定 {#rate-pid-tuning}

| 轴 | 比例 P | 积分 I | 微分 D | 总增益 K |
| --- | --- | --- | --- | --- |
| 横滚 | [MC_ROLLRATE_P](../advanced_config/parameter_reference.md#MC_ROLLRATE_P) | [MC_ROLLRATE_I](../advanced_config/parameter_reference.md#MC_ROLLRATE_I) | [MC_ROLLRATE_D](../advanced_config/parameter_reference.md#MC_ROLLRATE_D) | [MC_ROLLRATE_K](../advanced_config/parameter_reference.md#MC_ROLLRATE_K) |
| 俯仰 | [MC_PITCHRATE_P](../advanced_config/parameter_reference.md#MC_PITCHRATE_P) | [MC_PITCHRATE_I](../advanced_config/parameter_reference.md#MC_PITCHRATE_I) | [MC_PITCHRATE_D](../advanced_config/parameter_reference.md#MC_PITCHRATE_D) | [MC_PITCHRATE_K](../advanced_config/parameter_reference.md#MC_PITCHRATE_K) |
| 偏航 | [MC_YAWRATE_P](../advanced_config/parameter_reference.md#MC_YAWRATE_P) | [MC_YAWRATE_I](../advanced_config/parameter_reference.md#MC_YAWRATE_I) | [MC_YAWRATE_D](../advanced_config/parameter_reference.md#MC_YAWRATE_D) | [MC_YAWRATE_K](../advanced_config/parameter_reference.md#MC_YAWRATE_K) |

[特技模式](../flight_modes_mc/acro.md)便于单独测试角速度环，因而更适合这项工作，但对飞手的要求明显更高。[自稳模式](../flight_modes_mc/manual_stabilized.md)较容易操纵，代价是难以分辨观察到的现象来自姿态环还是角速度环。

::: warning 特技模式下的摇杆设置
如果使用特技模式，必须[关闭各轴摇杆的指数映射，并合理限制最大角速度](../flight_modes_mc/acro.md#stick-input-mapping)。英文指南给出的示例将 `MC_ACRO_EXPO`、`MC_ACRO_EXPO_Y`、`MC_ACRO_SUPEXPO`、`MC_ACRO_SUPEXPOY` 全部设为 `0`，将 `MC_ACRO_P_MAX` 和 `MC_ACRO_R_MAX` 设为 200°/s，`MC_ACRO_Y_MAX` 设为 100°/s。

v1.17 通用默认设置采用线性映射，[横滚](../advanced_config/parameter_reference.md#MC_ACRO_R_MAX)、[俯仰](../advanced_config/parameter_reference.md#MC_ACRO_P_MAX)和[偏航](../advanced_config/parameter_reference.md#MC_ACRO_Y_MAX)的最大角速度均为 100°/s。请区分示例值与默认值。
:::

若初次尝试起飞时振荡剧烈，甚至无法离地，先降低各轴 P、D 增益，直至能够起飞。如果飞机对遥控输入几乎没有反应，适当提高 P 增益。

两种模式下的整定顺序基本相同。先反复调整横滚和俯仰的 P、D，再调 I。横滚和俯仰可先用相同数值，调到基本合适后再分别观察响应。对称机架通常无须分开微调。偏航轴的整定方法相近，但 D 可以保持为零。

##### 比例增益 P 或 K {#proportional-gain-p-k}

比例增益用来减小跟踪误差，使响应更快。下文用 P 统称所选结构中的 P 或 K。应在不引起振荡的前提下尽量提高增益。

- P 过高会出现高频振荡。
- P 过低时，飞机对输入变化反应迟缓。特技模式下还可能逐渐倾斜，飞手需要不断修正才能保持水平。

##### 微分增益 D {#derivative-gain-d}

D 项为角速度环提供阻尼。只需将其提高到足以抑制超调的程度。D 过低时，阶跃输入后会出现超调。D 过高会放大噪声，导致电机抽动，甚至发热。

| 结构 | D 的典型取值 |
| --- | --- |
| 标准式，P = 1 | 从 4 英寸竞速机的约 0.01 到 500 级机架的约 0.04。适用于不同的 K。 |
| 并联式，K = 1 | 约 0.0004 至 0.005，具体取决于 P。 |

##### 积分增益 I {#integral-gain-i}

I 项累积过去的误差。实际角速度持续低于目标时，积分作用会不断增强。它在特技模式下尤其重要，但设置过高会引起缓慢振荡。

要判断 I 是否过低，可以在特技模式下让飞机向一侧倾斜约 45°，然后观察它能否保持该倾角。如果机体逐渐回摆，可以增大 I。日志中期望角速度与实测角速度长时间存在固定偏差，也是 I 偏低的迹象。

| 结构 | I 的典型取值 |
| --- | --- |
| 标准式，P = 1 | VTOL 约 0.5，500 级机架约 1，4 英寸竞速机约 8。适用于不同的 K。 |
| 并联式，K = 1 | P 约为 0.15 时，I 通常在 0.3 至 0.5 之间。俯仰轴往往比横滚轴稍高。 |

#### 测试方法 {#testing-procedure}

悬停时快速给出阶跃输入，观察机体能否立即跟随指令，且没有振荡或超调。以横滚为例，迅速把横滚杆推向一侧，再迅速回中。摇杆有回中弹簧，若直接松手，摇杆本身也可能来回摆动。整定良好的飞机甚至会跟随这些细小的输入变化。

::: info
在特技模式下，整定良好的飞机不会随意向一侧倾斜。即使不做修正，也能保持姿态数十秒。
:::

#### 用日志检查跟踪效果 {#logs}

下图分别是跟踪效果良好的横滚角速度和偏航角速度曲线。

![横滚角速度的设定值和实测值](../../assets/mc_pid_tuning/roll_rate_tracking.png)

![偏航角速度的设定值和实测值](../../assets/mc_pid_tuning/yaw_rate_tracking.png)

连续翻转会产生幅度很大的阶跃输入。下图中实际横滚角速度仍能跟上设定值，超调量很小。

![多次翻转时的横滚角速度跟踪](../../assets/mc_pid_tuning/roll_rate_tracking_flip.png)

### 姿态控制器 {#attitude-controller}

姿态控制器调节机体朝向，输出各轴的角速度设定值。它比角速度环容易整定，多数情况下可以保留默认值。在自稳模式下试飞，逐步增大 P。开始出现振荡或超调时，增益已经过高。还可以分别限制三个轴的最大角速度。

| 轴 | 姿态比例增益 | 最大角速度 |
| --- | --- | --- |
| 横滚 | [MC_ROLL_P](../advanced_config/parameter_reference.md#MC_ROLL_P) | [MC_ROLLRATE_MAX](../advanced_config/parameter_reference.md#MC_ROLLRATE_MAX) |
| 俯仰 | [MC_PITCH_P](../advanced_config/parameter_reference.md#MC_PITCH_P) | [MC_PITCHRATE_MAX](../advanced_config/parameter_reference.md#MC_PITCHRATE_MAX) |
| 偏航 | [MC_YAW_P](../advanced_config/parameter_reference.md#MC_YAW_P) | [MC_YAWRATE_MAX](../advanced_config/parameter_reference.md#MC_YAWRATE_MAX) |

### 推力曲线 {#thrust-curve}

上述步骤主要优化悬停油门附近的响应。如果接近满油门时开始振荡，可以通过 [THR_MDL_FAC](../advanced_config/parameter_reference.md#THR_MDL_FAC) 调整推力曲线。

::: info
修改推力曲线后，可能需要重新整定角速度控制器。
:::

默认情况下，模型把电机控制信号与预期静推力的关系视为线性。将 `THR_MDL_FAC` 设为 `1` 时采用二次曲线。介于 0 和 1 之间的值在两条曲线之间做线性插值。常用的整定值为 0.3 至 0.5。

若有[推力测试台](https://www.tytorobotics.com/pages/series-1580-1585)，或能用其他方法同时测量推力并记录电机指令，可以根据实测数据拟合函数。PX4 的 `actuator_output` 随电调而异，可以是 PWM、DShot 或 UAVCAN 指令。

[推力曲线计算示例 Notebook](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/docs/assets/config/mc/ThrustCurve.ipynb)演示了怎样利用推力与 PWM 数据求出模型系数。下图以 α 和 k 为参数，并以千克力（kgf）和微秒（μs）标注实际推力与 PWM 脉宽。将数据归一化到 0 至 1 后，α 等于 1，只需求 k。

![实测推力与 PWM 脉宽的曲线拟合](../../assets/mc_pid_tuning/thrust-curve-compensation.svg)

::: info
电池电压对 PWM 脉宽与静推力之间的关系影响很大。
:::

也可以将归一化的电机指令和推力绘成散点图，反复改变 `THR_MDL_FAC`，观察哪条模型曲线最贴近实测点。

![相对电机指令与相对推力的散点及拟合曲线](../../assets/mc_pid_tuning/relative_thrust_and_pwm_scatter.svg)

若实测数据覆盖整个量程，可分别对电机指令和推力使用下式归一化。其中最小值和最大值取自对应的整组数据。

<div class="formula">normalized_value = (raw_value − min) / (max − min)</div>

令 `rel_signal` 表示归一化电机指令，`rel_thrust` 表示归一化推力，二者都在 0 至 1 之间。令 k 等于 `THR_MDL_FAC`。在 0 至 1 之间等间隔选取指令值，按固件使用的下式作图。

<div class="formula">rel_thrust = k × rel_signal² + (1 − k) × rel_signal</div>

在上面的示例中，`THR_MDL_FAC` 取 0.7 时最接近实测点。没有推力测试台时，可以从 0.3 开始，每轮增加 0.1，观察不同油门下的响应。系数过高时容易在小油门下振荡，过低时容易在大油门下振荡。

<a id="airmode-mixer-saturation"></a>

### Airmode 与混控饱和 {#airmode}

控制系统给出横滚、俯仰、偏航三个轴的力矩指令和一个总推力指令。将这些指令转换为每台电机各自的推力指令，称为混控。

当总推力很小而横滚力矩很大时，某台电机的计算指令可能小于零。反过来，也可能有电机的指令超过 100%。这种情况称为混控饱和。普通单向电机无法产生负推力，可逆电机则是例外。对于下限饱和，PX4 有两种处理方式。

- **关闭 Airmode** 时，飞控减小横滚力矩指令，直至所有电机指令都不小于零。如果总推力指令为零，飞控将无法修正姿态。因此，这种方式需要保留一定的最小推力。
- **启用 Airmode** 时，飞控提高总推力，直至所有电机指令都不小于零。这样即使油门很低或已降至零，仍能跟踪姿态和角速度，通常可以改善操纵性能。

::: warning
启用 Airmode 会增加总推力。如果 P 增益过大导致剧烈振荡，即使油门已降至零，飞机也可能继续爬升。整定良好且工作正常的飞机通常不会出现这种情况。
:::

下图用两台电机说明横滚力矩的分配。左侧电机在原推力上加上紫色的横滚分量 `r`，右侧电机减去该分量。绿色表示实际分配的电机推力。启用 Airmode 时，总推力指令增加红色的补偿量 `b`。关闭时，飞控减小 `r`。

![Airmode 开启和关闭时对两台电机的推力分配](../../assets/mc_pid_tuning/MC_PID_tuning-Airmode.svg)

遇到上限饱和时，无论是否启用 Airmode，飞控都会降低总推力指令，确保每台电机的指令都不超过 100%。确认飞机飞行良好后，即可通过 [MC_AIRMODE](../advanced_config/parameter_reference.md#MC_AIRMODE) 启用这一功能。
