# VTOL 构型、装配与飞行

在 PX4 中，VTOL 指既能像固定翼飞机一样向前飞行，又能像直升机或多旋翼一样垂直起降的飞行器。

![Vertical Technologies 的 DeltaQuad 四旋翼复合翼](../../assets/airframes/vtol/vertical_technologies_deltaquad/hero.jpg)

VTOL 兼有多旋翼和固定翼的飞行特点。

- **垂直起降。** 对起降场地的要求较低，经验不多的飞行员也能在许多场地完成起降。
- **高速、高效的固定翼飞行。** 适合航程更远、持续时间更长或载荷更重的任务。
- **悬停。** 可为摄影、建筑物扫描等作业提供稳定的平台。

本章介绍 PX4 支持的 VTOL 构型，以及装配、配置和飞行的基本步骤。

## 三种主要构型 {#vtol-types}

### 尾座式 {#tailsitter-type}

[尾座式 VTOL](tailsitter.md) 的旋翼相对机身始终固定在适于前飞的方向。起降时机尾朝下，从悬停转入前飞时，整个机体向前倾转。

![WingtraOne 尾座式 VTOL](../../assets/airframes/vtol/wingtraone/hero.jpg)

- 结构简单、坚固，所需执行器数量少。
- 操纵难度较高，有风时尤其明显。
- 悬停和前飞共用执行器，设计时需要在两种状态的效率之间取舍。

### 倾转旋翼式 {#tiltrotor-type}

[倾转旋翼 VTOL](tiltrotor.md) 起降时机腹朝下。旋翼转动 90°，从提供垂直升力的方向转到提供前飞推力的方向。

![E-flite Convergence 倾转旋翼机](../../assets/airframes/vtol/eflite_convergence_pixfalcon/hero.jpg)

- 需要额外的执行器来倾转电机，倾转机构也较复杂。
- 悬停时可用的控制力矩较大，通常比尾座式更容易操纵。

### 标准复合翼 {#standard-vtol-type}

[标准复合翼 VTOL](standardvtol.md) 起降时机腹朝下。悬停和前飞各有一套独立的推进和操纵装置。

![Vertical Technologies 的 DeltaQuad](../../assets/airframes/vtol/vertical_technologies_deltaquad/hero_small.png)

- 两套推进系统会增加重量。
- 两种飞行状态都有专用执行器，在三种构型中最容易操纵。
- 可以悬停，前飞也可以使用燃油发动机提供动力。

一般来说，机械结构越复杂，操纵起来越容易，成本和重量也越高。三种构型各有所长，都有成功的商用产品。

每种构型还可以采用不同的电机数量、几何布局和舵面组合。PX4 为许多常见布局提供了现成的机架配置，详见[机架参考中的 VTOL 部分](../airframes/airframe_reference.md#vtol)。

::: info
- 如果没有适合的配置，可能需要[添加新机架](../dev_airframes/adding_a_new_frame.md)。这需要一定的 [PX4 开发经验](../development/development.md)。
- VTOL 与其他机型共用同一套 PX4 代码，额外的控制逻辑主要用于飞行状态转换。
:::

## 飞行与飞行模式 {#flying-and-flight-modes}

VTOL 通常以多旋翼（MC）状态起降，以固定翼（FW）状态高效巡航或执行任务。在 MC 状态下，可用的飞行模式与[多旋翼](../flight_modes_mc/index.md)相同。在 FW 状态下，则与[固定翼](../flight_modes_fw/index.md)相同。

飞行员可以拨动遥控器开关发起转换。执行任务或使用其他自动模式时，PX4 也可以按需自动转换。

## 装配 {#assembly}

::: info
商用整机和套件可参阅[整机产品](../complete_vehicles/index.md)。
:::

PX4 飞行器的核心部件大致相同。飞控连接电源系统、GPS、外置罗盘、遥控系统、数传电台和空速传感器。遥控系统和数传电台可按需选装，强烈建议使用外置罗盘，VTOL 还强烈建议安装空速传感器。

将飞控输出端接到电调、舵机或其他执行器。这些设备另行供电。各路输出与电机和操纵机构的对应关系取决于机架。装配时可依次查阅以下资料。

- [基础装配](../assembly/index.md)介绍几种常见[飞控](../flight_controller/index.md)的核心部件接法。未单独列出的飞控通常接法相似，厂商一般也会提供装配说明。
- [外设](../peripherals/index.md)介绍其他硬件，包括[空速传感器](../sensor/airspeed.md)。
- [机架参考中的 VTOL 部分](../airframes/airframe_reference.md#vtol)列出各机架的输出分配。优先选择与实机对应的配置，预设参数通常足以支持飞行，可能只需微调。没有对应型号时，选择布局匹配的通用机架（Generic Airframe）。

各机型的装配记录展示了其他使用者的实际做法，例如 [FunCub 四旋翼复合翼](vtol_quadplane_fun_cub_vtol_pixhawk.md)。

## 配置 {#configuration}

- [基础配置](../config/index.md)涵盖传感器、安全系统、电池等各类机型共用的设置。
- [VTOL 专用配置](../config_vtol/index.md)介绍转换和其他专用功能。
- [外设硬件](../peripherals/index.md)介绍选装硬件和传感器的配置。
- [高级配置](../advanced_config/index.md)涵盖出厂整定、进阶设置和可选功能。

## 视频 {#videos}

### 技术讲解 {#educational}

[VTOL 控制与空速故障检测，PX4 开发者峰会 2019](https://www.youtube.com/watch?v=37BIBAzD6fE)

### 尾座式 {#tailsitter}

- [UAV Works VALAQ Patrol](https://www.uavworks.es/valaq-patrol/) 的[飞行演示](https://www.youtube.com/watch?v=pWt6uoqpPIw)
- [TBS Caipiroshka](vtol_tailsitter_caipiroshka_pixracer.md) 的[试飞演示](https://www.youtube.com/watch?v=acG0aTuf3f8)

### 倾转旋翼式 {#tiltrotor}

- [E-flite Convergence](vtol_tiltrotor_eflite_convergence_pixfalcon.md) 的[自主任务飞行](https://www.youtube.com/watch?v=E61P2f2WPNU)

### 四旋翼复合翼 {#quadplane-vtol}

- [FunCub](vtol_quadplane_fun_cub_vtol_pixhawk.md) 的[首次飞行](https://www.youtube.com/watch?v=4K8yaa6A0ks)
- [Falcon Vertigo](vtol_quadplane_falcon_vertigo_hybrid_rtf_dropix.md) 的[飞行测试](https://www.youtube.com/watch?v=h7OHTigtU0s)
- [Ranger](vtol_quadplane_volantex_ranger_ex_pixhawk.md) 的[试飞，使用 Pixhawk 和 u-blox M8N GPS](https://www.youtube.com/watch?v=7tGXkW6d3sA)
