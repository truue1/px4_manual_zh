# 固定翼高度、空速与航迹控制整定

固定翼飞机执行任务或以高度模式、位置模式飞行时，需要用到本章介绍的上层控制器。PX4 用总能量控制系统（TECS）控制高度和空速，用非线性航迹跟随制导算法（NPFG）控制水平方向的航向和位置。

::: info
增益设置不当可能引起高度控制或航向控制失稳。整定 TECS 的飞行员应有能力在自稳模式下操纵飞机并完成着陆。
:::

::: tip
本章选取了整定时最重要的参数。完整说明见参数参考中的[固定翼性能（FW Performance）](../advanced_config/parameter_reference.md#fw-performance)和[固定翼 NPFG 控制](../advanced_config/parameter_reference.md#fw-npfg-control)。
:::

## 整定 TECS，控制高度和空速 {#tecs-tuning-altitude-and-airspeed}

TECS 协调油门和俯仰角设定值，使飞机同时跟踪目标高度和空速。有关算法原理和控制框图，参阅[控制器框图](../flight_stack/controller_diagrams.md)。开始之前，先按[固定翼 PID 整定指南](pid_tuning_guide_fixedwing.md)调好姿态控制器。

整定 TECS 的关键在于准确描述飞机的性能极限。下面的一系列试飞可以测得所需参数。大部分动作需要飞行员在[自稳模式](../flight_modes_fw/stabilized.md)下完成。

::: tip
最好由另一人在飞行员操纵飞机时读取并记录遥测数据。为提高精度，飞行结束后再用飞行日志核对记录值。
:::

### 第一步　测定平飞配平值 {#1st-trim-conditions}

切换到[自稳模式](../flight_modes_fw/stabilized.md)，用油门调节空速，用俯仰控制保持高度。飞机以选定的配平空速稳定平飞后，记录油门和俯仰角。

| 参数 | 填入的数值 |
| --- | --- |
| [FW_AIRSPD_TRIM](../advanced_config/parameter_reference.md#FW_AIRSPD_TRIM) | 本次平飞选定并保持的配平空速 |
| [FW_THR_TRIM](../advanced_config/parameter_reference.md#FW_THR_TRIM) | 保持该空速所需的油门 |
| [FW_PSP_OFF](../advanced_config/parameter_reference.md#FW_PSP_OFF) | 保持平飞所需的俯仰角 |

### 第二步　确定空速和油门限制 {#2nd-airspeed-throttle-limits}

在[自稳模式](../flight_modes_fw/stabilized.md)下逐渐增加油门，同时调整俯仰角保持平飞，直至达到飞机允许的最大空速。

- [FW_THR_MAX](../advanced_config/parameter_reference.md#FW_THR_MAX) 取平飞时达到最大允许空速所用的油门。
- [FW_THR_MIN](../advanced_config/parameter_reference.md#FW_THR_MIN) 取飞行中允许使用的最小油门。
- [FW_AIRSPD_MAX](../advanced_config/parameter_reference.md#FW_AIRSPD_MAX) 取油门为 `FW_THR_MAX` 时平飞达到的最大空速。

### 第三步　确定俯仰角、爬升率和下沉率限制 {#3rd-pitch-climb-rate-limits}

::: warning
[FW_T_CLMB_MAX](../advanced_config/parameter_reference.md#FW_T_CLMB_MAX)、[FW_T_SINK_MAX](../advanced_config/parameter_reference.md#FW_T_SINK_MAX) 和 [FW_T_SINK_MIN](../advanced_config/parameter_reference.md#FW_T_SINK_MIN) 描述飞机实际的性能极限。请按本节的方法测定，切勿将期望的爬升率或下沉率填入这三个参数。
:::

在自稳模式下分别完成以下三项测量。

**以配平空速爬升。** 将油门加到 `FW_THR_MAX`，缓慢增大俯仰角，直至空速降到 `FW_AIRSPD_TRIM`。

- [FW_P_LIM_MAX](../advanced_config/parameter_reference.md#FW_P_LIM_MAX) 取此时维持配平空速爬升所需的俯仰角。
- [FW_T_CLMB_MAX](../advanced_config/parameter_reference.md#FW_T_CLMB_MAX) 取此时测得的爬升率。

**以最大空速下降。** 将油门减到 `FW_THR_MIN`，缓慢减小俯仰角，直至空速达到 `FW_AIRSPD_MAX`。

- [FW_P_LIM_MIN](../advanced_config/parameter_reference.md#FW_P_LIM_MIN) 取此时以最小油门达到最大空速所需的俯仰角。
- [FW_T_SINK_MAX](../advanced_config/parameter_reference.md#FW_T_SINK_MAX) 取此时测得的下沉率。

**以配平空速下降。** 将油门减到 `FW_THR_MIN`，调整俯仰角，使飞机保持 `FW_AIRSPD_TRIM`。将测得的下沉率填入 [FW_T_SINK_MIN](../advanced_config/parameter_reference.md#FW_T_SINK_MIN)。

自动任务中改变高度时，飞机按 [FW_T_CLMB_R_SP](../advanced_config/parameter_reference.md#FW_T_CLMB_R_SP) 和 [FW_T_SINK_R_SP](../advanced_config/parameter_reference.md#FW_T_SINK_R_SP) 指定的目标速率爬升和下降。这两个参数也限制飞行员在[高度模式](../flight_modes_fw/altitude.md)和[位置模式](../flight_modes_fw/position.md)下能指令的最大爬升率和下沉率。

## 整定水平航迹控制器 {#fw-path-control-tuning-position}

完整参数见[固定翼 NPFG 控制](../advanced_config/parameter_reference.md#fw-npfg-control)。逐步缩短 [NPFG_PERIOD](../advanced_config/parameter_reference.md#NPFG_PERIOD)，直到飞机跟踪航迹时响应利落且不振荡。如果飞机横滚响应较慢，应适当延长周期。

::: info 译注
英文原文沿用了旧式 L1 前视距离的说法，给出 10～20 米的参考值。v1.17 的 `NPFG_PERIOD` 表示控制周期，单位为秒，通用默认值为 10 秒，参数范围为 1～100 秒。请勿按距离换算或填写。
:::
