# 安全与失效保护

PX4 提供多种手动和自动安全功能，用于保护周围的人员和财产，并尽可能保全飞行器。

例如，飞行器越过电子围栏或电池电量不足时，PX4 可以执行预先设定的失效保护动作。着陆后，PX4 还能自动上锁，降低人员接近飞行器时螺旋桨仍在旋转的风险。某些情况下，系统还可以终止飞行并打开降落伞。

以下各节分别介绍这些功能。

- [安全配置与失效保护](safety.md)
- [失效保护状态机仿真](safety_simulation.md)
- [电子围栏](../flying/geofence.md)
- [安全点（集结点）](../flying/plan_safety_points.md)
- [预解锁、解锁和上锁设置](../advanced_config/prearm_arm_disarm.md)
- [飞行终止设置](../advanced_config/flight_termination.md)
- [首次飞行指南](../flying/first_flight_guidelines.md)

::: tip
把[首次飞行指南](../flying/first_flight_guidelines.md)放在最后是有意为之。首飞前请先完成各项安全设置，这样才能降低首次试飞的风险。
:::
