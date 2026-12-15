# 多旋翼自动整定（Autotune）

自动整定用于调整 PX4 的角速度控制器和姿态控制器。这两组控制器直接影响飞行稳定性和操纵响应。通常只需整定一次。制造商已经完成整定且此后未改装的飞机，一般可以沿用原有设置。

::: warning 自动整定在飞行中进行
飞机必须能承受中等程度的扰动。飞手应全程观察，先通过[整定前测试](#pre-tuning-test)，并随时准备切换飞行模式来中止整定。完成后还要验证飞行器能否稳定飞行。
:::

视频演示见 [QGroundControl 中的 PX4 自动整定功能](https://www.youtube.com/watch?v=5xswOhhqrIQ)。

## 整定前测试 {#pre-tuning-test}

启动自动整定之前，飞机应当已经能飞行并自行恢复稳定。以下测试用来判断它能否安全地在位置受控的模式下飞行。

1. 完成常规飞前安全检查，确认飞行区开阔、无障碍且留有足够空间。
2. 在[高度模式](../flight_modes_mc/altitude.md)或[自稳模式](../flight_modes_mc/manual_stabilized.md)下起飞，悬停在离地约 1 m 处。
3. 用遥控器横滚杆让飞机先左倾、再右倾，然后回中。全程约 3 秒，最初只倾斜几度。飞行器应在两次振荡以内恢复稳定。
4. 重复上述动作，每次略微增加倾角。当倾角达到约 20°，飞行器仍能在两次振荡以内稳定下来时，再进行下一步。
5. 在俯仰轴上重复上述动作。仍从小角度开始，每次都确认能在两次振荡以内恢复稳定后，再增加倾角。

两个轴都通过测试后，才可开始[自动整定](#auto-tuning-procedure)。

::: warning
若飞行器不能充分稳定下来，请先按[故障排查](#troubleshooting)中的说明做必要的手动调整，再进行自动整定。
:::

## 自动整定步骤 {#auto-tuning-procedure}

选择**安全且空间充足的飞行区域**，尽量在风平稳时操作。整个过程通常约需 40 秒，具体见[整定耗时](#how-long-does-autotuning-take)。多旋翼推荐使用[高度模式](../flight_modes_mc/altitude.md)。自动整定期间请勿拨动摇杆，拨杆会终止整定。

1. 完成[整定前测试](#pre-tuning-test)。
2. 用遥控器在高度模式下起飞，让飞机与人员保持安全距离，并悬停在离地 4 至 20 m 处。
3. 在 QGroundControl 打开 **Vehicle Setup > PID Tuning**，选择 **Rate Controller** 或 **Attitude Controller** 选项卡。启用 **Autotune enabled**，此时界面显示 **Autotune** 按钮，并隐藏手动整定选项。按下 **Autotune**，仔细阅读弹出的警告，再按 **OK** 开始。

![QGroundControl 的 PID Tuning 页面及自动整定选项](../../assets/qgc/setup/autotune/autotune.png)

4. 飞机先做快速横滚动作，随后依次做俯仰和偏航动作。可从 **Autotune** 按钮旁的进度条查看进展。
5. 整定完成后手动着陆并上锁，使新参数生效。再次起飞时要格外小心，手动验证飞机是否稳定。

::: warning
一旦出现剧烈振荡，应立即着陆，再按[故障排查](#troubleshooting)中的步骤处理。
:::

若已确认飞机能在[起飞模式](../flight_modes_mc/takeoff.md)和[位置模式](../flight_modes_mc/position.md)下稳定飞行，也可用起飞模式起飞，再切到位置模式整定。可通过[参数](#apply-tuning-when-in-air-landed)选择新设置在空中还是着陆后生效。

## 大型多旋翼的自动整定 {#autotuning-large-vehicles}

大型多旋翼可能需要增大 [MC_AT_RISE_TIME](../advanced_config/parameter_reference.md#MC_AT_RISE_TIME)，延长角速度闭环阶跃响应的期望上升时间。合适的数值同时取决于机体大小和旋翼的响应速度，通常要经过几次试验才能确定。

如果在整定前测试中出现缓慢振荡，可能是姿态环相对于角速度环过快。先按[整定前出现振荡](#drone-oscillates-when-performing-the-pre-tuning-test)一节处理。

## 故障排查 {#troubleshooting}

### 整定前测试时发生振荡 {#drone-oscillates-when-performing-the-pre-tuning-test}

| 现象 | 常见原因 | 调整方法 |
| --- | --- | --- |
| 缓慢振荡，每秒一次或更慢 | 大型机上较常见，姿态环相对角速度环过快 | 将 [MC_ROLL_P](../advanced_config/parameter_reference.md#MC_ROLL_P) 和 [MC_PITCH_P](../advanced_config/parameter_reference.md#MC_PITCH_P) 每次减小 1.0。 |
| 快速振荡，每秒超过一次 | 角速度环增益过高 | 将相应轴的 [MC_ROLLRATE_K](../advanced_config/parameter_reference.md#MC_ROLLRATE_K)、[MC_PITCHRATE_K](../advanced_config/parameter_reference.md#MC_PITCHRATE_K) 或 [MC_YAWRATE_K](../advanced_config/parameter_reference.md#MC_YAWRATE_K) 每次减小 0.02。 |

### 自动整定失败 {#the-auto-tuning-sequence-fails}

如果整定期间飞机的动作幅度太小，系统辨识算法可能无法确定正确的模型系数。将 [MC_AT_SYSID_AMP](../advanced_config/parameter_reference.md#MC_AT_SYSID_AMP) 每次增大 1，然后重新启动自动整定。

### 自动整定后发生振荡 {#the-drone-oscillates-after-auto-tuning}

模型未计入延迟、饱和、变化率限制和机架弹性等影响，计算出的环路增益可能偏高。可按[整定前测试时发生振荡](#drone-oscillates-when-performing-the-pre-tuning-test)中的方法处理。

### 仍然无法完成整定 {#i-still-can-t-get-it-to-work}

请改用[延伸阅读](#see-also)中的手动整定指南。

## 可选配置 {#optional-configuration}

### 选择新参数生效的时机 {#apply-tuning-when-in-air-landed}

多旋翼默认在着陆并上锁后应用新参数。可用 [MC_AT_APPLY](../advanced_config/parameter_reference.md#MC_AT_APPLY) 更改这一行为。

| 取值 | 处理方式 |
| --- | --- |
| `0` | 只记录结果，保留原增益。适合检查算法输出。 |
| `1` | 上锁后应用新增益。多旋翼默认使用此项，飞手可在下次小心起飞时验证效果。 |
| `2` | 立即在空中应用新增益。飞控向控制器施加扰动，在随后 4 秒内监测稳定性。发现不稳定时立即恢复旧增益，通过测试后保留新增益。固定翼默认采用这一方式。 |

::: warning
在空中应用新增益有风险。无法预先保证新参数足以让飞行器保持稳定。
:::

## 开发者与 SDK {#developers-sdks}

使用 MAVLink 命令 [MAV_CMD_DO_AUTOTUNE_ENABLE](https://mavlink.io/en/messages/common.html#MAV_CMD_DO_AUTOTUNE_ENABLE) 启动自动整定。英文指南描述的实现会定期重发该命令以查询进度。`COMMAND_ACK` 返回进行中状态和完成百分比。进度达到 100%，或飞机着陆并上锁时，操作结束。

::: info 协议差异
上述轮询方式与 MAVLink 的[长时间运行命令协议](https://mavlink.io/en/services/command.html#long_running_commands)不一致。按协议应由 PX4 主动连续报告进度。英文指南撰写时，MAVSDK 尚未提供此功能。
:::

## 控制原理与适用范围 {#background-detail}

PX4 用[角速度、姿态、速度和位置控制器](../flight_stack/controller_diagrams.md)根据当前状态估计与目标设定值的偏差计算输出。角速度控制器整定不佳会影响所有飞行模式，飞机受到扰动后也需要更长时间才能恢复。

采用相近的[机架配置](airframe.md)通常能使飞机起飞。如果预设与实机硬件有差别，应整定角速度和姿态控制器。速度和位置控制器受机体动力学特性的影响较小，通常可以沿用相似机架的默认设置。

自动整定时，飞行器应在能稳定高度的模式中飞行，例如[高度模式](../flight_modes_mc/altitude.md)、[保持模式](../flight_modes_mc/hold.md)或[位置模式](../flight_modes_mc/position.md)。飞控依次向各轴施加小幅扰动，根据机体响应计算新的整定参数。固定翼默认在空中测试，测试不通过就恢复旧增益。多旋翼默认等到上锁后再应用，随后由飞手验证。

### 常见问题 {#faq}

#### 支持哪些机型 {#what-frames-types-are-supported}

支持多旋翼、固定翼，以及在多旋翼或固定翼状态飞行的混合式 VTOL。VTOL 的状态转换过程需要手动整定。理论上，其他使用角速度控制器的机型也可以采用这种方法，但本版本尚未提供相应支持。

#### 支持的机架都能成功整定吗 {#does-autotuning-work-for-all-supported-airframes}

自动整定将每个轴近似为相互独立的线性单输入单输出系统（SISO），模型只有两个极点和两个零点。若飞机的实际动力学特性与这些假设相差太大，模型就不能准确描述其行为。实践中，只要机架有足够刚度，常见固定翼和多旋翼通常能取得良好结果。

#### 自动整定需要多久 {#how-long-does-autotuning-take}

每个轴约需 5 至 20 秒。单轴超过 20 秒仍无法完成就会中止。相邻两轴之间暂停 2 秒，在空中应用新增益时还要进行 4 秒的测试。

| 默认配置 | 时间范围 | 计算方法 |
| --- | --- | --- |
| 多旋翼，整定三轴，上锁后应用 | 19 至 64 秒 | 三轴各 5 至 20 秒，加两次 2 秒间隔。 |
| 固定翼，整定三轴，在空中测试 | 25 至 70 秒 | 三轴各 5 至 20 秒，加三次 2 秒间隔和 4 秒测试。 |

两类机型通常都在约 40 秒内完成。多旋翼也可选择在空中测试，固定翼可取消空中测试或只整定部分轴，实际耗时会随之变化。

## 延伸阅读 {#see-also}

- [多旋翼手动 PID 整定基础](../config_mc/pid_tuning_guide_multicopter_basic.md)
- [多旋翼手动 PID 整定进阶](../config_mc/pid_tuning_guide_multicopter.md)
- [自动整定参数组](../advanced_config/parameter_reference.md#autotune)，多旋翼参数以 `MC_AT_` 开头。
