# 无空速传感器飞行的试验与限制

<Badge type="warning" text="试验性功能" />

::: warning
VTOL 在没有空速传感器的情况下飞行仍属试验性功能，只应由经验丰富的飞行员尝试。建议使用空速传感器。
:::

固定翼飞机用[空速传感器](../sensor/airspeed.md)测量飞机相对空气的速度。有风时，空速与地速可能相差很大。每架飞机都有失速空速，低于这一速度就可能失速。在天气平稳、飞行速度设置留有充足失速裕度的条件下，VTOL 可以尝试不依赖空速传感器飞行。

本章介绍如何配置 VTOL，使飞行控制不依赖空速传感器。

::: info
除转换整定和 Quad-chute 失效保护等 VTOL 专用功能外，大部分设置可能也适用于普通固定翼飞机，但英文指南尚未在这类飞机上验证。
:::

## 准备参考飞行 {#preparation}

首先确定安全的油门水平和完成前转换所需的时间。可以使用装有空速传感器的飞机进行一次参考飞行，也可以手动操纵飞机取得参考数据。两种方法都应选择风很小的天气。

参考飞行所选的速度应当足以应对较大的风。飞行过程要包含以下四项，以便从日志中比较不同飞行状态下的油门需求。

1. 成功完成一次前转换。
2. 保持直线平飞。
3. 完成一次大坡度急转弯。
4. 快速爬升到较高的高度。

## 检查飞行日志 {#examining-the-log}

