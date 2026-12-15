# 使用 Flight Review 分析飞行日志

通过 [Flight Review](https://logs.px4.io/) 为一次飞行生成的图表，可以检查飞行器的总体状况。看懂曲线的含义只是第一步，还需要判断数值范围是否合理、曲线形态是否正常。本章结合实际日志介绍常见问题的识别方法。

## 图表的基本操作 {#general-usage}

对于需要结合飞行模式解读的图表，绘图区背景色表示记录当时所处的飞行模式。将鼠标移到图表上，可以看到对应的模式名称。

![图表背景色与飞行模式的对应关系](../../assets/flight_log_analysis/flight_review/flight_modes.png)

VTOL 的图表底部还有一条色带，蓝色表示多旋翼状态，黄色表示固定翼状态，红色表示正在转换。

把鼠标移到横轴或纵轴上滚动滚轮，只缩放该轴。把鼠标移到绘图区内滚动滚轮，则同时缩放两个轴。

## PID 跟踪性能 {#tracking}

根据当前飞行模式，控制器会跟踪位置、速度、高度或角速度设定值。不同模式下需要跟踪的量不同，例如自稳模式中没有速度设定值。

红色的 **Estimated**（估计值）曲线应当紧贴绿色的 **Setpoint**（设定值）曲线。如果两者明显偏离，多数情况下需要调整相应控制器的 PID 增益。[多旋翼 PID 整定指南](../config_mc/pid_tuning_guide_multicopter.md)提供了跟踪性能的分析方法和示例图。

::: tip
分析角速度控制器时，建议在 [SDLOG_PROFILE](../advanced_config/parameter_reference.md#SDLOG_PROFILE) 中启用高频记录配置，这样放大图表后能看到更多细节。
:::

## 振动 {#vibration}

振动是多旋翼最常见的问题之一。振动过大会降低飞行效率、缩短续航、使电机发热并加剧部件磨损。控制器也难以调到理想的响应速度，导致飞行性能下降。严重时，传感器读数会超量程而削顶，甚至使位置估计失效，造成飞行器失控飞离。

通常振动越小越好。但从完全正常到明显过大的中间区域很宽，判断时要考虑机体尺寸等因素。较大的机体惯量较大，通常允许使用更强的软件滤波，同时它的振动频率也往往较低。

::: tip
不同图表能突出不同问题。检查振动时，要结合执行器控制信号频谱、加速度功率谱密度和原始加速度三类图表判断。
:::

### 执行器控制信号的快速傅里叶变换（Actuator Controls FFT） {#actuator-controls-fft}

::: info
要显示此图，需要在 [SDLOG_PROFILE](../advanced_config/parameter_reference.md#SDLOG_PROFILE) 中启用高频记录配置。
:::

这张图显示横滚、俯仰和偏航三轴控制信号的频谱。信号取自角速度控制器的 PID 输出，可用于寻找频谱峰值和设置软件滤波器。理想情况下，只有最低频段（约 20 Hz 以下）出现一个峰，其余部分幅值很低且较平坦。

不同飞行器图表的纵轴刻度可能不同。同一架飞行器的不同飞行日志可以直接对照。

#### 振动较小的频谱示例 {#fft-good}

[QAV-R 5 英寸竞速机](../frames_multicopter/qav_r_5_kiss_esc_racer.md)的振动非常小。

![QAV-R 5 英寸竞速机的执行器控制信号频谱](../../assets/flight_log_analysis/flight_review/vibrations_good_actuator_controls_fft.png)

::: info
该机架的振动很小，因此可以显著提高[软件滤波器](../config_mc/filter_tuning.md)的截止频率，降低控制延迟。
:::

DJI F450 的振动也较小。

![DJI F450 的执行器控制信号频谱](../../assets/flight_log_analysis/flight_review/vibrations_f450_actuator_controls_fft.png)

下图为 S500 的频谱。

![S500 的执行器控制信号频谱](../../assets/flight_log_analysis/flight_review/vibrations_s500_actuator_controls_fft.png)

::: info
这张图看起来正常，但[同次飞行的原始加速度图](#raw_acc_s500)显示 X、Y 轴的振动略大。这正是需要对照多张图表的原因。
:::

#### 振动异常的频谱示例 {#fft-bad}

下图在接近 50 Hz 处有一个明显峰值。这次飞行的振动源是松动的起落架。

![起落架松动导致的 50 Hz 附近的频谱峰值](../../assets/flight_log_analysis/flight_review/vibrations_landing_gear_actuator_controls_fft.png)

### 加速度功率谱密度 {#acceleration-power-spectral-density}

这张二维时频图显示原始加速度计数据的频谱随时间的变化，图中合并了 X、Y、Z 三轴的频谱。某一区域越黄，就表示在该时刻、该频率上的响应越强。

理想情况下，只有最下方几赫兹以内的低频区域呈黄色，其余区域以绿色或蓝色为主。

#### 振动较小的时频图 {#spectrum-good}

[QAV-R 5 英寸竞速机](../frames_multicopter/qav_r_5_kiss_esc_racer.md)的振动很小，黄色区域集中在低频端。

![QAV-R 的加速度功率谱密度](../../assets/flight_log_analysis/flight_review/vibrations_good_spectral.png)

DJI F450 的振动较小。约 100 Hz 处可见螺旋桨的桨叶通过频率。

![DJI F450 的加速度功率谱密度](../../assets/flight_log_analysis/flight_review/vibrations_f450_spectral.png)

下图为 S500 的加速度功率谱密度。

![S500 的加速度功率谱密度](../../assets/flight_log_analysis/flight_review/vibrations_s500_spectral.png)

#### 振动异常的时频图 {#spectrum-bad}

下图在约 100 Hz 处有很亮的黄色条纹，提示可能存在问题。先对照其他图表，再进一步排查。

![约 100 Hz 处出现强烈的黄色条纹](../../assets/flight_log_analysis/flight_review/vibrations_too_high_spectral.png)

下图在接近 50 Hz 处有明显峰值。与前面的 FFT 示例一样，这次振动来自松动的起落架。

::: tip
这是一处突出的低频单峰，与机体本身的运动频段接近，值得注意。原文示例使用 80 Hz 的低通截止频率，难以滤除 50 Hz 振动。v1.17 的 [IMU_GYRO_CUTOFF](../advanced_config/parameter_reference.md#IMU_GYRO_CUTOFF) 通用默认值为 40 Hz，分析时请核对实际配置。
:::

![起落架松动造成的低频峰值](../../assets/flight_log_analysis/flight_review/vibrations_landing_gear_spectral.png)

最后这张时频图几乎全部呈黄色，说明振动极其严重。

::: warning
这样的振动水平已危及飞行安全。请勿继续飞行。
:::

![振动严重，整张时频图几乎都呈黄色](../../assets/flight_log_analysis/flight_review/vibrations_exceedingly_high_spectral.png)

### 原始加速度 {#raw-acceleration}

图中显示加速度计在 X、Y、Z 三个轴上的原始测量值。理想情况下，每条曲线都很细，能清楚反映飞行器的加速度变化。按经验，悬停或低速飞行时，如果 Z 轴曲线已经碰到 X 轴或 Y 轴曲线，说明振动过大。

::: tip
选取一段稳定悬停的记录，适当放大时间轴，再观察曲线之间的间隔。
:::

#### 振动较小的加速度曲线 {#accel-good}

[QAV-R 5 英寸竞速机](../frames_multicopter/qav_r_5_kiss_esc_racer.md)振动极小。

![QAV-R 的三轴原始加速度](../../assets/flight_log_analysis/flight_review/vibrations_good_accel.png)

DJI F450 的振动较小，Z 轴曲线与 X、Y 轴曲线保持明显间隔。

![DJI F450 的三轴原始加速度](../../assets/flight_log_analysis/flight_review/vibrations_f450_accel.png)

#### 接近极限或振动过大的加速度曲线 {#accel-bad}

<a id="raw_acc_s500"></a>

S500 的 X、Y 轴振动略大，这是该机架常见的现象。振动已接近影响飞行性能的临界水平。

![S500 的 X 和 Y 轴振动接近可接受上限](../../assets/flight_log_analysis/flight_review/vibrations_s500_accel.png)

起落架松动的这架飞机振动过大。注意 Z 轴曲线已经与 X、Y 轴曲线重叠。

![起落架振动导致三轴曲线重叠](../../assets/flight_log_analysis/flight_review/vibrations_landing_gear_accel.png)

另一例也有明显重叠，说明振动过大。

![振动过大时的原始加速度](../../assets/flight_log_analysis/flight_review/vibrations_too_high_accel.png)

::: warning
下例的振动极其严重，已无法保证飞行安全。请勿在这种情况下飞行。
:::

![严重振动时的原始加速度](../../assets/flight_log_analysis/flight_review/vibrations_exceedingly_high_accel.png)

### 高频原始 IMU 数据图 {#fifo_logging}

深入分析时，可以按 IMU 的完整采样率记录原始数据，具体频率取决于 IMU，通常可达数千赫兹。这样能观察到普通日志无法呈现的高频成分，便于选择减振安装方式，设置低通和陷波滤波器。

1. 将 [IMU_GYRO_RATEMAX](../advanced_config/parameter_reference.md#IMU_GYRO_RATEMAX) 设为 `400`。原文采用这一设置，让发送到系统其他部分的传感器原始数据能更紧凑地装入数据包，减少日志体积，同时保留有效数据。该参数限制控制数据发布频率，传感器仍按原始速率读取和滤波。
2. 使用写入性能良好的 SD 卡。记录 IMU 数据需要较高的持续写入带宽。如果记录速率过高，Flight Review 中会出现记录中断（Dropouts）。常见存储卡的对比见[日志记录中的 SD 卡](../dev_log/logging.md#sd-cards)。
3. 在 [SDLOG_PROFILE](../advanced_config/parameter_reference.md#SDLOG_PROFILE) 中先只选择陀螺仪或加速度计的高频 FIFO 原始数据，关闭其他记录项。如果 SD 卡性能足够好，日志很少或完全没有中断，可同时记录两种 FIFO 数据，或在其中一种 FIFO 数据的基础上启用默认记录项。

下图是用高频加速度数据绘制的功率谱密度图。

![高频 FIFO 加速度功率谱密度](../../assets/flight_log_analysis/flight_review/accel_spectral_density_fifo.png)

::: info
这里记录的是第一组 IMU 的数据。飞行控制实际使用的可能是另一组 IMU。当各组 IMU 安装方式不同，例如一组刚性固定、另一组有减振安装时，尤其要注意这一点。
:::

::: info
测试结束后，记得恢复原来的参数设置。
:::

### 处理振动问题 {#solutions}

很多情况下，仅靠日志很难确定振动源，尤其是多个振动源同时存在时。这时需要检查实机。[隔振与减振](../assembly/vibration_isolation.md)列出了可以检查的部位和降低振动的基本方法。

## 执行器输出 {#actuator-outputs}

**Actuator Outputs** 图显示发给各个电机或舵机的信号。对于 PWM 输出，通常应落在配置的最小值和最大值之间，例如 1000～2000 µs。

下图为工作正常的四旋翼。各路信号都在允许范围内，曲线大致重合，噪声不大。

![四旋翼各路执行器输出基本重合](../../assets/flight_log_analysis/flight_review/actuator_outputs_good.png)

**控制器饱和。** 一路或多路信号长时间顶在最大值上，说明控制器进入饱和。全油门飞行时这是预期现象。在任务飞行中频繁出现这种情况，则可能意味着飞机相对于可用推力过重。

**机体不平衡。** 多旋翼上，如果相邻的几台电机（四旋翼上通常是两台）平均推力指令较高，可能是机体不平衡。电机之间的实际推力差异或电调没有校准，也会形成相似的曲线。飞控通常可以自动补偿不平衡，但这会降低整机可用的最大推力，并加重部分电机的负担，最好从机体配平入手解决。

**偏航轴不平衡。** 这时图形与上一种情况相似，但输出一高一低的电机分布在相对的位置。常见原因是一台或多台电机安装倾斜。下图这架六旋翼的 1、3、6 号电机推力指令偏高。

![六旋翼的 1、3、6 号电机输出偏高](../../assets/flight_log_analysis/flight_review/actuator_outputs_hex_imbalanced.png)

**输出噪声大。** 如果信号中有大幅度的快速波动，可能是传感器噪声或机体振动经控制器传到了输出端，也可能是 PID 增益过高。前一种情况通常还能在[振动图表](#vibration)中找到迹象。下图是一个极端例子。

![执行器输出中出现大幅噪声](../../assets/flight_log_analysis/flight_review/actuator_outputs_noisy.png)

## GPS 定位不确定度 {#gps-uncertainty}

**GPS Uncertainty** 图显示 GPS 接收机报告的定位信息。下表中的数值是原文用于读图的经验参考。

| 观测项 | 如何解读 |
| --- | --- |
| 参与定位的卫星数 | 宜在 12 颗左右或更多。 |
| 水平位置精度估计 | 误差宜小于 1 米。 |
| 垂直位置精度估计 | 误差宜小于 2 米。 |
| 定位类型（GPS fix） | `3` 为三维定位，`4` 为 RTCM 码差分定位，`5` 为 RTK 浮点解，`6` 为 RTK 固定解。 |

::: info 译注
原文将 `4` 解释为 GPS 与航位推算组合定位。此处按 v1.17 的 [SensorGps 消息定义](../msg_docs/SensorGps.md)译为 RTCM 码差分定位。该消息另用 `8` 表示外推位置。
:::

## GPS 噪声与干扰 {#gps-noise-jamming}

**GPS Noise & Jamming** 图便于检查 GPS 信号是否受到干扰。卫星信号非常微弱，机载元件通过线缆传导或向外辐射的噪声一旦落入 GPS 工作频段，就可能影响接收。

::: tip
原文提示检查 USB 3 设备和线缆附近的射频干扰，并附有一份[关于 USB 3 射频干扰的技术资料](https://www.usb.org/sites/default/files/327216.pdf)。
:::

按英文指南中所用接收机的经验值，**Jamming Indicator**（干扰指标）应在 40 左右或更低。达到 80 左右或更高时，应检查设备和安装情况。受到干扰时，定位精度也会降低，可用卫星数减少，严重时会完全失去定位。

下图为未见明显干扰的例子。

![GPS 干扰指标正常的示例](../../assets/flight_log_analysis/flight_review/gps_jamming_good.png)

## 推力与磁场 {#thrust-and-magnetic-field}

**Thrust and Magnetic Field** 图同时显示推力和磁力计三轴测量向量的模长。正常情况下，整个飞行过程中磁场模长近似恒定，与推力变化无明显相关性。

![推力不断变化，磁场模长基本不变](../../assets/flight_log_analysis/flight_review/thrust_and_mag_good.png)

如果磁场模长随推力同步变化，说明电机或其他用电设备产生的电流正在影响磁场测量。应消除这种影响，否则会导致偏航估计错误。下图中两者的相关性很强。

![磁场模长随推力明显变化](../../assets/flight_log_analysis/flight_review/thrust_and_mag_correlated.png)

建议使用外置磁力计，避免使用容易受电流干扰的内置磁力计。如果已经使用外置磁力计，可以让它进一步远离大电流线路，例如加装或加长 GPS 支杆。

若磁场模长不断变化，却与推力无关，最常见的原因是校准不准确，也可能是外界干扰，例如飞机靠近金属构筑物。下图就属于这种情况。

![磁场模长不稳定，变化与推力无明显关联](../../assets/flight_log_analysis/flight_review/thrust_and_mag_uncorrelated_problem.png)

## 估计器健康监测 {#estimator-watchdog}

**Estimator Watchdog** 图反映状态估计器的健康状况。正常时各标志应始终为零，如下图所示。

![正常时估计器的各项标志均为零](../../assets/flight_log_analysis/flight_review/estimator_watchdog_good.png)

只要某个标志变为非零，就说明估计器发现了需要进一步检查的问题。多数问题与传感器有关，例如磁力计受到干扰。对照对应传感器的图表，通常有助于找出原因。

下图是磁力计出现问题时的例子。

![磁力计异常引起估计器告警](../../assets/flight_log_analysis/flight_review/estimator_watchdog_mag_problem.png)

## 传感器采样的规律性 {#sampling-regularity-of-sensor-data}

通过采样规律性图，可以区分日志写入、驱动调度和估计器数据处理方面的问题。

**日志记录中断（Logging Dropouts）。** 日志缓冲区过小、记录速率过高或 SD 卡写入性能不足，都会使记录中断次数增加。使用性能一般的存储卡时，偶尔出现中断并不罕见。

**采样间隔（Delta t）。** 这是日志中相邻两次 IMU 采样的时间差。原文示例的发布频率为 250 Hz，正常时间差接近 4 ms。若采用其他发布频率，应按相应周期判断。

- 若尖峰是正常周期的整数倍，且估计器时间偏差没有增大，说明日志记录器漏记了一些样本。记录器的调度优先级较低，偶尔会出现这种情况。
- 若尖峰并非正常周期的整数倍，说明传感器驱动的调度可能不规律，需要进一步查明原因。

**估计器时间偏差（Estimator Timeslip）。** 这是实际经过的时间与截至该时刻各次传感器积分时间之和的差值。它应当保持为零。偏差变化可能意味着估计器漏收了传感器数据，或驱动发布的积分时间不正确。飞行中修改参数也可能让偏差小幅增加，通常无需担心。

下图为采样和记录均正常的例子。

![传感器采样间隔稳定，估计器时间偏差正常](../../assets/flight_log_analysis/flight_review/sampling_regularity_good.png)

下例的记录中断次数过多。经检查，原因是所用 SD 卡性能不足。选卡时可参阅[日志记录中的 SD 卡](../dev_log/logging.md#sd-cards)。

![SD 卡写入性能不足导致大量记录中断](../../assets/flight_log_analysis/flight_review/sampling_regularity_many_drops.png)

## 日志中的系统消息 {#logged-messages}

**Logged Messages** 表列出系统错误和警告。例如，某个任务可用的栈空间即将耗尽时，就可能在这里看到提示。

每条消息都要结合飞行过程单独判断。有些消息对应预定的测试操作。下例的记录来自一次紧急停机开关测试。

![紧急停机开关测试期间记录的系统消息](../../assets/flight_log_analysis/flight_review/logged_messages.png)

## 按机型对照同一次飞行的多张图表 {#flight-frame-log-review-examples}

各类图表对问题的敏感程度不同，分析振动时尤其需要交叉核对。下面把前文的图表按机型和架次重新编组，每组三张图都来自同一次飞行。

### QAV-R 5 英寸竞速机 {#qav-r-5-racer}

这架 [QAV-R](../frames_multicopter/qav_r_5_kiss_esc_racer.md) 的振动非常小。FFT 图只有低频端出现单峰，其余部分低而平坦。功率谱密度图以绿色为主，仅低频端有少量黄色。原始加速度图上，Z 轴曲线与 X、Y 轴曲线相距很远。

![QAV-R 的执行器控制信号频谱](../../assets/flight_log_analysis/flight_review/vibrations_good_actuator_controls_fft.png)

![QAV-R 的加速度功率谱密度](../../assets/flight_log_analysis/flight_review/vibrations_good_spectral.png)

![QAV-R 的原始加速度](../../assets/flight_log_analysis/flight_review/vibrations_good_accel.png)

### DJI F450 {#dji-f450}

这架 DJI F450 振动较小，但略高于前例。FFT 图除了低频端的主峰，在约 100 Hz 的桨叶通过频率处还有小幅隆起，其余部分基本平坦。功率谱密度图以绿色为主，同样可以辨认出桨叶通过频率。原始加速度图上，Z 轴曲线与 X、Y 轴曲线明显分开。

![DJI F450 的执行器控制信号频谱](../../assets/flight_log_analysis/flight_review/vibrations_f450_actuator_controls_fft.png)

![DJI F450 的加速度功率谱密度](../../assets/flight_log_analysis/flight_review/vibrations_f450_spectral.png)

![DJI F450 的原始加速度](../../assets/flight_log_analysis/flight_review/vibrations_f450_accel.png)

### S500 {#s500}

这架 S500 的振动已接近可接受的上限。FFT 图在最低频端出现主峰，在约 100 Hz 处略有隆起，其余部分基本平坦。功率谱密度图也以绿色为主，但 100 Hz 附近的黄色区域比 DJI F450 更明显。原始加速度图上，Z 轴曲线已很接近 X、Y 轴曲线，振动再增大就会影响飞行性能。

![S500 的执行器控制信号频谱](../../assets/flight_log_analysis/flight_review/vibrations_s500_actuator_controls_fft.png)

![S500 的加速度功率谱密度](../../assets/flight_log_analysis/flight_review/vibrations_s500_spectral.png)

![S500 的原始加速度](../../assets/flight_log_analysis/flight_review/vibrations_s500_accel.png)
