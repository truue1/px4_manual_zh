# 位置模式（Position）

{{mode-icons}}

在位置模式下，横滚杆和俯仰杆分别控制飞行器沿机体左右、前后方向的对地加速度，作用类似汽车的加速踏板。油门杆控制升降速度。松杆回中后，飞行器会主动刹停、回平，并抵消风等外力的影响，保持在空间中的同一点。

按默认设置打满水平操纵杆时，飞行器先以 [MPC_ACC_HOR_MAX](#MPC_ACC_HOR_MAX) 指定的加速度加速。随着速度升高，加速度逐渐减小，直到速度达到 [MPC_VEL_MANUAL](#MPC_VEL_MANUAL) 指定的上限。

::: tip
有可靠定位时，位置模式是新手最安全的手动模式。松杆后飞行器会主动停下。在[高度模式](altitude.md)和[自稳模式](manual_stabilized.md)下，飞行器还会滑行一段距离，靠空气阻力逐渐减速。
:::

下图以 Mode 2 遥控器为例，说明各操纵杆的作用。

![多旋翼位置模式的操纵杆示意图](../../assets/flight_modes/position_mc.png)

## 着陆 {#landing}

1. 用横滚杆和俯仰杆把飞行器移到着陆点正上方。
2. 松开这两个杆，等飞行器完全停稳。
3. 缓慢下拉油门杆，直到飞行器接地。
4. 把油门杆拉到底，让飞控更快识别着陆状态。
5. 飞行器会减小螺旋桨推力，确认已着陆后，按默认设置[自动上锁](../advanced_config/prearm_arm_disarm.md#auto-disarming)。

::: warning
校准良好的飞行器很少出现以下问题。若遇到异常，请按实际情况处理。

- **水平方向停不下来**时，仍可切到[高度模式](altitude.md)操纵着陆。步骤与前面相同，但要自己用横滚杆和俯仰杆使飞行器保持在着陆点上方。落地后检查 GPS 和磁力计的安装方向及校准情况。
- **飞控未识别着陆，无法自动上锁**时，先确认飞行器已落地。保持低油门，切到[自稳模式](manual_stabilized.md)，再用摇杆组合或其他指令手动上锁。确认已落地后，也可使用紧急停机开关。
:::

## 控制原理 {#technical-summary}

本模式需要全局位置估计和手动控制输入，例如遥控器或操纵杆。飞控辅助控制横滚、俯仰和推力以抵消风扰，同时稳定偏航角速度。

- 横滚、俯仰和油门杆都位于[中位死区](#MAN_DEADZONE)内时，飞行器回平并保持 x、y、z 三个方向的位置。
- 杆量超出死区后，横滚、俯仰杆控制水平加速度，油门杆控制升降速度，偏航杆控制机头在水平面内的转动速率。
- 飞行器已着陆时，从油门最低点算起，将油门推过全行程的 62.5% 即可起飞。

### 参数 {#parameters}

[多旋翼位置控制](../advanced_config/parameter_reference.md#multicopter-position-control)参数组中的所有参数都与本模式有关。以下各项尤其值得关注。

| 参数 | 作用 |
| --- | --- |
| <a id="MAN_DEADZONE"></a>[MAN_DEADZONE](../advanced_config/parameter_reference.md#MAN_DEADZONE) | 启用位置保持的摇杆死区，默认 0.1，即全行程的 10%。 |
| <a id="MPC_Z_VEL_MAX_UP"></a>[MPC_Z_VEL_MAX_UP](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_UP) | 最大上升速度，默认 3 m/s。 |
| <a id="MPC_Z_VEL_MAX_DN"></a>[MPC_Z_VEL_MAX_DN](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_DN) | 最大下降速度，默认 1.5 m/s。 |
| <a id="MPC_LAND_ALT1"></a>[MPC_LAND_ALT1](../advanced_config/parameter_reference.md#MPC_LAND_ALT1) | 第一阶段减速高度，默认 10 m，须高于 [MPC_LAND_ALT2](#MPC_LAND_ALT2)。低于该高度后，下降速度上限在 [MPC_Z_VEL_MAX_DN](#MPC_Z_VEL_MAX_DN)（或 `MPC_Z_V_AUTO_DN`）与 [MPC_LAND_SPEED](#MPC_LAND_SPEED) 之间逐渐减小。 |
| <a id="MPC_LAND_ALT2"></a>[MPC_LAND_ALT2](../advanced_config/parameter_reference.md#MPC_LAND_ALT2) | 第二阶段减速高度，默认 5 m，须低于 `MPC_LAND_ALT1`。低于该高度后，下降速度不超过 [MPC_LAND_SPEED](#MPC_LAND_SPEED)。 |
| <a id="MPC_xxx"></a>`MPC_XXXX` | 多数 `MPC_` 参数都会影响飞行表现。例如 [MPC_THR_HOVER](../advanced_config/parameter_reference.md#MPC_THR_HOVER) 定义悬停推力。 |
| <a id="MPC_POS_MODE"></a>[MPC_POS_MODE](../advanced_config/parameter_reference.md#MPC_POS_MODE) | 指定如何将杆量转换为运动指令。自 v1.12 起默认按加速度控制（`4`，Acceleration based）。v1.17 还支持直接速度控制（`0`，Direct velocity），杆量直接对应速度设定值，不做平滑处理。 |
| <a id="MPC_ACC_HOR_MAX"></a>[MPC_ACC_HOR_MAX](../advanced_config/parameter_reference.md#MPC_ACC_HOR_MAX) | 最大水平加速度。 |
| <a id="MPC_VEL_MANUAL"></a>[MPC_VEL_MANUAL](../advanced_config/parameter_reference.md#MPC_VEL_MANUAL) | 手动飞行时的最大水平速度。 |
| <a id="MPC_LAND_SPEED"></a>[MPC_LAND_SPEED](../advanced_config/parameter_reference.md#MPC_LAND_SPEED) | 着陆下降速度，默认 0.7 m/s。 |

::: info 译注
英文位置模式和高度模式页面把最大下降速度写为 1 m/s。本卷采用 v1.17 [参数表](../advanced_config/parameter_reference.md#MPC_Z_VEL_MAX_DN)中的默认值 1.5 m/s。实际限制取决于飞行器当前的参数设置。
:::

## 定位丢失与安全保护 {#position-loss-safety}

位置模式依赖可靠的位置估计。GPS 信号丢失等原因可能使估计质量降到允许范围以下，触发[定位丢失失效保护](../config/safety.md#position-gnss-loss-failsafe)。根据失效保护配置、遥控器是否可用以及高度估计是否可靠，PX4 可能切换到高度、手动或着陆模式，也可能终止飞行。

另见[低速位置模式](position_slow.md)。
