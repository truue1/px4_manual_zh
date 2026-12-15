# 防碰撞功能（Collision Prevention）

防碰撞功能可在飞行器撞上障碍物之前自动减速、停车。多旋翼和处于多旋翼状态的 VTOL 可在基于加速度控制的[位置模式](../flight_modes_mc/position.md)下使用此功能。将 [MPC_POS_MODE](#MPC_POS_MODE) 设为 `Acceleration based`。

飞控可以使用直接连接的测距传感器、通过 MAVLink 接入的外部测距仪或伴随计算机提供的数据，也可以合并多个来源的数据。

::: tip 先核对传感器覆盖范围
传感器量程不足时，防碰撞功能会限制最高飞行速度。默认情况下，飞行器无法朝没有测距数据的方向移动。例如，没有后方测距数据就无法后退。应让传感器覆盖所有计划飞行的方向。如果任务确实需要高速飞行，英文指南建议在不需要防碰撞功能时考虑关闭它。
:::

## 工作方式 {#overview}

飞行器越接近障碍物，飞控允许的速度就越低。飞控还会调整加速度设定值，避免飞行器沿可能发生碰撞的轨迹运动。要远离障碍物或沿其表面平行飞行，飞手给出的指令应指向不会缩短间距的方向。

如果在指令方向两侧的一定角度内找到更合适的方向，算法会对设定值做小幅修正。防碰撞功能主动干预速度设定值时，QGroundControl 会向飞手提示。

使用机载测距仪时，先按[支持的测距传感器](#rangefinder)一节完成接线和设置。由伴随计算机提供障碍物信息时，参阅[伴随计算机设置](#companion)。两种方式都需要完成 [PX4 软件配置](#px4-software-setup)。

## 支持的测距传感器 {#rangefinder}

### 蓝宝 Lanbao PSK-CM8JL65-CC5（已停产）

[Lanbao PSK-CM8JL65-CC5 红外测距传感器](../sensor/cm8jl65_ir_distance_sensor.md)只需少量额外设置即可用于防碰撞。先按产品指南连接和配置传感器，用 [CP_DIST](#CP_DIST) 启用防碰撞，再用 [SENS_CM8JL65_R_0](../advanced_config/parameter_reference.md#SENS_CM8JL65_R_0) 指定传感器朝向。

### LightWare LiDAR SF45 旋转式激光雷达

PX4 从 v1.14 起支持 [LightWare LiDAR SF45](../sensor/sf45_rotating_lidar.md)，其扫描范围为 320°。

### 其他测距仪 {#other-rangefinders}

使用其他传感器时，可能需要修改驱动程序，以便正确报告传感器朝向和视场角。

1. 按[相应传感器的说明](../sensor/rangefinders.md)将测距仪接到指定端口并完成配置，再用 [CP_DIST](#CP_DIST) 启用防碰撞。
2. 参照 `SENS_CM8JL65_R_0` 在驱动中设置朝向。也可以在传感器的 `module.yaml` 中写入固定朝向。例如，`sf0x start -d ${SERIAL_DEV} -R 25` 中的 `25` 表示 `ROTATION_DOWNWARD_FACING`，即朝下。
3. 修改驱动，让它在测距传感器的 uORB 消息中填写水平视场角 `distance_sensor_s.h_fov`。

## PX4 软件配置 {#px4-software-setup}

在 QGroundControl 中[设置下表中的参数](../advanced_config/parameters.md)。

| 参数 | 设置方法 |
| --- | --- |
| <a id="CP_DIST"></a>[CP_DIST](../advanced_config/parameter_reference.md#CP_DIST) | 允许接近障碍物的最小距离，单位为米。设为负数关闭防碰撞，默认 `-1`。 |
| <a id="CP_DELAY"></a>[CP_DELAY](../advanced_config/parameter_reference.md#CP_DELAY) | 传感器延迟与速度设定值跟踪延迟之和。详见[延迟整定](#delay_tuning)。 |
| <a id="CP_GUIDE_ANG"></a>[CP_GUIDE_ANG](../advanced_config/parameter_reference.md#CP_GUIDE_ANG) | 当附近方向的障碍物较少时，允许飞控向指令方向左右两侧各偏转的最大角度。详见[引导角整定](#angle_change_tuning)。 |
| <a id="CP_GO_NO_DATA"></a>[CP_GO_NO_DATA](../advanced_config/parameter_reference.md#CP_GO_NO_DATA) | 设为 `1` 允许朝传感器覆盖范围以外的方向移动。默认关闭（`0`）。 |
| <a id="MPC_POS_MODE"></a>[MPC_POS_MODE](../advanced_config/parameter_reference.md#MPC_POS_MODE) | 必须选择 `Acceleration based`（`4`，基于加速度）。 |

::: warning 务必给桨叶和机体留出余量
[CP_DIST](#CP_DIST) 从**传感器所在位置**量起。设置时要计入传感器到机体最外缘和螺旋桨桨尖的距离，并留出安全余量。
:::

## 算法与速度限制 {#algorithm-description}

飞控将各传感器的测量结果融合到机体周围的水平距离图中。每个扇区保存障碍物距离及最近一次观测的时间，或标记为无数据。收到运动指令后，飞控检查以指令方向为中心的整个前半平面。只要运动可能使飞行器与任一障碍物之间的距离小于允许值，就会限制速度。

::: info 译注　扇区数量
英文原文的两段算法说明分别写了 36 和 72 个扇区。v1.17 的[防碰撞模块](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/lib/collision_prevention/CollisionPrevention.hpp)根据 [ObstacleDistance](../msg_docs/ObstacleDistance.md) 消息中的数组长度确定扇区数，实际为 72，每个扇区宽 5°。
:::

飞控根据各扇区的传感器量程限制速度，让飞行器来得及在 [CP_DIST](#CP_DIST) 规定的距离前停下。计算时会考虑位置控制增益 [MPC_XY_P](../advanced_config/parameter_reference.md#MPC_XY_P)、[加加速度受限轨迹](../config_mc/mc_jerk_limited_type_trajectory.md)的 [MPC_JERK_MAX](../advanced_config/parameter_reference.md#MPC_JERK_MAX) 和 [MPC_ACC_HOR](../advanced_config/parameter_reference.md#MPC_ACC_HOR)，以及 [CP_DELAY](#CP_DELAY) 估算的延迟。

若相邻扇区的通行条件明显更好，飞控可在 [CP_GUIDE_ANG](#CP_GUIDE_ANG) 限制内修正飞手的方向指令，帮助飞行器沿障碍物绕行。没有可用测距数据的方向默认限速为零。

### 测距数据丢失 {#range-data-loss}

全部传感器超过 0.5 秒没有提供测距数据时，飞控会限制水平运动。英文指南给出的告警文字为 `No range data received, no movement allowed`，表示未收到测距数据，禁止移动。水平面内的速度设定值归零。连续 5 秒收不到数据时，飞行器会切换到[保持模式](../flight_modes_mc/hold.md)。

在测距数据仍未恢复时，如需重新移动，可以把 [CP_DIST](#CP_DIST) 设为负值，或从[位置模式](../flight_modes_mc/position.md)切到[高度模式](../flight_modes_mc/altitude.md)、[自稳模式](../flight_modes_mc/manual_stabilized.md)等其他模式。这些操作会停用防碰撞功能。

多台传感器中只有一台中断时，仍可在其余正常传感器的视场内飞行。失联传感器的数据过期后，其原来覆盖的区域将缺少有效测距数据。默认设置会限制飞行器朝该方向移动。

::: warning 无数据方向的风险
启用 [CP_GO_NO_DATA](#CP_GO_NO_DATA) 后，飞行器可以飞出传感器的覆盖范围。传感器失联也会使原有区域失去有效观测。请勿假定这些方向没有障碍物，或依赖飞控在没有有效测距数据时主动避障。
:::

### 整定延迟 CP_DELAY {#delay_tuning}

[CP_DELAY](#CP_DELAY) 要同时计入两个来源的延迟。应根据具体机型保守估算。

- **传感器延迟。** 直接连接飞控的测距传感器可近似按零计算。外部视觉系统的延迟可能高达 0.2 秒。
- **速度设定值跟踪延迟。** 英文指南给出的测量方法是在[位置模式](../flight_modes_mc/position.md)下全速飞行，随后发出停止指令，再从日志中读取实际速度相对速度设定值的滞后时间。典型值为 0.1 至 0.5 秒，取决于机体大小和整定情况。

::: tip
接近障碍物时，如果飞行器反复减速、加速、再减速，可能是设置的延迟过大。
:::

### 整定引导角 CP_GUIDE_ANG {#angle_change_tuning}

合适的引导幅度取决于机型、环境和飞手经验。将 [CP_GUIDE_ANG](#CP_GUIDE_ANG) 设为 `0` 可关闭方向引导，飞行器只沿飞手指定的方向移动。增大角度后，飞控可在更宽的范围内选择通行方向，便于穿过狭窄间隙，或在绕行时保持最小安全距离。

角度过小时，飞行器在接近障碍物后可能像被卡住一样，因为达到最小间距后只能向远离障碍物的方向移动。角度过大时，飞行器可能向飞手未指定的方向滑开。英文指南的测试中，30° 是较合适的折中值，不同机型可能需要调整。

::: info
引导功能不会主动把飞行器引向缺少传感器数据的方向。只有一台朝前的测距仪时，飞控可能缺少侧向信息，无法安全修正方向。
:::

## 加速度限制与速度补偿 {#algorithm-description-1}

### 限制加速度 {#acceleration-constraining}

以飞行器到最近障碍物的连线为基准，把飞手给出的加速度设定值分解成沿连线和垂直于连线的两个分量，然后按下图的关系分别缩放。

![随障碍物距离变化的手动加速度设定值缩放系数](../../assets/computer_vision/collision_prevention/scalefactor.png)

### 补偿当前速度 {#velocity-compensation}

飞控根据最大允许加加速度、加速度和延迟，计算仍能及时刹停的最大速度。将当前速度与这个上限比较后，利用速度控制器的比例增益 [MPC_XY_VEL_P_ACC](../advanced_config/parameter_reference.md#MPC_XY_VEL_P_ACC) 把速度差转换为加速度修正量。

### 延迟 {#delay}

速度跟踪和外部测距数据的传输都有延迟。请按[延迟整定](#delay_tuning)的方法设置 [CP_DELAY](#CP_DELAY)，使计算刹停距离时留有足够余量。

## 伴随计算机设置 {#companion}

::: warning
原有的伴随计算机项目已停止维护并归档。英文指南说明，这套实现和配置方法尚未经过验证。
:::

使用伴随计算机或外部传感器时，系统必须连续发送 [OBSTACLE_DISTANCE](https://mavlink.io/en/messages/common.html#OBSTACLE_DISTANCE) 消息，反映发现障碍物的时间和位置。

所需的最低消息频率取决于飞行速度。更新越频繁，飞行器发现障碍物后可用于反应的时间通常越充裕。早期试验的飞行速度为 4 m/s，消息频率为 10 Hz，已经达到当时视觉系统的上限。原文指出，更高速度或更低更新频率也可能可用，但未给出经验证的范围。

## Gazebo 仿真 {#gazebo-simulation}

可以在 [Gazebo](../sim_gazebo_gz/index.md) 中用 [x500_lidar_2d 模型](../sim_gazebo_gz/vehicles.md#x500-quadrotor-with-2d-lidar)测试防碰撞功能。运行以下命令启动仿真。

```sh
make px4_sitl gz_x500_lidar_2d
```

设置相关参数，在仿真世界中添加障碍物并观察飞行器的反应。下图展示了在 RViz 中看到的仿真结果。

![Gazebo 中配备二维激光雷达的 X500 的障碍物检测结果](../../assets/simulation/gazebo/vehicles/x500_lidar_2d_viz.png)

## 开发与调试工具 {#development-information-tools}

### 用 PlotJuggler 实时绘制障碍物距离与最小间距 {#plotting-obstacle-distance-and-minimum-distance-in-real-time-with-plotjuggler}

[PlotJuggler](../log/plotjuggler_log_analysis.md) 可以实时显示各方向的障碍物距离，以及最近障碍物与飞行器之间的距离。另见[操作演示视频](https://www.youtube.com/watch?v=amLheoHgwc4)。

需要让 PX4 输出融合后的测距数据，并在 PlotJuggler 中添加响应式 Lua 脚本。脚本在每个采样时刻读取 `obstacle_distance_fused`，将距离转换为直角坐标，再将结果发送给绘图工具。

1. 按[用 PlotJuggler 实时绘制 uORB 主题数据](../debug/plotting_realtime_uorb_data.md)完成准备工作。
2. 在 [dds_topics.yaml](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/modules/uxrce_dds_client/dds_topics.yaml) 的发布列表中加入 [obstacle_distance_fused](../msg_docs/ObstacleDistance.md) 主题。配置格式见 [uXRCE-DDS 桥接指南中的 DDS Topics YAML](../middleware/uxrce_dds.md#dds-topics-yaml)。

   ```yaml
   - topic: /fmu/out/obstacle_distance_fused
     type: px4_msgs::msg::ObstacleDistance
   ```

3. 在 PlotJuggler 中打开 **Tools > Reactive Script Editor**。选择 **Script Editor** 选项卡，将下面两段脚本分别放入对应的区域。

**Global code, executed once**（只执行一次的全局代码）

```lua
obs_dist_fused_xy = ScatterXY.new("obstacle_distance_fused_xy")
obs_dist_min = Timeseries.new("obstacle_distance_minimum")
```

**function(tracker_time)**（每次更新时间时执行）

```lua
obs_dist_fused_xy:clear()

i = 0
angle_offset = TimeseriesView.find("/fmu/out/obstacle_distance_fused/angle_offset")
increment = TimeseriesView.find("/fmu/out/obstacle_distance_fused/increment")
min_dist = 65535

-- Cache increment and angle_offset values at tracker_time to avoid repeated calls
local angle_offset_value = angle_offset:atTime(tracker_time)
local increment_value = increment:atTime(tracker_time)

if increment_value == nil or increment_value <= 0 then
    print("Invalid increment value: " .. tostring(increment_value))
    return
end

local max_steps = math.floor(360 / increment_value)

while i < max_steps do
    local str = string.format("/fmu/out/obstacle_distance_fused/distances[%d]", i)
    local distance = TimeseriesView.find(str)
    if distance == nil then
        print("No distance data for: " .. str)
        break
    end

    local dist = distance:atTime(tracker_time)
    if dist ~= nil and dist < 65535 then
        -- Calculate angle and Cartesian coordinates
        local angle = angle_offset_value + i * increment_value
        local y = dist * math.cos(math.rad(angle))
        local x = dist * math.sin(math.rad(angle))

        obs_dist_fused_xy:push_back(x, y)

        -- Update minimum distance
        if dist < min_dist then
            min_dist = dist
        end
    end

    i = i + 1
end

-- Push minimum distance once after the loop
if min_dist < 65535 then
    obs_dist_min:push_back(tracker_time, min_dist)
else
    print("No valid minimum distance found")
end
```

4. 在右上角输入脚本名，按 **Save**。保存后应能在 **Active Scripts** 中看到脚本。
5. 按[实时绘制 uORB 主题数据](../debug/plotting_realtime_uorb_data.md)中的步骤启动数据流。左侧应出现 `obstacle_distance_fused_xy` 和 `obstacle_distance_minimum` 两个序列。

载入新日志或以其他方式清空数据后，需要再次按 **Save** 重新启用脚本。

### 传感器数据如何进入距离图 {#sensor-data-overview}

飞控在 [obstacle_distance](../msg_docs/ObstacleDistance.md) uORB 主题中保存水平面上 72 个扇区的障碍物距离。每次收到新测量值时，就与已有地图比较，更新发生变化的扇区。下图给出了消息中各角度的定义。

![obstacle_distance 的角度定义与扇区划分](../../assets/computer_vision/collision_prevention/obstacle_distance_def.svg)

#### 旋转式激光雷达 {#rotary-lidars}

旋转式激光雷达直接将数据写入 [obstacle_distance](../msg_docs/ObstacleDistance.md) 主题。

#### 测距仪 {#rangefinders}

测距仪先向 [distance_sensor](../msg_docs/DistanceSensor.md) 主题发布数据，飞控再将数据映射到 `obstacle_distance`。传感器的朝向和水平视场角 `h_fov` 决定测量值覆盖的扇区。与视场有重叠的扇区都要登记该读数。只有 `orientation` 为 `ROTATION_CUSTOM` 时，飞控才使用四元数 `q`。

例如，以 5° 和 10° 为中心的两个扇区合起来覆盖 2.5° 至 12.5°。跨过它们之间的 7.5° 分界线时，同一读数会进入两个扇区。英文原例把跨界区间写为 9.99° 至 10.01°，与所列扇区中心不符。

#### 伴随计算机 {#companion-computers}

伴随计算机通过 ROS 2 或 MAVLink 的 [OBSTACLE_DISTANCE](https://mavlink.io/en/messages/common.html#OBSTACLE_DISTANCE) 消息更新 `obstacle_distance` 主题。
