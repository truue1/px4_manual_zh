# 电缆布线基础

电缆是[电磁干扰（EMI）](https://en.wikipedia.org/wiki/Electromagnetic_interference)的常见来源，可能导致飞行器失控飞走（flyaway）、“马桶打转”（toilet bowling）以及整体飞行性能不佳等问题。通过在无人机中正确选用和布设电缆，可以避免这些问题。

设计无人机布线时，应牢记以下基本原则：

- 尽可能将大电流电缆与信号电缆分开。
- 电缆长度应尽可能短，但要足以便于连接和操作各个部件。电线应留有适当余量，能够承受坠落着陆时机架可能发生的变形（不能让电线成为最先断裂的部件）。
- 避免将过长的电缆盘成线圈，应改用较短的电缆。
- 对于数字信号，可以降低波特率来减少辐射能量并提高数据传输的可靠性。若不需要高数据速率，这样也可能允许使用较长的电缆。

## 信号布线

不同信号协议具有不同特性，因此各自所用电缆的规格也略有不同。

本节针对不同信号协议提供具体布线建议，并介绍多家无人机硬件厂商采用的[线缆颜色编码](#cable-colour-coding)。

### I2C 电缆

[I2C 总线](https://en.wikipedia.org/wiki/I%C2%B2C)广泛用于连接传感器。下表列出几家厂商采用的线色。

| 信号 | Pixhawk 颜色 | ThunderFly 颜色 | CUAV 颜色（I2C/CAN） |
| --- | --- | --- | --- |
| +5V | ![红色][rcircle] 红 | ![红色][rcircle] 红 | ![红色][rcircle] 红 |
| SCL | ![黑色][blkcircle] 黑 | ![黄色][ycircle] 黄 | ![白色][wcircle] 白 |
| SDA | ![黑色][blkcircle] 黑 | ![绿色][gcircle] 绿 | ![黄色][ycircle] 黄 |
| GND | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 |

[Dronecode 标准](https://github.com/pixhawk/Pixhawk-Standards/blob/master/DS-009%20Pixhawk%20Connector%20Standard.pdf)假定自动驾驶仪的 SDA 和 SCL 信号上各有一个 1.5 kΩ 上拉电阻。

#### 电缆绞合

正确绞合电缆可显著改善 I2C 总线信号串扰和电磁兼容性。[双绞线](https://en.wikipedia.org/wiki/Twisted_pair)对传感器布线尤其重要。

- 每 30 cm 电缆，SCL/+5V 和 SDA/GND 两组线分别绞合 10 圈。
  ![I²C JST-GH 电缆](../../assets/hardware/cables/i2c_jst-gh_cable.jpg)
- 两组线再一起绞合，每 30 cm 电缆绞合 4 圈。
  ![I²C JST-GH 接头细节](../../assets/hardware/cables/i2c_jst-gh_connector.jpg)

使用合适的双绞线时，I²C 总线通常适用于机架尺度小于一米的飞行器。对于更大的飞行器，使用 CAN 或其他基于差分信号的接口通常更可靠。

::: info
上述绞合圈数与电缆长度的建议已成功用于 [ThunderFly TFSLOT 空速传感器](../sensor/airspeed_tfslot.md)和 [TFRPM01 转速计](../sensor/thunderfly_tachometer.md)等 I2C 传感器。
:::

#### 上拉电阻

I2C 总线的每个末端都需要上拉电阻。上拉电阻既可作为[信号终端](https://en.wikipedia.org/wiki/Electrical_termination)，也可在总线空闲时提供信号电平。

有时需要使用示波器测量，以检查上拉电阻的阻值是否合适。I2C 总线信号应有清晰、陡峭、近似矩形的边沿，幅度为数伏。若信号幅度较低，则上拉电阻阻值过低，应增大阻值；若信号边沿圆钝，则上拉电阻阻值过高。

### UAVCAN 电缆

| 信号 | Pixhawk | ThunderFly | Zubax | CUAV（I2C/CAN） |
| --- | --- | --- | --- | --- |
| +5V | ![红色][rcircle] 红 | ![红色][rcircle] 红 | ![红色][rcircle] 红 | ![红色][rcircle] 红 |
| CAN_H | ![黑色][blkcircle] 黑 | ![白色][wcircle] 白 | ![白色][wcircle] 白 | ![白色][wcircle] 白 |
| CAN_L | ![黑色][blkcircle] 黑 | ![黄色][ycircle] 黄 | ![黄色][ycircle] 黄 | ![黄色][ycircle] 黄 |
| GND | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 |

#### 电缆绞合

CAN 电缆也应绞合，原因与 I2C 电缆相同。CAN 电缆建议采用以下绞合方式：

- 每 30 cm 电缆，GND/+5V 和 CAN_L/CAN_H 两组线分别绞合 10 圈。
  ![CAN JST-GH 电缆](../../assets/hardware/cables/can_jst-gh_cable.jpg)
- 两组线再一起绞合，每 30 cm 电缆绞合 4 圈。

### SPI

[SPI](https://en.wikipedia.org/wiki/Serial_Peripheral_Interface) 是一种同步串行通信接口，用于连接速度较快的传感器和设备。它常用于连接[光流](../sensor/optical_flow.md)传感器或专用遥测调制解调器。

| 信号 | Pixhawk 颜色 | ThunderFly 颜色 |
| --- | --- | --- |
| +5V | ![黑色][blkcircle] 黑 | ![黄色][ycircle] 黄 |
| SCK | ![黑色][blkcircle] 黑 | ![黄色][ycircle] 黄 |
| MISO | ![黑色][blkcircle] 黑 | ![蓝色][bluecircle] 蓝 |
| MOSI | ![黑色][blkcircle] 黑 | ![绿色][gcircle] 绿 |
| CS1 | ![黑色][blkcircle] 黑 | ![白色][wcircle] 白 |
| CS2 | ![黑色][blkcircle] 黑 | ![蓝色][bluecircle] 蓝 |
| GND | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 |

### UART

UART 用于将外围设备连接到自动驾驶仪。UART 默认不支持网络连接，因此是两个设备之间的点对点直连。它常用于连接自动驾驶仪与[无线电调制解调器](../telemetry/index.md)。

CTS 和 RTS 信号用于指示 TX/RX 引脚上的数据传输状态。这种硬件握手机制可提高数据传输可靠性。如果设备不使用 CTS 和 RTS，这些引脚可以不连接。

连接电缆不交叉。因此，自动驾驶仪与外围设备之间只需使用直通线。设备内部必须通过交换 RX/TX 和 RTS/CTS 引脚来完成交叉连接。

| 信号 | Pixhawk 颜色 | ThunderFly 颜色 |
| --- | --- | --- |
| +5V | ![红色][rcircle] 红 | ![红色][rcircle] 红 |
| TX | ![黑色][blkcircle] 黑 | ![白色][wcircle] 白 |
| RX | ![黑色][blkcircle] 黑 | ![绿色][gcircle] 绿 |
| CTS | ![黑色][blkcircle] 黑 | ![蓝色][bluecircle] 蓝 |
| RTS | ![黑色][blkcircle] 黑 | ![黄色][ycircle] 黄 |
| GND | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 |

UART 信号是低频 EMI 的常见来源，因此电缆应尽可能短。UART 电缆无需绞合。

### GPS（UART）与安全开关

[GPS 接收机和磁力计](../gps_compass/index.md)通常对 EMI 非常敏感。因此，应将它们安装在远离射频源的位置，例如大电流线缆、电调、无线电调制解调器及其天线。若电缆布线不合理，仅仅增大距离可能仍不足以解决问题。

| 信号 | Pixhawk 颜色 | ThunderFly 颜色 |
| --- | --- | --- |
| +5V | ![红色][rcircle] 红 | ![红色][rcircle] 红 |
| TX | ![黑色][blkcircle] 黑 | ![白色][wcircle] 白 |
| RX | ![黑色][blkcircle] 黑 | ![绿色][gcircle] 绿 |
| SCL | ![黑色][blkcircle] 黑 | ![黄色][ycircle] 黄 |
| SDA | ![黑色][blkcircle] 黑 | ![绿色][gcircle] 绿 |
| SAFETY_SW | ![黑色][blkcircle] 黑 | ![白色][wcircle] 白 |
| SAFETY_SW_LED | ![黑色][blkcircle] 黑 | ![蓝色][bluecircle] 蓝 |
| +3v3 | ![黑色][blkcircle] 黑 | ![红色][rcircle] 红 |
| BUZZER | ![黑色][blkcircle] 黑 | ![蓝色][bluecircle] 蓝 |
| GND | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 |

### GPS

| 信号 | Pixhawk 颜色 | ThunderFly 颜色 |
| --- | --- | --- |
| +5V | ![红色][rcircle] 红 | ![红色][rcircle] 红 |
| TX | ![黑色][blkcircle] 黑 | ![白色][wcircle] 白 |
| RX | ![黑色][blkcircle] 黑 | ![绿色][gcircle] 绿 |
| SCL | ![黑色][blkcircle] 黑 | ![黄色][ycircle] 黄 |
| SDA | ![黑色][blkcircle] 黑 | ![绿色][gcircle] 绿 |
| GND | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 |

GPS 电缆同时连接 UART 和 I2C 总线。由于 UART 不适合采用绞线，电缆应尽可能短。

### 模拟信号（电源模块）

| 信号 | Pixhawk 颜色 | ThunderFly 颜色 | CUAV 颜色 |
| --- | --- | --- | --- |
| VCC | ![红色][rcircle] 红 | ![红色][rcircle] 红 | ![红色][rcircle] 红 |
| VCC | ![黑色][blkcircle] 黑 | ![红色][rcircle] 红 | ![红色][rcircle] 红 |
| CURRENT | ![黑色][blkcircle] 黑 | ![白色][wcircle] 白 | ![白色][wcircle] 白 |
| VOLTAGE | ![黑色][blkcircle] 黑 | ![黄色][ycircle] 黄 | ![黄色][ycircle] 黄 |
| GND | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 |
| GND | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 |

此接头将相对较高功率的线路与低电平信号混合在一起。遗憾的是，只有大电流的 GND 和 VCC 线适合绞合。这对自动驾驶仪读取噪声较大的模拟信号帮助不大。

### SAFETY（安全开关）

| 信号 | Pixhawk 颜色 | ThunderFly 颜色 |
| --- | --- | --- |
| SAFE_VCC | ![红色][rcircle] 红 | ![红色][rcircle] 红 |
| SAFETY_SW_LED | ![黑色][blkcircle] 黑 | ![蓝色][bluecircle] 蓝 |
| SAFETY_SW | ![黑色][blkcircle] 黑 | ![白色][wcircle] 白 |
| BUZZER | ![黑色][blkcircle] 黑 | ![蓝色][bluecircle] 蓝 |
| +5V | ![黑色][blkcircle] 黑 | ![红色][rcircle] 红 |
| GND | ![黑色][blkcircle] 黑 | ![黑色][blkcircle] 黑 |

## 大电流布线

大电流布线最重要的设计要求是选用合适的线径，确保电流能够安全通过。一般而言，每承载 8 A 电流，导线横截面积至少需要 1 mm²。

虽然实际中不一定方便，但将正极和负极导线绞合在一起会有帮助。

大电流电缆产生的 EMI 会显著影响磁力计。因此，大电流线缆必须与导航磁力计保持足够距离。

### 线缆颜色编码 {#cable-colour-coding}

大多数厂商用红色表示高压线，用黑色表示地线。其他颜色由厂商自行决定。[Pixhawk 接头标准](https://github.com/pixhawk/Pixhawk-Standards/blob/master/DS-009%20Pixhawk%20Connector%20Standard.pdf)仅要求电源公共端（VCC）引脚/线缆为红色。

为信号线使用颜色编码有助于识别线缆，从而更容易组装无人机。

为方便识别电缆而设计的颜色编码方案可以遵循以下规则：

- 红色和黑色仅用于电源。
- 同一种信号应使用同一种颜色。
- 同一接头内相邻导线的信号颜色不应重复。
- 相同引脚数的线束必须使用独特的颜色序列，以便识别电缆类型。（这对手册中的照片尤其有用。）

一种符合这些规则的线缆颜色方案如下：

| 颜色 | 名称 | 首选用途 |
| --- | --- | --- |
| ![红色][rcircle] | 红 | 电源电压 |
| ![绿色][gcircle] | 绿 | 通用信号 |
| ![白色][wcircle] | 白 | 通用信号 |
| ![黄色][ycircle] | 黄 | 通用信号 |
| ![蓝色][bluecircle] | 蓝 | 电源回路、开集电极控制信号 |
| ![黑色][blkcircle] | 黑 | GND、电源回路地线 |

<!-- 图片来源引用定义，用于精简 Markdown -->

[ycircle]: ../../assets/hardware/cables/yellow.png
[rcircle]: ../../assets/hardware/cables/red.png
[gcircle]: ../../assets/hardware/cables/green.png
[wcircle]: ../../assets/hardware/cables/white.png
[bluecircle]: ../../assets/hardware/cables/blue.png
[blkcircle]: ../../assets/hardware/cables/black.png

::: info
以上规则由 ThunderFly 提供，并用于其电缆设计。

下文列出 ThunderFly 和其他一些厂商的线缆颜色编码。引脚标签对应自动驾驶仪一侧的引脚排列。所有电缆均为直通连接（1:1）。若需要交叉连接（例如 UART），应由设备内部完成。
:::
