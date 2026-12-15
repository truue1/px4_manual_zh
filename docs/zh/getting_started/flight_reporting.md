# 下载日志与报告飞行问题

PX4 会详细记录飞行器状态和传感器数据。这些记录可用于分析飞行性能问题。本章介绍如何下载和分析日志，以及如何将日志提供给开发团队查阅。

::: tip
有些地区的法规要求保留飞行日志。
:::

## 从飞控下载日志 {#downloading-logs-from-the-flight-controller}

打开 [QGroundControl](https://qgroundcontrol.com/)，进入 [Analyze View → Log Download](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/analyze_view/log_download.html)（分析视图 → 日志下载），选择所需日志并下载。

![QGroundControl 的飞行日志下载页面](../../assets/qgc/analyze/log_download.jpg)

::: tip
加密日志无法通过 QGroundControl 下载，也无法直接上传到公共 Flight Review 服务。可以使用[日志加密工具](../dev_log/log_encryption.md)下载并解密，或部署[私有 Flight Review 服务器](../dev_log/log_encryption.md#flight-review-encrypted-logs)，在上传时自动用自己的私钥解密日志。
:::

## 分析日志 {#analyzing-the-logs}

将日志文件上传到在线工具 [Flight Review](https://logs.px4.io/)。上传完成后，服务会通过电子邮件发送该日志分析页的链接。

[使用 Flight Review 分析飞行日志](../log/flight_review.md)介绍如何读图，并利用图表逐一确认或排除常见问题，例如振动过大、PID 整定不佳、控制器饱和、机体不平衡或 GPS 噪声过大。

::: info
还有多种工具可用于显示和分析 PX4 日志。相关资料见[飞行分析资源](../dev_log/flight_log_analysis.md)。
:::

::: tip
如果地面站与飞行器之间有持续的高速 MAVLink 连接，可以用 QGroundControl 自动将日志直接上传到 Flight Review。普通低带宽数传链路通常不足以完成这项工作。原文中的设置入口为 **Settings → MAVLink Settings → MAVLink 2 Logging**。新版指南将上传设置列在 [PX4 Log Transfer → Upload Settings](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/settings_view/px4_log_transfer.html#upload-settings) 中。
:::

## 将日志提供给 PX4 开发者 {#sharing-the-log-files-for-review-by-px4-developers}

在[支持论坛](../contribute/support.md#forums-and-chat)讨论飞行问题或[提交 GitHub Issue](../index.md#reporting-bugs-issues) 时，可以附上对应的 [Flight Review](https://logs.px4.io/) 日志分析页链接。

## 配置日志记录 {#log-configuration}

默认日志配置已包含 Flight Review 常用的数据。要进一步调整记录内容，可修改 [SD Logging 参数](../advanced_config/parameter_reference.md#sd-logging)，或在 SD 卡上放置配置文件。具体方法见[日志记录配置](../dev_log/logging.md#configuration)。

## 常用链接 {#key-links}

- [Flight Review 在线工具](https://logs.px4.io/)
- [使用 Flight Review 分析飞行日志](../log/flight_review.md)
- [飞行日志分析资源](../dev_log/flight_log_analysis.md)
