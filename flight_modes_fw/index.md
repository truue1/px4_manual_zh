# 固定翼飞行模式概览

固定翼飞行模式决定飞控如何协助飞手操纵飞机。飞控还可以自动起飞、着陆，执行预先编制的任务，或接受外部系统的控制。

## 模式分类 {#overview}

手动模式由飞手使用遥控器或操纵杆驾驶，飞控提供不同程度的辅助。自动模式下，飞控可独立完成飞行。

### 常用手动模式

- [位置模式（Position）](position.md)适合已有可靠定位的飞机。拨动横滚杆，飞机做[协调转弯](https://en.wikipedia.org/wiki/Coordinated_flight)。俯仰杆控制爬升率和下降率。松杆后，飞机回平并抵消风偏，沿直线飞行。装有空速传感器时，飞控主动控制空速。
- [高度模式（Altitude）](altitude.md)是没有 GPS 定位时较安全、容易掌握的手动模式。飞手直接控制横滚角，飞控不自动保持对地航迹。
- **定高巡航模式（Altitude Cruise）** 与高度模式的操纵方法相同。[COM_RCL_EXCEPT](../advanced_config/parameter_reference.md#COM_RCL_EXCEPT) 允许为此模式单独关闭手动控制信号丢失时的失效保护。启用豁免后，飞控会把机翼调平，保持当前高度、空速和航向，直至恢复手动控制链路或退出该模式。原文强烈建议仅在数据链全程稳定的情况下考虑这项豁免，或通过 [NAV_DLL_ACT](../advanced_config/parameter_reference.md#NAV_DLL_ACT) 启用数据链丢失保护。
- [自稳模式（Stabilized）](stabilized.md)下，飞手指定横滚角、俯仰角并直接控制推力。飞控维持指定姿态和协调转弯，飞手负责高度、空速和防止失速。

### 特技与全手动飞行

- [特技模式（Acro）](acro.md)适合横滚、翻转、失速机动等特技动作。摇杆控制各轴角速度，油门直接送入控制分配模块。松杆时飞机停止转动，保留当时姿态并继续运动，即使侧立或倒飞也不会自动回平。偏航控制还取决于本模式的参数。
- [全手动模式（Manual）](manual.md)操纵难度最高。杆量直接送入控制分配模块，飞控不利用传感器反馈补偿扰动。

### 自动模式

自动飞行通常需要有效定位，如 GPS。装有空速传感器时，飞控会主动控制空速。起飞时定位无效的特殊处理见[起飞模式](takeoff.md)。

- [保持（Hold）](hold.md)在当前高度绕指定定位点盘旋，可暂停任务或为紧急接管留出时间。可通过遥控器开关或 QGroundControl 的 **Pause** 按钮启用。
- [返航（Return）](return.md)沿安全航线飞到适合着陆的地点，默认优先使用任务着陆航线。可用遥控器开关手动触发，也可由失效保护自动触发。
- [任务（Mission）](mission.md)执行已上传到飞控的[任务或飞行计划](../flying/missions.md)。
- [起飞（Takeoff）](takeoff.md)按配置执行弹射、手抛或跑道起飞。
- [着陆（Land）](land.md)启动固定翼着陆程序。常规自动着陆请参阅[任务着陆](mission.md#mission-landing)。
- [外部控制（Offboard）](../flight_modes/offboard.md#fixed-wing)按 MAVLink 或 ROS 2 发送的设定值飞行。

飞手可通过遥控器开关或地面站[切换模式](../config/flight_mode.md)。部分模式要求 GPS 已定位、配有空速传感器，或能够估计某一轴的姿态。未满足相应的飞前或飞行中条件时，PX4 会拒绝切换。

## 延伸阅读 {#further-information}

[飞行模式与开关设置](../config/flight_mode.md) · [多旋翼飞行模式](../flight_modes_mc/index.md) · [VTOL 飞行模式](../flight_modes_vtol/index.md) · [无人车驾驶模式](../flight_modes_rover/index.md)
