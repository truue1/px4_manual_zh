# 固定翼自动整定（Autotune）

自动整定用于调整 PX4 的角速度控制器和姿态控制器。这两组控制器直接影响飞行稳定性和操纵响应。通常只需整定一次。制造商已完成整定且此后未改装的飞机，一般可以沿用原有设置。

::: warning 自动整定在飞行中进行
飞机必须能承受中等程度的扰动。飞手应全程观察，先通过[整定前测试](#pre-tuning-test)，随时准备切换飞行模式或使用已配置的[自动整定开关](#enable-disable-autotune-switch)中止整定。完成后还要验证飞机是否飞行正常。
:::

视频演示见 [QGroundControl 中的 PX4 自动整定功能](https://www.youtube.com/watch?v=5xswOhhqrIQ)。

## 整定前测试 {#pre-tuning-test}

飞机在启动自动整定前必须已经能够飞行并自行恢复稳定。以下测试用于确认飞机能否安全地在位置受控的模式下飞行。

1. 完成常规飞前安全检查，确认飞行区开阔、无障碍且留有足够空间。
2. 起飞后，在[位置模式](../flight_modes_fw/position.md)或[高度模式](../flight_modes_fw/altitude.md)下以巡航空速飞行。
3. 用横滚杆让飞机先左倾、再右倾，然后回中。全程约 3 秒，最初只倾斜几度。飞机应在两次振荡以内恢复稳定。
4. 重复该动作，每次略微增大倾角。当倾角达到约 20°，飞机仍能在两次振荡以内稳定下来时，再进行下一步。
5. 在俯仰轴上重复上述动作。从小角度开始，确认飞机能在两次振荡以内恢复稳定后再增大幅度。

各轴通过测试后，即可开始[自动整定](#auto-tuning-procedure)。

::: warning
若飞机不能充分稳定下来，请先按[故障排查](#troubleshooting)中的说明做必要的手动调整。
:::

## 自动整定步骤 {#auto-tuning-procedure}

在**安全且空间充足的飞行区域**进行整定，尽量选择风平稳的天气。过程通常约需 40 秒，实际时间取决于[所选轴和验证方式](#how-long-does-autotuning-take)。固定翼推荐使用[保持模式](../flight_modes_fw/hold.md)。自动整定期间请勿拨动摇杆，拨杆会中止整定。

1. 完成[整定前测试](#pre-tuning-test)。
2. 使用遥控器起飞。达到巡航空速后切换到保持模式，让飞机以恒定高度和速度盘旋。
3. 如果已配置[自动整定开关](#enable-disable-autotune-switch)，可将它拨到启用位置。否则在 QGroundControl 打开 **Vehicle Setup > PID Tuning**，选择 **Rate Controller** 或 **Attitude Controller** 选项卡。启用 **Autotune enabled** 后，界面显示 **Autotune** 按钮，手动整定选项随之隐藏。按 **Autotune**，仔细阅读弹出的警告，再按 **OK** 开始。

![QGroundControl 的自动整定设置与进度条](../../assets/qgc/setup/autotune/autotune.png)

4. 飞机按所选轴依次做快速横滚、俯仰和偏航动作。建议通过 [FW_AT_SYSID_TYPE](../advanced_config/parameter_reference.md#FW_AT_SYSID_TYPE) 选择线性或对数正弦扫频。此时横滚最大角速度约为 45°/s，俯仰和偏航约为 30°/s。**Autotune** 按钮旁的进度条会显示整定进展。
5. 默认情况下，飞控立即在空中应用新参数并进行 4 秒测试。发现问题时，飞控恢复原参数。

下图以俯仰轴为例。俯仰角速度幅值逐渐增大到目标值，随后维持该幅值并提高信号频率。最后的测试信号展示了整定后系统对设定值的跟踪情况。

![固定翼俯仰轴扫频辨识与整定后的响应测试](../../assets/config/fw/autotune.png)

::: warning
出现剧烈振荡时，立即着陆并按[故障排查](#troubleshooting)中的步骤处理。
:::

也可以在[高度模式](../flight_modes_fw/altitude.md)或[位置模式](../flight_modes_fw/position.md)下自动整定。直线飞行需要更大的安全空域，整定效果通常没有明显改善。可用[参数](#apply-tuning-when-in-air-landed)选择新设置在空中或着陆后生效。

## 故障排查 {#troubleshooting}

### 整定前测试时发生振荡 {#drone-oscillates-when-performing-the-pre-tuning-test}

| 现象 | 可能原因和调整方法 |
| --- | --- |
| 每秒一次或更慢的振荡 | 大型飞机上较常见，姿态环相对角速度环过快。将 [FW_R_TC](../advanced_config/parameter_reference.md#FW_R_TC) 和 [FW_P_TC](../advanced_config/parameter_reference.md#FW_P_TC) 每次增加 0.1 秒。 |
| 每秒超过一次的快速振荡 | 角速度环增益过高。将相应轴的 [FW_RR_P](../advanced_config/parameter_reference.md#FW_RR_P)、[FW_PR_P](../advanced_config/parameter_reference.md#FW_PR_P) 或 [FW_YR_P](../advanced_config/parameter_reference.md#FW_YR_P) 每次减小 0.01。 |

### 自动整定失败 {#the-auto-tuning-sequence-fails}

默认辨识动作会尝试达到足够的角速度，横滚约为 45°/s，俯仰和偏航约为 30°/s。如果信噪比过低，系统辨识算法可能无法求得正确的模型系数。请检查传感器噪声和机体振动是否过大。

### 自动整定后发生振荡 {#the-drone-oscillates-after-auto-tuning}

模型未计入延迟、饱和、变化率限制和机架弹性等影响，计算出的环路增益可能偏高。按[整定前测试时发生振荡](#drone-oscillates-when-performing-the-pre-tuning-test)中的方法处理。如果仍无法完成整定，请改用[手动整定指南](../config_fw/pid_tuning_guide_fixedwing.md)。

## 可选配置 {#optional-configuration}

### 选择新参数生效的时机 {#apply-tuning-when-in-air-landed}

[FW_AT_APPLY](../advanced_config/parameter_reference.md#FW_AT_APPLY) 决定何时应用新参数。

| 取值 | 处理方式 |
| --- | --- |
| `0` | 只记录结果，保留原有增益，供检查算法输出。 |
| `1` | 上锁后应用。飞手可在下一次小心起飞时验证效果。这是多旋翼的默认方式。 |
| `2` | 立即在空中应用，向控制器施加扰动，并监测 4 秒。若控制环不稳定，立即恢复原增益。通过测试后保留新增益。这是固定翼的默认方式。 |

### 配置自动整定开关 {#enable-disable-autotune-switch}

固定翼支持通过遥控器的 AUX 辅助通道在各飞行模式下启停自动整定。

1. 在遥控器上为自动整定开关选择一个通道。
2. 从 `RC_MAP_AUX1` 至 `RC_MAP_AUX6` 中选一项，例如 [RC_MAP_AUX1](../advanced_config/parameter_reference.md#RC_MAP_AUX1)，把它设为开关对应的遥控通道号。
3. 把 [FW_AT_MAN_AUX](../advanced_config/parameter_reference.md#FW_AT_MAN_AUX) 设为对应的辅助输入编号。例如，映射了 `RC_MAP_AUX1` 就选择 `1`（Aux 1）。

手动控制设定值的范围为 `[-1, 1]`。开关通道值低于 `0.5` 时关闭自动整定，高于 `0.5` 时启用。使用 AUX 开关之前，应在起飞前[选好待整定的轴](#select-tuning-axis)。

### 选择待整定的轴 {#select-tuning-axis}

仅固定翼可以用 [FW_AT_AXES](../advanced_config/parameter_reference.md#FW_AT_AXES) 位掩码选择整定轴。第 0 位为横滚，第 1 位为俯仰，第 2 位为偏航。默认值为 `3`，选择横滚和俯仰。三个轴全部选择时，参数值为 `7`。

## 开发者与 SDK {#developers-sdks}

使用 MAVLink 命令 [MAV_CMD_DO_AUTOTUNE_ENABLE](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_AUTOTUNE_ENABLE) 启动自动整定。英文指南描述的实现会定期重发命令查询进度。`COMMAND_ACK` 返回进行中状态和完成百分比。进度达到 100%，或飞机着陆并上锁时，操作结束。

::: info 协议差异
按 MAVLink 的[长时间运行命令协议](https://mavlink.io/en/services/command.html#long_running_commands)，应由 PX4 主动连续报告进度，协议不允许轮询。英文指南撰写时，MAVSDK 尚未提供此功能。
:::

## 控制原理与适用范围 {#background-detail}

PX4 用[角速度、姿态、速度和位置控制器](../flight_stack/controller_diagrams.md)根据当前状态估计与目标设定值的偏差计算输出。角速度环整定不当会降低所有模式下的飞行稳定性，受到扰动后也需要更长时间恢复。

与实机相近的[机架配置](airframe.md)通常可以让飞机起飞。如果硬件有差异，仍应整定角速度和姿态控制器。速度和位置控制器受机体动力学特性的影响较小，往往可以沿用相近机架的默认设置。

自动整定期间，飞机应在有高度控制的模式下飞行。飞控向各轴施加小幅扰动，根据响应计算控制器增益。固定翼默认在空中验证新增益，测试不通过就恢复原值。多旋翼默认着陆并上锁后才应用新增益，再由飞手验证。

### 常见问题 {#faq}

#### 支持哪些机型 {#what-frames-types-are-supported}

支持固定翼、多旋翼以及分别处于两种飞行状态的 [VTOL](autotune_vtol.md)。VTOL 转换过程需手动整定。理论上其他使用角速度控制器的机型也适用，但本版本只支持上述机型。

#### 所有受支持机架都能成功整定吗 {#does-autotuning-work-for-all-supported-airframes}

模型假设各轴互不耦合，每个轴都可近似视为有两个极点和两个零点的线性单输入单输出系统（SISO）。如果真实动力学特性偏离这些假设太远，模型就不能准确描述机体的响应。机架刚度足够的常见固定翼和多旋翼通常能取得良好结果。

#### 自动整定需要多久 {#how-long-does-autotuning-take}

每轴约需 5 至 20 秒，单轴在 20 秒内无法完成就会中止。轴与轴之间暂停 2 秒，若在空中应用新增益，还需进行 4 秒测试。两类飞机的实际整定过程通常约需 40 秒。

英文指南按三轴估算，多旋翼上锁后应用参数约需 19 至 64 秒。固定翼若整定三轴并在空中测试，包括三次 2 秒间隔在内，约需 25 至 70 秒。选择更少的轴或改变验证方式，耗时也会改变。

::: info 译注
原文的耗时示例按固定翼三个轴计算，但 v1.17 的 [FW_AT_AXES](../advanced_config/parameter_reference.md#FW_AT_AXES) 默认仅选择横滚和俯仰。
:::

## 延伸阅读 {#see-also}

- [固定翼手动 PID 整定](../config_fw/pid_tuning_guide_fixedwing.md)
- [自动整定参数组](../advanced_config/parameter_reference.md#autotune)，固定翼参数以 `FW_AT_` 开头。
