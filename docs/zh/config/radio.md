# 遥控（RC）设置

**Radio Setup（遥控设置）**页面用于配置遥控器主姿态控制杆（横滚、俯仰、偏航、油门）与通道的对应关系，并校准发射机上其他控制器/RC 通道的最小值、最大值、微调值和反向设置。

::: info
手动控制也可以使用[操纵杆](../config/joystick.md)代替 RC 遥控器。可以通过 [COM_RC_IN_MODE](../advanced_config/parameter_reference.md#COM_RC_IN_MODE) 参数[设置](../advanced_config/parameters.md)允许使用哪种手动控制器。
:::

<a id="binding-the-receiver"></a>

## 绑定接收机

校准遥控系统前，必须先将接收机与发射机连接/绑定。发射机与接收机的绑定流程取决于具体硬件（请参阅 RC 设备手册）。

::: info
如果使用 _Spektrum_ 接收机，可以通过 _QGroundControl_ 将其切换到绑定模式，方法见[下文](#spectrum-bind)。
:::

::: info
如果使用 _FrSky_ 接收机，请按照[此处](https://www.youtube.com/watch?v=1IYg5mQdLVI)的说明用发射机与其绑定。
:::

<a id="rc-loss-detection"></a>

## RC 信号丢失检测

PX4 必须能够检测 RC 遥控器信号是否丢失，才能采取[相应安全措施](../config/safety.md#manual-control-loss-failsafe)。

RC 接收机检测/指示信号丢失的方式各不相同：

- 不输出任何信号（PX4 可自动检测）。
- 输出低油门值（可配置 PX4 检测此情况）。
- 持续输出最后收到的信号（**PX4 无法检测**，因为该信号看起来仍是有效输入）。

如果 RC 接收机在 RC 信号丢失时不支持停止输出信号，则必须将其配置为输出低油门值，并在 PX4 的 [RC_FAILS_THR](../advanced_config/parameter_reference.md#RC_FAILS_THR) 中设置相应值。

设置方法是：将遥控器摇杆微调和油门摇杆设到尽可能低的位置，并将由此产生的 PWM 输出值同时设置到 PX4 和接收机中（如何设置 RC 信号丢失值，请参阅接收机手册）。然后将油门摇杆微调恢复到正常位置。这样可确保 RC 信号丢失值低于接收机正常工作时输出的最小值。

::: info
请勿使用不支持上述两种 RC 信号丢失检测方法之一的接收机！
:::

<a id="performing-the-calibration"></a>

## 执行校准

校准流程很简单：界面会要求你按特定顺序移动摇杆，右上角的发射机示意图会显示动作。

校准遥控器：

1. 打开发射机。
1. 启动 QGroundControl 并连接飞行器。
1. 在顶部工具栏中选择**齿轮图标**（飞行器设置），然后在侧栏中选择 **Radio（遥控器）**。
1. 按 **OK** 开始校准。

   ![遥控器设置 - 开始前](../../assets/qgc/setup/radio/radio_start_setup.jpg)

1. 选择与发射机相符的[发射机模式](../getting_started/rc_transmitter_receiver.md#transmitter_modes)单选项（这样 QGroundControl 才会在校准时显示正确的摇杆位置供你参考）。

   ![遥控器设置 - 移动摇杆](../../assets/qgc/setup/radio/radio_sticks_throttle.jpg)

1. 按文字提示（以及发射机图示）移动摇杆。摇杆到位后按 **Next（下一步）**，然后对其余所有位置重复操作。
1. 出现提示时，将其他所有开关和旋钮移动到各自的全行程位置（可在 **Channel Monitor（通道监视器）**中观察数值变化）。
1. 按 **Next** 保存设置。

遥控校准过程也可参见[飞控设置视频](https://youtu.be/91VGmdSlbo4?t=4m30s)（YouTube）。

<a id="additional-radio-setup"></a>

## 其他遥控设置

除了校准摇杆和其他发射机控制器，此页面还提供若干可能有用的遥控设置选项。

<img src="../../assets/qgc/setup/radio/radio_additional_radio_setup.jpg" title="遥控器设置 - 其他设置" width="300px" />

<a id="spectrum-bind"></a>

### Spektrum 绑定

校准遥控系统前，必须先将接收机与发射机连接/绑定。如果使用 _Spektrum_ 接收机，可以按下文所示通过 _QGroundControl_ 将其切换到**绑定模式**（例如，接收机安装在飞行器上、难以直接操作时，此功能尤其有用）。

绑定 Spektrum 发射机/接收机：

1. 选择 **Spektrum Bind（Spektrum 绑定）**按钮。
1. 选择与你的接收机相符的单选项。
1. 按 **OK**。

   ![Spektrum 绑定](../../assets/qgc/setup/radio/radio_additional_setup_spectrum_bind_select_channels.jpg)

1. 按住绑定按钮，同时打开 Spektrum 发射机。

### 复制微调值

此设置用于复制遥控发射机上的手动微调值，以便由飞控自动应用。完成后，需要清除发射机上原先手动设置的微调值。

::: info
微调值用于调节横滚、俯仰和偏航，使遥控器摇杆居中时飞行器能够稳定或水平飞行（稳定模式）。一些 RC 遥控器带有微调旋钮，可为各摇杆位置对应的输出值添加偏移量。此处的 **Copy Trims（复制微调值）**会将这些偏移量转移到飞控中。
:::

复制微调值：

1. 选择 **Copy Trims（复制微调值）**。
1. 将摇杆置于中位，并将油门推到最低。
1. 按 **OK**。

   ![复制微调值](../../assets/qgc/setup/radio/radio_additional_radio_setup_copy_trims.jpg)

1. 将发射机上的微调值恢复为零。

### AUX 直通通道

AUX 直通通道可让你通过发射机控制任意可选硬件（例如夹爪）。

使用 AUX 直通通道：

1. 将最多 2 个发射机控制器分别映射到不同通道。
1. 按下图将这些通道分别映射到 AUX1 和 AUX2 接口。完成设置后，数值会立即保存到飞行器。

   ![AUX1 和 AUX2 RC 直通通道](../../assets/qgc/setup/radio/radio_additional_setup_aux_passthrough_channels.jpg)

飞控会将指定通道的原始数值不作修改，直接从 AUX1/AUX2 输出到连接的舵机/继电器，以驱动相应硬件。

### 参数调节通道

调节通道可将发射机旋钮映射到某个参数（即通过发射机动态修改参数）。

:::tip
此功能用于飞行中的手动调参：[多旋翼 PID 调参指南](../config_mc/pid_tuning_guide_multicopter.md)、[固定翼 PID 调参指南](../config_fw/pid_tuning_guide_fixedwing.md)。
:::

在 **Radio（遥控器）**设置页面（即本页）分配用于调参的通道；每个调参通道与具体参数之间的对应关系则在**参数编辑器**中定义。

设置调参通道：

1. 将最多 3 个发射机控制器（旋钮或滑块）分别映射到不同通道。
1. 在选择列表中，将 **PARAM Tuning Id（参数调节 ID）**映射到 RC 通道。完成设置后，数值会立即保存到飞行器。

   ![将遥控器通道映射到调参通道](../../assets/qgc/setup/radio/radio_additional_radio_setup_param_tuning.jpg)

将 PARAM 调参通道映射到参数：

1. 打开侧栏中的 **Parameters（参数）**。
1. 选择要映射到发射机的参数（这会打开**参数编辑器**）。
1. 勾选 **Advanced Settings（高级设置）**。
1. 点击 **Set RC to Param...（将 RC 绑定到参数……）**按钮（会弹出下图所示前置对话框）。

   ![将调参通道映射到参数](../../assets/qgc/setup/radio/parameters_radio_channel_mapping.jpg)

1. 在 **Parameter Tuning ID（参数调节 ID）**选择列表中，选择要映射的调参通道（1、2 或 3）。
1. 按 **OK** 关闭对话框。
1. 按 **Save（保存）**保存所有更改并关闭**参数编辑器**。

:::tip
在 **Parameters（参数）**页面右上角选择菜单 **Tools > Clear RC to Param（工具 > 清除 RC 到参数映射）**，即可清除所有参数/调参通道映射。
:::

## 更多信息

- [QGroundControl > 遥控](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/radio.html)
- [PX4 设置视频 - 约 4 分 30 秒处](https://youtu.be/91VGmdSlbo4?t=4m30s)（YouTube）
- [RC 系统选择](../getting_started/rc_transmitter_receiver.md) - 选择兼容的 RC 系统。
