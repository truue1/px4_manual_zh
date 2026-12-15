# 电池容量估算调校（电源设置）

本文介绍如何配置电源设置，使 PX4 能估算可用的电池容量。

::: info
本指南要求飞行器配备[电源模块（PM）](../power_module/index.md)或其他能够测量电池电压（以及可选的电流）的硬件。
:::

::: tip
对于能可靠报告剩余电量的[智能/MAVLink 电池](../smart_batteries/index.md)，无需进行此项调校。
:::

<a id="overview"></a>

## 概述

电池容量估算调校会根据测得的电压和电流（如果可用）估算剩余电池容量。这很重要，因为当飞行器电量即将耗尽、面临坠机风险时，PX4 可以采取措施；同时也能防止电池因过度放电而受损。

PX4 提供了多种估算电池容量的方法，效果逐步提升：

1. [基本电池设置](#basic_settings)（默认）：将原始测量电压与“空电”和“满电”电压范围进行比较。由于负载下的测量电压（及其对应容量）会波动，因此估算较粗略。
1. [带负载补偿的电压估算](#load_compensation)：抵消负载对容量计算的影响。
1. [结合电流积分的电压估算](#current_integration)：将经过负载补偿的可用容量电压估算值，与基于电流估算的已消耗电量融合。其容量估算效果可与智能电池相当。

后续方法建立在前面方法的基础上。应采用哪种方案，取决于飞行器的电源模块是否能够测量电流。

::: info
下文所说的电池校准参数均指电池 1：`BAT1_*`。其他电池使用 `BATx_*` 参数，其中 `x` 为电池编号。所有电池校准参数[列于此处](../advanced_config/parameter_reference.md#battery-calibration)。
:::

:::tip
除了按照本文配置 PX4，还应确认电调的低压截止功能已禁用，或截止电压设得低于预计的最低电压。这样可由 PX4 管理电池故障保护行为，避免在电池仍有电量（按你设置的“空电”阈值判断）时电调提前切断输出。
:::

:::tip
[电池化学体系概述](../power_systems/battery_chemistry.md)介绍了主要电池类型的差异及其对电池设置的影响。
:::

<a id="basic_settings"></a>

## 基本电池设置（默认）

基本电池设置会使 PX4 使用默认的容量估算方法。此方法将测量到的原始电池电压与单节电芯“空电”和“满电”电压范围进行比较，并按串联电芯数量缩放。

::: info
由于负载会引起测量电压变化，估算电量也会随之波动，因此这种方法的估算精度相对较低。
:::

配置电池 1 的基本设置：

1. 启动 QGroundControl 并连接飞行器。
1. 选择侧栏中的 **“Q”图标 > Vehicle Setup（飞行器设置）> Power（电源）**，打开电源设置页面。

页面会显示电池的基本特性设置。下面分别说明各字段应如何设置。

![QGC 电源设置](../../assets/qgc/setup/power/qgc_setup_power_px4.png)

::: info
撰写本文时，QGroundControl 在此页面中只能设置电池 1 的值。如果飞行器配有多块电池，则需按照下文说明，直接为电池 2（`BAT2_*`）[设置参数](../advanced_config/parameters.md)。
:::

### 串联电芯数

此项设置电池中串联的电芯数量。电池上通常会以数字加“S”标明，例如“3S”或“5S”。

::: info
单个原电池电芯的电压取决于[电池的化学特性](../power_systems/battery_chemistry.md)。锂聚合物（LiPo）电池和锂离子（LiIon）电池的电芯**标称**电压均为 3.7 V。为获得更高电压（从而更高效地为飞行器供电），可以将多个电芯**串联**。因此，电池端电压是单节电芯电压的整数倍。
:::

如果没有标明电芯数量，可以用电池电压除以单节电芯标称电压来计算。下表列出这两种电池的电压与电芯数量关系：

| 电芯数 | LiPo (V) | LiIon (V) |
| ----- | -------- | --------- |
| 1S    | 3.7      | 3.7       |
| 2S    | 7.4      | 7.4       |
| 3S    | 11.1     | 11.1      |
| 4S    | 14.8     | 14.8      |
| 5S    | 18.5     | 18.5      |
| 6S    | 22.2     | 22.2      |

::: info
此设置对应参数：[BAT1_N_CELLS](../advanced_config/parameter_reference.md#BAT1_N_CELLS) 和 [BAT2_N_CELLS](../advanced_config/parameter_reference.md#BAT2_N_CELLS)。
:::

### 满电电压（每节）

此项设置每节电芯的**标称**最高电压（达到该电压时即视为“满电”）。

设置值应略低于电池单节电芯的标称最高电压，但不能过低，否则飞行几分钟后估算容量仍可能显示为 100%。

建议值：

- **LiPo：**4.05 V（QGroundControl 默认值）
- **LiIon：**4.05 V

::: info
电池充满后，电压可能会随时间略有下降。将阈值设置为略低于最高电压，可补偿这种下降。
:::

::: info
此设置对应参数：[BAT1_V_CHARGED](../advanced_config/parameter_reference.md#BAT1_V_CHARGED) 和 [BAT2_V_CHARGED](../advanced_config/parameter_reference.md#BAT2_V_CHARGED)。
:::

### 空电电压（每节）

此项设置每节电芯的标称最低安全电压（低于此电压使用电池可能导致损坏）。

::: info
电池并不存在一个适用于所有情况的“空电”电压。设置过低，可能因过度放电损坏电池，和/或导致飞行器坠毁；设置过高，则可能不必要地缩短飞行时间。
:::

每节电芯最低电压的经验参考值：

| 电压等级                                         | LiPo (V) | LiIon (V) |
| ------------------------------------------------ | -------- | --------- |
| 保守值（无负载时的电压）                         | 3.7      | 3         |
| “实际”最低值（带负载/飞行时的电压）              | 3.5      | 2.7       |
| 会损坏电池的电压（带负载时）                     | 3.0      | 2.5       |

:::tip
如果电压低于保守范围，应尽早给电池充电；这样有助于延长电池寿命，并减缓容量衰减。
:::

::: info
此设置对应参数：[BAT1_V_EMPTY](../advanced_config/parameter_reference.md#BAT1_V_EMPTY) 和 [BAT2_V_EMPTY](../advanced_config/parameter_reference.md#BAT2_V_EMPTY)。
:::

### 分压比

如果飞行器通过电源模块和飞控的 ADC 测量电压，则应对每个电源模块校准一次测量值。校准时用万用表测量电池实际电压，并与电源模块给出的数值比较，据此计算“分压比”。随后可用该值缩放电源模块的测量结果，使其符合实际电压。

最简单的校准方法是使用 _QGroundControl_，并按照 [Setup > Power Setup（设置 > 电源设置）](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/power.html)（QGroundControl 用户指南）中的分步说明操作。

::: info
此设置对应参数：[BAT1_V_DIV](../advanced_config/parameter_reference.md#BAT1_V_DIV) 和 [BAT2_V_DIV](../advanced_config/parameter_reference.md#BAT2_V_DIV)。
:::

### 每伏安培数 {#current_divider}

:::tip
如果电源模块不提供电流测量值，则无需执行此项校准。
:::

如果电源模块提供电流测量值，默认情况下该值会用于[负载补偿](#load_compensation)和[电流积分](#current_integration)。必须校准“每伏安培数”分压参数，才能确保电流测量准确。

最简单的分压参数校准方法是使用 _QGroundControl_，并按照 [Setup > Power Setup（设置 > 电源设置）](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/power.html)（QGroundControl 用户指南）中的分步说明操作。

::: info
此设置对应参数：[BAT1_A_PER_V](../advanced_config/parameter_reference.md#BAT1_A_PER_V) 和 [BAT2_A_PER_V](../advanced_config/parameter_reference.md#BAT2_A_PER_V)。
:::

<a id="load_compensation"></a>

## 带负载补偿的电压估算

电流流过电池时，电池内阻会造成压降，使电池测得的输出电压低于开路（无负载）电压。使用[基本配置](#basic_settings)时，PX4 会根据测得的输出电压估算可用容量；因此，飞行器上下运动或以其他方式改变电池负载时，电量显示会出现波动。

**负载补偿**使用测得或估算的内阻值来修正负载变化带来的影响，显著减少飞行期间容量估算的波动。若使用能测量电流的电源模块，此功能默认启用。

要使用负载补偿，首先完成[基本配置](#basic_settings)。由于估算将使用补偿后的电压，因此[空电电压](../advanced_config/parameter_reference.md#BAT1_V_EMPTY)（`BATn_V_EMPTY`，其中 `n` 为电池编号）应设得比不补偿时更高；通常略低于电池使用后静置时的预期单节电压即可。

之后还需在基本设置页面校准[每伏安培数分压参数](#current_divider)，以确保电流测量可靠。

默认情况下，PX4 会根据电池内阻的**实时估算值**进行基于电流的负载补偿（[BAT1_R_INTERNAL=-1](../advanced_config/parameter_reference.md#BAT1_R_INTERNAL) 时启用实时估算）。实时估算可适应飞行中温度变化导致的内阻变化，也能随电池老化逐步调整。

也可以测量电池内阻，并在 [BAT1_R_INTERNAL](../advanced_config/parameter_reference.md#BAT1_R_INTERNAL) 中[手动设置](../advanced_config/parameters.md)。该参数为正数时，系统使用指定的内阻值而不使用估算值；设为 `0` 则完全禁用负载补偿。

:::info
部分 LiPo 充电器可以测量电池内阻。LiPo 电池的典型内阻约为每节 5 mΩ，但具体值会随放电电流倍率、电芯使用年限和健康状况变化。
:::

<a id="current_integration"></a>

## 融合电流积分的电压估算

这是测量电池相对消耗量最准确的方法。如果设置正确，并且每次启动时都使用状态良好且充满电的电池，估算质量可与智能电池相当（理论上还可准确估算剩余飞行时间）。

此方法将基于电压的可用容量估算，与基于电流的已消耗电量估算进行**融合**，据此计算剩余电池容量。它要求硬件能够准确测量电流。

启用此功能：

1. 首先使用[负载补偿](#load_compensation)，设置准确的电压估算。

   :::tip
   其中包括校准[每伏安培数分压](#current_divider)设置。
   :::

2. 将参数 [BAT1_CAPACITY](../advanced_config/parameter_reference.md#BAT1_CAPACITY) 设为电池标称容量（通常印在电池标签上）的约 90%。

   ::: info
   不要将此值设得过高，否则可能导致估算不准确，或估算容量突然下降。
   :::

---

**补充说明**

PX4 会对测得的电流随时间进行数学积分，得出已消耗电量的估算值（这种方法能非常准确地估算能量消耗）。

系统启动时，PX4 首先通过电压估算初始电池电量，然后将此估算值与电流积分结果融合，得到更准确的综合估算值。融合结果中两种估算值各自所占的比重取决于电池状态：电池越接近耗尽，融合结果中电压估算所占的比重越大。这样可避免电池过度放电，例如参数设置的容量不正确或初始电量值有误时。

如果每次启动时都使用状态良好且充满电的电池，此方法与智能电池所采用的方式类似。

::: info
电流积分不能单独使用（即不能脱离电压估算），因为它无法确定**初始**容量。电压估算可用于估算初始容量，并持续反馈潜在误差，例如电池故障，或不同估算方法得出的容量不一致。
:::
