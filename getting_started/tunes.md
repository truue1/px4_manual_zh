# Pixhawk 蜂鸣器提示音

[Pixhawk 系列飞控](../flight_controller/pixhawk_series.md)用[蜂鸣器](px4_basic_concepts.md#buzzer)发出提示音，并配合[指示灯](led_meanings.md)的颜色和闪烁规律，报告解锁成功、解锁失败、电量低等状态和事件。

在 PDF 中点击“在线试听”，可跳转到英文指南中的对应音频。使用配套离线 HTML 时，可直接在表格内播放原始录音。

::: info 开发者提示
提示音定义在 [src/lib/tunes/tune_definition.desc](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/src/lib/tunes/tune_definition.desc)，可用 [tune_control 模块](../modules/modules_system.md#tune-control)测试。要查找某个声音在何处使用，可在源码中搜索 `TUNE_ID_名称`，例如 `TUNE_ID_PARACHUTE_RELEASE`。
:::

## 上电和启动阶段 {#boot-startup}

| 提示音 | 录音 | 何时播放 |
| --- | --- | --- |
| 启动音 | {{tune:1_startup_tone:startup-tone}} | 启动时成功挂载 microSD 卡。 |
| 错误音 | {{tune:2_error_tune:error-tune}} | 硬故障引发系统重启。也可能是已设置使用 PX4IO 但未检测到 IO，UAVCAN 驱动无法启动，SITL 或 HITL 下 `pwm_out_sim` 驱动无法启动，或 FMU 启动失败。 |
| 创建文件系统 | {{tune:16_make_fs:make-file-system}} | 正在格式化 microSD 卡、挂载失败或未检测到卡。格式化成功后，启动程序会再次尝试挂载。 |
| 格式化失败 | {{tune:17_format_failed:format-failed}} | 挂载失败后尝试格式化 microSD 卡，但格式化也未成功。 |
| 开始写入 PX4IO | {{tune:18_program_px4io:program-px4io}} | 开始给 PX4IO 刷写固件。 |
| PX4IO 写入成功 | {{tune:19_program_px4io_success:program-px4io-success}} | 已成功刷写 PX4IO。 |
| PX4IO 写入失败 | {{tune:20_program_px4io_fail:program-px4io-fail}} | PX4IO 刷写失败、PX4IO 无法启动，或未找到 AUX 混控器。 |

## 正常运行阶段 {#operational}

| 提示音 | 录音 | 何时播放 |
| --- | --- | --- |
| <a id="error_tune_operational"></a>错误音 | {{tune:2_error_tune:error-tune-1}} | 遥控信号丢失。 |
| 肯定提示音 | {{tune:3_notify_positive_tone:notify-positive-tone}} | 校准成功、模式切换成功、命令已接受，或安全开关已解除限制，允许解锁。 |
| 中性提示音 | {{tune:4_notify_neutral_tone:notify-neutral-tone}} | 任务有效且无警告。空速校准时提示增加气压或校准完成。安全开关已恢复保护，飞行器已上锁。 |
| 否定提示音 | {{tune:5_notify_negative_tone:notify-negative-tone}} | 校准失败或已经校准、任务无效、命令被拒绝或执行失败、模式切换被拒绝。预检失败、安全开关未解除或不在手动模式等原因也可能导致解锁或上锁请求被拒绝。 |
| 解锁警示 | {{tune:6_arming_warning:arming-warning}} | 飞行器已解锁。 |
| 解锁失败 | {{tune:10_arming_failure_tune:arming-failure-tune}} | 未能解锁。 |
| 电量告警，慢速 | {{tune:7_battery_warning_slow:battery-warning-slow}} | 电量低，参阅[电量失效保护](../config/safety.md#battery-level-failsafe)。 |
| 电量告警，快速 | {{tune:8_battery_warning_fast:battery-warning-fast}} | 电量严重不足，参阅[电量失效保护](../config/safety.md#battery-level-failsafe)。 |
| GPS 告警，慢速 | {{tune:9_gps_warning_slow:gps-warning-slow}} | GPS 告警，原文未进一步说明触发条件。 |
| 开伞提示 | {{tune:11_parachute_release:parachute-release}} | 已触发降落伞释放。 |
| 单声短鸣 | {{tune:14_single_beep:single-beep}} | 校准磁力计或罗盘时，提示开始转动机体。 |
| 已设置返航点 | {{tune:15_home_set_tune:home-set-tune}} | 返航点完成初始化，仅首次播放。 |
| 关机音 | {{tune:power_off_tune:power-off-tune}} | 飞行器正在关机。 |
