# 多旋翼滤波器整定与控制延迟

滤波可以减少传给电机的噪声，但也会增加[控制延迟](#control-latency)。两者都会影响飞行表现，噪声过大还会缩短电机寿命。本章介绍怎样根据飞行日志选择合适的滤波设置。

::: info 开始前
先按[手动 PID 整定基础](pid_tuning_guide_multicopter_basic.md)做一轮初调。此时 P、D 增益应偏低，让控制器自身不产生振荡，避免把控制振荡误判为传感器噪声。有些机架沿用默认增益即可满足这一条件。
:::

## 控制延迟 {#control-latency}

从飞行器受到实际扰动，到电机开始响应，其间的时间就是控制延迟。

::: tip
减小延迟后，通常可以提高角速度环的 P 增益，获得更好的飞行响应。延迟相差 1 ms 也可能带来明显差别。
:::

以下因素都会影响控制延迟。

- **机架和减振安装。** 刚度不足的机架和过软的减振支座会像滤波器一样引入延迟。
- **低通滤波器。** 软件和传感器芯片上的低通滤波可以抑制噪声，代价是延迟增加。
- **PX4 内部处理。** 驱动要先读取传感器信号，信号经过控制器处理后才能送到输出驱动。
- **陀螺仪最大发布频率。** 提高 [IMU_GYRO_RATEMAX](../advanced_config/parameter_reference.md#IMU_GYRO_RATEMAX) 可以缩短延迟，但会占用更多计算资源，甚至使其他进程得不到运行时间。原文仅建议在采用 STM32H7 或更新处理器的飞控上使用 4 kHz 及以上的频率。对性能较低的处理器，2 kHz 已接近极限。
- **I/O 芯片。** 在带独立 I/O 芯片的 Pixhawk 上，使用 MAIN 端口比使用 AUX 端口约多 5.4 ms 延迟。将电机接到 AUX 端口可避开这部分延迟。这项差异不适用于 Pixracer 和 Omnibus F4。
- **电调输出协议。** 为减小延迟，优先采用 [DShot](../peripherals/dshot.md)。电调不支持时可考虑 OneShot。协议在[执行器配置](../config/actuators.md)中按输出组选择。

## 滤波处理流程 {#filters}

PX4 始终按传感器原始数据的完整采样率进行采样和滤波。常见采样率为 8 kHz，具体取决于惯性测量单元（IMU）。

### 陀螺仪片上数字低通滤波器 {#on-chip-dlpf-for-the-gyro-sensor}

只要芯片允许，PX4 就会关闭片上的数字低通滤波器（DLPF）。无法关闭时，将截止频率设为芯片支持的最高值。

### 陷波滤波器 {#notch-filters}

如果低频段存在明显的窄带噪声峰，例如桨叶通过频率的谐波，可以先用陷波滤波器抑制这些分量，再进行低通滤波。这类谐波与其他噪声一样会影响电机。单靠低通滤波消除它们，通常要大幅降低截止频率，从而增加相位滞后。

#### 静态陷波 {#static-notch-filters}

陀螺仪数据可以经过一个或两个静态陷波滤波器，抑制机架弯曲模态等固定频率的窄带噪声。

| 滤波器 | 中心频率 | 带宽 |
| --- | --- | --- |
| 第一个 | [IMU_GYRO_NF0_FRQ](../advanced_config/parameter_reference.md#IMU_GYRO_NF0_FRQ) | [IMU_GYRO_NF0_BW](../advanced_config/parameter_reference.md#IMU_GYRO_NF0_BW) |
| 第二个 | [IMU_GYRO_NF1_FRQ](../advanced_config/parameter_reference.md#IMU_GYRO_NF1_FRQ) | [IMU_GYRO_NF1_BW](../advanced_config/parameter_reference.md#IMU_GYRO_NF1_BW) |

PX4 只提供两个静态陷波滤波器。如果噪声峰超过两个，通常先用它们消除前两个峰，再用低通滤波器抑制后面的峰。

#### 动态陷波 {#dynamic-notch-filters}

动态陷波可以使用电调转速反馈、机载快速傅里叶变换（FFT）分析，或同时使用两者。转速反馈用于跟踪桨叶通过频率及其谐波。FFT 还可以跟踪其他振动源的频率，例如燃油发动机振动。

转速反馈需要支持此功能的电调，例如接好遥测线的 [DShot 电调](../peripherals/esc_motors.md#dshot)、[双向 DShot](https://github.com/PX4/PX4-Autopilot/pull/23863) 或 [UAVCAN/DroneCAN 电调](../dronecan/escs.md)。启用前，确认电调报告的转速正确。必要时调整[电机磁极数](../advanced_config/parameter_reference.md#MOT_POLE_COUNT)。

| 参数 | 作用 |
| --- | --- |
| [IMU_GYRO_DNF_EN](../advanced_config/parameter_reference.md#IMU_GYRO_DNF_EN) | 动态陷波来源位掩码。第 0 位对应电调转速，第 1 位对应机载 FFT。数值 `0` 关闭，`1` 仅转速，`2` 仅 FFT，`3` 两者都用。 |
| [IMU_GYRO_FFT_EN](../advanced_config/parameter_reference.md#IMU_GYRO_FFT_EN) | 使用 FFT 作为来源时，必须启用机载 FFT。 |
| [IMU_GYRO_DNF_MIN](../advanced_config/parameter_reference.md#IMU_GYRO_DNF_MIN) | 动态陷波的最低频率，单位为 Hz。 |
| [IMU_GYRO_DNF_BW](../advanced_config/parameter_reference.md#IMU_GYRO_DNF_BW) | 每个陷波滤波器的带宽，单位为 Hz。 |
| [IMU_GYRO_DNF_HMC](../advanced_config/parameter_reference.md#IMU_GYRO_DNF_HMC) | 要滤除的谐波数量。 |

::: info 译注
英文滤波指南中列出的 `0` 和 `1` 是位编号。上表按照 v1.17 参数参考中的位掩码定义，列出了实际写入的数值。
:::

### 陀螺仪低通滤波器 {#low-pass-filter}

[IMU_GYRO_CUTOFF](../advanced_config/parameter_reference.md#IMU_GYRO_CUTOFF) 控制陀螺仪低通滤波器的截止频率。截止频率越高，控制延迟越小。下表给出近似值。

| 截止频率 | 滤波延迟 |
| --- | --- |
| 30 Hz | 8 ms |
| 60 Hz | 3.8 ms |
| 120 Hz | 1.9 ms |

提高截止频率也会让更多噪声传到电机。电机和电调可能过热，严重时会损坏。电机转速不断变化，还会缩短续航时间，使飞行器出现肉眼可见的随机轻微抽动。

### 微分项低通滤波器 {#low-pass-filter-on-d-term}

微分项（D 项）对噪声最敏感，略微增加它的延迟对性能影响较小。因此，PX4 为 D 项提供了单独的低通截止频率参数 [IMU_DGYRO_CUTOFF](../advanced_config/parameter_reference.md#IMU_DGYRO_CUTOFF)。

### 电机输出变化率限制 {#slew-rate-filter-on-motor-outputs}

电机输出还可以选配变化率限制。可在执行器设置的[多旋翼电机几何布局](../config/actuators.md#motor-geometry-multicopter)中配置，对应每台电机的 [CA_Rn_SLEW](../advanced_config/parameter_reference.md#CA_R0_SLEW) 参数，其中 `n` 为电机编号。

## 根据日志整定滤波器 {#filter-tuning}

最佳滤波设置因机而异。默认值偏保守，以便振动较大或硬件条件较差的机体也能使用。先用 [SDLOG_PROFILE](../advanced_config/parameter_reference.md#SDLOG_PROFILE) 启用高速率日志记录，这样 [Flight Review](../getting_started/flight_reporting.md) 就能显示横滚、俯仰和偏航控制信号的 FFT 图。

::: warning
如果机体振动很大，应先解决硬件和安装问题。不要靠调整滤波器掩盖机械振动。同时检查 PID 增益是否过高，尤其是 D 增益，控制器振荡也可能表现为振动。
:::

1. 每次用不同的参数飞行，结束后上锁，让各次飞行分别生成日志。可以连续完成几次试飞后再统一分析。
2. 各次试飞尽量使用相同动作。可在[自稳模式](../flight_modes_mc/manual_stabilized.md)下悬停，向各方向做横滚和俯仰动作，期间短时间提高油门。每次试飞通常不必超过 30 秒。
3. 先把 D 项截止频率 `IMU_DGYRO_CUTOFF` 设为较低的 30 Hz，将陀螺仪截止频率 `IMU_GYRO_CUTOFF` 每次提高 10 Hz。把日志上传到 [Flight Review](https://logs.px4.io)，对比 **Actuator Controls FFT** 图。重点观察约 60 Hz 及以上频段，选取噪声明显增大前的那一档截止频率。
4. 用相同方法整定 `IMU_DGYRO_CUTOFF`。两者相差过大可能影响控制效果，例如 D 项为 15 Hz、陀螺仪为 80 Hz 时就应特别留意。

### 对比三个 D 项截止频率

以下三张图来自同一架飞机。截止频率为 90 Hz 时，整体噪声开始增大，横滚轴尤其明显。因此，这架飞机选用 70 Hz 更为稳妥。

**IMU_DGYRO_CUTOFF = 40 Hz**

![D 项截止频率为 40 Hz 时的执行器控制频谱](../../assets/config/mc/filter_tuning/actuator_controls_fft_dgyrocutoff_40.png)

**IMU_DGYRO_CUTOFF = 70 Hz**

![D 项截止频率为 70 Hz 时的执行器控制频谱](../../assets/config/mc/filter_tuning/actuator_controls_fft_dgyrocutoff_70.png)

**IMU_DGYRO_CUTOFF = 90 Hz**

![D 项截止频率为 90 Hz 时的执行器控制频谱](../../assets/config/mc/filter_tuning/actuator_controls_fft_dgyrocutoff_90.png)

::: info
不同飞机的图表纵轴比例可能不同，不宜直接比较。对同一架飞机，纵轴比例保持一致，不受飞行时间长短影响。
:::

### 处理低频窄峰

如果日志中出现下图这样的明显低频峰，可以用陷波滤波器抑制它。图中的峰比常见情况窄，可尝试将 [IMU_GYRO_NF0_FRQ](../advanced_config/parameter_reference.md#IMU_GYRO_NF0_FRQ) 设为 32 Hz，[IMU_GYRO_NF0_BW](../advanced_config/parameter_reference.md#IMU_GYRO_NF0_BW) 设为 5 Hz。低通和陷波可以分别整定，采集低通滤波器整定数据之前无须先设置陷波。

![适合用中心频率 32 Hz、带宽 5 Hz 的陷波滤波器处理的噪声峰](../../assets/config/mc/filter_tuning/actuator_controls_fft_gyro_notch_32.png)

## 其他建议 {#additional-tips}

能接受多大的延迟取决于机体尺寸和用途。第一人称视角（FPV）竞速机通常追求极低延迟，原文给出的参考范围是陀螺仪截止频率约 120 Hz，D 项为 50 至 80 Hz。大型机对延迟不那么敏感，陀螺仪截止频率约 80 Hz 有时已足够。

英文指南还介绍了从较高截止频率开始整定的做法，例如从 100 Hz 开始。原文所说的默认值是 30 Hz，v1.17 的 [IMU_GYRO_CUTOFF 参数表](../advanced_config/parameter_reference.md#IMU_GYRO_CUTOFF)列出的通用默认值为 40 Hz。

::: warning 从较高频率开始试验时
每次飞行不要超过 20 至 30 秒。检查电机是否过热，留意异常声音、随机抽动等噪声过大的迹象。
:::
