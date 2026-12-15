# 跟随模式（Follow Me）

{{mode-icons}}

当另一个系统通过 MAVLink [FOLLOW_TARGET](https://mavlink.io/en/messages/common.html#FOLLOW_TARGET) 消息广播自身位置时，多旋翼可自动跟随它，保持设定的相对位置和飞行高度。目标也可以在消息中附带速度信息。

::: info 使用条件
- 本模式支持多旋翼及处于多旋翼状态的 VTOL。切入前须已解锁，本模式下不能解锁。进入后无须飞手持续操纵。
- 至少需要有效的本地位置估计，无须全局定位。飞行中缺少本地位置估计时不能切入，进入后若失去位置估计会触发失效保护。
- 风速和飞行时间须在参数允许的范围内。跟随目标本身也必须能提供位置数据。
- 可以用配有 GPS 的 Android 设备运行 [QGroundControl](#follow-me-with-qgroundcontrol)，也可以使用 [MAVSDK](#follow-me-with-mavsdk)。
:::

## 跟随位置与遥控器操作 {#overview}

![飞行器相对目标的位置和遥控器操作](../../assets/flight_modes/followme_concept.png)

飞行器会自动转动机头，始终面向目标，并按设定的[相对方位角](#FLW_TGT_FA)、[水平距离](#FLW_TGT_DST)和[跟随高度](#FLW_TGT_HT)飞行。高度以哪里为基准，取决于[高度控制方式](#altitude-control-mode)。默认情况下，飞行器位于目标正后方 8 m，飞行高度比返航点（通常为解锁位置）高 8 m。

飞行中可用遥控器调整以下三项。

- **跟随高度**由油门杆控制。上推升高，下拉降低，回中后保持设定的跟随高度。
- **跟随距离**由俯仰杆控制。前推增大距离，后拉缩短距离。
- **跟随角度**由横滚杆控制。以面向飞行器的人为参照，向左拨杆时，飞行器向这个人的左侧移动。从上往下看，飞行器绕目标逆时针移动。

跟随角以目标的前进方向为 0°，沿顺时针方向增大。正右方为 90°，正左方为 −90°，正后方为 180°。

![跟随角的零点和正方向](../../assets/flight_modes/followme_angle.png)

::: info
退出跟随模式时，遥控器临时调整的角度、高度和距离都会丢弃。再次进入时从配置的默认值开始。
:::

### 演示视频 {#video}

[PX4 跟随无人车演示，从 2 分 35 秒开始](https://www.youtube.com/watch?v=csuMtU6seXI&t=155s)

### 安全注意事项 {#safety-precautions}

::: warning
**跟随模式没有避障功能。** 飞行前请确认周围环境和整条预计航线都足够开阔。
:::

- 只在远离树木、电力线、房屋等障碍物的开阔地带使用。将[跟随高度](#FLW_TGT_HT)设得明显高于周边障碍物。默认的 8 m 是相对返航点的高度。
- 虽然支持自动起飞，先手动飞到安全高度再切入跟随模式更安全。
- 为飞行器留足减速和停止所需的空间，高速飞行时尤其如此。
- 随时准备在异常情况下切回[位置模式](position.md)，首次使用时尤其要注意。
- 拨动摇杆只会调节跟随参数，**无法退出跟随模式**。需要用能发送模式切换指令的地面站，或预先在遥控器上配置飞行模式开关。

### 用 QGroundControl 作为跟随目标 {#follow-me-with-qgroundcontrol}

![在 QGroundControl 中使用跟随模式](../../assets/flight_modes/followme_qgc_example.jpg)

地面站设备配有 GPS 时，可以用运行其上的 QGroundControl 作为跟随目标。英文指南推荐支持 USB OTG 的 Android 设备和一对数传电台。

1. 把一部数传电台接到地面站设备，另一部接到飞行器，使两端能传递位置数据。
2. 关闭 Android 设备的自动休眠功能。通常可在 **Settings > Display（设置 > 显示）** 中找到该选项。设备休眠可能中断 GPS 位置数据的周期性发送。
3. 将飞行器放在地面上，按下安全开关后退到至少 10 m 以外。解锁并起飞。即使支持自动起飞，也建议先飞到至少 2～3 m 的高度。
4. 切入跟随模式。飞行器会先确保达到 1 m 的最低安全高度。装有测距传感器时以地面为基准，否则以返航点为基准。为降低碰撞风险，飞行器会先爬升，等到与[设定跟随高度](#FLW_TGT_HT)相差不超过 3 m 时再开始水平移动。机头会持续转向目标。
5. 此时即可开始移动，飞行器会随之跟进。

英文指南列出的已测试设备有 Galaxy S10 和 Nexus 7 平板电脑。

### 使用 MAVSDK {#follow-me-with-mavsdk}

[MAVSDK](https://mavsdk.mavlink.io/main/en/) 支持 Follow Me，可用来编写向飞行器发送跟随目标信息的应用。接口和用法见 [Follow Me 类文档](https://mavsdk.mavlink.io/main/en/cpp/api_reference/classmavsdk_1_1_follow_me.html)及[示例程序](https://mavsdk.mavlink.io/main/en/cpp/examples/follow_me.html)。

## 配置 {#configuration}

### 高度控制方式 {#altitude-control-mode}

![以返航点、机下地面或跟随目标为基准的高度控制](../../assets/flight_modes/followme_altitude_modes.svg)

[FLW_TGT_ALT_M](#FLW_TGT_ALT_M) 决定跟随高度的基准。

- **2D Tracking（二维跟踪，默认）** 只跟踪目标的水平位置。飞行器相对固定返航点（起飞高度）定高。目标上坡、下坡时，飞行器与目标之间的高度差会变化。在丘陵地形要格外小心。
- **2D + Terrain（二维跟踪并随地形起伏）** 使用测距传感器，使飞行器与正下方地面保持固定距离。没有测距传感器时，行为与二维跟踪相同。测距数据有误差时，飞行器可能上下跳动。由于传感器测的是机下地面，飞行器未必会随目标一起升降。
- **3D Tracking（三维跟踪）** 根据目标 GPS 报告的高度，保持与目标之间的高度差。例如目标上坡时，飞行器也会爬升。

::: warning 高度基准必须一致
使用 Android 版 QGroundControl 时，**不要将 [FLW_TGT_ALT_M](#FLW_TGT_ALT_M) 设为 3D Tracking**。使用其他设备时，也须先确认 [FOLLOW_TARGET](https://mavlink.io/en/messages/common.html#FOLLOW_TARGET) 中的高度以平均海平面（AMSL）为基准。

MAVLink 要求的是海拔高度。根据 v1.17 英文指南，Android 版 QGroundControl 发送的是相对 GPS 参考椭球面的高度。两者的差值可能达到 200 m。

飞控内置的 1 m 最低安全高度限制可降低撞地风险，但飞行器仍可能飞得远高于预期。若实际高度与设定值相差很大，应先怀疑地面站的高度输出有误，改用二维跟踪。
:::

### 参数 {#parameters}

| 参数 | 作用 |
| --- | --- |
| <a id="FLW_TGT_HT"></a>[FLW_TGT_HT](../advanced_config/parameter_reference.md#FLW_TGT_HT) | 跟随高度，最小值和默认值均为 8 m（约 26 英尺）。默认二维跟踪时，以返航点或解锁位置为基准。 |
| <a id="FLW_TGT_DST"></a>[FLW_TGT_DST](../advanced_config/parameter_reference.md#FLW_TGT_DST) | 飞行器与地面站在水平面内的距离，最小 1 m，默认 8 m。 |
| <a id="FLW_TGT_FA"></a>[FLW_TGT_FA](../advanced_config/parameter_reference.md#FLW_TGT_FA) | 相对目标前进方向的跟随角。超出 −180°～+180° 时自动折算到等效角度，例如 480° 折算为 120°。 |
| <a id="FLW_TGT_ALT_M"></a>[FLW_TGT_ALT_M](../advanced_config/parameter_reference.md#FLW_TGT_ALT_M) | `0` 为二维定高跟踪，`1` 为二维跟踪并随地形起伏，`2` 为跟踪目标 GPS 高度的三维跟踪。[Android 版 QGroundControl 不可使用 `2`](#altitude-control-mode)。 |
| <a id="FLW_TGT_MAX_VEL"></a>[FLW_TGT_MAX_VEL](../advanced_config/parameter_reference.md#FLW_TGT_MAX_VEL) | 绕目标调整跟随角时的最大相对切向速度，默认 5 m/s。原文试验中 10 m/s 兼顾响应和平稳性。设得越大，绕行越快，超出飞行器实际能力时动作会很急。 |
| <a id="FLW_TGT_RS"></a>[FLW_TGT_RS](../advanced_config/parameter_reference.md#FLW_TGT_RS) | 调整目标位置动态滤波器的响应。`0.0` 对运动很敏感，也容易受位置、速度、加速度估计噪声影响。`1.0` 很稳定，但响应较慢。 |

### 使用技巧 {#tips-and-tricks}

1. 英文指南建议将[跟随距离](#FLW_TGT_DST)设在 12 m 以上，建议的最低值为 8 m。目标与飞行器两套 GPS 之间常有 3～5 m 的定位偏差，飞行器实际追踪的点可能偏离真实目标。跟得越近，偏差的影响越明显。
2. 调整跟随角的速度取决于[最大切向速度](#FLW_TGT_MAX_VEL)。按英文指南的试验结果，5～10 m/s 通常比较合适。
3. 飞手可以配合调节高度、距离和角度，改变取景效果。[俯拍视频示例](https://www.youtube.com/watch?v=o3DhvCL_M1E)将高度调到约 50 m，水平距离缩短到 1 m，获得类似卫星影像的俯视画面。

## 已知问题 {#known-issues}

- 部分 Android 设备的 GPS 接收会受到 915 MHz [SiK 数传电台](../telemetry/sik_radio.md)的干扰。使用跟随模式时，尽量拉开电台与 Android 设备之间的距离。
- v1.17 英文指南记录的 Android 版 QGroundControl 高度基准问题可能使跟随高度偏差达到 200 m，详见[高度控制方式](#altitude-control-mode)。
