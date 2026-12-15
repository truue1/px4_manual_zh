# 飞行器（机架）选择

安装固件后，需要选择[飞行器类型和机架配置](../airframes/airframe_reference.md)。PX4 会据此设置适用于所选机架的初始参数值，例如飞行器类型、电机数量、电机相对位置等。之后可以在[执行器配置与测试](../config/actuators.md)中针对实际飞行器进行自定义。

::: tip
如果列表中有与你的飞行器品牌和型号相符的机架，请选择它；否则请选择最接近的“通用”机架。
:::

<a id="set-the-frame"></a>

## 设置机架

设置机架：

1. 启动 QGroundControl 并连接飞行器。
1. 选择侧栏中的 **“Q”图标 > Vehicle Setup（飞行器设置）> Airframe（机架）**，打开机架设置页面。
1. 选择与机架相符的飞行器大类/类型，然后在该类别的下拉列表中选择最接近实际飞行器的机架。

   ![在 QGroundControl 中选择通用 X 型六旋翼](../../assets/qgc/setup/airframe/airframe_px4.jpg)

   上图示例是在 **Hexarotor X**（X 型六旋翼）类别中选择 **Generic Hexarotor X geometry**（通用 X 型六旋翼几何结构）。

1. 点击 **Apply and Restart（应用并重启）**。在随后出现的提示框中点击 **Apply（应用）**，以保存设置并重启飞行器。

   <img src="../../assets/qgc/setup/airframe/airframe_px4_apply_prompt.jpg" width="300px" title="应用机架选择提示框" />

## 后续步骤

[执行器配置与测试](../config/actuators.md)介绍如何设置飞行器电机和执行器的精确几何结构，以及它们与飞控输出的映射关系。将执行器映射到输出后，如果使用 PWM 或 OneShot 电调，应执行[电调校准](../advanced_config/esc_calibration.md)。

## 更多信息

- [QGroundControl 用户指南 > 机架](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/airframe.html)
- [PX4 设置视频 - 约 37 秒处](https://youtu.be/91VGmdSlbo4?t=35s)（YouTube）
