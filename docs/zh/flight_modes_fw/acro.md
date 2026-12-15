# 固定翼特技模式（Acro）

{{mode-icons}}

特技模式用于横滚、翻转、失速机动和其他特技动作。飞手通过摇杆指定机体绕各轴转动的角速度，油门直接送入控制分配模块。

在由飞控稳定角速度的轴上，摇杆回中会使飞机停止绕该轴转动，保留当时的姿态。飞机可能仍侧立或倒飞，并会沿原来的运动方向继续飞行。

![固定翼特技飞行的遥控器操作和姿态](../../assets/flight_modes/acrobatic_fw.png)

## 控制原理 {#technical-description}

飞控将横滚杆、俯仰杆的输入换算成角速度指令，并稳定相应轴的角速度。偏航轴的控制方式取决于 [FW_ACRO_YAW_EN](#FW_ACRO_YAW_EN)。启用偏航角速度控制器时，偏航杆也给出角速度指令。默认关闭该控制器，飞手直接控制偏航执行器。

## 参数 {#parameters}

各轴的最大角速度是摇杆打满时控制器尝试达到的角速度。下表中的 x、y、z 均为机体坐标轴。

| 参数 | 含义 | 默认值 |
| --- | --- | --- |
| [FW_ACRO_X_MAX](../advanced_config/parameter_reference.md#FW_ACRO_X_MAX) | 横滚杆打满时绕 x 轴的目标角速度上限 | 90°/s |
| [FW_ACRO_Y_MAX](../advanced_config/parameter_reference.md#FW_ACRO_Y_MAX) | 俯仰杆打满时绕 y 轴的目标角速度上限 | 90°/s |
| [FW_ACRO_Z_MAX](../advanced_config/parameter_reference.md#FW_ACRO_Z_MAX) | 偏航杆打满时绕 z 轴的目标角速度上限 | 45°/s |
| <a id="FW_ACRO_YAW_EN"></a>[FW_ACRO_YAW_EN](../advanced_config/parameter_reference.md#FW_ACRO_YAW_EN) | 偏航角速度控制器。`0` 关闭，`1` 启用。 | `0` |

**译注**　英文表格对前三项使用了角度单位。参数描述的量是单位时间内转过的角度，这里按角速度标为度每秒。
