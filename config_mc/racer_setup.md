# 竞速多旋翼配置

本章介绍如何装配和配置竞速多旋翼，重点介绍[特技模式](../flight_modes_mc/acro.md)下的飞行表现。许多方法也适用于其他多旋翼。

竞速机速度快，设计时特意留有很大的动力余量。操纵和调试这类飞机需要一定经验，初次接触时请有经验的飞手协助。竞速机常省去 GPS 等传感器，相应地，可用的失效保护方式也会减少。

## 选择传感器 {#build-options}

最精简的竞速机只配陀螺仪和加速度计。小型竞速机容易产生较强的电磁干扰，英文指南建议避免使用飞控内置磁力计。

竞速机通常不装 GPS，一是为了减轻重量，二是为了减少坠机时容易损坏的部件。GPS 与外置磁力计组成的模块通常要装在支架上，远离大电流线路以避免磁干扰。这样一来，支架也更容易折断。

加装 GPS 也有实际好处，对新手尤其有用。

- 看不清机头朝向或需要刹停时，可让飞行器定点悬停，也有助于安全着陆。
- 可以通过开关启动[返航模式](../flight_modes_mc/return.md)，或在遥控链路丢失、电量不足时触发返航。
- 坠机后能查到最后一次定位的位置。
- 日志包含飞行轨迹，可以三维回放，帮助分析和改进特技动作。

::: info
剧烈的特技动作可能使 GPS 短暂失去定位。英文指南说明，这时若选择[位置模式](../flight_modes_mc/position.md)，飞控会暂时使用[高度模式](../flight_modes_mc/altitude.md)，直至位置估计恢复有效。
:::

## 硬件安装 {#hardware-setup}

完整装机过程见 [QAV-R 5 英寸 KISS 电调竞速机装机记录](../frames_multicopter/qav_r_5_kiss_esc_racer.md)。以下两项对飞行表现影响较大。

### 减振安装 {#vibration-setup}

