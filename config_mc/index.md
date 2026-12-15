# 多旋翼配置与校准流程

首次配置新多旋翼时，建议从本章开始。整个流程与其他机型大致相同，先安装固件，再配置机架几何布局和输出映射，校准传感器，设置安全功能和其他选项，最后整定控制器。

本章从[标准配置](../config/index.md)、[高级配置](../advanced_config/index.md)和[飞控外设](../peripherals/index.md)中选出多旋翼所需的步骤，并列出多旋翼专用整定指南。

## 安装固件 {#loading-firmware}

先在[飞控](../flight_controller/index.md)上[安装 PX4 固件](../config/firmware.md)。使用 QGroundControl 最方便，它会根据飞控硬件自动匹配固件。默认安装最新稳定版，也可以根据需要选择测试版或自定义固件。

## 选择和配置机架 {#frame-selection-and-configuration}

先[选择多旋翼机架](../config/airframe.md)。在[机架参考的 Copter 部分](../airframes/airframe_reference.md#copter)中查找与实机品牌和型号相符的预设。没有完全匹配的预设时，按电机数量和相对位置选择最接近的 `Generic` 通用机架。例如，使用 [X 形四旋翼](../airframes/airframe_reference.md#quadrotor-x)时，若列表中没有实机型号，就选择[通用 X 形四旋翼](../airframes/airframe_reference.md#copter_quadrotor_x_generic_quadcopter)。

选好机架后，仍可在执行器配置中增减电机、修改几何布局、分配飞控输出端口并设置输出属性。预设与实机越接近，需要手动修改的地方就越少。

::: details 选择机架时，飞控会加载哪些设置
选择机架会应用[机架配置文件](../dev_airframes/adding_a_new_frame.md#developing-a-frame-configuration)中预先定义的[参数](../advanced_config/parameters.md)。例如，[CA_AIRFRAME](../advanced_config/parameter_reference.md#CA_AIRFRAME) 设为 `0` 用于指定多旋翼类型，[CA_ROTOR_COUNT](../advanced_config/parameter_reference.md#CA_ROTOR_COUNT) 指定旋翼数量。

配置文件可以包含几何布局、输出映射、控制器整定值和校准值等全部设置。新机架预设通常只提供最基本的配置。

- **Generic 通用机架**定义机型、旋翼数量和示例位置。选好后还要输入实际几何布局，再分配输出。
- **按品牌或型号命名的机架**通常还定义了旋翼的实际位置和电机旋向。一般仍需分配输出。
:::

接下来按[执行器配置与测试](../config/actuators.md)完成以下工作。

1. 设置[电机几何布局](../config/actuators.md#motor-geometry-multicopter)，核对电机数量及各自相对位置。
2. 按实际接线把[各电机分配到飞控的物理输出端口](../config/actuators.md#actuator-outputs)。
3. 如果使用 PWM 或 OneShot 电调，在分配输出后、配置电机前进行[电调校准](../advanced_config/esc_calibration.md)，让所有电调对相同输入产生一致的输出。在完成端口映射之前无法校准。DShot 和 DroneCAN/Cyphal 电调不需要这一步。
4. 完成[电机配置](../config/actuators.md#motor-configuration)。若实际旋向与几何布局不符，请[反转相应电机](../config/actuators.md#reversing-motors)。DShot 电调可在执行器测试界面中修改旋向。PWM、OneShot 和 CAN 电调还要设置上锁、低速和高速时的输入限值，DShot 电调无须设置这些限值。

## 传感器设置与校准 {#sensor-setup-and-calibration}

PX4 通常用磁力计（罗盘）确定航向，用气压计测量高度，用陀螺仪测量机体角速度，用加速度计辅助估计姿态，并用 GPS/GNSS 获取全局位置。Pixhawk 等许多飞控内置磁力计、加速度计、陀螺仪和气压计。内置罗盘容易受干扰，因此通常还会加装外置罗盘，常见做法是选用集成罗盘的 GNSS 接收机。

先[设置传感器方向](../config/flight_controller_orientation.md)，让 PX4 知道飞控、内置传感器和外置罗盘相对于机体的安装方向。按默认方向朝前安装时，通常无须修改。然后依次校准[罗盘](../config/compass.md)、[陀螺仪](../config/gyroscope.md)和[加速度计](../config/accelerometer.md)。

测距传感器、光流传感器、空中交通防撞告警设备和相机等可选设备的设置见[飞控外设](../peripherals/index.md)。

::: info 哪些项目通常可以跳过
- 飞控已水平安装时，通常不必进行[水平校准](../config/level_horizon_calibration.md)。
- 未安装的传感器，以及多旋翼飞行控制不使用的传感器，例如[空速传感器](../config/airspeed.md)，无须配置或校准。
- 气压计和 GNSS 无须手动校准。
:::

## 设置手动控制 {#manual-control-setup}

新机调试时，能够手动接管是保障安全的必要条件。可以使用无线电遥控系统，也可以使用通过 QGroundControl 接入的操纵杆或游戏手柄。

- 使用遥控器时，完成[遥控器设置](../config/radio.md)和[飞行模式开关配置](../config/flight_mode.md)。
- 使用操纵杆或游戏手柄时，按[操纵杆设置](../config/joystick.md)配置输入和按钮对应的飞行模式。

## 安全配置 {#safety-configuration}

PX4 可在电量不足、遥控或数据链路丢失、离返航点过远等情况下自动采取措施。先[整定电池电量估算](../config/battery.md)，为低电量失效保护提供依据，再完成[安全与失效保护配置](../config/safety.md)。

## 控制器整定 {#tuning}

整定放在最后进行。开始前应已完成其他大部分安装和配置工作。角速度和姿态控制器优先使用[自动整定](../config/autotune_mc.md)。

::: info 自动整定的适用范围
机体各轴都要有足够的控制能力，动态响应也要合适。自动整定主要在竞速四旋翼和 X500 上测试过。对于靠倾转旋翼控制的三旋翼，效果可能较差。自动整定遇到问题时，再参阅[手动 PID 整定基础](pid_tuning_guide_multicopter_basic.md)和[进阶指南](pid_tuning_guide_multicopter.md)。
:::

- [滤波器与控制延迟整定](filter_tuning.md)说明如何在抑制噪声和减小控制延迟之间取舍。
- [设定值与轨迹生成器整定](mc_trajectory_tuning.md)介绍如何调整运动响应，另见[加加速度受限轨迹](mc_jerk_limited_type_trajectory.md)。
- [竞速多旋翼配置](racer_setup.md)介绍竞速机的专门设置。

## 其他资料 {#see-also}

- [QGroundControl 的 Setup 页面](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/setup_view.html)和[飞控外设指南](../peripherals/index.md)介绍各类传感器、执行器和可选设备的设置。
- [高级配置](../advanced_config/index.md)涵盖出厂与 OEM 校准、高级功能和较少使用的选项。
- 其他机型请查阅[直升机](../config_heli/index.md)、[固定翼](../config_fw/index.md)和 [VTOL](../config_vtol/index.md) 的配置与整定指南。
