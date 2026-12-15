# 尾座式 VTOL

**尾座式 VTOL（Tailsitter）** 起降时以机尾支撑机体，进入正常前飞时，整架飞机翻转到固定翼飞行姿态。旋翼相对机身的安装方向始终不变。

与[其他 VTOL 构型](index.md#vtol-types)相比，尾座式的机械结构通常更简单，制造和维护成本也可能更低。它在悬停和转换时的气动特性较复杂，整定与操纵难度较高，有风时尤其如此。

## 尾座式机架 {#tailsitter-airframes}

### 双旋翼尾座式（Duo） {#duo-tailsitter}

双旋翼尾座式用升降副翼使机体从悬停姿态向前翻转，进入固定翼飞行。

![Wingtra 的 WingtraOne 双旋翼尾座式 VTOL](../../assets/airframes/vtol/wingtraone/hero.jpg)

- 机体紧凑，前飞效率较高。
- 悬停时较难操纵，有风时尤其明显。
- 悬停和转换阶段的控制参数都较难整定。

### 四旋翼尾座式（Quad） {#quad-tailsitter}

四旋翼尾座式靠旋翼完成两种飞行状态之间的转换。如装有升降副翼，舵面也参与转换控制。

![Skypull SP-1 四旋翼尾座式 VTOL](../../assets/airframes/vtol/skypull/skypull_sp1.jpg)

- 悬停时更容易操纵，也更稳定。
- 机体占用空间较大，运输不如双旋翼方便。
- 支持 X 形和十字形（+）旋翼布局，详见[机架参考](../airframes/airframe_reference.md#vtol)。

两副大螺旋桨的效率通常高于四副小螺旋桨，因此双旋翼尾座式巡航效率较高，机身也更紧凑。但它在悬停时的气动特性更复杂，悬停和转换都更难调好。四旋翼尾座式悬停更容易操纵，在风中也更稳定。PX4 使用同一种机架类型支持这两种布局。

## 配置与飞行 {#setup-flying}

装配、设置和飞行流程见 [VTOL 概览](index.md)。

::: info
各种 VTOL 的基本步骤相同。机架之间的差别主要在于电机接线和部分整定项目。
:::

## 装配记录 {#build-logs}

[TBS Caipiroshka 尾座式装配记录（Pixracer）](vtol_tailsitter_caipiroshka_pixracer.md)逐步介绍如何在尾座式机架上配置 PX4。

::: tip
建议同时查阅其他 PX4 VTOL 和多旋翼的装配记录，大部分设置可以相互参考。
:::

## 飞行视频 {#videos}

各类构型通用的技术讲解见 [VTOL 概览](index.md#videos)。下列视频展示尾座式机型的飞行过程。

### 双旋翼 {#duo}

- [TBS Caipiroshka](vtol_tailsitter_caipiroshka_pixracer.md) 的[起飞特写、悬停、平飞和转换](https://www.youtube.com/watch?v=acG0aTuf3f8)
- [Woshark](http://www.laarlab.cn/#/) 的 [PX4 尾座式原型机起飞、转换和着陆](https://www.youtube.com/watch?v=gjHj6YsxcZk)

### 四旋翼 {#quad}

- [UAV Works VALAQ Patrol](https://www.uavworks.es/valaq-patrol/) 的[起飞、转换和着陆](https://www.youtube.com/watch?v=pWt6uoqpPIw)

## 机型图集 {#gallery}

<div class="vtol-gallery">
<figure><a href="https://wingtra.com/mapping-drone-wingtraone/"><img src="../../assets/airframes/vtol/wingtraone/hero.jpg" alt="WingtraOne 双旋翼尾座式" />WingtraOne</a></figure>
<figure><a href="https://www.skypull.technology/"><img src="../../assets/airframes/vtol/skypull/skypull_sp1.jpg" alt="Skypull SP-1 四旋翼尾座式" />Skypull SP-1</a></figure>
<figure><a href="vtol_tailsitter_caipiroshka_pixracer.md"><img src="../../assets/airframes/vtol/caipiroshka/caipiroshka.jpg" alt="TBS Caipiroshka" />TBS Caipiroshka</a></figure>
<figure><a href="http://uav-cas.ac.cn/WOSHARK/"><img src="../../assets/airframes/vtol/xdwgood_ax1800/hero.jpg" alt="Woshark" />Woshark</a></figure>
<figure><a href="https://www.uavworks.es/valaq-patrol/"><img src="../../assets/airframes/vtol/uav_works_valaq_patrol/hero.jpg" alt="UAV Works VALAQ Patrol 尾座式" />UAV Works VALAQ Patrol</a></figure>
</div>
