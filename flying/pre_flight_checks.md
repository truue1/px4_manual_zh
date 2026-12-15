# QGroundControl 飞行准备状态

PX4 会在飞行前检查传感器质量和状态估计器，例如确认当前飞行模式所需的位置估计是否足够可靠。如果飞行器尚未准备就绪，PX4 会阻止解锁。

可以使用 QGroundControl 判断飞行器是否准备好起飞；更重要的是，它还能显示哪些检查未通过。

::: tip
你还可以通过[飞行器状态 LED](../getting_started/led_meanings.md)和[警告音](../getting_started/tunes.md)获知准备状态。不过，只有 QGroundControl 能准确显示 PX4 阻止解锁的具体原因。
:::

<a id="flight-readiness-status"></a>
## 飞行准备状态

QGroundControl 会在左上角的 **Q** 菜单图标附近显示总体“飞行准备状态”，如下图所示：

![QGC 左上角的飞行准备状态指示灯](../../assets/flying/qgc_flight_readiness.png)

状态分为以下三种：

- 绿色背景的“Ready to Fly（准备起飞）”：飞行器可在所有模式下飞行，并且可以解锁。
- 琥珀色背景的“Ready to Fly（准备起飞）”：飞行器在当前模式下已准备就绪并可解锁，但仍有某项检查未通过，因此无法切换到某些其他模式。
- 琥珀色背景的“Not Ready（未准备就绪）”：飞行器在当前模式下尚未准备好，不能解锁。

<a id="qgc-arming-check-report"></a>
## QGC 解锁检查报告

<Badge type="tip" text="PX4 v1.14" /> <Badge type="tip" text="QGC v4.2.0" />

