# 无人车应用与编程接口

无人车模块已与部分 [PX4 应用和编程接口](../middleware/index.md)完成集成和测试。本章介绍如何在伴随计算机上使用 [ROS 2](../ros2/index.md)，通过 [uXRCE-DDS](../middleware/uxrce_dds.md) 与 PX4 通信。

| 接入方式 | 使用方法 |
| --- | --- |
| [PX4 ROS 2 接口](#px4-ros-2-interface)（推荐） | 注册自定义驾驶模式，发布 [RoverSetpointTypes](../ros2/px4_ros2_control_interface.md#rover-setpoints) 提供的设定值。 |
| [ROS 2 Offboard 控制](#ros-2-offboard-control) | 使用 PX4 内置的 [Offboard 模式](../flight_modes/offboard.md)，发布 [dds_topics.yaml](../middleware/dds_topics.md) 中定义的消息。 |

## PX4 ROS 2 接口 {#px4-ros-2-interface}

推荐使用 [PX4 ROS 2 接口库](../ros2/px4_ros2_interface_lib.md)。它允许应用注册自定义驾驶模式，并通过 [RoverSetpointTypes](../ros2/px4_ros2_control_interface.md#rover-setpoints) 提供无人车设定值类型。

使用接口库提供的类型，可以确保发给车辆的设定值组合构成有效的控制输入。接口库还会根据所用设定值自动设置相应的控制标志。注册自定义驾驶模式还有其他好处，详见[内置模式与外部模式的比较](../concept/flight_modes.md#internal-vs-external-modes)。

初次使用时，可先阅读 [PX4 ROS 2 接口库指南](../ros2/px4_ros2_interface_lib.md)，其中包含无人车示例应用。

## ROS 2 Offboard 控制 {#ros-2-offboard-control}

[ROS 2 Offboard 控制](../ros2/offboard_control.md)使用 PX4 内置的 [Offboard 模式](../flight_modes/offboard.md)。虽然可以按 [dds_topics.yaml](../middleware/dds_topics.md) 中的定义订阅或发布消息，但各无人车模块仅支持其中一部分主题，具体见[无人车支持的设定值](../flight_modes/offboard.md#rover)。

直接发布 PX4 内部设定值时，应用需要自行确保各设定值能组成有效的控制输入，还要通过 [OffboardControlMode](../msg_docs/OffboardControlMode.md) 设置正确的控制模式标志。这要求开发者深入了解 PX4 和无人车模块的结构。

配置时，请先阅读 [Offboard 模式](../flight_modes/offboard.md)的通用说明，再查阅[无人车支持的设定值](../flight_modes/offboard.md#rover)。
