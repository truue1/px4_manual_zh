# 特技模式（Acro）

{{mode-icons}}

特技模式适用于翻转、横滚和筋斗等动作。横滚、俯仰和偏航杆分别控制机体绕相应轴转动的角速度，油门指令直接送入控制分配模块。

**三轴操纵杆回中后，飞行器会停止转动，保持松杆瞬间的姿态。** 即使机体侧立或倒飞，也不会自动回平。飞行器还会沿原来的运动方向继续移动。

![多旋翼特技模式的遥控器和姿态示意图](../../assets/flight_modes/acrobatic_mc.png)

**译注**　原图中的方向箭头用于辨认杆位。右杆实际控制横滚和俯仰角速度，油门控制推力。飞行器的移动和升降方向还取决于当前姿态。

## 控制原理 {#technical-description}

本模式需要遥控器或操纵杆等手动输入设备。

- **横滚、俯仰、偏航**由飞控稳定各轴角速度。杆量决定该轴的目标角速度，回中时目标角速度为零。
- **油门**完全由飞手控制。遥控输入直接送入控制分配模块。

## 摇杆输入曲线 {#stick-input-mapping}

[角速度和曲线参数](#parameters)的默认值比较温和，有助于降低初次试飞或手动整定角速度控制器时意外翻转的可能性。实际做特技动作时，熟练飞手往往需要更快的响应。英文指南给出了下列示例设置。

| 控制轴 | 满杆角速度 | Expo 系数 | SuperExpo 系数 |
| --- | --- | --- | --- |
| 横滚 | [MC_ACRO_R_MAX](#MC_ACRO_R_MAX)　720°/s（2 圈/秒） | [MC_ACRO_EXPO](#MC_ACRO_EXPO)　0.69 | [MC_ACRO_SUPEXPO](#MC_ACRO_SUPEXPO)　0.69 |
| 俯仰 | [MC_ACRO_P_MAX](#MC_ACRO_P_MAX)　720°/s（2 圈/秒） | 同横滚 | 同横滚 |
| 偏航 | [MC_ACRO_Y_MAX](#MC_ACRO_Y_MAX)　540°/s（1.5 圈/秒） | [MC_ACRO_EXPO_Y](#MC_ACRO_EXPO_Y)　0.69 | [MC_ACRO_SUPEXPOY](#MC_ACRO_SUPEXPOY)　0.7 |

下图显示示例设置下的输入曲线。满杆附近可获得较高角速度，便于完成特技动作。中位附近灵敏度较低，便于小幅修正姿态。

![示例设置下的特技模式输入曲线](../../assets/flight_modes/acro_mc_input_curve_expo_superexpo_default.png)

[MC_ACRO_EXPO](#MC_ACRO_EXPO) 和 [MC_ACRO_SUPEXPO](#MC_ACRO_SUPEXPO) 共同决定横滚和俯仰的响应。[MC_ACRO_EXPO_Y](#MC_ACRO_EXPO_Y) 和 [MC_ACRO_SUPEXPOY](#MC_ACRO_SUPEXPOY) 控制偏航响应。Expo 在纯线性曲线和纯三次曲线之间调节，SuperExpo 进一步改变中位附近低灵敏度区域的宽度。

![纯线性输入曲线](../../assets/flight_modes/acro_mc_input_curve_expo_linear.png) ![纯三次输入曲线](../../assets/flight_modes/acro_mc_input_curve_expo_cubic.png)

::: info 摇杆位置与目标角速度的关系
<div class="formula">y = r · [f x³ + x(1 − f)] · (1 − g) / (1 − g |x|)</div>

`x` 为归一化杆量，`y` 为目标角速度，`r` 为该轴最大角速度。`f` 取 `MC_ACRO_EXPO` 或 `MC_ACRO_EXPO_Y`，`g` 取 `MC_ACRO_SUPEXPO` 或 `MC_ACRO_SUPEXPOY`。可在 [PX4 SuperExpo 计算器](https://www.desmos.com/calculator/yty5kgurmc)中观察参数变化对曲线的影响。
:::

## 参数 {#parameters}

| 参数 | 作用及默认值 |
| --- | --- |
| <a id="MC_ACRO_EXPO"></a>[MC_ACRO_EXPO](../advanced_config/parameter_reference.md#MC_ACRO_EXPO) | 横滚和俯仰的 Expo 系数。`0` 为纯线性，`1` 为纯三次曲线。默认 `0`。 |
| <a id="MC_ACRO_EXPO_Y"></a>[MC_ACRO_EXPO_Y](../advanced_config/parameter_reference.md#MC_ACRO_EXPO_Y) | 偏航的 Expo 系数。`0` 为纯线性，`1` 为纯三次曲线。默认 `0`。 |
| <a id="MC_ACRO_SUPEXPO"></a>[MC_ACRO_SUPEXPO](../advanced_config/parameter_reference.md#MC_ACRO_SUPEXPO) | 横滚和俯仰的 SuperExpo 系数，默认 `0`。设为 `0` 时只用 Expo 曲线，`0.7` 可适当增强弯曲程度，`0.95` 时曲线弯曲很大，接近满杆才有显著响应。 |
| <a id="MC_ACRO_SUPEXPOY"></a>[MC_ACRO_SUPEXPOY](../advanced_config/parameter_reference.md#MC_ACRO_SUPEXPOY) | 偏航的 SuperExpo 系数，默认 `0`。`0`、`0.7`、`0.95` 的作用与横滚、俯仰相同。 |
| <a id="MC_ACRO_P_MAX"></a>[MC_ACRO_P_MAX](../advanced_config/parameter_reference.md#MC_ACRO_P_MAX) | 最大俯仰角速度，默认 100°/s。 |
| <a id="MC_ACRO_R_MAX"></a>[MC_ACRO_R_MAX](../advanced_config/parameter_reference.md#MC_ACRO_R_MAX) | 最大横滚角速度，默认 100°/s。 |
| <a id="MC_ACRO_Y_MAX"></a>[MC_ACRO_Y_MAX](../advanced_config/parameter_reference.md#MC_ACRO_Y_MAX) | 最大偏航角速度，默认 100°/s。 |

**译注**　示例中的偏航角速度 540°/s 换算为每秒 1.5 圈，英文原文误写为 2 圈。`MC_ACRO_EXPO_Y` 的默认值按 v1.17 参数表核对为 `0`。示例中的 `0.69` 是调校值。
