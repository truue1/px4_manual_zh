# 精准着陆（Precision Landing）

PX4 支持多旋翼在静止或移动的目标上精准着陆。可以在机上安装红外传感器、在着陆点放置信标，也可以由外部定位系统提供目标位置。

精准着陆有三种[启动方式](#initiating-a-precision-landing)，分别是执行[任务着陆项](#mission)、进入[返航着陆阶段](#return-mode-precision-landing)，以及直接切入[精准着陆模式](#precision-landing-flight-mode)。

::: info 定位要求
受 v1.17 位置控制器实现的限制，只有全局位置有效时才能使用精准着陆。
:::

## 工作流程 {#overview}

### 着陆策略 {#land-modes}

选择着陆策略时，关键是决定在开始着陆时看不到目标，或者下降途中丢失目标后，飞行器是否应主动搜索。

#### 必须搜索目标（Required） {#required-mode}

开始着陆时若能看到目标，就执行精准着陆。若看不到目标，飞行器会爬升到 [PLD_SRCH_ALT](../advanced_config/parameter_reference.md#PLD_SRCH_ALT) 指定的搜索高度。如果到达该高度并经过 [PLD_SRCH_TOUT](../advanced_config/parameter_reference.md#PLD_SRCH_TOUT) 指定的搜索时间后仍未发现目标，飞行器便在当前位置转为普通着陆。

::: info
使用外部定位系统时，PX4 持续收到 MAVLink 的 [LANDING_TARGET](https://mavlink.io/en/messages/common.html#LANDING_TARGET) 消息，就认为目标可见。
:::

#### 有目标时使用（Opportunistic） {#opportunistic-mode}

只有在开始着陆时已经看到目标，飞行器才会执行精准着陆。若看不到目标，就立即在当前位置按普通方式着陆。

### 着陆的三个阶段 {#landing-phases}

| 阶段 | 飞行器的动作 | 丢失目标时的处理 |
| --- | --- | --- |
| 水平接近 | 保持当前高度，水平飞向目标。水平距离小于 [PLD_HACC_RAD](#PLD_HACC_RAD) 时开始下降。 | 超过 [PLD_BTOUT](#PLD_BTOUT) 未看到目标，Required 策略启动搜索，Opportunistic 策略转为普通着陆。 |
| 在目标上方下降 | 持续修正水平位置，让飞行器对准目标中心下降。 | 与水平接近阶段相同。 |
| 最后进近 | 离地高度小于 [PLD_FAPPR_ALT](#PLD_FAPPR_ALT) 后，继续对准目标下降。 | 两种策略都会继续下降，不再搜索。 |

前两个阶段最多执行 [PLD_MAX_SRCH](#PLD_MAX_SRCH) 次搜索。各阶段和搜索分支见[着陆流程图](#landing-phases-flow-diagram)。

## 启动精准着陆 {#initiating-a-precision-landing}

### 在任务中启动 {#mission}

在[任务](../flying/missions.md)中添加 [MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND)，用命令的 `param2` 字段选择着陆策略。

### 在返航模式下启动 {#return-mode-precision-landing}

在[返航模式](../flight_modes_mc/return.md)的着陆阶段，用 [RTL_PLD_MD](#RTL_PLD_MD) 选择策略。该参数不适用于作为任务一部分规划的返航着陆目的地。两种启动方式的取值含义如下。

| `param2` 或 `RTL_PLD_MD` | 着陆行为 |
| --- | --- |
| `0` | 不使用目标，执行普通着陆。 |
| `1` | [Opportunistic](#opportunistic-mode)，开始时能看到目标才执行精准着陆。 |
| `2` | [Required](#required-mode)，必要时搜索目标。 |

### 直接切换飞行模式 {#precision-landing-flight-mode}

也可以直接进入 **Precision Land** 模式。在 [QGroundControl 的 MAVLink Console](../debug/mavlink_shell.md#qgroundcontrol-mavlink-console) 中输入以下命令即可验证。

```sh
commander mode auto:precland
```

::: info
用此命令切换时始终采用 Required 策略，不能另选着陆策略。
:::

英文指南撰写时，除触发返航外，还没有便捷的直接启动方式。QGroundControl 界面不提供该选项，[MAV_CMD_NAV_LAND](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_LAND) 仅用于任务。也可以考虑 [MAV_CMD_DO_SET_MODE](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_SET_MODE)，但要先确定 PX4 表示精准着陆所用的基本模式和自定义模式值。

## 硬件安装 {#hardware-setup}

### 红外传感器与信标 {#ir-sensor-beacon-setup}

将 [IR-LOCK 传感器](https://irlock.com/products/ir-lock-sensor-precision-landing-kit)和朝下的[测距传感器](../sensor/rangefinders.md)接到飞控上，在着陆点放置 [IR-LOCK MarkOne](https://irlock.com/collections/ir-markers) 等红外信标。英文指南给出的着陆精度约为 10 cm，普通 GPS 的误差可能达到数米。

按 [IR-LOCK 安装指南](https://irlock.readme.io/docs/getting-started)安装传感器。传感器的 x 轴应与机体的 y 轴同向，传感器的 y 轴应指向机体的 −x 方向。将原本朝前的相机向下俯转 90°，即可得到这一安装方向。

随后安装朝下的[测距传感器](../sensor/rangefinders.md)。原文报告 LidarLite v3 在此配置中表现良好。

::: info 红外干扰
许多红外测距仪在 IR-LOCK 信标附近工作不稳定。其他兼容型号请查阅 IR-LOCK 指南。
:::

## 外部定位系统 {#offboard-positioning}

外部系统需要实现 MAVLink 的[着陆目标协议](https://mavlink.io/en/services/landing_target.html)。确定目标位置的方法不限，例如可通过计算机视觉识别着陆标志。

外部系统必须用 [LANDING_TARGET](https://mavlink.io/en/messages/common.html#LANDING_TARGET) 消息发布目标坐标。PX4 接收位置坐标时要求 `frame` 为 [MAV_FRAME_LOCAL_NED](https://mavlink.io/en/messages/common.html#MAV_FRAME_LOCAL_NED)，并读取 `x`、`y`、`z` 三个分量，分别表示北、东、地向下。

::: info 译注　核对坐标原点
原文将本地 NED 坐标原点描述为返航点。实际接入时，请用 [GPS_GLOBAL_ORIGIN](https://mavlink.io/en/messages/common.html#GPS_GLOBAL_ORIGIN) 核对本地坐标原点的全球坐标，尤其注意返航点已被修改的情况。v1.17 的 [MAVLink 接收程序](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/modules/mavlink/mavlink_receiver.cpp)还要求 `position_valid` 有效，才按上述位置坐标处理消息。
:::

这种方式没有强制要求配备[测距传感器](../sensor/rangefinders.md)或其他特定传感器。飞行器对自身位置的估计越准确，通常着陆效果越好。

## 固件配置 {#firmware-configuration}

红外信标方案需要 `irlock` 和 `landing_target_estimator` 模块。多数飞控的 PX4 固件默认包含这两个模块，基于 FMUv2 的飞控默认未包含。若所用飞控缺少这些模块，可在相应的板级配置文件中把以下选项设为 `y`。示例见 [FMUv5 的 default.px4board](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/boards/px4/fmu-v5/default.px4board)。

```text
CONFIG_DRIVERS_IRLOCK=y
CONFIG_MODULES_LANDING_TARGET_ESTIMATOR=y
```

## PX4 参数配置 {#px4-configuration-parameters}

IR-LOCK 传感器默认关闭。用 [SENS_EN_IRLOCK](#SENS_EN_IRLOCK) 启用后，还要用 [LTEST_MODE](#LTEST_MODE) 指明目标是否会移动。

- **移动目标**，例如安装在行驶车辆上的信标。测量值仅用于生成精准着陆控制器的位置设定值。
- **静止目标**，例如固定在着陆坪上的信标。飞行器的位置估计器（EKF2 或 LPE）也可以利用这些观测值。

完整参数见[着陆目标估计器](../advanced_config/parameter_reference.md#landing-target-estimator)和[精准着陆](../advanced_config/parameter_reference.md#precision-land)参数组。

| 参数 | 含义与默认值 |
| --- | --- |
| <a id="SENS_EN_IRLOCK"></a>[SENS_EN_IRLOCK](../advanced_config/parameter_reference.md#SENS_EN_IRLOCK) | 外部 I²C 接口上的 IR-LOCK 传感器。`0` 关闭（默认），`1` 启用。 |
| <a id="LTEST_MODE"></a>[LTEST_MODE](../advanced_config/parameter_reference.md#LTEST_MODE) | `0` 移动目标（默认），`1` 静止目标。 |
| <a id="PLD_HACC_RAD"></a>[PLD_HACC_RAD](../advanced_config/parameter_reference.md#PLD_HACC_RAD) | 开始下降前必须进入的水平接受半径，默认 0.2 m。 |
| <a id="PLD_BTOUT"></a>[PLD_BTOUT](../advanced_config/parameter_reference.md#PLD_BTOUT) | 连续收不到目标测量值多长时间后判定目标丢失，默认 5 秒。 |
| <a id="PLD_FAPPR_ALT"></a>[PLD_FAPPR_ALT](../advanced_config/parameter_reference.md#PLD_FAPPR_ALT) | 进入最后进近阶段的离地高度，默认 0.1 m。 |
| <a id="PLD_MAX_SRCH"></a>[PLD_MAX_SRCH](../advanced_config/parameter_reference.md#PLD_MAX_SRCH) | Required 策略下的最大搜索次数，默认 3 次。 |
| <a id="RTL_PLD_MD"></a>[RTL_PLD_MD](../advanced_config/parameter_reference.md#RTL_PLD_MD) | 返航时的精准着陆策略。`0` 关闭，`1` 有目标时使用，`2` 必要时搜索目标。 |

### 校准红外信标测量比例 {#ir-beacon-scaling}

IR-LOCK 镜头畸变可能导致测量比例偏差。估计信标相对飞行器的位置和速度之前，可用 [LTEST_SCALE_X](../advanced_config/parameter_reference.md#LTEST_SCALE_X) 和 [LTEST_SCALE_Y](../advanced_config/parameter_reference.md#LTEST_SCALE_Y) 缩放测量值。两个参数的轴向以**传感器坐标系**为准。

1. 将 `LTEST_MODE` 设为移动目标。在信标上方飞行，分别做前后和左右运动，同时[记录日志](../dev_log/logging.md#configuration)中的 `landing_target_pose` 和 `vehicle_local_position`。
2. 将 `landing_target_pose.vx_rel`、`vy_rel` 分别与 `vehicle_local_position.vx`、`vy` 比较。两组数据都采用 NED 坐标系。对静止信标，信标相对速度与飞行器速度方向相反，应比较相应分量的幅值。
3. 如果信标估计速度的幅值持续偏大或偏小，调整相应的比例参数来补偿。

若已把 `LTEST_MODE` 设为静止目标，精准着陆时飞行器却缓慢地左右摆动，很可能是信标测量值的比例过大。应适当减小对应方向的比例系数。

## 仿真 {#simulation}

在 [Gazebo Classic](../sim_gazebo_classic/index.md) 中可模拟 IR-LOCK 传感器和信标。运行以下命令加载包含信标的场景，飞行器模型上配有测距仪和 IR-LOCK 相机。

```sh
make px4_sitl gazebo-classic_iris_irlock
```

可以在 Gazebo Classic 界面中直接移动信标，也可以在[仿真世界文件](https://github.com/PX4/PX4-SITL_gazebo-classic/blob/main/worlds/iris_irlock.world#L42)中修改它的位置。

## 工作原理 {#operating-principles}

### 着陆目标估计器 {#landing-target-estimator}

`landing_target_estimator` 结合 `irlock` 驱动的测量值与估计的地面高程，计算信标相对飞行器的位置。

`irlock_report` 给出从图像中心到信标的两个偏角的正切值。也可以把它们看成指向信标的向量的 x、y 分量，该向量的 z 分量为 1。根据相机与信标之间的垂直距离缩放向量，就得到相机指向信标的相对位置向量。飞控利用姿态估计，将它旋转到以机体为原点、水平且与北向对齐的坐标系中。

相对位置的 x、y 分量分别送入独立的卡尔曼滤波器。这两个滤波器既能起到低通滤波的作用，又能估计速度并剔除异常观测。

每融合一条新的 `irlock_report`，估计器就通过 `landing_target_pose` uORB 消息发布相对位置和速度。看不到信标或测量值被拒绝时，不发布新估计。

### 改善飞行器位置估计 {#enhanced-vehicle-position-estimation}

若 `LTEST_MODE` 指定目标静止，信标相对飞行器的速度就等于飞行器自身速度的相反数。位置估计器可融合这一速度观测，改善飞行器的位置和速度估计。

### 着陆流程图 {#landing-phases-flow-diagram}

下图给出了[三个着陆阶段](#landing-phases)之间的转换条件，以及搜索目标和转入普通着陆的分支。

![精准着陆各阶段及目标丢失后的处理流程](../../assets/precision_land/precland-flow-diagram.png)
