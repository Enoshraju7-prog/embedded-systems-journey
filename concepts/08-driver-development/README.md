# Driver development: architecture, device header, project setup

> Part II of MCU1 starts here: from knowing the registers to writing my own drivers, beginning with the MCU-specific header and a clean CubeIDE project.

**Board:** NUCLEO-F446RE (STM32F446RET6) · **Course:** FastBit MCU1 → *GPIO driver development overview and project creation* · **Instructor's board:** STM32F407 Discovery, System Workbench IDE (I use STM32CubeIDE 2.x)

**Learned on:** [2026-12-03](../../days/2026-12-03_gpio-registers-driver-start/README.md)

![Driver layers and project](diagrams/driver-layers.svg)

---

## Contents

- [The 3 layers: application, driver, hardware](#the-3-layers-application-driver-hardware) <sub>2026-12-03</sub>
- [Build order: header first, then one peripheral at a time](#build-order-header-first-then-one-peripheral-at-a-time) <sub>2026-12-03</sub>
- [What goes in the device header](#what-goes-in-the-device-header) <sub>2026-12-03</sub>
- [F446 addresses for my header (verified)](#f446-addresses-for-my-header-verified) <sub>2026-12-03</sub>
- [Creating the project in STM32CubeIDE](#creating-the-project-in-stm32cubeide) <sub>2026-12-03</sub>
- [No such file or directory: the include path](#no-such-file-or-directory-the-include-path) <sub>2026-12-03</sub>
- [System Workbench videos, CubeIDE screen](#system-workbench-videos-cubeide-screen) <sub>2026-12-03</sub>
- [Read it in RM0390](#read-it-in-rm0390) <sub>2026-12-03</sub>
- [Common mistakes](#common-mistakes) <sub>2026-12-03</sub>
- [Revision quiz](#revision-quiz) <sub>2026-12-03</sub>

---

## The 3 layers: application, driver, hardware

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

| Layer | What it is | Example |
|---|---|---|
| **3 · Sample applications** | `main.c` programs that test the drivers | "toggle LD2 when B1 is pressed" |
| **2 · Driver layer** | one `.c` + `.h` per peripheral, plus the device header | `gpio_driver.c/.h`, `spi_driver.c/.h`, `i2c_driver.c/.h`, `usart_driver.c/.h`, `stm32f446xx.h` |
| **Hardware** | the peripherals' registers | GPIO, SPI, I2C, USART |

**Why layers?**
→ The application calls **APIs** like `GPIO_Init()` and `GPIO_ToggleOutputPin()` and never touches a register
→ The driver hides the register details, so the application stays short and readable
→ Moving to another STM32 = change the header and drivers, keep the application
→ This is the HAL idea from [9 Nov](../00-board-docs-and-method/README.md#video-what-a-hal-really-is), except **I write it**: my own mini-HAL

**Analogy** 🚗
→ The application is the driver of a car: steering wheel and pedals (APIs)
→ The driver layer is the mechanics under the bonnet (registers)
→ The device header is the car's **spec sheet**: where every part is

---

## Build order: header first, then one peripheral at a time

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

```mermaid
flowchart LR
    H["1 · stm32f446xx.h<br/>addresses, structs, macros"] --> G["2 · gpio_driver.c/.h<br/>APIs"]
    G --> A["3 · sample apps<br/>test on the board"]
    A --> OK{"works?"}
    OK -- yes --> N["next peripheral:<br/>SPI → I2C → USART"]
    OK -- no --> G
```

→ Everything includes the header, so it comes first
→ One peripheral at a time: driver → test app → it works on the board → only then the next one
→ GPIO driver + button interrupt = my project **P1** (due Sun 6 Dec)

---

## What goes in the device header

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

**What it is:** one C header with everything **specific to my microcontroller**. Both the application and the driver files `#include` it.

| # | Contents | Example |
|---|---|---|
| 1 | Memory base addresses | `#define FLASH_BASEADDR 0x08000000U` |
| 2 | Bus domain base addresses | `#define AHB1PERIPH_BASEADDR 0x40020000U` |
| 3 | Peripheral base addresses | `#define GPIOA_BASEADDR (AHB1PERIPH_BASEADDR + 0x0000)` |
| 4 | Clock enable / disable macros | `#define GPIOA_PCLK_EN() (RCC->AHB1ENR \|= (1 << 0))` |
| 5 | IRQ numbers (and priorities) | `#define IRQ_NO_EXTI15_10 40` |
| 6 | Register definition structures | `typedef struct { volatile uint32_t MODER; … } GPIO_RegDef_t;` |
| 7 | Register bit definitions | `#define GPIO_MODE_OUT 1` |
| 8 | Other useful macros | `ENABLE`, `DISABLE`, `SET`, `RESET` |

→ ST ships an official `stm32f446xx.h` (CMSIS). I write my own **to learn**; afterwards every line of ST's will look familiar
→ Name: **`stm32f446xx.h`** (the instructor's is `stm32f407xx.h`)

---

## F446 addresses for my header (verified)

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

✅ Checked against RM0390 §2.2.2 (memory map and register boundary addresses) on 3 Dec.

| Item | Address | Note |
|---|---|---|
| Flash | `0x0800_0000` | 512 KB |
| SRAM1 | `0x2000_0000` | 112 KB |
| SRAM2 | `0x2001_C000` | 16 KB (SRAM1 + 112 KB) |
| System memory (ROM) | `0x1FFF_0000` | ST's built-in bootloader |
| APB1 | `0x4000_0000` | USART2 `0x4000_4400` · I2C1 `0x4000_5400` |
| APB2 | `0x4001_0000` | USART1 `0x4001_1000` · SPI1 `0x4001_3000` · SYSCFG `0x4001_3800` · EXTI `0x4001_3C00` |
| AHB1 | `0x4002_0000` | GPIOA … GPIOH every `0x400`: A `0x4002_0000` · B `0x0400` · **C `0x0800`** · D `0x0C00` · E `0x1000` · F `0x1400` · G `0x1800` · H `0x1C00` · RCC `0x4002_3800` |
| AHB2 | `0x5000_0000` | USB OTG FS |
| AHB3 | `0xA000_0000` | FMC |

**Differences from the instructor's F407** ⚠️
→ No **CCM RAM** and no **Ethernet** on my F446
→ SRAM split and sizes differ: check every line against RM0390, never copy his header
→ Ports E–G exist in the chip but aren't on my 64-pin package ([pins](../07-gpio/README.md#ports-and-pins-on-my-f446-nucleo))

---

## Creating the project in STM32CubeIDE

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

1. **File → New → STM32 Project** (CubeIDE 2.x: *STM32 Project Create/Import → Create New STM32 Project → STM32CubeIDE project*)
2. **Board Selector → NUCLEO-F446RE** (or MCU Selector → STM32F446RETx)
3. Name **`stm32f4xx_drivers`** · Language **C** · Binary **Executable** · Project type **Empty** (not STM32Cube: no generated HAL code) → Finish
4. Right-click project → New → Folder → **`drivers`**, then inside it **`inc`** and **`src`**
5. `drivers` → Properties → C/C++ Build → **untick "Exclude resource from build"** (Configuration = **[All configurations]**)
6. `drivers/inc` → New → Header File → **`stm32f446xx.h`** → Default C header template

```
stm32f4xx_drivers/
├── Inc/  Src/main.c     ← application layer
└── drivers/
    ├── inc/             ← stm32f446xx.h, gpio_driver.h
    └── src/             ← gpio_driver.c
```

---

## No such file or directory: the include path

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

**The error**
```
../Src/main.c: fatal error: stm32f446xx.h: No such file or directory
```

**Why**
→ The compiler searches only the folders in its **include path list**. My new `drivers/inc` isn't in it yet

**Fix**
→ Project → Properties → C/C++ Build → **Settings → MCU/MPU GCC Compiler → Include paths → Add → Workspace…** → project → `drivers/inc` → OK
→ Do it with Configuration = **[All configurations]**, or Release breaks later
→ "Workspace…" saves `"${workspace_loc:/${ProjName}/drivers/inc}"`, which survives renaming the project or cloning it from GitHub
→ Keep the default `../Inc` entry

**Then the pop-up "rebuild the index?" → Rebuild Index**
→ The **index** is the editor's map of my code (autocomplete, go-to-definition, red squiggles). It is **not** the compiler
→ Skip it and the code still compiles, but the editor shows fake errors on the include
→ Then Build → **0 errors** ✅

---

## System Workbench videos, CubeIDE screen

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

The instructor recorded Part II in **OpenSTM32 System Workbench**. FastBit's note: stay on STM32CubeIDE. Both are Eclipse-based, so most screens match.

| His screen (System Workbench) | My screen (STM32CubeIDE) |
|---|---|
| Ac6 STM32 MCU Project | STM32 Project → Empty |
| MCU GCC Compiler | MCU/MPU GCC Compiler |
| Ac6 STM32 Debugging | Debug As → STM32 C/C++ Application |
| printf over semihosting | printf over SWV / ITM (SWV console) |

→ Rule: same idea, different menu name

---

## Read it in RM0390

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

| Topic | Link |
|---|---|
| Memory map and register boundary addresses | [RM0390 §2.2.2](https://docs.dirba.io/rm0390-stm32f446/02-memory-and-bus-architecture/#2-2-2-memory-map-and-register-boundary-addresses) |
| Embedded SRAM (SRAM1 / SRAM2) | [§2.2.3](https://docs.dirba.io/rm0390-stm32f446/02-memory-and-bus-architecture/#2-2-3-embedded-sram) |
| Boot configuration (system memory) | [§2.3](https://docs.dirba.io/rm0390-stm32f446/02-memory-and-bus-architecture/#2-3-boot-configuration) |
| GPIO register map (offsets for the struct) | [§7.4.11](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-11-gpio-register-map) |
| RCC enable registers (clock macros) | [§6.3.10 AHB1ENR](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-10-rcc-ahb1-peripheral-clock-enable-register-rcc-ahb1enr) · [§6.3.14 APB2ENR](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-14-rcc-apb2-peripheral-clock-enable-register-rcc-apb2enr) |
| Vector table (IRQ numbers) | [§10.1.3](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/#10-1-3-interrupt-and-exception-vectors) |

docs.dirba.io is an unofficial HTML copy of RM0390 (auto-converted). For anything that goes into code, check the number in the [official PDF](https://www.st.com/resource/en/reference_manual/rm0390-stm32f446xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf).

---

## Common mistakes

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

→ Choosing the STM32Cube project type → CubeMX-generated HAL code fights my own driver
→ Forgetting to untick "Exclude resource from build" → `drivers/src/*.c` silently not compiled → "undefined reference" at link time
→ Adding the include path only for Debug
→ Copying the F407 header's addresses (CCM RAM, Ethernet, SRAM2) onto the F446
→ Clicking "No" on Rebuild Index, then chasing editor errors that the compiler doesn't have

---

## Revision quiz

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

1. Name the 3 layers and what each one contains.
2. Why is the device header written first?
3. Give 4 of the 8 things the device header holds.
4. SRAM2's base address on the F446?
5. GPIOC's base address? (AHB1 base + ?)
6. Which project type must be chosen in CubeIDE, and why?
7. What causes "No such file or directory" for `stm32f446xx.h`, and the fix?
8. What is the "index" CubeIDE asks to rebuild?

<details>
<summary>Answers</summary>

1. **Application** (main.c tests) → **driver layer** (peripheral .c/.h + device header) → **hardware** (registers)
2. Every driver and app **includes** it: it holds the addresses and structs they all use
3. Memory bases · bus bases · peripheral bases · clock macros · IRQ numbers · register structs · bit definitions · other macros
4. **`0x2001_C000`**
5. **`0x4002_0800`** (AHB1 `0x4002_0000` + `0x0800`)
6. **Empty**: no generated HAL code, I write the drivers
7. `drivers/inc` isn't in the compiler's include paths → add it under MCU/MPU GCC Compiler → Include paths (all configurations)
8. The editor's map of the code (autocomplete, squiggles), not the compiler

</details>
