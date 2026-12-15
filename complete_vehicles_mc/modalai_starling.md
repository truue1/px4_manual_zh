# ModalAI Starling 自主飞行开发套件

[Starling 系列](https://www.modalai.com/pages/starlings)是基于 [VOXL 2](../flight_controller/modalai_voxl_2.md) 和 PX4 的同步定位与建图（SLAM）开发机。机载传感器和载荷在尺寸、重量和功耗（SWaP）方面针对室内外自主导航进行了优化。Starling 采用列入 Blue UAS Framework 的 VOXL 2 飞控，整机重 275 g，原文给出的室内自主飞行时间约为 30 分钟。

![ModalAI Starling 前视图](../../assets/hardware/complete_vehicles/modalai_starling/starling_front_hero.jpg)

ModalAI 的 PX4 Autonomy Developer Kit 以 Starling 为基础。[VOXL 2](../flight_controller/modalai_voxl_2.md) 将伴随计算机和 PX4 飞控集成在一个小型模块上。套件还配有图像传感器、GPS 和通信模块，以装配完成的整机形式交付。ModalAI 的[开放式 SDK](https://docs.modalai.com/voxl-developer-bootcamp/) 已预置用于视觉辅助飞行的自主导航模型，便于开发应用和验证原型。

本章介绍硬件组成和起飞前仍需完成的设置，并提供首次飞行、Wi-Fi 设置等配套资料。

::: info
完整的产品资料和后续更新见 [Starling V2 文档](https://docs.modalai.com/starling-v2)。首次使用 VOXL 时，建议先阅读 [VOXL Bootcamp 开发教程](https://docs.modalai.com/voxl-developer-bootcamp/)，熟悉软硬件的核心功能。
:::

## 购买渠道 {#where-to-buy}

[ModalAI PX4 Autonomy Developer Kit 产品页](https://www.modalai.com/products/px4-autonomy-developer-kit?variant=46969885950256)

## 硬件概览 {#hardware-overview}

![Starling 机身部件位置及字母标记](../../assets/hardware/complete_vehicles/modalai_starling/mrb_d0005_4_v2_c6_m22__callouts_a.jpg)

| 图中标记 | 部件 | 厂商料号或型号（MPN） |
| --- | --- | --- |
| A | VOXL 2 | MDK-M0054-1 |
| B | VOXL 四合一电调 | MDK-M0117-1 |
| C | 气压计防护罩 | M10000533 |
| D | 飞行时间（ToF）图像传感器，PMD | MDK-M0040 |
| E | 跟踪相机图像传感器，OV7251 | M0014 |
| F | 高分辨率图像传感器，IMX214 | M0025-2 |
| G | AC600 USB 无线网卡 | AWUS036EACS |
| H | GNSS/GPS 模块和罗盘 | M10-5883 |
| I | 915 MHz ELRS 接收机 | BetaFPV Nano RX |
| J | VOXL 2 上的 USB-C 接口（图中未显示） | — |
| K | VOXL 电源模块 | MCCA-M0041-5-B-T |
| L | 4726FM 螺旋桨 | M10000302 |
| M | 1504 电机 | — |
| N | XT30 电源连接器 | — |

## 硬件数据 {#datasheet}

### 主要规格 {#specifications}

| 项目 | 规格 |
| --- | --- |
| 飞控 | VOXL 2 |
| 起飞质量 | 275 g，不含电池时为 172 g |
| 对角轴距 | 211 mm |
| 飞行时间 | 超过 30 分钟 |
| 电机 | 1504 |
| 螺旋桨 | 120 mm |
| 机架 | 3 mm 碳纤维板 |
| 电调 | ModalAI VOXL 四合一电调 V2 |
| GPS | u-blox M10 |
| 遥控接收机 | 915 MHz ELRS |
| 电源模块 | ModalAI Power Module v3，5 V / 6 A |
| 电池 | Sony VTC6 3000 mAh 2S，或配有 XT30 接头的 2S 18650 电池组 |
| 高度 | 83 mm |
| 宽度 | 187 mm（桨叶折叠） |
| 长度 | 142 mm（桨叶折叠） |

### 硬件接线图 {#hardware-wiring-diagram}

![VOXL 2、相机、定位与供电模块的接线关系](../../assets/hardware/complete_vehicles/modalai_starling/d0005_compute_wiring_d.jpg)

## 操作教程 {#tutorials}

### 设置 ELRS 遥控链路 {#elrs-set-up}

使用这套基于 VOXL 2 的开发机之前，要先将机载 ELRS（ExpressLRS）接收机与遥控发射机对频，确保遥控链路连接可靠、响应正常。

#### 设置接收机 {#setting-up-the-receiver}

1. 给飞机上电。ELRS 接收机的蓝色指示灯开始闪烁，表示接收机已通电，尚未与发射机建立连接。

   ![Starling 机载 ELRS 接收机的位置](../../assets/hardware/complete_vehicles/modalai_starling/starling-photo.png)

2. 打开终端，依次运行 `adb shell` 和 `voxl-elrs -bind`。接收机指示灯变成心跳式闪烁，表示已进入对频模式。

   ![终端中启动 ELRS 对频的命令和提示](../../assets/hardware/complete_vehicles/modalai_starling/screenshot-boot.png)

#### 设置发射机 {#setting-up-the-transmitter}

1. 在套件配备的 Commando 8 遥控器上，按左侧的模式键打开菜单。

   ![按下遥控器左侧模式键进入菜单](../../assets/hardware/complete_vehicles/modalai_starling/radio-1.png)

2. 用右侧按键选择第一项 **ExpressLRS**。
3. 进入 **ExpressLRS** 后，向下按右侧按键，滚动到菜单底部，找到 **Bind**（对频）。

   ![ExpressLRS 菜单中的 Bind 选项](../../assets/hardware/complete_vehicles/modalai_starling/radio-2.png)

4. 选择 **Bind** 让发射机进入对频模式。对频成功时，发射机会发出一声提示音。

#### 确认对频结果 {#completing-the-binding-process}

发射机进入对频模式后，机载接收机的指示灯应由闪烁变为常亮，表示连接成功。

**对频后要给 VOXL 2 断电再上电。** 这样可以让所有设置生效，让系统识别刚建立的连接。每次起飞前都应确认遥控器和接收机仍处于正常连接状态。

### 视频教程 {#videos}

- [VOXL 2 Starling 硬件概览](https://youtu.be/M9OiMpbEYOg)
- [VOXL 2 Starling 首次飞行](https://youtu.be/Cpbbye3Z6co)
- [VOXL 2 Starling 的 ELRS 设置](https://youtu.be/7OwGS-kcFVg)
