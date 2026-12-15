# 飞控选型

飞控是无人载具的“大脑”。PX4 支持[多种飞控板](../flight_controller/index.md)，选型时应综合考虑安装空间、预期用途和成本。

<img src="../../assets/flight_controller/pixhawk6x/pixhawk6x_hero_upright.png" width="120px" title="Holybro Pixhawk6X"><img src="../../assets/flight_controller/cuav_pixhawk_v6x/pixhawk_v6x.jpg" width="200px" title="CUAV Pixhawk 6X"><img src="../../assets/flight_controller/cube/orange/cube_orange_hero.jpg" width="250px" title="CubePilot Cube Orange">

## Pixhawk 系列

[Pixhawk 系列](../flight_controller/pixhawk_series.md)是采用开放硬件设计的飞控，运行于 NuttX 操作系统。它提供多种外形规格，适用于不同用途和市场领域。

[符合 Pixhawk 标准的自动驾驶仪](../flight_controller/autopilot_pixhawk_standard.md)是 PX4 的参考平台，由 PX4 开发团队支持和测试，因此强烈推荐使用。

## 制造商支持的飞控

[制造商提供支持的飞控](../flight_controller/autopilot_manufacturer_supported.md)包括部分遵循 Pixhawk 标准的产品，也包括其他设计。它们的性能可以与符合 Pixhawk 标准的飞控相当，甚至更好。

## 用于计算密集型任务的自动驾驶仪

Pixhawk 等专用飞控通常不适合通用计算或运行计算密集型任务。最常见的做法是将这些应用运行在独立的机载[伴随计算机](../companion_computer/index.md)上。有些伴随计算机也能通过同一自动驾驶仪板上的独立 DSP 运行 PX4。

PX4 也可以直接运行在 Raspberry Pi 上（通常认为这种方案的稳健性不如使用独立伴随计算机或专用 DSP）：

- [Raspberry Pi 2/3 Navio2](../flight_controller/raspberry_pi_navio2.md)
- [Raspberry Pi 2/3/4 PilotPi 扩展板](../flight_controller/raspberry_pi_pilotpi.md)

## 可运行 PX4 的商用无人机

有些商用无人机出厂时已搭载 PX4，另一些则可通过更换固件来使用任务规划和其他 PX4 飞行模式。具体机型见[整机](../complete_vehicles/index.md)。
