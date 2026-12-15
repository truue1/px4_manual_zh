# TECS 进阶整定与重量、空气密度补偿

[TECS 基础整定](position_tuning_guide_fixedwing.md#tecs-tuning-altitude-and-airspeed)确定了高度和空速控制器所需的关键性能限制。虽然这些参数是常数，飞机的实际性能却会随飞行条件变化。如果起飞重量和空气密度与整定时相差很大，忽略这些变化往往会使高度和空速跟踪精度下降。

::: warning
进行本章所述的补偿之前，必须先完成 [TECS 基础整定](position_tuning_guide_fixedwing.md#tecs-tuning-altitude-and-airspeed)。
:::

本章先说明如何设置[重量补偿](#vehicle-weight-compensation)和[空气密度补偿](#air-density-compensation)，再介绍 PX4 所用的[补偿算法](#weight-and-density-compensation-algorithms)。

## 飞机重量补偿 {#vehicle-weight-compensation}

分别称量基础整定时和本次飞行时的整机质量，以千克（kg）为单位填入以下两个参数。PX4 据此修正最大爬升率、最小下沉率和相关空速限制。

- [WEIGHT_BASE](../advanced_config/parameter_reference.md#WEIGHT_BASE) 为进行 [TECS 基础整定](position_tuning_guide_fixedwing.md#tecs-tuning-altitude-and-airspeed)时的整机质量。
- [WEIGHT_GROSS](../advanced_config/parameter_reference.md#WEIGHT_GROSS) 为当前实际飞行配置下的整机质量。例如，换用更大的电池或加装整定时没有的载荷后，应重新称量。

只有两个值都大于零才会启用补偿。两者相等时，性能参数保持不变。下文用质量比 `r` 表示 `WEIGHT_GROSS / WEIGHT_BASE`。v1.17 将计算所得的比值限制在 0.5～2 之间，未启用补偿时取 1。

## 空气密度补偿 {#air-density-compensation}

### 指定实用升限 {#specify-a-service-ceiling}

在标准大气条件下，飞机质量等于 [WEIGHT_BASE](../advanced_config/parameter_reference.md#WEIGHT_BASE)，油门开到最大，最大爬升率降至 0.5 m/s 时的海拔高度就是 PX4 所用的实用升限。用 [FW_SERVICE_CEIL](../advanced_config/parameter_reference.md#FW_SERVICE_CEIL) 指定这一高度。该参数默认禁用，此时最大爬升率不随空气密度修正。

实用升限需要通过试验确定。取值宜保守，宁可略低，也不要高估飞机性能。

### 校正最小下沉率 {#apply-density-correction-to-minimum-sink-rate}

如果整定时的环境与标准海平面条件不同，需要先把最小下沉率的实测值换算到标准海平面，再填入 [FW_T_SINK_MIN](../advanced_config/parameter_reference.md#FW_T_SINK_MIN)。将实测值乘以下式中的校正因子 P。式中 ρ<sub>t</sub> 为整定时的空气密度，ρ<sub>0</sub> 为标准海平面空气密度。

<div class="formula">P = √(ρ<sub>t</sub> / ρ<sub>0</sub>)</div>

原理见[空气密度对最小下沉率的影响](#effect-of-density-on-minimum-sink-rate)。

### 校正配平油门 {#apply-density-correction-to-trim-throttle}

如果基础整定时的环境与标准海平面条件不同，也要将实测配平油门乘以 P = √(ρ<sub>t</sub> / ρ<sub>0</sub>)，再填入 [FW_THR_TRIM](../advanced_config/parameter_reference.md#FW_THR_TRIM)。飞行中使用这一参数时的换算见[空气密度对配平油门的影响](#effect-of-density-on-trim-throttle)。

## 重量和空气密度补偿算法 {#weight-and-density-compensation-algorithms}

以下内容解释 PX4 如何修正性能参数，供希望了解原理或修改算法的开发者参考。

### 符号约定 {#notation}

变量上方的帽号表示标定值。例如，X̂ 表示在标准大气、海平面、飞机质量等于 [WEIGHT_BASE](../advanced_config/parameter_reference.md#WEIGHT_BASE) 时测得的 X。最大爬升率的标定值就是飞机在这些条件下能达到的最大爬升率。下文以 V 表示真空速，m 表示飞机质量，g 表示重力加速度，ρ 表示当前空气密度，S 表示机翼参考面积。

### 重量对最大爬升率的影响 {#effect-of-weight-on-maximum-climb-rate}

由飞机的稳态运动方程可得，最大爬升率等于剩余功率除以飞机重量。设推力为 T，阻力为 D，则有

<div class="formula">ḣ<sub>max</sub> = V (T − D) / (mg)</div>

在其余条件相同时，最大爬升率与质量成反比。因此，PX4 将 [FW_T_CLMB_MAX](../advanced_config/parameter_reference.md#FW_T_CLMB_MAX) 经空气密度修正后的值除以质量比 r。

### 重量对最小下沉率的影响 {#effect-of-weight-on-minimum-sink-rate}

最小下沉率可以写成

<div class="formula">ḣ<sub>min</sub> = √(2mg / (ρ S)) · f(C<sub>L</sub>, C<sub>D</sub>)</div>

其中，函数 f 取决于飞机的气动极曲线，C<sub>L</sub> 和 C<sub>D</sub> 分别为升力系数和阻力系数。可见，重量变化时，[FW_T_SINK_MIN](../advanced_config/parameter_reference.md#FW_T_SINK_MIN) 对应的最小下沉率按 √r 缩放。

### 重量对空速限制的影响 {#effect-of-weight-on-airspeed-limits}

稳态平飞时，机翼产生的升力与飞机重量相等。由升力公式解出空速，可得

<div class="formula">L = mg = ½ ρ V² S C<sub>L</sub></div>
<div class="formula">V = √(2mg / (ρ S C<sub>L</sub>))</div>

通常希望飞机保持相同的迎角。此时升力系数近似不变，所需空速与质量的平方根成正比。因此，PX4 按 √r 修正[最小空速](../advanced_config/parameter_reference.md#FW_AIRSPD_MIN)、[失速空速](../advanced_config/parameter_reference.md#FW_AIRSPD_STALL)和[配平空速](../advanced_config/parameter_reference.md#FW_AIRSPD_TRIM)。

::: info 译注
英文原文在解出 V 时将分母中的升力系数误写成了阻力系数 C<sub>D</sub>。此处已按上一行的升力公式改为 C<sub>L</sub>。
:::

### 空气密度对最大爬升率的影响 {#effect-of-density-on-maximum-climb-rate}

最大爬升率的标定值由 [FW_T_CLMB_MAX](../advanced_config/parameter_reference.md#FW_T_CLMB_MAX) 给出。由 ḣ<sub>max</sub> = V (T − D) / (mg) 可知，空气密度会通过真空速、推力和阻力共同影响爬升性能，分别建立精确模型并不容易。根据相关文献和飞行经验，可以近似认为螺旋桨飞机的最大爬升率随空气密度的降低而线性减小。

航空领域通常用实用升限处仍能达到的爬升率来确定这条直线的斜率，省去单独辨识系数的步骤。

::: info 译注
原文给出的表达式含有 ρ<sub>0</sub> / ρ，与上述变化趋势及 [v1.17.0 性能模型](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/lib/fw_performance_model/PerformanceModel.cpp)不符。启用实用升限后，固件按空气密度在两个标定点之间线性插值。海平面处取 `FW_T_CLMB_MAX`，实用升限处取 0.5 m/s。结果先限制在这两个值之间，再除以质量比 r。
:::

### 空气密度对最小下沉率的影响 {#effect-of-density-on-minimum-sink-rate}

由前述下沉率公式可知，最小下沉率与空气密度的平方根成反比。将质量和密度的影响合并后，飞行中的最小下沉率为

<div class="formula">ḣ<sub>min</sub> = FW_T_SINK_MIN × √(r · ρ<sub>0</sub> / ρ)</div>

这里的 [FW_T_SINK_MIN](../advanced_config/parameter_reference.md#FW_T_SINK_MIN) 应已换算到标准海平面条件。

### 空气密度对配平油门的影响 {#effect-of-density-on-trim-throttle}

::: info 译注
英文原文尚未给出本节推导。根据 [v1.17.0 源码](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/lib/fw_performance_model/PerformanceModel.cpp)，飞行中，PX4 先根据目标校准空速求出标准海平面条件下的配平油门，再乘以 √(ρ<sub>0</sub> / ρ)，最后将结果限制在允许的油门范围内。此处的换算方向与整定时把实测值折算到标准海平面恰好相反。
:::
