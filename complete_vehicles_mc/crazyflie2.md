# Crazyflie 2.0（已停产）

<Badge type="info" text="已停产" />

::: warning
Crazyflie 2.0 已[停产并由新型号接替](../flight_controller/autopilot_experimental.md)。后续型号见 [Bitcraze Crazyflie 2.1](crazyflie21.md)。
:::

::: warning
PX4 项目不生产飞控硬件。有关硬件支持和合规问题，请联系[制造商 Bitcraze](https://www.bitcraze.io/)。PX4 对该飞控的支持仍处在[试验阶段](../flight_controller/autopilot_experimental.md)。
:::

Crazyflie 是 Bitcraze AB 开发的微型四旋翼系列。机型概览见 [Crazyflie 2.0 产品介绍](https://www.bitcraze.io/crazyflie-2/)。

![Crazyflie 2.0 整机](../../assets/flight_controller/crazyflie/crazyflie2_hero.png)

## 硬件概览 {#quick-summary}

详细规格见 [Bitcraze 硬件文档](https://wiki.bitcraze.io/projects:crazyflie2:index)。

- 主控为 STM32F405RG，采用 168 MHz Arm Cortex-M4 内核，配有单精度浮点单元和 192 KB SRAM。
- nRF51822 微控制器负责无线通信和电源管理。
- MPU9250 集成加速度计、陀螺仪和磁力计。
- 气压计为 LPS25H。

## 原厂产品和配套硬件 {#where-to-buy}

下列链接来自英文指南，供维护已停产的 [Crazyflie 2.0](https://store.bitcraze.io/collections/kits/products/crazyflie-2-0) 时查阅。

- [Crazyradio PA 2.4 GHz USB 适配器](https://store.bitcraze.io/products/crazyradio-pa)用于 QGroundControl 与飞机间的无线通信。
- [Breakout deck](https://store.bitcraze.io/collections/decks/products/breakout-deck) 引出扩展接口，便于连接外设。
- [Flow deck](https://store.bitcraze.io/products/flow-deck) 用光流传感器测量地面相对运动，用测距传感器测量离地距离，为高度和位置控制提供数据。
- [Z-ranger deck](https://store.bitcraze.io/collections/decks/products/z-ranger-deck) 使用与 Flow deck 相同的测距传感器，为高度控制提供离地距离。
- [SD-card deck](https://store.bitcraze.io/collections/decks/products/sd-card-deck) 可将机载日志高速写入 microSD 卡。
- [罗技 F310 游戏手柄](https://support.logi.com/hc/en-us/articles/360024326793--Getting-Started-Gamepad-F310)可用作操纵杆。

## 刷写 PX4 {#flashing-px4}

配置好 PX4 开发环境后，按以下步骤安装飞控固件。请注意 2.0 和 2.1 使用的构建目标不同。

1. 下载 PX4 引导加载程序源码。

   ```sh
   git clone https://github.com/PX4/PX4-Bootloader.git
   ```

2. 进入 `PX4-Bootloader` 源码根目录，编译引导加载程序。

   ```sh
   make crazyflie_bl
   ```

3. 确认飞机已断电。按住下图所示的复位键，将 USB 线接入计算机。约 1 秒后蓝灯开始闪烁，约 5 秒后转为快闪。此时松开按键，进入 DFU 模式。

   ![Crazyflie 2.0 的复位键](../../assets/flight_controller/crazyflie/crazyflie_reset_button.jpg)

4. 安装 `dfu-util`。

   ```sh
   sudo apt-get update
   sudo apt-get install dfu-util
   ```

5. 写入引导加载程序，完成后拔下飞机的 USB 线。重新上电时，黄灯应当闪烁。

   ```sh
   sudo dfu-util -d 0483:df11 -a 0 -s 0x08000000 -D ./build/crazyflie_bl/crazyflie_bl.bin
   ```

6. 下载 PX4 飞控软件源码。原文命令未指定分支，复现 v1.17 时应核对源码版本。

   ```sh
   git clone https://github.com/PX4/PX4-Autopilot.git
   ```

7. 进入 `PX4-Autopilot` 源码根目录，编译并上传固件。

   ```sh
   make bitcraze_crazyflie_default upload
   ```

8. 出现接入设备的提示时，插入 Crazyflie 2.0。黄灯闪烁表示已进入引导加载程序，随后红灯亮起，表示开始写入固件。
9. 等待写入完成。
10. 使用 [QGroundControl](https://docs.qgroundcontrol.com/master/en/qgc-user-guide/setup_view/sensors_px4.html) 校准传感器。

### QGroundControl 无法连接时的检查 {#console-configuration}

检查 Crazyflie 的 [NuttX 配置文件](https://github.com/PX4/PX4-Autopilot/blob/v1.17.0/boards/bitcraze/crazyflie/nuttx-config/nsh/defconfig)。如果其中为 `# CONFIG_DEV_LOWCONSOLE is not set`，按原文说明用 `menuconfig` 将它改成 `CONFIG_DEV_LOWCONSOLE=y`。

```sh
make bitcraze_crazyflie_default menuconfig
```

也可以打开 `qconfig` 图形界面，在 **Serial Driver Support** 下勾选 **Low-level console support**。

```sh
make bitcraze_crazyflie_default qconfig
```

## 设置无线连接 {#wireless-setup-instructions}

机载 nRF 模块可通过蓝牙或 Nordic 专有的 2.4 GHz ESB 协议连接。英文指南推荐使用 [Crazyradio PA](https://www.bitcraze.io/crazyradio-pa/)。若使用 Bitcraze 官方 Crazyflie 手机应用，先通过蓝牙连接，在设置中将操纵模式改为 1 或 2，再通过 QGroundControl 校准。

### 使用 MAVLink 连接 {#mavlink}

准备 Crazyradio PA 和兼容的地面站，下载 `crazyflie-lib-python` 源码。

```sh
git clone https://github.com/bitcraze/crazyflie-lib-python.git
```

[cfbridge.py](https://github.com/bitcraze/crazyflie-lib-python/blob/829ae10715b5bf2373a7a643434e474ab406fc62/examples/cfbridge.py) 让 QGroundControl 通过 Crazyradio PA 与已刷入 PX4 的 Crazyflie 2.0 建立无线 MAVLink 连接。英文指南测试时，[C 语言版 cfbridge](https://github.com/dennisss/cfbridge) 有数据丢失的问题，示例因此选用 Python 版本。上游默认分支已移除该脚本，可按[上一章的版本说明](crazyflie21.md#prepare-mavlink)取得含有该脚本的源码。

1. 参照 [Bitcraze 的 USB 权限说明](https://www.bitcraze.io/documentation/repository/crazyflie-lib-python/master/installation/usb_permissions/)设置 `udev` 权限，**重启计算机**并插入 Crazyradio PA。
2. 安装 `tox`，准备创建本地 [Python 虚拟环境](https://virtualenv.pypa.io/en/latest/)。

   ```sh
   pip install tox --user
   ```

3. 进入 `crazyflie-lib-python` 目录，按原文示例建立环境、激活并安装所需依赖。

   ```sh
   make venv
   source venv-cflib/bin/activate
   pip install -r requirements.txt --user
   ```

::: info 译注
原文这里使用 `venv-cflib`，2.1 版指南使用 `venv`。以所用版本实际创建的目录为准。若 `pip` 提示当前虚拟环境不可使用 `--user`，在已激活的隔离环境中去掉该选项即可。
:::

### 启动 cfbridge {#start-cfbridge}

将 Crazyflie 2.0 断电再上电，等待启动完成。确认 USB 无线适配器已接入，在 `crazyflie-lib-python` 目录执行以下命令。

```sh
source venv-cflib/bin/activate
cd examples
python cfbridge.py
```

默认使用信道 `80` 和地址 `0xE7E7E7E7E7`。若在同一房间使用[多架 Crazyflie 或多个 Crazyradio](https://github.com/dennisss/cfbridge/blob/master/README.md#advanced-swarming)，先用 USB 将每架飞机分别接入 QGroundControl，修改 Syslink 信道和地址。启动时将对应的信道和地址依次传给脚本，例如 `python cfbridge.py 90 0x0202020202`。

打开 QGroundControl。用完后通常可以按 `Ctrl+C` 结束脚本，再执行 `deactivate` 退出虚拟环境。原文提到的 `Ctrl+Z` 会挂起前台进程。如果在同一终端重新启动时无法连接，关闭该终端，换用新终端重新激活环境并启动脚本。

::: tip
如果修改了 [crazyflie-lib-python](https://github.com/bitcraze/crazyflie-lib-python) 中的驱动，或者换用新终端后仍找不到飞机，可回到项目根目录运行 `make venv` 重新构建 `cflib` 环境。
:::

### 设置操纵杆消息频率 {#joystick-frequency}

在 QGroundControl 中，将 [COM_RC_IN_MODE](../advanced_config/parameter_reference.md#COM_RC_IN_MODE) 设为旧版界面所称的 **Joystick/No RC Checks**（v1.17 中值为 `1`，只使用 MAVLink 输入）。校准操纵杆后，打开高级选项，将消息发送频率设在 5～14 Hz 之间，原文推荐 10 Hz。该频率决定 QGroundControl 向 Crazyflie 2.0 发送操纵指令的速率。原文所用版本需要自行下载并构建 [QGroundControl 开发分支](https://github.com/mavlink/qgroundcontrol)。

![QGroundControl 的操纵杆消息频率设置](../../assets/hardware/joystick-message-frequency.png)

## 硬件设置 {#hardware-setup}

按英文指南记录的配置，Crazyflie 2.0 可使用[自稳模式](../flight_modes_mc/manual_stabilized.md)、[高度模式](../flight_modes_mc/altitude.md)和[位置模式](../flight_modes_mc/position.md)。高度模式需要 [Z-ranger deck](https://store.bitcraze.io/collections/decks/products/z-ranger-deck)。如果还要飞位置模式，建议使用同时带有 Z-ranger 测距传感器的 [Flow deck](https://store.bitcraze.io/products/flow-deck)。

板载气压计极易受到气流干扰，包括自身螺旋桨产生的气流。示例先用泡棉遮挡气流，再将测距传感器装在上方。下图依次为气压计位置、加装泡棉后的状态和光流扩展板。

![机载气压计位置](../../assets/flight_controller/crazyflie/crazyflie_barometer.jpg) ![用泡棉隔开气流](../../assets/flight_controller/crazyflie/crazyflie_baro_foam.jpg) ![上方安装的光流扩展板](../../assets/flight_controller/crazyflie/crazyflie_opticalflow.jpg)

若要记录飞行细节，在机身顶部安装 SD 卡扩展板，然后用双面胶将电池固定在扩展板上方。

![安装 SD 卡扩展板](../../assets/flight_controller/crazyflie/crazyflie_sdcard.jpg) ![用双面胶固定电池](../../assets/flight_controller/crazyflie/crazyflie_battery_setup.jpg)

## 高度控制 {#altitude-control}

安装 [Z-ranger deck](https://store.bitcraze.io/collections/decks/products/z-ranger-deck) 后即可使用高度模式。测距传感器标称最大离地测量距离为 2 m。原文测试时，深色地面上的有效距离仅约 0.5 m，浅色地面上最多约 1.3 m。超出实际有效量程后，高度模式和位置模式都无法依靠它保持高度。

::: tip
在高度模式或位置模式下，如果油门杆居中时高度仍有漂移，可先重启飞机。若问题仍在，再重新校准加速度计和磁力计（罗盘）。
:::

::: info
机载气压计容易受到自身桨流干扰，无法单靠它可靠地保持高度。
:::

## 位置控制 {#position-control}

安装 [Flow deck](https://store.bitcraze.io/products/flow-deck) 后可使用位置模式。与 [PX4FLOW](../sensor/px4flow.md) 不同，Flow deck 没有集成陀螺仪，估计本地位置时需要将光流测量值与飞控板上的陀螺仪数据融合。由于光流扩展板和 SD 卡扩展板共用一条 SPI 总线，不建议在位置模式下高速写入日志。

## 将 FrSky Taranis 用作 USB 操纵杆 {#using-frsky-taranis-rc-transmitter-as-joystick}

在 Taranis 上新建一个模型。打开 **MODEL SETUP**，关闭内部和外部射频发射模块。在 **OUTPUTS** 页面（部分型号称 **SERVOS**）将油门（CH1）和副翼（CH3）通道反向。

![新建模型](../../assets/flight_controller/crazyflie/taranis_model.jpg) ![关闭射频模块](../../assets/flight_controller/crazyflie/taranis_model_setup.jpg) ![反向设置](../../assets/flight_controller/crazyflie/taranis_outputs.jpg)

若要用开关解锁、上锁或切换模式，在 **MIXER** 中将开关分配给第 9～16 通道，对应 QGroundControl 的操纵杆按钮 0～7。例图将 `SD` 开关分配给第 9 通道。

![SD 开关分配到第 9 通道](../../assets/flight_controller/crazyflie/taranis_switch_setup.jpg)

用 USB 线连接 Taranis 和计算机，打开 QGroundControl。拨动开关时，**Joystick Setup** 页面上对应的按钮会变黄。例如，第 9 通道对应按钮 0。若把该按钮分配给高度模式，向下拨动 `SD` 开关即可切换到高度模式。

![QGroundControl 操纵杆设置页面](../../assets/flight_controller/crazyflie/crazyflie_QGCjoystick_setup.png)

### 通过 ROS 和 MAVROS 连接 {#ros}

1. 按[前文步骤](#start-cfbridge)启动 `cfbridge`。
2. 在 QGroundControl 的 **Application Settings → General** 中取消勾选 **Autoconnect to the following devices** 下的所有项目。
3. 在 **Comm Links** 新建 **UDP** 链路，勾选 **Automatically Connect on Start**，将 **Listening Port** 设为 `14557`，在 **Target Hosts** 中添加 `127.0.0.1`，然后点击 **OK**。
4. 确认已安装 [MAVROS](https://github.com/mavlink/mavros/tree/master/mavros#installation)，运行以下命令。

   ```sh
   roslaunch mavros px4.launch fcu_url:="udp://:14550@127.0.0.1:14551" gcs_url:="udp://@127.0.0.1:14557"
   ```
