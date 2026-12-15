# Bitcraze Crazyflie 2.1

[试验性支持](../flight_controller/autopilot_experimental.md)

::: warning
PX4 项目不生产飞控硬件。需要硬件支持或咨询合规问题，请联系[制造商 Bitcraze](https://www.bitcraze.io/)。
:::

::: warning
按本章介绍的 PX4 配置，Crazyflie 2.1 仅支持[自稳模式](../flight_modes_mc/manual_stabilized.md)。
:::

Crazyflie 是 Bitcraze AB 开发的微型四旋翼系列。英文指南链接到厂商的 [Crazyflie 2.1 Brushless 产品介绍](https://www.bitcraze.io/products/crazyflie-2-1-brushless/)。选用固件和扩展板时，请核对手中飞行器的具体硬件版本。

![Crazyflie 2.1](../../assets/flight_controller/crazyflie21/crazyflie_2.1.jpg)

## 硬件概览 {#quick-summary}

硬件资料见 [Bitcraze Crazyflie 2 系列文档](https://wiki.bitcraze.io/projects:crazyflie2:index)。

| 部件 | 规格 |
| --- | --- |
| 主控 | STM32F405RG，168 MHz Arm Cortex-M4，带单精度浮点单元和 192 KB SRAM |
| 无线通信及电源管理 | nRF51822 微控制器 |
| 惯性传感器 | BMI088 三轴加速度计和三轴陀螺仪 |
| 气压计 | BMP388 高精度气压传感器 |
| USB | Micro-USB 接口，支持 USB 全速设备模式。具备部分 OTG 功能，无 5 V 输出 |
| 板载 LiPo 充电器 | 支持 100 mA、500 mA 和 980 mA 三档充电电流 |
| EEPROM | 8 KB |

## 购买渠道和外设 {#where-to-buy}

英文指南给出的整机链接为 [Crazyflie 2.1 商店页面](https://store.bitcraze.io/products/crazyflie-2-1)。下表列出可配套使用的硬件。“Deck”是 Bitcraze 对扩展板的称呼。

| 硬件 | 用途 |
| --- | --- |
| [Crazyradio PA 2.4 GHz USB 适配器](https://store.bitcraze.io/products/crazyradio-pa) | 在 QGroundControl 和 Crazyflie 之间建立无线连接。 |
| [Breakout deck](https://store.bitcraze.io/collections/decks/products/breakout-deck) | 引出扩展接口，无需焊接即可试接外设。 |
| [Flow deck v2](https://store.bitcraze.io/products/flow-deck-v2) | 集成光流和测距传感器，提供高度和位置控制所需的测量数据。 |
| [Z-ranger deck v2](https://store.bitcraze.io/collections/decks/products/z-ranger-deck-v2) | 使用与 Flow deck 相同的测距传感器，提供高度测量。 |
| [Multi-ranger deck](https://store.bitcraze.io/collections/decks/products/multi-ranger-deck) | 检测多个方向上的物体。 |
| [Buzzer deck](https://store.bitcraze.io/collections/decks/products/buzzer-deck) | 在电量低或充电完成等事件发生时发出提示音。 |
| [SD-card deck](https://store.bitcraze.io/collections/decks/products/sd-card-deck) | 将机载日志高速写入 microSD 卡。 |
| [罗技 F310 游戏手柄](https://support.logi.com/hc/en-us/articles/360024326793--Getting-Started-Gamepad-F310) | 作为地面站操纵杆使用。 |

## 装配 Crazyflie 2.1 {#assemble-crazyflie-2-1}

参阅 [Bitcraze 的 Crazyflie 2.x 入门教程](https://www.bitcraze.io/documentation/tutorials/getting-started-with-crazyflie-2-x/)。

## 刷写 PX4 {#flashing-px4}

::: info
英文指南只在 Ubuntu 上验证过这些步骤。先搭建好 PX4 开发环境。示例中的 `git clone` 未指定分支，复现 v1.17 时应核对源码版本。
:::

1. 下载 PX4 引导加载程序源码和子模块。

   ```sh
   git clone https://github.com/PX4/PX4-Bootloader.git --recurse-submodules
   ```

2. 进入 `PX4-Bootloader` 源码根目录，编译 Crazyflie 2.1 引导加载程序。

   ```sh
   make crazyflie21_bl
   ```

3. 让飞机进入 DFU 模式。确认飞机已断电并拔下电池。按住下图所示的复位键，同时将 USB 线插入计算机。约 1 秒后蓝灯开始闪烁，约 5 秒后闪烁加快，此时松开按键。

   ![Crazyflie 的复位键位置](../../assets/flight_controller/crazyflie/crazyflie_reset_button.jpg)

4. 安装 `dfu-util`。

   ```sh
   sudo apt-get update
   sudo apt-get install dfu-util
   ```

5. 用 `dfu-util` 写入引导加载程序，完成后拔下 Crazyflie 2.1 的 USB 线。再次上电时，黄色指示灯应当闪烁。

   ```sh
   sudo dfu-util -d 0483:df11 -a 0 -s 0x08000000 -D ./build/crazyflie21_bl/crazyflie21_bl.bin
   ```

6. 下载 PX4 飞控软件源码。

   ```sh
   git clone https://github.com/PX4/PX4-Autopilot.git
   ```

7. 进入源码根目录，编译并上传固件。

   ```sh
   cd PX4-Autopilot/
   make bitcraze_crazyflie21_default upload
   ```

8. 看到接入设备的提示后，再插入 Crazyflie 2.1。黄灯闪烁表示进入引导加载程序，随后红灯亮起，表示正在写入固件。
9. 等待写入完成。
10. 使用 [QGroundControl](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/sensors_px4.html) 校准传感器。

## 恢复 Bitcraze 原厂固件 {#flashing-original-bitcraze-firmware}

1. 从 [Bitcraze 发布页](https://github.com/bitcraze/crazyflie2-stm-bootloader/releases)下载适用于 Crazyflie 2.1 的引导加载程序。
2. 飞机断电并断开电池。按住复位键，连接计算机 USB 端口。约 1 秒后蓝灯开始闪烁，约 5 秒后转为快闪，此时松开按键。
3. 用 `dfu-util` 写入原厂引导加载程序。示例文件名为 `cf2loader-1.0.bin`，请核对实际下载的文件名。完成后拔下 USB 线，再次上电时黄灯应当闪烁。

   ```sh
   sudo dfu-util -d 0483:df11 -a 0 -s 0x08000000 -D cf2loader-1.0.bin
   ```

4. 按 [Bitcraze 固件更新教程](https://www.bitcraze.io/documentation/tutorials/getting-started-with-crazyflie-2-x/#update-fw)安装对应的 Crazyflie 2.1 原厂固件。

## 设置无线连接 {#wireless-setup-instructions}

板载 nRF 模块支持蓝牙和 Nordic 专有的 2.4 GHz ESB 协议。英文指南推荐使用 [Crazyradio PA](https://www.bitcraze.io/crazyradio-pa/)。也可以通过蓝牙连接 Crazyflie 手机应用。

### 准备 MAVLink 无线链路 {#prepare-mavlink}

准备 Crazyradio PA 和兼容的地面站，下载 `crazyflie-lib-python` 源码。

```sh
git clone https://github.com/bitcraze/crazyflie-lib-python.git
```

本例使用 [cfbridge.py](https://github.com/bitcraze/crazyflie-lib-python/blob/829ae10715b5bf2373a7a643434e474ab406fc62/examples/cfbridge.py) 连接 QGroundControl 和 Crazyradio PA，在已刷入 PX4 的 Crazyflie 2.1 与地面站之间建立 MAVLink 链路。英文指南测试时，[C 语言版 cfbridge](https://github.com/dennisss/cfbridge) 曾出现数据丢失，因此选用了 Python 版本。

::: info 译注
上游已从默认分支移除这批示例。若要复现原文的 `examples/cfbridge.py` 路径，可在新克隆的 `crazyflie-lib-python` 目录中执行 `git checkout 829ae10715b5bf2373a7a643434e474ab406fc62`。虚拟环境的创建方式和依赖以所用版本的说明为准。
:::

1. 按 [Bitcraze 的 USB 权限说明](https://www.bitcraze.io/documentation/repository/crazyflie-lib-python/master/installation/usb_permissions/)设置 `udev` 权限，**重启计算机**，再插入 Crazyradio PA。
2. 为项目准备 [Python 虚拟环境](https://virtualenv.pypa.io/en/latest/)。先安装 `tox`。

   ```sh
   pip install tox --user
   ```

3. 进入 `crazyflie-lib-python` 目录，创建并激活虚拟环境，再安装依赖。

   ```sh
   make venv
   source venv/bin/activate
   pip install cflib
   pip install -r requirements.txt
   ```

### 启动 cfbridge {#start-cfbridge}

给 Crazyflie 2.1 断电再上电，等待启动完成。确认 USB 无线适配器已插入计算机，在 `crazyflie-lib-python` 目录中执行以下命令。

```sh
source venv/bin/activate
cd examples
python cfbridge.py
```

::: info
默认信道为 `80`，飞机地址为 `0xE7E7E7E7E7`。在同一房间使用[多架 Crazyflie 或多个 Crazyradio](https://github.com/dennisss/cfbridge/blob/master/README.md#advanced-swarming) 时，可用 USB 线逐一将飞机接入 QGroundControl，修改 Syslink 的信道和地址。启动脚本时，把相同的信道和地址依次作为两个参数传入，例如 `python cfbridge.py 90 0x0202020202`。
:::

打开 QGroundControl。用完后停止 `cfbridge.py`，再用 `deactivate` 退出 Python 虚拟环境。如果在同一终端重新运行脚本时无法连接，可以关闭该终端，在新终端中重新激活环境并启动脚本。

::: info 译注
英文原文写作 `Ctrl+Z`。在常用的 Linux 交互式终端中，这个组合键会挂起前台进程。通常可用 `Ctrl+C` 结束脚本，随后执行 `deactivate` 退出虚拟环境。
:::

::: tip
如果修改了 [crazyflie-lib-python](https://github.com/bitcraze/crazyflie-lib-python) 中的驱动，或换用新终端后仍找不到飞机，可回到项目根目录，重新执行 `make venv` 构建 `cflib` 环境。
:::

把操纵设备（例如 PlayStation 3 手柄）连接到计算机后，QGroundControl 才会显示 **Joystick** 菜单。

![QGroundControl 中的 Joystick 菜单](../../assets/flight_controller/crazyflie21/joystick_menu_qgc.png)

## 硬件设置 {#hardware-setup}

此机型的 PX4 配置仅支持[自稳模式](../flight_modes_mc/manual_stabilized.md)。若要记录详细飞行数据，可按下图在机身顶部安装 SD 卡扩展板。

![安装 SD 卡扩展板的 Crazyflie 2.1](../../assets/flight_controller/crazyflie21/crazyflie21_sd.jpeg)

## 将 FrSky Taranis 遥控器用作 USB 操纵杆 {#using-frsky-taranis-rc-transmitter-as-joystick}

1. 在 Taranis 上新建一个模型。

   ![Taranis 新建模型页面](../../assets/flight_controller/crazyflie/taranis_model.jpg)

2. 进入 **MODEL SETUP** 页面，关闭内部和外部两个射频发射模块。

   ![在模型设置中关闭两个发射模块](../../assets/flight_controller/crazyflie/taranis_model_setup.jpg)

3. 在 **OUTPUTS** 页面（部分型号称 **SERVOS**）对油门（CH1）和副翼（CH3）通道进行反向设置。

   ![Taranis 的通道反向设置](../../assets/flight_controller/crazyflie/taranis_outputs.jpg)

若要用 Taranis 开关控制解锁、上锁或切换飞行模式，进入 **MIXER** 页面，将开关分配给第 9～16 通道中的任意一个。这八个通道依次对应 QGroundControl 操纵杆设置中的按钮 0～7。下图把 `SD` 开关分配给第 9 通道。

![把 SD 开关分配给第 9 通道](../../assets/flight_controller/crazyflie/taranis_switch_setup.jpg)

用 USB 线连接 Taranis 和计算机，打开 QGroundControl。拨动开关时，**Joystick Setup** 页面中对应的按钮会变黄。例如，第 9 通道对应按钮 0。英文原文用拨下 `SD` 切换到高度模式来演示按钮映射。该示例说明通用的映射方法，Crazyflie 2.1 的飞行模式仍受本章开头所述限制。

![QGroundControl 中操纵杆按钮与功能的对应关系](../../assets/flight_controller/crazyflie/crazyflie_QGCjoystick_setup.png)

### 通过 ROS 和 MAVROS 连接 {#ros}

1. 按[前文步骤](#start-cfbridge)启动 `cfbridge`。
2. 在 QGroundControl 的 **Application Settings → General** 中，取消勾选 **Autoconnect to the following devices** 下的所有项目。
3. 进入 **Comm Links**，添加一条 **UDP** 链路。勾选 **Automatically Connect on Start**，将 **Listening Port** 设为 `14557`，在 **Target Hosts** 中添加 `127.0.0.1`，点击 **OK**。
4. 确认已安装 [MAVROS](https://github.com/mavlink/mavros/tree/master/mavros#installation)，再运行以下命令。

   ```sh
   roslaunch mavros px4.launch fcu_url:="udp://:14550@127.0.0.1:14551" gcs_url:="udp://@127.0.0.1:14557"
   ```

5. 如果 QGroundControl 未能连接，请重启 QGroundControl。

## 飞行视频 {#flying}

[Crazyflie 2.1 使用 PX4 固件进行自稳模式飞行](https://www.youtube.com/watch?v=0qy7O3fVN2c)
