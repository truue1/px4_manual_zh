# 固定翼角速度与姿态控制器手动整定

本章面向有经验的飞手。手动整定 PID 回路时，增益设置错误可能导致坠机。

::: info
多数用户建议先用[固定翼自动整定](../config/autotune_fw.md)。自动整定操作简单、耗时较短，适用于多数机架。自动整定不成功或确实需要精细调整时，再使用本章的方法。
:::

## 整定前的准备 {#preconditions}

- 先按[固定翼配平指南](trimming_guide_fixedwing.md)调好配平，再整定 PID。
- 增益设置不当可能使姿态控制失稳。负责整定的飞手必须能切到[全手动模式](../flight_modes_fw/manual.md)接管飞机并完成着陆。
- 增益过大时，舵机的快速动作可能使机架承受超过设计极限的载荷。增大增益时务必谨慎。
- 横滚和俯仰的整定顺序相同。俯仰对配平偏差更加敏感，因此要特别注意[配平](trimming_guide_fixedwing.md)和用于补偿偏差的积分增益。

## 测定飞机的基本性能 {#establishing-the-airframe-baseline}

如果有熟悉全手动飞行的飞手，可先通过一次手动试飞取得基本性能数据。这些量都会自动记入日志。若准备在飞行后直接整定，可以在现场另做记录，否则可在事后查阅日志。

| 试飞动作 | 记录内容与原文示例 |
| --- | --- |
| 选取合适空速做水平直线飞行 | 记录油门杆位置和空速。例如油门 70% 对应 `0.7`，空速 15 m/s。 |
| 保持足够空速，以最大油门爬升 10 至 30 秒 | 记录空速和高度变化。例如空速 12 m/s，30 秒爬升 100 m。 |
| 以合适空速收油门下降 10 至 30 秒 | 例如空速 18 m/s，30 秒下降 80 m。 |
| 横滚响应测试 | 横滚杆向右打满至右倾 60°，再向左打满至左倾 60°。 |
| 俯仰响应测试 | 快速抬头至 45°，随后快速低头至 45°。 |

这些记录可用于后续控制器整定。原文中的角度和动作只适用于能够安全完成相应机动的机架。

## 先整定横滚轴 {#tune-roll}

调试时先横滚、后俯仰。横滚轴设置不当通常先表现为机体摆动，俯仰轴设置不当则可能直接造成高度损失。

### 前馈增益 {#tuning-the-feedforward-gain}

先将 [FW_RR_I](../advanced_config/parameter_reference.md#FW_RR_I) 和 [FW_RR_P](../advanced_config/parameter_reference.md#FW_RR_P) 调到很低的值。英文指南以 `0.005` 为例，实际下限请查对应参数定义。

将 [FW_RR_FF](../advanced_config/parameter_reference.md#FW_RR_FF) 从 `0.4` 起调。原文的试调方法是每次加倍，直到横滚响应满意且能达到设定值，最后在该值基础上降低 20%。

### 角速度比例增益 {#tuning-the-rate-gain}

[FW_RR_P](../advanced_config/parameter_reference.md#FW_RR_P) 从 `0.06` 起调。原文建议每次加倍，一旦开始出现摆动或抽动，就将此时的增益减半。

### 用积分增益消除配平偏差 {#tuning-the-trim-offsets-with-the-integrator-gain}

[FW_RR_I](../advanced_config/parameter_reference.md#FW_RR_I) 从 `0.01` 起调，逐次加倍，直到横滚指令与实际响应之间没有持续偏差。通常需要通过日志确认。

## 再整定俯仰轴 {#tune-pitch}

俯仰轴可能需要较大的积分增益。开始前先确认俯仰偏置设置正确。

### 前馈增益 {#tuning-the-feedforward-gain-1}

先将 [FW_PR_I](../advanced_config/parameter_reference.md#FW_PR_I) 和 [FW_PR_P](../advanced_config/parameter_reference.md#FW_PR_P) 调至最小值。将 [FW_PR_FF](../advanced_config/parameter_reference.md#FW_PR_FF) 从 `0.4` 起调，每次加倍，直到俯仰响应满意且能达到设定值，最后降低 20%。

### 角速度比例增益 {#tuning-the-rate-gain-1}

[FW_PR_P](../advanced_config/parameter_reference.md#FW_PR_P) 从 `0.04` 起调，每次加倍，出现摆动或抽动后将增益减半。

### 用积分增益消除配平偏差 {#tuning-the-trim-offsets-with-the-integrator-gain-1}

[FW_PR_I](../advanced_config/parameter_reference.md#FW_PR_I) 从 `0.01` 起调，每次加倍，直到俯仰指令与实际响应之间没有持续偏差。通常也要通过日志确认。

## 调整姿态外环时间常数 {#adjusting-the-time-constant-of-the-outer-loop}

时间常数决定整体响应快慢。增大时间常数，动作会柔和一些。减小时间常数，响应会更迅速。常规固定翼通常无须修改默认设置。

| 参数 | 作用 | v1.17 通用默认值 |
| --- | --- | --- |
| [FW_P_TC](../advanced_config/parameter_reference.md#FW_P_TC) | 俯仰姿态环时间常数 | 0.4 秒 |
| [FW_R_TC](../advanced_config/parameter_reference.md#FW_R_TC) | 横滚姿态环时间常数 | 0.4 秒 |

::: info 译注
英文整定页把两个时间常数的默认值都写为 0.5 秒。表中采用 v1.17 参数参考所列的 0.4 秒。各机架预设仍可能覆盖通用默认值。
:::

## 其他整定参数 {#other-tuning-parameters}

本章列出了主要参数。其余设置见[参数参考](../advanced_config/parameter_reference.md)。
