# 飞行模式与开关设置

本章介绍如何将[飞行模式](../getting_started/px4_basic_concepts.md#flight-modes)和其他功能分配给遥控发射机上的开关。

::: tip 配置之前
请先完成[遥控器设置](radio.md)，再[设置发射机](#rc-transmitter-setup)，使模式开关的不同挡位通过同一个通道输出。下文以 [Taranis 三挡开关](#taranis_setup)为例。使用其他型号时，请参照相应发射机的说明书。
:::

## 怎样选择飞行模式和开关？

飞行模式决定了自动驾驶仪如何辅助飞行，也可以让飞行器自主飞行。你可以从[机型支持的模式](../flight_modes/index.md#flight-modes)中选取任意几种分配给开关，也可以不分配。

对大多数用户，建议优先设置以下几项。

- **位置模式（Position）** 便于手动飞行，新手也容易掌握。
- **返航模式（Return）** 让飞行器沿安全路径返回起飞地点并着陆。
- **VTOL 转换开关** 仅用于 VTOL，在固定翼和多旋翼两种飞行构型之间切换。

以下两项也常分配给开关。

- **任务模式（Mission）** 执行地面站预先上传的任务。
- <a id="kill_switch"></a>[紧急停机开关](safety.md#kill-switch)立即切断全部电机输出。空中停机会导致坠落，仅在让飞行器继续飞行可能造成更严重后果的紧急情况下考虑使用。

## 通过一个通道选择飞行模式 {#flight-mode-selection}

PX4 可根据一个模式通道的 PWM 值选择最多 6 种飞行模式。也可以另设独立通道，分别控制紧急停机、返航和 Offboard 模式。

1. 启动 QGroundControl，连接飞行器。
2. 打开遥控发射机。
3. 点击 **Q** 图标，打开 **Vehicle Setup（飞行器设置）**，在侧栏选择 **Flight Modes（飞行模式）**。

   ![QGroundControl 单通道飞行模式设置](../../assets/qgc/setup/flight_modes/flight_modes_single_channel.jpg)

4. 在 **Flight Mode Settings（飞行模式设置）** 中设置模式通道和各挡位的功能。
   - 选择 **Mode channel（模式通道）**。图中用的是通道 5，实际通道由发射机配置决定。
   - 将用于选择模式的开关依次拨到各个挡位。与当前挡位对应的模式栏会高亮显示，图中为 **Flight Mode 1**。
   - 为每个挡位选择飞行模式。虽然 6 栏都可以填写，只有开关实际能选到的栏位才会高亮并生效。
5. 如果还有空闲开关和通道，可在 **Switch Settings（开关设置）** 中给返航、紧急停机、Offboard 等功能单独指定通道。
6. 检查设置是否正确。逐一拨动开关，先在 **Channel Monitor（通道监视器）** 中核实变化的是预期通道，再核实 QGroundControl 中显示为黄色的当前模式是否正确。

所有改动都会自动保存。

## 设置遥控发射机 {#rc-transmitter-setup}

以下示例使用 FrSky Taranis。其他发射机的设置方法可能不同，可在 [QGroundControl 的发射机设置说明](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/flight_modes.html#transmitter-setup)中查找对应机型。

### Taranis 单个三挡开关 {#taranis_setup}

如果只需在两三种模式之间切换，一个三挡开关就够了。以下示例将 **SD** 开关分配给通道 5。

1. 在 Taranis 上打开 **MIXER（混控）** 页面，向下滚动并选中 **CH5**。

   ![混控页面中的 CH5](../../assets/qgc/setup/flight_modes/single_channel_mode_selection_1.png)

2. 按 **ENT（确认）** 编辑 CH5，将 **Source（输入源）** 改为 **SD**。

   ![将 CH5 输入源设为 SD 开关](../../assets/qgc/setup/flight_modes/single_channel_mode_selection_2.png)

现在 SD 的三个挡位会使通道 5 分别输出三个不同的 PWM 值。接下来按[单通道设置步骤](#flight-mode-selection)在 QGroundControl 中分配模式。

### Taranis 多开关组合

多数发射机没有六挡开关。如果需要的模式数多于单个开关的挡位数，可以组合一个两挡开关和一个三挡开关。将六种组合编码到同一通道，每种组合对应一个不同的 PWM 值。

在 FrSky Taranis 上，先为两个实体开关的每种挡位组合分别建立一个逻辑开关，再为各逻辑开关指定同一通道上的不同 PWM 值。具体操作见 [Taranis 模式开关视频](https://youtu.be/TFEjEQZqdVA)。最后仍按[单通道设置步骤](#flight-mode-selection)完成 QGroundControl 配置。

## 延伸阅读

- [飞行模式概览](../flight_modes/index.md)
- [QGroundControl 中的 PX4 飞行模式设置](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/flight_modes_px4.html#px4-flight-modes-setup)
- [PX4 设置视频，从 6 分 53 秒开始](https://youtu.be/91VGmdSlbo4?t=6m53s)
- [遥控开关参数](../advanced_config/parameter_reference.md#radio-switches)也可用于直接设置通道映射。