下载参考飞行日志，用 [FlightPlot](../log/flight_log_analysis.md#flightplot) 或其他日志分析工具绘制以下曲线。

| 物理量 | 英文原文采用的字段或表达式 |
| --- | --- |
| 高度 | `GPOS.Alt` |
| 推力指令 | `ATC1.Thrust` |
| 水平地速 | `sqrt(GPS.VelN^2 + GPS.VelE^2)` |
| 俯仰角 | `ATT.Pitch` |
| 横滚角 | `AT.Roll` |

::: info 译注
表中保留了原文所用的旧版日志字段名。分析当前日志时，请按所用记录格式和工具核对字段、单位及表达式语法。
:::

先找出平飞、爬升和转弯的时间段。平飞时俯仰角和横滚角都很小，爬升时高度持续增加，转弯时横滚角较大。比较这三段的推力指令，取转弯或爬升时出现的最高值作为初始巡航油门的依据。后续若要降低巡航速度，可将平飞时的油门作为下限参考。

记录完成前转换所用的时间，作为设置最短前转换时间的依据。原文建议为此预留约 30% 的安全余量。另记下巡航时的地速，首次不使用空速反馈飞行后，需用它来核对和调整油门。

## 设置参数 {#setting-the-parameters}

**空速传感器与控制反馈。** 如果飞机未装空速传感器，将 [SYS_HAS_NUM_ASPD](../advanced_config/parameter_reference.md#SYS_HAS_NUM_ASPD) 设为 `0`，飞行前检查就不再要求检测到空速传感器。

若传感器仍装在飞机上，但希望试验不使用空速反馈时的行为，可将 [FW_USE_AIRSPD](../advanced_config/parameter_reference.md#FW_USE_AIRSPD) 设为 `False`（`0`）。这样仍可读取实测空速，用来检查距离失速空速还有多少裕度。

**配平油门。** 根据参考飞行日志设置 [FW_THR_TRIM](../advanced_config/parameter_reference.md#FW_THR_TRIM)。日志中 `0.65` 的归一化推力相当于 65% 油门。原文建议首次试飞时另留约 10% 的油门余量。

::: warning 数值单位
原文的 QGroundControl 示例界面按百分数显示，因此填 `65`。v1.17 参数表中 `FW_THR_TRIM` 的原始取值范围为 0～1。若输入框显示归一化值，65% 应填 `0.65`。输入前务必核对界面单位。
:::

**转换时间。** 根据参考飞行测得的秒数设置 [VT_TRANS_MIN_TM](../advanced_config/parameter_reference.md#VT_TRANS_MIN_TM)，并考虑约 30% 的时间余量。没有有效空速反馈时，还需按[开环前转换时间](vtol_quad_configuration.md#openloop-transition-time)核对 [VT_F_TR_OL_TM](../advanced_config/parameter_reference.md#VT_F_TR_OL_TM)。

::: info 译注
英文原文用 `+- 30%` 和 `+- 10%` 表示留余量，未明确油门按相对比例还是按百分点调整。两处数字均为原文试验建议，请结合实测数据和机型限制判断。原文在准备和设置两处提到的 30% 指同一项时间余量，只计一次。
:::

### 建议考虑的可选设置 {#optional-recommended-parameters}

由于存在失速风险，建议通过 [VT_FW_MIN_ALT](../advanced_config/parameter_reference.md#VT_FW_MIN_ALT) 设置固定翼飞行最低高度，作为触发 Quad-chute 的条件。英文示例取 15 米或 20 米，希望给飞机切回多旋翼后留出恢复的时间。

::: warning 高度基准与处置动作
`VT_FW_MIN_ALT` 使用相对于本地坐标原点的高度，通用默认值为 0 米。它不能直接反映起伏地形上的实际离地高度。低于设定阈值触发保护后，飞机立即转回多旋翼，随后按 [COM_QC_ACT](../advanced_config/parameter_reference.md#COM_QC_ACT) 执行仅告警、[返航](../flight_modes_vtol/return.md)、着陆或保持。原文所述的自动返航只对应其中一种设置。
:::

英文指南试验时使用的是默认启用的 EKF2 位置估计器。详见[切换状态估计器](../advanced/switching_state_estimators.md#how-to-enable-different-estimators)和 [EKF2_EN](../advanced_config/parameter_reference.md#EKF2_EN)。

## 首次不使用空速反馈飞行 {#first-flight-without-airspeed-sensor}

上述取值适用于有位置控制的飞行，例如[固定翼保持模式](../flight_modes_fw/hold.md)或 [VTOL 任务模式](../flight_modes_vtol/mission.md)。建议在安全高度规划一次短任务。原文示例将任务高度设在 Quad-chute 触发阈值以上约 10 米。

和参考飞行一样，首次试飞也应选择风很小的天气。

- 全程尽量保持同一高度。
- 为航点留足间距，航线应避免急转弯。
- 缩小任务范围，确保全程能目视飞机，必要时可以手动接管。
- 若空速很高，考虑切换到高度模式，由飞行员手动发起后转换。

任务顺利完成后，检查飞行日志，将相应航段与参考飞行逐一比较。

- 地速应明显高于参考飞行的地速。
- 高度不应明显低于参考飞行时的高度。
- 俯仰角不应持续偏离参考飞行的数值。

三项条件都满足后，才可以逐次小幅减小巡航油门，直至在相近的风况下，巡航地速与参考飞行相当。

## 参数速查 {#parameter-overview}

下表汇总英文指南的试验设置。油门、转换时间和高度均为示例，不是所有机型都适用的默认值。

| 参数 | 原文中的设置或示例 |
| --- | --- |
| [FW_USE_AIRSPD](../advanced_config/parameter_reference.md#FW_USE_AIRSPD) | `0`，控制时不使用实测空速 |
| [SYS_HAS_NUM_ASPD](../advanced_config/parameter_reference.md#SYS_HAS_NUM_ASPD) | 未安装传感器时为 `0` |
| [EKF2_EN](../advanced_config/parameter_reference.md#EKF2_EN)、[ATT_EN](../advanced_config/parameter_reference.md#ATT_EN)、[LPE_EN](../advanced_config/parameter_reference.md#LPE_EN) | 分别为 `1`、`0`、`0` |
| [FW_THR_TRIM](../advanced_config/parameter_reference.md#FW_THR_TRIM) | 由试飞确定，例如 70%（归一化值 `0.70`） |
| [VT_TRANS_MIN_TM](../advanced_config/parameter_reference.md#VT_TRANS_MIN_TM) | 由试飞确定，例如 10 秒 |
| [VT_FW_MIN_ALT](../advanced_config/parameter_reference.md#VT_FW_MIN_ALT) | 示例为相对本地原点 15 米 |
