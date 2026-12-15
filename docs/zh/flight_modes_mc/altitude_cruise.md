# 定高巡航模式（Altitude Cruise）

{{mode-icons}}

定高巡航适合长距离飞行，尤其适合需要长时间保持同一倾角的航段。以机头方向为前方，横滚杆和俯仰杆分别控制左右、前后方向的运动，偏航杆控制转向，油门杆控制升降速度。

**松杆后，飞行器会保持当前倾角、航向和高度。** 如果机体倾斜，飞行器将继续加速，直到空气阻力与倾斜产生的水平推力平衡，随后以恒定速度飞行。即使机体完全水平，风也会使它顺风漂移。

::: tip
在[高度模式](altitude.md)下，横滚、俯仰杆回中后，机体会回平，无风时逐渐停下。在定高巡航模式下，要改变已经保持的倾角，需要再次操纵摇杆。
:::

![Mode 2 遥控器与高度控制示意图](../../assets/flight_modes/altitude_mc.png)

**译注**　英文原文沿用了[高度模式](altitude.md)的插图。可参考图中的 [Mode 2 杆位布局](../getting_started/rc_transmitter_receiver.md#transmitter_modes)和定高示意。定高巡航的右杆控制倾角变化率，回中后保留原倾角。

## 控制原理 {#technical-summary}

- **摇杆回中**时，横滚和俯仰保持当前倾角，偏航保持当前航向。油门杆位于中位（约 50%）时保持当前高度。
- **横滚杆和俯仰杆**控制倾角的变化率。打满杆时，设定的变化率可使机体在 0.5 秒内从水平姿态达到最大倾角。
- **偏航杆**使机体的倾斜方向向左或向右转，从而改变航迹。[特技模式](acro.md)下，偏航杆则直接控制绕机体偏航轴转动的速率。
- **油门杆**控制升降速度，最大速度受参数限制。推力变化也会影响其他方向的运动。
- **起飞**时，从油门最低点算起，将油门推过全行程的 62.5% 即可起飞。

## 手动控制信号丢失 {#manual-control-loss}

进入本模式需要遥控器或操纵杆等设备提供手动控制输入。与其他手动模式不同，定高巡航允许通过 [COM_RCL_EXCEPT](#COM_RCL_EXCEPT) 的相应标志位，单独豁免手动控制信号丢失时的失效保护。启用这一豁免后，飞行器会一直保持当前高度、倾角和航向，直至恢复手动控制链路或退出该模式。

::: warning
只有在全程都能与飞行器保持稳定数据链连接时，才应考虑上述豁免。原文强烈建议同时用 [NAV_DLL_ACT](#NAV_DLL_ACT) 启用数据链丢失失效保护，以免飞行器失联后继续飞远。
:::

## 参数 {#parameters}

大部分参数见[高度模式的参数说明](altitude.md#parameters)。定高巡航还需特别关注以下三项。

| 参数 | 作用 |
| --- | --- |
| <a id="COM_RCL_EXCEPT"></a>[COM_RCL_EXCEPT](../advanced_config/parameter_reference.md#COM_RCL_EXCEPT) | 手动控制信号丢失失效保护的例外模式。定高巡航对应位号 4（从 0 开始计数）。 |
| <a id="NAV_DLL_ACT"></a>[NAV_DLL_ACT](../advanced_config/parameter_reference.md#NAV_DLL_ACT) | 数据链丢失时的保护动作。关闭手动控制信号丢失保护时，尤其应设置此项。 |
| <a id="MPC_MAN_TILT_MAX"></a>[MPC_MAN_TILT_MAX](../advanced_config/parameter_reference.md#MPC_MAN_TILT_MAX) | 机体最大倾角。打满杆时，从水平姿态达到此倾角的设定时间为 0.5 秒。 |
