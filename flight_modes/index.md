# 飞行模式导读

选择飞行模式，就能决定让飞控承担哪些工作。飞控可以辅助飞手操纵飞行器，自动完成起飞、着陆等常用动作，按计划自主飞行，也可以把控制权交给外部系统。

各类载具支持的模式有所不同。请先查阅相应的机型说明。

- [多旋翼和直升机的飞行模式](../flight_modes_mc/index.md)
- [固定翼飞行模式](../flight_modes_fw/index.md)
- [垂直起降固定翼（VTOL）飞行模式](../flight_modes_vtol/index.md)
- [无人车驾驶模式](../flight_modes_rover/index.md)

::: info
通用章节介绍多种载具共用的功能，其中有些选项在默认配置下用不到。建议先读所用机型的章节，需要了解其他配置时，再查阅[各机型的返航策略](return.md)或 [Offboard 模式与外部控制接口](offboard.md)。
:::

## 本卷阅读指引 {#reading-guide}

**译者整理**　如果你刚开始操纵多旋翼，可以从松杆后的反应来区分几种手动模式。下表假设各杆都回到中位，且各模式所需的传感器和估计值均有效。

| 模式 | 横滚杆和俯仰杆回中后 | 油门杆回中后 |
| --- | --- | --- |
| [位置](../flight_modes_mc/position.md)与[低速位置](../flight_modes_mc/position_slow.md) | 主动减速，停住后保持水平位置 | 保持高度 |
| [高度](../flight_modes_mc/altitude.md) | 自动回平，仍可能因惯性或风而漂移 | 保持高度 |
| [定高巡航](../flight_modes_mc/altitude_cruise.md) | 保留当前倾角，可能继续加速 | 保持高度 |
| [自稳](../flight_modes_mc/manual_stabilized.md) | 自动回平，不主动抵消水平漂移 | 推力由油门曲线决定，需手动修正高度 |
| [特技](../flight_modes_mc/acro.md) | 停止绕相应轴转动，保持当前姿态，可能仍处于倒飞状态 | 手动控制推力，不自动定高 |

自动模式中，[保持](../flight_modes_mc/hold.md)用于在当前位置悬停，[任务](../flight_modes_mc/mission.md)按预先上传的计划飞行，[返航](../flight_modes_mc/return.md)按配置选择目的地和航线。各章开头的图标表示操控难度或进入模式所需的条件，具体限制见相应章节。
