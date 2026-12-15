# 四旋翼复合翼的配置与转换整定

本章介绍[通用标准复合翼（Generic Standard VTOL）](../airframes/airframe_reference.md#vtol_standard_vtol_generic_standard_vtol)的配置。这类飞机也称为 QuadPlane，在固定翼飞机的基础上加装了四个用于垂直起降的旋翼电机。各机型的装配记录见 [VTOL 构型、装配与飞行](../frames_vtol/index.md)。

## 固件和基础设置 {#firmware-basic-settings}

1. 启动 QGroundControl。
2. 刷入所用版本的发布固件，或由 PX4 `main` 分支构建的开发版固件。
3. 在[机架设置](../config/airframe.md)中选择相应的 VTOL 机架。如果列表中没有实机型号，选择 [Generic Standard VTOL](../airframes/airframe_reference.md#vtol_standard_vtol_generic_standard_vtol)。

### 飞行状态转换开关 {#flight-transition-mode-switch}

给遥控器上的一个开关分配转换功能，用它在多旋翼和固定翼两种状态之间切换。开关处于关闭位置（OFF）时，飞机按多旋翼方式飞行。

::: info
PX4 支持在没有遥控器的情况下飞行。配置和整定新机架时，必须备有遥控器。
:::

在[飞行模式配置](../config/flight_mode.md)中，可以[为遥控器开关分配飞行模式和其他功能](../config/flight_mode.md#what-flight-modes-and-switches-should-i-set)。也可以通过参数 [RC_MAP_TRANS_SW](../advanced_config/parameter_reference.md#RC_MAP_TRANS_SW) 指定转换开关。

### 分别整定多旋翼和固定翼控制器 {#multirotor-fixed-wing-tuning}

首次尝试前转换之前，务必先调好多旋翼控制器。转换过程中一旦出现问题，就要切回多旋翼状态。那时飞机可能已有相当高的前飞速度，多旋翼控制不稳定会使接管变得危险。

如果有跑道且整机重量允许，最好也提前完成固定翼整定。否则，只能在首次转入固定翼飞行后开始整定。遇到异常时，要有准备也有能力切回多旋翼状态。

具体步骤见[多旋翼配置与整定](../config_mc/index.md)、[固定翼配置与整定](../config_fw/index.md)和 [VTOL 自动整定](../config/autotune_vtol.md)。

## 转换阶段的整定 {#transition-tuning}

除了垂直起降用的多旋翼状态和向前巡航用的固定翼状态，还需要单独整定两者之间的转换过程。能否安全进入固定翼飞行，取决于转换阶段的设置。例如，转换结束时空速过低，飞机就可能失速。

### 前转换油门 {#transition-throttle}

[VT_F_TRANS_THR](../advanced_config/parameter_reference.md#VT_F_TRANS_THR) 指定前转换期间推进电机的目标油门，后推式和前拉式布局都使用这一参数。

油门要足以使飞机达到转换空速。装有空速传感器时，提高该值可缩短前转换过程。首次尝试前转换时，原文建议在允许的范围内取偏高的值，避免因推力不足而无法完成转换。

### 推进电机的油门上升速率 {#forward-transition-pusher-puller-slew-rate}

从多旋翼转入固定翼称为前转换。[VT_PSHER_SLEW](../advanced_config/parameter_reference.md#VT_PSHER_SLEW) 限制推进电机的油门向 `VT_F_TRANS_THR` 上升的速率。到达目标油门后，控制器会保持这一油门，等待空速达到转换条件。

设为 `0` 会取消速率限制，立即输出目标油门。默认值为 `0.33`，从零加到满油门约需 3 秒。如果希望加速过程更平缓，可以减小这个正值。

::: info 译注
原文将此参数描述为所需秒数。v1.17 参数表给出的单位是 1/s，即每秒允许增加的归一化油门量。实际用时取决于起始油门和目标油门之差。
:::

### 开始混合控制的空速 {#blending-airspeed}

[VT_ARSP_BLEND](../advanced_config/parameter_reference.md#VT_ARSP_BLEND) 指定开始混合控制的空速。默认情况下，随着空速接近转换空速，多旋翼姿态控制的权重逐渐降低，固定翼控制的权重相应增大，直到完成转换。

::: info 译注
英文指南和参数表称设为 `0` 可禁用混合，在完成转换前始终由多旋翼控制器全权控制。但 [v1.17.0 标准复合翼实现](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/modules/vtol_att_control/standard.cpp)中，即使阈值为零，经过最短转换时间且空速有效并大于零时，仍可能进入混合计算。不要依赖零值来保证全程保持多旋翼控制。
:::

### 完成前转换的空速 {#transition-airspeed}

有有效空速反馈时，经过[最短前转换时间](../advanced_config/parameter_reference.md#VT_TRANS_MIN_TM)且空速达到 [VT_ARSP_TRANS](../advanced_config/parameter_reference.md#VT_ARSP_TRANS) 对应的阈值后，飞机进入固定翼状态。务必正确校准空速传感器。核对 [FW_AIRSPD_MIN](../advanced_config/parameter_reference.md#FW_AIRSPD_MIN) 和飞机的实际失速空速，选择转换空速时要留足失速裕度。飞控不会替你核实这项裕度。

### 开环前转换时间 {#openloop-transition-time}

没有可用的空速反馈时，例如未装空速传感器，PX4 按 [VT_F_TR_OL_TM](../advanced_config/parameter_reference.md#VT_F_TR_OL_TM) 确定开环前转换时长，单位为秒。应留出足够时间让飞机达到安全的固定翼飞行空速，例如超过 [VT_ARSP_TRANS](../advanced_config/parameter_reference.md#VT_ARSP_TRANS) 指定的空速。

### 前转换超时 {#transition-timeout}

[VT_TRANS_TIMEOUT](../advanced_config/parameter_reference.md#VT_TRANS_TIMEOUT) 给出前转换的最长允许时间。到时仍未达到转换空速，飞控就会中止转换并触发 [Quad-chute 失效保护](../config/safety.md#quad-chute-failsafe)。

::: info
有空速反馈时还有一项提前检查。若经过 [VT_F_TR_OL_TM](../advanced_config/parameter_reference.md#VT_F_TR_OL_TM) 指定的时间，空速仍低于 [VT_ARSP_BLEND](../advanced_config/parameter_reference.md#VT_ARSP_BLEND)，飞控也会中止转换，以免空速传感器故障导致飞机持续加速。
:::

::: info 译注
v1.17 的通用默认值为最短时间 2 秒、开环时间 6 秒、超时时间 15 秒。[转换控制代码](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/modules/vtol_att_control/vtol_type.cpp)会确保开环时间不短于最短时间，并根据空气密度修正这三项时间。启用重量补偿时，转换空速还会随质量比的平方根调整。
:::

## 试飞与转换要点 {#transitioning-tips}

试飞前确认多旋翼飞行平稳，确保转换异常时可以顺利切回。分别为多旋翼飞行、转换和固定翼飞行三个阶段制定异常处置方案。

预留足够电量，以便在飞行结束时转回多旋翼并着陆。多旋翼着陆需要较大功率，安排续航时应当保守，避免等到电量过低才返航。

### 转换前的准备 {#transition-getting-ready}

- 确认离地高度至少为 20 米，前方有足够的转换空间。转入固定翼时可能掉高，空速不足时尤其明显。
- 尽量迎风转换。顺风时，飞机在完成转换前可能已飞得更远。
- 等飞机稳定悬停后再开始转换。

### 从多旋翼转入固定翼（前转换） {#transition-multirotor-to-fixed-wing-front-transition}

发出转换指令。原文给出的预期转换距离为 50～100 米。若未能在这段距离内完成转换，或飞行姿态不稳定，按下文方法[中止转换](#aborting-a-transition)，就地着陆，或以多旋翼方式飞回起点着陆。

着陆后可考虑提高[前转换油门](#transition-throttle) `VT_F_TRANS_THR`。有空速传感器时，也可评估能否降低转换空速，但必须与失速空速保持足够大的间隔。

::: info 译注
原文还建议在没有空速传感器时缩短 [VT_F_TRANS_DUR](../advanced_config/parameter_reference.md#VT_F_TRANS_DUR)。在 v1.17.0 中，该参数用于倾转旋翼和尾座式机型的转换动作。标准复合翼无空速反馈时，请按[开环前转换时间](#openloop-transition-time)核对 `VT_F_TR_OL_TM`，切勿因缩短时间而使飞机过早切换。
:::

一发现飞机进入固定翼状态，就要准备应对高度损失，必要时可能需要迅速加大油门。

::: warning
以下手动模式行为在英文指南中仅为讨论过的方案，尚未实现。不要假定转换结束、多旋翼电机停转后，推进电机会一直保持 `VT_F_TRANS_THR`，直到你移动油门杆。
:::

### 从固定翼转回多旋翼（后转换） {#transition-fixed-wing-to-multirotor-back-transition}

保持直线平飞进近，先减速，再拨动转换开关。多旋翼电机开始工作，推进电机停止输出，飞机应能在滑翔中平稳减速。

手动控制油门时，切换瞬间的油门杆位置决定了多旋翼接管时的推力指令。机翼在这段时间内仍会产生升力，可以利用这段时间调整油门，逐步进入并保持悬停。进一步的调整见[后转换与减速控制整定](vtol_back_transition_tuning.md)。

### 中止转换 {#aborting-a-transition}

转换过程中把开关拨回原位，结果取决于当时的转换方向。

- **前转换尚未完成。** 将开关从 ON（固定翼）拨回 OFF（多旋翼），飞机立即恢复多旋翼飞行。
- **已经发起后转换。** 标准复合翼会立即开始切换。与倾转旋翼机不同，不能简单地撤销这次动作。若要恢复固定翼飞行，需要重新执行前转换。此时若仍有较高的前飞速度，过程通常会较快。
