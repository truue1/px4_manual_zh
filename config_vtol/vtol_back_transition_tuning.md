# 后转换与减速控制整定

VTOL 从固定翼转回多旋翼时，需要先把速度降下来，才能由多旋翼控制器有效接管。如果实际减速度小于 [VT_B_DEC_MSS](../advanced_config/parameter_reference.md#VT_B_DEC_MSS) 指定的预期减速度，控制器会抬高机头，帮助飞机减速。用积分增益 [VT_B_DEC_I](../advanced_config/parameter_reference.md#VT_B_DEC_I) 调节这个控制器的响应。积分增益越大，为达到目标减速度而抬头的动作越明显。

对于标准复合翼，飞行中只要满足以下任一条件，后转换就会结束，以先发生者为准。

- 前飞速度降到多旋翼巡航速度 [MPC_XY_CRUISE](../advanced_config/parameter_reference.md#MPC_XY_CRUISE) 以下。
- 转换用时达到 [VT_B_TRANS_DUR](../advanced_config/parameter_reference.md#VT_B_TRANS_DUR) 指定的最长持续时间。

::: info 译注
原文将速度条件概括为水平速度。v1.17.0 的[标准复合翼控制器](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/modules/vtol_att_control/standard.cpp)优先使用地速在机体前向轴上的分量，水平速度估计无效时才尝试使用校准空速。尾座式等其他构型的后转换结束条件有所不同。
:::

## 设置预期减速度 {#setting-expected-deceleration}

任务中如果包含 [VTOL_LAND 垂直着陆航点](https://mavlink.io/en/messages/common.html#MAV_CMD_NAV_VTOL_LAND)，飞控会根据当前速度（近似地速）和预期减速度估算减速距离，决定应在距着陆点多远处发起后转换。

调整 [VT_B_DEC_MSS](../advanced_config/parameter_reference.md#VT_B_DEC_MSS)，使飞机在后转换结束时尽量接近预定着陆点。同时要留出足够长的后转换时间，以免飞机尚未到达预定位置就已超时。

## 设置后转换最长持续时间 {#back-transition-duration}

增大 [VT_B_TRANS_DUR](../advanced_config/parameter_reference.md#VT_B_TRANS_DUR) 可给飞机更多时间减速。转换期间，固定翼推进电机停止工作，多旋翼电机的输出逐渐增加，飞机一边滑翔一边减速。

允许的转换时间越长，飞机可能滑翔得越久。需要注意，滑翔减速期间飞控只控制高度，尚不保持水平位置，因此飞机可能发生漂移。
