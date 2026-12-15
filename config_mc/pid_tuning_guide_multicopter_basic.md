# 多旋翼手动 PID 整定基础

本章介绍如何手动整定 PX4 的 PID 控制回路，适用于四旋翼、六旋翼、八旋翼等[各类多旋翼机架](../airframes/airframe_reference.md#copter)。

::: tip
多数用户可以先用[自动整定](../config/autotune_mc.md)，操作更简单、耗时更短，多数机架都能取得良好效果。如果自动整定不适用，或需要精细调整，再按本章手动整定。
:::

选择与实机匹配的[机架配置](../airframes/airframe_reference.md#copter)后，默认增益通常足以让飞机安全起飞。要获得更好的飞行表现，仍建议为新装的飞机做整定。即便硬件和装配只有细微差别，例如换用了不同的电调或电机，最佳增益也可能改变。

## 读懂整定界面 {#introduction}

PID 控制器由比例（P）、积分（I）和微分（D）三部分组成。在 QGroundControl 的 **PID Tuning** 页面中，可以实时查看设定值（**Setpoint**）和实际响应（**Response**）两条曲线。整定的目标是让响应快速跟上设定值，尽量不出现超调。

![QGroundControl 角速度控制器整定界面及响应曲线](../../assets/mc_pid_tuning/qgc_mc_pid_tuning_rate_controller.png)

飞控采用分层控制，上层控制器把计算结果传给下层。整定时从最内层开始，依次调整**角速度控制器、姿态控制器、速度和位置控制器**。角速度环影响所有外环。调好它之后，其余控制器往往只需微调，甚至无须改动。

无论整定哪一级控制器、哪个轴，测试方法都相似。快速拨动相应摇杆，使设定值突然改变，观察实际响应曲线，再用滑块调整增益。横滚和俯仰通常可以先用相同的增益。

::: tip 飞行模式选择
- 整定角速度环时，可使用[特技模式](../flight_modes_mc/acro.md)、[自稳模式](../flight_modes_mc/manual_stabilized.md)或[高度模式](../flight_modes_mc/altitude.md)。
- 整定速度环和位置环时，使用[位置模式](../flight_modes_mc/position.md)，并选择 **Simple position control**，便于直接产生阶跃输入。
:::

![QGroundControl 中的 Simple position control 选项](../../assets/mc_pid_tuning/qgc_mc_pid_tuning_simple_control.png)

## 整定前的准备 {#preconditions}

- 选择与实机最接近的[默认机架配置](../config/airframe.md)，确认飞机已经具备基本飞行能力。使用需要校准的电调时，先完成[电调校准](../advanced_config/esc_calibration.md)。
- 若使用 PWM 输出，在[执行器配置](../config/actuators.md)中正确设置输出下限。下限应尽量低，同时要确保解锁后电机始终转动。
- 尽量使用 Wi-Fi 等高速遥测链路。常用的低速遥测电台通常跟不上实时反馈和绘图的要求，角速度环尤其如此。
- 整定前关闭 [MC_AIRMODE](../advanced_config/parameter_reference.md#MC_AIRMODE)。PID 整定页面提供这一选项。

### 检查 PWM 输出下限

1. **拆下所有螺旋桨。**
2. 切到特技或自稳模式，解锁，将油门降到最低。
3. 将机体分别向各方向倾斜约 60°。
4. 确认整个过程中没有任何电机停转。

::: warning
增益不合适时，飞行器可能失稳并坠机。试飞前务必配置好[紧急停机开关（Kill switch）](../config/safety.md#emergency-switches)。
:::

## 整定步骤 {#tuning-procedure}

1. 解锁、起飞并悬停。通常先使用[位置模式](../flight_modes_mc/position.md)。
2. 在 QGroundControl 中打开 **Vehicle Setup > PID Tuning**，进入 **Rate Controller** 选项卡，确认 **Airmode** 为 **Disabled**。

![Rate Controller 页中的轴选择、增益滑块和实时曲线](../../assets/mc_pid_tuning/qgc_mc_pid_tuning_rate_controller.png)

3. 设置 **Thrust curve**。PWM 或按功率控制的电调可从 `0.3` 开始。按转速控制的电调通常采用 `1`。

::: info 为什么要设推力曲线
PWM、功率控制型电调及部分 UAVCAN 电调的控制信号与推力之间存在非线性关系。在悬停推力附近调好的增益，到了大推力区间可能表现不佳。PWM 电调可从 `0.3` 开始[进一步整定推力曲线](pid_tuning_guide_multicopter.md#thrust-curve)。转速控制型电调的推力曲线为二次曲线，通常设为 `1` 即可。
:::

4. 在 **Select Tuning** 下选择 **Roll**。如勾选 **Automatic Flight Mode Switching**，按 **Start** 时会自动从位置模式切到自稳模式。否则先手动切到特技、自稳或高度模式。
5. 按 **Start** 开始记录设定值和响应曲线。快速大幅拨动横滚杆，观察图中的阶跃响应。
6. 移动三个增益滑块，再次观察响应。整定横滚角速度时，这三个滑块分别修改 `MC_ROLLRATE_K`、`MC_ROLLRATE_I` 和 `MC_ROLLRATE_D`。**滑块一动，新值就会写入飞控。**

::: tip 查看曲线
暂停记录后更便于检查曲线。缩放或平移图表时，记录会自动暂停。按 **Start** 恢复绘图，按 **Clear** 清空图表。
:::

| 增益 | 观察到的现象与调整方法 |
| --- | --- |
| P 或 K，比例增益 | 响应迟缓时提高。出现超调或振荡时降低。适当增大 D 也能抑制一定程度的超调。 |
| D，微分增益 | 增大可抑制超调和振荡。只增加到够用的程度，因为 D 会放大噪声，可能使电机过热。 |
| I，积分增益 | 用于消除稳态误差。太低时，飞行器在有风等情况下可能始终达不到设定值。太高时可能出现缓慢振荡。 |

7. 用 **Select Tuning** 依次选择俯仰和偏航，拨动对应的摇杆重复整定。俯仰可沿用横滚的初始设置。用 **Save to Clipboard** 复制横滚参数，切换到俯仰后用 **Reset from Clipboard** 导入。
8. 对姿态控制器的各轴重复整定过程。
9. 切到位置模式，整定速度和位置控制器的各轴。在 **Position control mode** 中选择 **Simple position control**，以便产生直接的阶跃输入。

![整定速度和位置控制器时所用的简单位置控制选项](../../assets/mc_pid_tuning/qgc_mc_pid_tuning_simple_control.png)

完成整定并验证飞行稳定后，离开设置页面前记得恢复 [Airmode](pid_tuning_guide_multicopter.md#airmode) 设置。
