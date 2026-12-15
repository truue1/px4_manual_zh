# Holybro Kopis 2 竞速四旋翼

[Holybro Kopis 2](https://holybro.com/products/kopis2-hdv-free-shipping) 是一款 RTF 竞速四旋翼，可采用第一人称视角（FPV）或目视方式飞行。

![Holybro Kopis 2](../../assets/hardware/holybro_kopis2.jpg)

## 购买渠道和配套设备 {#where-to-buy}

英文指南列出的销售渠道包括 [Holybro](https://holybro.com/products/kopis2-hdv-free-shipping) 和 [GetFPV](https://www.getfpv.com/holybro-kopis-2-6s-fpv-racing-drone-pnp.html)。还需要准备以下设备。

- 遥控发射机。Kopis 2 有配 FrSky 接收机和不配接收机两种版本。
- 锂聚合物（LiPo）电池和充电器。
- 如需 FPV 飞行，还要准备兼容的 FPV 眼镜，例如 [Fat Shark 的这款产品](https://www.fatshark.com/product-page/dominator-v3)。Kopis 2 HDV 版也可以搭配 DJI FPV 眼镜。

::: info
FPV 图传系统独立工作，与 PX4 和飞控的选择无关。
:::

## 刷写 PX4 引导加载程序 {#flashing-px4-bootloader}

Kopis 2 出厂预装 Betaflight。要刷入 PX4 固件，需要先安装 PX4 引导加载程序。该机使用 Kakute F7 飞控，具体操作见 [Kakute F7 引导加载程序更新](../flight_controller/kakutef7.md#px4-bootloader-update)。

::: tip
以后仍可按需要[重新安装 Betaflight](../advanced_config/bootloader_update_from_betaflight.md#reinstall-betaflight)。
:::

## 安装与配置 {#installation-configuration}

安装好引导加载程序后，应能通过 USB 线把飞行器连接到 QGroundControl。

::: info 原文的版本说明
撰写这篇机型指南时，Kopis 2 需要使用 QGroundControl 每日构建版（Daily Build），预编译固件只提供开发分支版本。请按实际飞控版本核对可用固件。
:::

1. [安装 PX4 固件](../config/firmware.md)。
2. 在[机架设置](../config/airframe.md)中选择 **Holybro Kopis 2**。
3. 继续完成[基础配置](../config/index.md)，包括传感器校准和遥控器设置。
