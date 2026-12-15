# 悬停时自动迎风

风标功能（Weather Vane）让悬停中的 VTOL 自动转向，使机头对准相对来风。这样可以减小侧风掀起迎风侧机翼、导致飞机侧翻的风险，提高悬停稳定性。

VTOL 以多旋翼状态飞行时，[默认启用](#configuration)这项功能。

::: info
纯多旋翼机型不支持这一风标功能。
:::

## 手动飞行模式下的行为 {#manual-mode-behaviour}

在可由飞行员操纵的多旋翼模式中，只有[位置模式](../flight_modes_mc/position.md)支持自动迎风。

即使风标控制器正在使机头转向来风方向，飞行员仍可用偏航杆发出偏航角速度指令。最终的目标偏航角速度等于风标控制器的指令与飞行员指令之和。

## 任务模式下的行为 {#mission-mode-behaviour}

启用风标功能后，飞机在[任务模式](../flight_modes_vtol/mission.md)下以多旋翼状态飞行时，风标控制会持续生效。任务中指定的偏航角将被忽略。

## 配置 {#configuration}

使用 [WV_ 系列参数](../advanced_config/parameter_reference.md#WV_EN)设置自动迎风功能。

| 参数 | 作用 |
| --- | --- |
| [WV_EN](../advanced_config/parameter_reference.md#WV_EN) | 启用或禁用风标功能。 |
| [WV_ROLL_MIN](../advanced_config/parameter_reference.md#WV_ROLL_MIN) | 横滚角设定值达到该阈值时，风标控制器才开始发出偏航角速度指令。 |
| [WV_YRATE_MAX](../advanced_config/parameter_reference.md#WV_YRATE_MAX) | 风标控制器可以指令的最大偏航角速度。 |

::: info 译注
参数表中的 `WV_EN` 通用默认值为关闭。v1.17.0 的 [VTOL 默认配置脚本](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/ROMFS/px4fmu_common/init.d/rc.vtol_defaults)将该机型的默认值设为 `1`，因此 VTOL 上默认开启。
:::

## 工作原理 {#how-does-it-work}

有风时，飞机要悬停在原位，就必须抵消风施加的阻力。为此，机体向来风方向倾斜，让推力矢量产生一个迎风的水平分量。根据推力矢量的方向就能估算来风方向。风标控制器再给出相应的偏航角速度指令，使机头逐渐转向来风方向。
