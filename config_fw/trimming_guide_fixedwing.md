# 固定翼舵面配平与动态补偿

配平是指针对特定飞行条件校准各操纵面。这些条件包括相对空速、空气密度、迎角和飞机构型。配平正确时，飞机在相应条件下无需飞手或增稳控制器持续修正，就能保持姿态。

通用航空飞机、商用飞机和大型无人机通常使用[配平片](https://en.wikipedia.org/wiki/Trim_tab)调整舵面。小型无人机通常直接给舵面执行器的指令加上偏置。

[基础配平](#basic-trimming)介绍各项参数的用途和取值方法。[动态配平](#advanced-trimming)介绍如何根据实测空速和襟翼位置自动调整配平量。

## 基础配平 {#basic-trimming}

| 参数 | 调整对象与用途 |
| --- | --- |
| [RCx_TRIM](../advanced_config/parameter_reference.md#RC1_TRIM) | 修正遥控器输入信号的中位。在[遥控器校准](../config/radio.md)过程中自动设置。 |
| [CA_SV_CSx_TRIM](../advanced_config/parameter_reference.md#CA_SV_CS0_TRIM) | 微调单个操纵面通道，使舵面在飞行前对准设计中立角。 |
| [FW_PSP_OFF](../advanced_config/parameter_reference.md#FW_PSP_OFF) | 给俯仰角设定值加上偏置，让飞机以巡航空速飞行时保持所需迎角。 |
| [FW_AIRSPD_TRIM](../advanced_config/parameter_reference.md#FW_AIRSPD_TRIM) | 角速度控制器根据配平空速和实测空速调整输出，详见[空速缩放](../flight_stack/controller_diagrams.md#airspeed-scaling)。 |
| [TRIM_ROLL](../advanced_config/parameter_reference.md#TRIM_ROLL)、[TRIM_PITCH](../advanced_config/parameter_reference.md#TRIM_PITCH)、[TRIM_YAW](../advanced_config/parameter_reference.md#TRIM_YAW) | 混控前对各轴控制信号施加偏置。例如，升降舵由两只舵机驱动时，`TRIM_PITCH` 会同时作用于两只舵机。 |

如果各舵面已对齐，但全手动飞行时仍会自行抬头、低头、横滚或偏航，或者自稳飞行时控制信号长期存在固定偏差，就需要调整混控前的各轴配平量。

### 调整顺序

1. **在台架上调整舵面。** 尽量先用机械方式调整连杆长度，再通过舵机通道微调，让各舵面回到设计位置。原文使用了旧的 `PWM_MAIN/AUX_TRIMx` 名称。v1.17 的操纵面配平参数见 [CA_SV_CSx_TRIM](../advanced_config/parameter_reference.md#CA_SV_CS0_TRIM)。
2. **确定巡航时的俯仰偏置。** 在[自稳模式](../flight_modes_fw/stabilized.md)下以巡航空速飞行。保持机翼水平，找出维持定高平飞所需的俯仰角，将其设为 `FW_PSP_OFF`。装有空速传感器时，同时把 `FW_AIRSPD_TRIM` 设为对应的巡航空速。
3. **根据日志设置俯仰配平。** 将日志上传到 [Flight Review](https://logs.px4.io)，查看 **Actuator Controls** 图。取机翼水平、稳定平飞期间俯仰控制信号偏置的平均值，填入 `TRIM_PITCH`。

如果不想依靠日志，或熟悉全手动飞行，也可以先做第 3 步再做第 2 步。用遥控器微调开关找到合适的配平量，把结果转入 `TRIM_PITCH`，然后将遥控器上的微调恢复到零。也可以在飞行中通过遥测链路和 QGroundControl 直接更新 `TRIM_PITCH`。

## 动态配平 {#advanced-trimming}

采用非对称翼型的飞机，空速增加或放下襟翼时，低头力矩通常会增大。因此要随实测空速和襟翼位置改变配平量。下图展示了由两段直线组成的空速补偿曲线，以及随襟翼状态变化的俯仰配平增量。

![随空速和襟翼位置变化的配平增量](../../assets/config/fw/fixedwing_dtrim.png)

- [FW_DTRIM_R_VMIN](../advanced_config/parameter_reference.md#FW_DTRIM_R_VMIN) 等参数采用 `FW_DTRIM_[R/P/Y]_[VMIN/VMAX]` 的命名方式。`R`、`P`、`Y` 分别对应横滚、俯仰和偏航。`VMIN` 和 `VMAX` 分别对应 [FW_AIRSPD_MIN](../advanced_config/parameter_reference.md#FW_AIRSPD_MIN) 与 [FW_AIRSPD_MAX](../advanced_config/parameter_reference.md#FW_AIRSPD_MAX)。在相应空速下，飞控把设定的增量加到该轴的基础配平值上。
- [CA_SV_CSx_FLAP](../advanced_config/parameter_reference.md#CA_SV_CS0_FLAP) 和 [CA_SV_CSx_SPOIL](../advanced_config/parameter_reference.md#CA_SV_CS0_SPOIL) 分别指定襟翼或扰流板完全展开时，施加给对应操纵面的配平量。

理想的完全对称机体只需要俯仰配平增量。实机总有一定的不对称，有时还需补偿横滚和偏航。