在 QGroundControl 的 Fly View（飞行视图）左上角，点击[飞行准备状态](#flight-readiness-status)指示器，即可查看未通过的解锁前检查。操作说明见 [QGroundControl 飞行状态栏](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/fly_view/fly_view_toolbar.html#flight-status)。

![QGC 解锁检查报告](../../assets/flying/qgc_arming_checks_ui.png)

解锁检查报告会弹出并列出所有当前警告。每项警告右侧都有展开开关，可显示更多信息和可能的解决方法。

问题解决后，相应项目会从界面中消失。清除所有阻止解锁的问题后，可以点击解锁按钮调出确认滑块并解锁飞行器（也可以直接起飞）。

::: tip
QGC 解锁检查界面适用于 QGC Daily Build（QGC v4.2.0 及更高版本），并支持 PX4 v1.14 及更高版本。
:::

## 飞行日志

飞行前错误也会以 `PREFLIGHT FAIL` 消息的形式显示在 _QGroundControl_ 中。飞行日志中的 `estimator_status.gps_check_fail_flags` 消息会指明哪些 GPS 质量检查未通过，详见[飞行日志](../getting_started/flight_reporting.md)。

相较于日志，[解锁检查报告](#qgc-arming-check-report)能更轻松地定位失败原因。不过在早于 PX4 v1.14 的版本中，日志可能会有帮助。

## EKF 飞行前检查与错误

本节列出 [EKF2](../advanced_config/tuning_the_ecl_ekf.md) 报告的错误、相关检查及参数（这些消息也会传递到 _QGroundControl_）。本节仅供参考；要了解错误原因和解决办法，最好使用 QGC 解锁检查界面。

<a id="preflight-fail-ekf-high-imu-accel-bias"></a>
#### PREFLIGHT FAIL: EKF HIGH IMU ACCEL BIAS

EKF 的 IMU 加速度偏置，是 IMU 传感器报告的实测加速度与 EKF2 估计器预测的期望加速度之间的差值。EKF2 会融合来自多个来源的位置和/或速度数据，包括 IMU、GNSS、光流传感器等。该偏置可能在传感器启动时发生变化（“启动偏置”），也可能因噪声和温差随时间变化（“运行中偏置”）。这个数值通常应很小、接近零，这说明不同来源的加速度测量结果相互吻合。

当偏置高于某个阈值时会出现该警告（此时飞行器不能起飞）。最可能的原因是需要校准加速度计或进行温度校准：

- 如果只是_偶尔_出现警告，请[重新校准加速度计](../config/accelerometer.md)。
- 如果警告_经常_出现，请执行[温度校准](../advanced_config/sensor_thermal_calibration.md)。
- 温度校准后仍然出现警告，或无法进行温度校准时：
  - 确认问题不是由传感器或自动驾驶仪硬件引起：
    - 最简单的方法是用另一台自动驾驶仪测试相同的机架和传感器。
    - 或者，进行多次台架测试；在 [SDLOG_PROFILE](../advanced_config/parameter_reference.md#SDLOG_PROFILE) 中启用 `6: Sensor comparison`，然后[记录并比较](../dev_log/logging.md#configuration)所有加速度计的数据。
  - 尝试修改加速度偏置学习相关的调参参数。

调高这些参数会降低自动驾驶仪检测到异常的可能性，也可能改变估计器的稳定性。但如果有些传感器问题无法通过其他办法解决，可能就需要调整这些参数。（也就是说，可以通过调参改善 EKF 性能，但无法通过调参让加速度计的校准本身变得“更好”。）

::: warning
调整这些参数应是最后的手段。只有在已有数据表明此举会改善估计器性能时，才应尝试。
:::

| 参数 | 说明 |
| --- | --- |
| [EKF2_ABL_LIM](../advanced_config/parameter_reference.md#EKF2_ABL_LIM) | EKF 允许估计的最大偏置值（超过该值时，偏置会被截断，EKF 会尝试重置自身；在多 EKF 系统中，甚至可能切换到使用正常 IMU 的状态更好的 EKF）。飞行前检查时，如果估计偏置超过此参数的 75%，自动驾驶仪会报告“高加速度偏置”并阻止起飞。当前 0.4 m/s² 的默认值已经相当高；继续调高会降低自动驾驶仪发现问题的可能性。 |
| [EKF2_ABIAS_INIT](../advanced_config/parameter_reference.md#EKF2_ABIAS_INIT) | 初始偏置不确定度。如果校准准确，该值与传感器的“启动偏置”有关。若用户确认传感器校准良好、启动偏置很小，可以考虑降低此值。 |
| [EKF2_ACC_B_NOISE](../advanced_config/parameter_reference.md#EKF2_ACC_B_NOISE) | 预期的加速度计“运行中偏置”，即偏置预计每秒变化的速度。默认值足以涵盖温度变化带来的漂移。若 IMU 已进行温度校准，用户可以考虑降低该值。 |
| [EKF2_ABL_ACCLIM](../advanced_config/parameter_reference.md#EKF2_ABL_ACCLIM) | 估计器学习加速度偏置时允许的最大加速度。该限制用于防止估计器把非线性或比例因子误差误学为偏置。几乎没有用户需要修改此参数，除非完全了解其作用。 |

<a id="preflight-fail-ekf-high-imu-gyro-bias"></a>
#### PREFLIGHT FAIL: EKF HIGH IMU GYRO BIAS

- 当 EKF 估计的 IMU 陀螺仪偏置过大时，会出现此错误。
- 这里“过大”是指偏置估计超过 10 度/秒（固定上限为 20 度/秒，该错误阈值为其一半）。

<a id="preflight-fail-accel-sensors-inconsistent-check-calibration"></a>
#### PREFLIGHT FAIL: ACCEL SENSORS INCONSISTENT - CHECK CALIBRATION

- 当不同 IMU 单元的加速度测量结果不一致时，会出现此错误。
- 此检查仅适用于配有多个 IMU 的飞控。
- 此检查由参数 [COM_ARM_IMU_ACC](../advanced_config/parameter_reference.md#COM_ARM_IMU_ACC) 控制。

<a id="preflight-fail-gyro-sensors-inconsistent-check-calibration"></a>
#### PREFLIGHT FAIL: GYRO SENSORS INCONSISTENT - CHECK CALIBRATION

- 当不同 IMU 单元的角速度测量结果不一致时，会出现此错误。
- 此检查仅适用于配有多个 IMU 的飞控。
- 此检查由参数 [COM_ARM_IMU_GYR](../advanced_config/parameter_reference.md#COM_ARM_IMU_GYR) 控制。

<a id="preflight-fail-compass-sensors-inconsistent-check-calibration"></a>
#### PREFLIGHT FAIL: COMPASS SENSORS INCONSISTENT - CHECK CALIBRATION

- 当不同罗盘传感器的测量差异过大时，会出现此错误。
- 这表明校准不良、朝向设置错误或存在磁干扰。
- 此检查仅适用于连接了多个罗盘/磁力计的情况。
- 此检查由参数 [COM_ARM_MAG_ANG](../advanced_config/parameter_reference.md#COM_ARM_MAG_ANG) 控制。

<a id="preflight-fail-ekf-internal-checks"></a>
#### PREFLIGHT FAIL: EKF INTERNAL CHECKS

- 如果水平 GPS 速度、磁航向、垂直 GPS 速度或垂直位置传感器（默认是气压计；若使用了非标准参数，也可能是测距仪或 GPS）的创新量幅值过大，就会生成此错误。创新量是惯性导航计算的预测值与传感器测量值之间的差值。
- 请检查日志文件中的创新量，找出问题原因。创新量可在 `ekf2_innovations` 消息中查看。常见问题及解决方法：
  - IMU 预热期间发生漂移。重启自动驾驶仪可能解决问题；也可能需要校准 IMU 加速度计和陀螺仪。
  - 磁干扰与飞行器移动同时发生。将飞行器移至其他位置并等待，或者重新上电。
  - 磁力计校准不良，同时飞行器发生移动。重新校准。
  - 启动时受到冲击或快速移动，导致惯性导航解算异常。重启飞行器，并在启动后的前 5 秒尽量避免移动。

## 其他参数

以下参数也会影响飞行前检查。

<a id="com-arm-wo-gps"></a>
#### COM_ARM_WO_GPS

参数 [COM_ARM_WO_GPS](../advanced_config/parameter_reference.md#COM_ARM_WO_GPS) 用于控制在没有全局位置估计时是否允许解锁。

- `1`（默认值）：对于不要求位置信息的飞行模式，允许在没有位置估计的情况下解锁。
- `0`：只有当 EKF 提供全局位置估计，且 EKF 的 GPS 质量检查均通过时，才允许解锁。