可以用减振泡棉固定飞控，也可采用 [O 形圈悬挂](../frames_multicopter/qav_r_5_kiss_esc_racer.md#mounting)。没有一种安装方式适合所有机架。选用质量可靠的机架、电机和螺旋桨，通常能减少振动问题。务必使用**做好动平衡的螺旋桨**。

### 重心 {#center-of-gravity}

让重心尽量接近推力中心。左右平衡通常容易实现，前后平衡可能需要反复调整。可以前后移动电池，找到合适位置后在机架上做标记，以便每次装回同一位置。

积分项能补偿部分不平衡，自定义混控也能改善效果。装配阶段应尽量先消除机体本身的不平衡。

## 软件配置 {#software-setup}

完成装配后，按[标准配置流程](../config/index.md)进行设置。选择与实机最接近的[机架](../config/airframe.md)。竞速机常用 [Generic 250 Racer](../airframes/airframe_reference.md#copter_quadrotor_x_generic_250_racer)，它会加载一组竞速专用的默认参数。

- 在[执行器配置](../config/actuators.md)中为相应输出组选择 OneShot 或 DShot 协议。
- 用 [MC_ROLLRATE_MAX](../advanced_config/parameter_reference.md#MC_ROLLRATE_MAX)、[MC_PITCHRATE_MAX](../advanced_config/parameter_reference.md#MC_PITCHRATE_MAX) 和 [MC_YAWRATE_MAX](../advanced_config/parameter_reference.md#MC_YAWRATE_MAX) 设置自稳模式各轴的最大角速度，用 [MPC_MAN_TILT_MAX](../advanced_config/parameter_reference.md#MPC_MAN_TILT_MAX) 设置最大倾角。
- 原文给出的竞速机设置将最小手动推力 [MPC_MANTHR_MIN](../advanced_config/parameter_reference.md#MPC_MANTHR_MIN) 设为 `0`。该参数说明指出，推力过低会使机体失去调节姿态所需的力矩余量。请结合 [Airmode 的工作原理](pid_tuning_guide_multicopter.md#airmode)理解这一设置。

### 状态估计器 {#estimator}

配备 GPS 的飞机可使用默认估计器，跳过本节。对于没有 GPS 的竞速机，原文介绍了不依赖磁力计或气压计的独立四元数姿态估计器（Q 估计器）。

::: warning 版本与固件支持
v1.17 参数表将独立姿态估计器和 LPE 标为 `unsupported`。以下保留英文竞速机指南的配置说明。切换前请核实所用固件包含目标估计器并能正常运行，详见[切换状态估计器](../advanced/switching_state_estimators.md#how-to-enable-different-estimators)。
:::

| 配置项目 | 英文指南中的设置 |
| --- | --- |
| 选择 Q 估计器 | [ATT_EN](../advanced_config/parameter_reference.md#ATT_EN) 设为 `1`，[EKF2_EN](../advanced_config/parameter_reference.md#EKF2_EN) 和 [LPE_EN](../advanced_config/parameter_reference.md#LPE_EN) 设为 `0`。 |
| 传感器是否存在 | 没有磁力计时将 [SYS_HAS_MAG](../advanced_config/parameter_reference.md#SYS_HAS_MAG) 设为 `0`。没有气压计时将 [SYS_HAS_BARO](../advanced_config/parameter_reference.md#SYS_HAS_BARO) 设为 `0`。 |
| Q 估计器初始参数 | [ATT_ACC_COMP](../advanced_config/parameter_reference.md#ATT_ACC_COMP) 设为 `0`，[ATT_W_ACC](../advanced_config/parameter_reference.md#ATT_W_ACC) 设为 `0.4`，[ATT_W_GYRO_BIAS](../advanced_config/parameter_reference.md#ATT_W_GYRO_BIAS) 设为 `0`。之后可再调整。 |

### 失效保护 {#failsafe}

配置[遥控链路丢失和低电量失效保护](../config/safety.md)。原文对无 GPS 竞速机提到 **Lockdown**，即停止电机。v1.17 的[遥控信号丢失动作](../advanced_config/parameter_reference.md#NAV_RCL_ACT)和[低电量动作](../advanced_config/parameter_reference.md#COM_LOW_BAT_ACT)分别定义，均未列出同名选项，配置时请逐项核对实际可用动作。

::: warning 台架检查
**先拆下全部螺旋桨**，再在台架上解锁并关闭遥控器，验证失联后的动作。务必分配、测试并练习使用[紧急停机开关](../config/safety.md#kill-switch)或[解锁与上锁开关](../config/safety.md#arm-disarm-switch)。
:::

### 第一轮 PID 整定 {#pid-tuning}

对于需要校准的电调，应先完成校准。确认飞机使用默认设置能飞行后，先按[手动 PID 整定基础](pid_tuning_guide_multicopter_basic.md)初调。P、D 增益暂时留得偏低，确保控制器不会产生容易误判为噪声的振荡。有些机架使用默认增益即可。完成[滤波器整定](#filter-tuning)后再做第二轮 PID 整定。

### 控制延迟 {#control-latency}

控制延迟是从机体受到实际扰动到电机开始作出响应的时间。对竞速机来说，即便只差 1 ms 也可能影响操纵感受。延迟越小，往往越有条件提高角速度环的 P 增益。

- 过软的机架和减振支座会像滤波器一样增加延迟。传感器片上和软件中的[低通滤波器](filter_tuning.md)也会增加延迟。
- PX4 的传感器驱动、控制器和输出驱动处理信号都需要时间。
- 在配有独立 I/O 芯片的 Pixhawk 上，MAIN 输出比 AUX 输出约多 5.4 ms 延迟。可用 AUX 端口避开这部分延迟。该差异不适用于 Pixracer 和 Omnibus F4。
- 在[执行器配置](../config/actuators.md)中优先选用 [DShot](../peripherals/dshot.md)，不支持时可考虑 OneShot。

### 滤波器整定 {#filter-tuning}

抑制噪声和缩短控制延迟都影响飞行表现。如何在两者之间取舍，见[滤波器整定与控制延迟](filter_tuning.md)。

### 第二轮 PID 整定 {#pid-tuning-second-round}

再次按[手动 PID 整定基础](pid_tuning_guide_multicopter_basic.md)调整增益，在保持稳定的前提下尽量提高跟踪性能。这一轮还要按[进阶指南](pid_tuning_guide_multicopter.md#thrust-curve)调整推力曲线。

### Airmode {#airmode}

确认低油门和高油门下都能稳定飞行后，可通过 [MC_AIRMODE](../advanced_config/parameter_reference.md#MC_AIRMODE) 启用 [Airmode](pid_tuning_guide_multicopter.md#airmode)，在低油门时保留角速度跟踪能力和姿态控制余量。
