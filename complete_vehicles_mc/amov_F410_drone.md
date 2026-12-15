# Amovlab F410 四旋翼

[Amovlab F410](https://amovlab.com/product/detail?pid=32) 是一款轴距 410 mm 的中小型无人机平台。它配有 Pixhawk 6C 开源飞控、M8N GPS、无刷电机、定制硬壳电池、Mini Homer 数传链路、光流测距模块和相机等设备。整机适用于室内外稳定飞行、教学和应用开发。

![Amovlab F410 整机](../../assets/airframes/multicopter/amovlab_f410/hero.jpg)

::: info
交付套装包含飞行所需的电池和遥控器等设备。撰写英文指南时预装的固件为 PX4 v1.15.4，后续批次可能安装其他版本。
:::

## 平台特点 {#overview}

1. Pixhawk 6C 可以融合光流和 GPS 定位数据，用于室内外稳定飞行。
2. 关键结构件采用铝合金和碳纤维，强度高，耐用性好。
3. 配套简化版上位机，便于初学者操作。平台也可用于基础的户外航拍和图像采集。
4. 支持多种开源飞控软件，包括 PX4、FMT 和 ArduPilot。
5. 机载网络摄像头可以把视频流传到 QGroundControl。
6. 机体为机载计算机、测距传感器及其他载荷留有安装空间。对外提供五路供电，其中三路为 5 V，两路为 12 V。配套的 PC-SDK 是基于 MAVSDK 的 Python 库，掌握基本的 Python 编程和坐标系知识即可开始开发。扩展方案见[厂商文档](https://docs.amovlab.com/f450-v6c-wiki/#/en/)。
7. 电池采用便于拆装的硬质外壳，能较准确地估算剩余电量，具备部分智能电池功能。

## 购买渠道 {#where-to-buy}

[Amovlab F410 产品页](https://amovlab.com/product/detail?pid=32)

## 技术数据 {#datasheet}

### F410_V6C 飞行平台规格 {#specifications}

| 整机项目 | 规格 |
| --- | --- |
| 尺寸与轴距 | 长 290 mm × 宽 290 mm × 高 240 mm，轴距 410 mm |
| 空机质量 / 最大起飞质量 | 1056 g / 2200 g |
| 最大上升速度 / 下降速度 | 1.5 m/s / 0.7 m/s |
| 最大水平速度 | 10 m/s |
| 最长悬停时间 | 21 分钟 |
| 最大倾斜角 | 30° |
| 工作温度 | 6～40 °C |
| M8N GPS 悬停精度 | 垂直 ±0.5 m，水平 ±0.8 m |
| RTK 悬停精度 | 垂直 ±0.1 m，水平 ±0.15 m |

### 飞控和感知模块 {#flight-control-and-perception}

| 飞行控制系统 | 规格 |
| --- | --- |
| 处理器 | FMU 为 STM32H743，IO 处理器为 STM32F103 |
| 加速度计 | BMI055 / ICM-42688-P |
| 陀螺仪 | BMI055 / ICM-42688-P |
| 磁力计 | IST8310 |
| 气压计 | MS5611 |
| 质量 | 59.3 g |
| 尺寸 | 84.8 mm × 44 mm × 12.4 mm |

| 光流测距模块 | 规格 |
| --- | --- |
| 质量 / 尺寸 | 5.0 g / 29 mm × 16.5 mm × 15 mm |
| 测距范围 | 0.01～8 m |
| 测距视场角 / 光流视场角 | 6° / 42° |
| 功耗 / 工作电压 | 500 mW / 4.0～5.5 V |
| 光流工作距离 | 大于 80 mm |
| 输出接口 | UART |

### 数传和相机 {#data-link-and-camera}

| 设备 | 项目 | 规格 |
| --- | --- | --- |
| 数传 | 方案 / 频段 | MINI HOMER / Sub-1 GHz |
| 数传 | 工作电压 / 最大有效距离 | 12 V / 1200 m |
| 相机 | 型号 | IVG-G4 |
| 相机 | 视频处理 | H.265+ 编码，双码流，AVI 格式 |
| 相机 | 主码流 | 2560 × 1440，18 帧/秒，或 2304 × 1296，20 帧/秒 |
| 相机 | 子码流 | 800 × 448，25 帧/秒 |
| 相机 | 工作电压 / 尺寸 | 12 V / 38 mm × 38 mm |

### 电池、充电器和遥控器 {#power-and-radio}

| 设备 | 项目 | 规格 |
| --- | --- | --- |
| 电池 | 型号 / 组合方式 | FB45 / 4S1P（四串单并） |
| 电池 | 尺寸 / 质量 | 130 mm × 65 mm × 40 mm / 470 g |
| 电池 | 充电限制电压 / 标称电压 | 16.8 V / 14.8 V |
| 电池 | 额定容量 / 额定能量 | 5000 mAh / 74 Wh |
| 充电器 | 输入电压 | 直流 9～12 V |
| 充电器 | 最大输出功率 / 电流 | 25 W / 1500 mA |
| 充电器 | 显示精度 | ±10 mV |
| 充电器 | 尺寸 / 质量 | 81 mm × 50 mm × 20 mm / 76 g |
| 遥控器 | 工作电压 | 4.5～9 V |
| 遥控器 | 通道数 / 发射功率 | 8 通道 / 小于 10 mW |
| 遥控器 | 尺寸 / 质量 | 179 mm × 81 mm × 161 mm / 310 g |

## 教程 {#tutorials}

厂商提供[英文教程](https://docs.amovlab.com/f450-v6c-wiki/#/en/)和[中文教程](https://docs.amovlab.com/f450-v6c-wiki/#/)。

## 升级固件 {#upgrading}

Amovlab 早期交付的 F410 曾搭载 PX4 v1.13。将这些飞机升级到 PX4 v1.15 时，应在[机架设置](../config/airframe.md)中选择 **X500**，再导入 [F410 的 v1.15.4 参数文件](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/docs/assets/airframes/multicopter/amovlab_f410/amovlabf410_drone_v1.15.4.params)，以适配 PX4 从 v1.14 起使用的[执行器输出配置](../config/actuators.md)。之后按需要重新整定。

如需升级到其他版本，请联系 Amovlab 获取对应说明。

## 视频 {#videos}

[F410 无人机演示](https://www.youtube.com/watch?v=RzmI1d5093I)
