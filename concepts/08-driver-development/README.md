# Driver development: device header, register structs, GPIO driver APIs

> Part II of MCU1: from knowing the registers to writing my own mini-HAL. The MCU header (addresses, structs, clock macros) and the GPIO driver's menu of functions, all for the F446.

**Board:** NUCLEO-F446RE (STM32F446RET6) · **Course:** FastBit MCU1 → *GPIO driver development overview and project creation* · *MCU specific header file* · *GPIO driver: handle, configuration and API prototypes* · **Instructor's board:** STM32F407 Discovery, System Workbench IDE (I use STM32CubeIDE 2.x)
**My code:** [stm32f4xx_drivers project](../../projects/P1-gpio-driver-button-interrupt/README.md) · [stm32f446xx.h](../../projects/P1-gpio-driver-button-interrupt/stm32f4xx_drivers/drivers/inc/stm32f446xx.h) · [stm32f446xx_gpio_driver.h](../../projects/P1-gpio-driver-button-interrupt/stm32f4xx_drivers/drivers/inc/stm32f446xx_gpio_driver.h) · [stm32f446xx_gpio_driver.c](../../projects/P1-gpio-driver-button-interrupt/stm32f4xx_drivers/drivers/src/stm32f446xx_gpio_driver.c)

**Learned on:** [2026-12-03](../../days/2026-12-03_gpio-registers-driver-start/README.md) · [2026-12-04](../../days/2026-12-04_device-header-base-addresses/README.md) · [2026-12-05](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)

**Start here if lost** → [The big picture](#the-big-picture-how-mainc-reaches-the-led): 5 layers from `main.c` down to the LED, in one diagram.

![Driver layers and project](diagrams/driver-layers.svg)

---

## Contents

**3 Dec · architecture and project**
- [The 3 layers: application, driver, hardware](#the-3-layers-application-driver-hardware) <sub>2026-12-03</sub>
- [Build order: header first, then one peripheral at a time](#build-order-header-first-then-one-peripheral-at-a-time) <sub>2026-12-03</sub>
- [What goes in the device header](#what-goes-in-the-device-header) <sub>2026-12-03</sub>
- [F446 addresses for my header (verified)](#f446-addresses-for-my-header-verified) <sub>2026-12-03</sub>
- [Creating the project in STM32CubeIDE](#creating-the-project-in-stm32cubeide) <sub>2026-12-03</sub>
- [No such file or directory: the include path](#no-such-file-or-directory-the-include-path) <sub>2026-12-03</sub>
- [System Workbench videos, CubeIDE screen](#system-workbench-videos-cubeide-screen) <sub>2026-12-03</sub>

**4 Dec · device header: addresses**
- [Memory base addresses: flash, SRAM, ROM](#memory-base-addresses-flash-sram-rom) <sub>2026-12-04</sub>
- [Flash vs SRAM vs ROM, in plain words](#flash-vs-sram-vs-rom-in-plain-words) <sub>2026-12-04</sub>
- [Hex for addresses: the KB → hex method](#hex-for-addresses-the-kb--hex-method) <sub>2026-12-04</sub>
- [Bus domain base addresses](#bus-domain-base-addresses) <sub>2026-12-04</sub>
- [Peripheral base addresses: AHB1, APB1, APB2](#peripheral-base-addresses-ahb1-apb1-apb2) <sub>2026-12-04</sub>
- [USART vs UART, and naming rules for macros](#usart-vs-uart-and-naming-rules-for-macros) <sub>2026-12-04</sub>

**5 Dec · device header: structs and clocks**
- [Register addresses: base + offset](#register-addresses-base--offset) <sub>2026-12-05</sub>
- [Register definition structs: the stencil](#register-definition-structs-the-stencil) <sub>2026-12-05</sub>
- [Peripheral definitions: from number to pointer](#peripheral-definitions-from-number-to-pointer) <sub>2026-12-05</sub>
- [The RCC struct and the reserved-gap trap](#the-rcc-struct-and-the-reserved-gap-trap) <sub>2026-12-05</sub>
- [RSTR, ENR, LPENR: same bits, three jobs](#rstr-enr-lpenr-same-bits-three-jobs) <sub>2026-12-05</sub>
- [Clock enable and disable macros](#clock-enable-and-disable-macros) <sub>2026-12-05</sub>
- [Defining is not running](#defining-is-not-running) <sub>2026-12-05</sub>
- [The header so far, and the build check](#the-header-so-far-and-the-build-check) <sub>2026-12-05</sub>

**5 Dec · the GPIO driver**
- [Driver files and who includes whom](#driver-files-and-who-includes-whom) <sub>2026-12-05</sub>
- [Handle and configuration structs: WHERE + WHAT](#handle-and-configuration-structs-where--what) <sub>2026-12-05</sub>
- [The driver's API menu: 10 functions](#the-drivers-api-menu-10-functions) <sub>2026-12-05</sub>
- [Driver source skeleton with doc comments](#driver-source-skeleton-with-doc-comments) <sub>2026-12-05</sub>
- [The big picture: how main.c reaches the LED](#the-big-picture-how-mainc-reaches-the-led) <sub>2026-12-05</sub>

**Reference**
- [Read it in RM0390](#read-it-in-rm0390) <sub>2026-12-05</sub>
- [Common mistakes](#common-mistakes) <sub>2026-12-05</sub>
- [Revision quiz](#revision-quiz) <sub>2026-12-05</sub>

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
→ GPIO driver + button interrupt = my project **[P1](../../projects/P1-gpio-driver-button-interrupt/README.md)** (driver in progress; new date being re-planned)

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

## Memory base addresses: flash, SRAM, ROM

<sub>📅 2026-12-04 · [day log](../../days/2026-12-04_device-header-base-addresses/README.md)</sub>

**What:** the first lines of `stm32f446xx.h`, giving where each on-chip memory starts.

![Memory map strip](diagrams/memory-map-strip.svg)

```c
/*
 * Base addresses of flash and SRAM memories (RM0390 §2.2.2, §3.3)
 */
#define FLASH_BASEADDR      0x08000000U   /* main flash, 512 KB: my program lives here     */
#define SRAM1_BASEADDR      0x20000000U   /* main RAM, 112 KB: variables + stack           */
#define SRAM2_BASEADDR      0x2001C000U   /* extra RAM, 16 KB: starts right after SRAM1    */
#define ROM                 0x1FFF0000U   /* system memory: ST's factory bootloader, 30 KB */
#define SRAM                SRAM1_BASEADDR /* "SRAM" means the main one                    */
```

**Verified (RM0390 §3.3, Table 4, flash module organization)**

| Block | Range | Size |
|---|---|---|
| Main flash | `0x0800_0000` – `0x0807_FFFF` | 512 KB (sectors 0–7) |
| System memory (ROM) | `0x1FFF_0000` – `0x1FFF_77FF` | 30 KB |
| OTP area | `0x1FFF_7800` – `0x1FFF_7A0F` | 528 bytes |
| Option bytes | `0x1FFF_C000` – `0x1FFF_C00F` | 16 bytes |

**Why the `U` at the end?**
→ A bare number like `0x08000000` is a **signed** int to the compiler
→ Addresses are never negative → `U` = unsigned
→ Same job as writing `(uint32_t)0x08000000`; `U` is just shorter
→ It matters later when these values get shifted or compared

**⚠️ Instructor / caption slip**
→ The transcript said SRAM1 starts at `0x0000_0000`. Real: **`0x2000_0000`**
→ `0x0000_0000` is the **boot area**: at reset a copy of flash (or the bootloader) appears there. It isn't the RAM's own address

**Exercise from the lecture: SRAM2 and ROM**
→ SRAM2 starts where SRAM1 ends: `0x2000_0000 + 112 KB = 0x2000_0000 + 0x1_C000 = 0x2001_C000` ✓
→ The caption said "1C00": one zero short. 112 KB = 114 688 bytes = **`0x1C000`** (5 hex digits)
→ ROM comes straight from the flash interface chapter: **`0x1FFF_0000`**
→ He named it **`ROM`** (not `ROM_BASEADDR`), and I kept his name so later videos match

**Explain to a friend** → the chip is one long street of numbered houses. Flash is the block that starts at house `0x0800_0000`, RAM starts at `0x2000_0000`. The header writes these numbers down once, so nobody types them again.

---

## Flash vs SRAM vs ROM, in plain words

<sub>📅 2026-12-04 · [day log](../../days/2026-12-04_device-header-base-addresses/README.md) · my doubt: "flash is like RAM? SRAM is like? flash is RAM or ROM?"</sub>

| Chip memory | Like on a phone | Survives power-off? | Holds |
|---|---|---|---|
| **Flash** `0x0800_0000` | storage (installed apps) | ✅ yes | my **program**, what CubeIDE "flashes" |
| **SRAM** `0x2000_0000` | RAM (what's open now) | ❌ no | **variables**, stack, data while running |
| **System memory (ROM)** `0x1FFF_0000` | factory recovery mode | ✅ yes | ST's **bootloader**; I can't change it |

→ Flash is **not** RAM. It is the rewritable cousin of ROM: keeps data like ROM, but can be erased and rewritten
→ **S**RAM = **Static** RAM: fast, no refresh needed, wiped at power-off. Read it as "RAM"
→ `const` tables usually stay in **flash** (they never change), saving RAM

**Check I got right (2/2):** the blink code lives in **flash**; the loop counter `i` lives in **SRAM**.

**Explain to a friend** → flash is the notebook written in pen (survives a power cut), SRAM is the whiteboard the CPU works on (wiped when power goes), ROM is the page ST printed and glued in.

---

## Hex for addresses: the KB → hex method

<sub>📅 2026-12-04 · [day log](../../days/2026-12-04_device-header-base-addresses/README.md) · my doubts: "how did you calculate 0x2001C000?" and "I don't get 0x1_0000, 0x4_000"</sub>

![Hex cheat card](diagrams/hex-kb-card.svg)

**⚠️ The `_` is only for reading.** `0x2001_C000` = `0x2001C000`. **Never type `_` in C**: CubeIDE throws an error.

**Step 1: hex is counting to 16**
→ After 9 come **A=10, B=11, C=12, D=13, E=14, F=15**, then `10` (= 16)
→ Small number → hex: divide by 16. Example: 28 = 1 × 16 + 12 → `1` and `C` → **`0x1C`**

**Step 2: remember one fact**
> **4 KB = `0x1000`**

**Step 3: KB ÷ 4 → turn into hex → add `000`**

| Size | ÷ 4 | to hex | + `000` |
|---|---|---|---|
| 16 KB | 4 | 4 | `0x4000` |
| 32 KB | 8 | 8 | `0x8000` |
| 64 KB | 16 | 10 | `0x10000` |
| **112 KB** | **28** | **1C** | **`0x1C000`** |
| 128 KB | 32 | 20 | `0x20000` |

**When KB doesn't divide by 4:** keep the leftover. It can only be 1, 2 or 3 KB:

| Leftover | Hex |
|---|---|
| 1 KB | `0x400` |
| 2 KB | `0x800` |
| 3 KB | `0xC00` |

→ Example, 30 KB (the ROM size): 30 = 7 × 4 + 2 → `0x7000 + 0x800` = **`0x7800`**
→ And `0x1FFF_0000 + 0x7800 = 0x1FFF_7800` = exactly where the **OTP area** starts ✓

**Adding to a base address:** line the digits up from the right, like normal addition

```
  0x20000000
+ 0x0001C000
------------
  0x2001C000   ← SRAM2
```

**Checks**
→ Answers to memory sizes end in "round" hex like `…C000`. A tail like `…C3A7` = a mistake somewhere
→ Tools: Mac Calculator → View → **Programmer** · Python `hex(0x20000000 + 112*1024)`
→ Best of all: look it up in the memory map, and only calculate to check yourself

**Self-test** → 5 KB = ? <details><summary>answer</summary>5 = 1 × 4 + 1 → `0x1000 + 0x400` = **`0x1400`** (that's GPIOF's offset too)</details>

---

## Bus domain base addresses

<sub>📅 2026-12-04 · [day log](../../days/2026-12-04_device-header-base-addresses/README.md)</sub>

**What:** every peripheral's registers live in the **peripheral area**, starting at `0x4000_0000`. That area is split by **bus**, and each bus has its own start.

→ **AHB** = fast bus → GPIO, RCC, DMA, USB, camera
→ **APB** = slower bus → UART, I2C, SPI, timers (APB1 max 45 MHz, APB2 max 90 MHz on the F446)

```c
/*
 * AHBx and APBx bus peripheral base addresses (RM0390 §2.2.2)
 */
#define PERIPH_BASEADDR         0x40000000U      /* all peripherals start here            */
#define APB1PERIPH_BASEADDR     PERIPH_BASEADDR  /* APB1 is the first block: same address */
#define APB2PERIPH_BASEADDR     0x40010000U
#define AHB1PERIPH_BASEADDR     0x40020000U      /* GPIOs + RCC live here                 */
#define AHB2PERIPH_BASEADDR     0x50000000U
```

→ `APB1PERIPH_BASEADDR` reuses `PERIPH_BASEADDR`: same address, so one changes with the other
→ AHB3 (`0xA000_0000`: FMC, QUADSPI) exists on the F446 but isn't needed in this course

**His pause question: what lives at `0x4000_0000`?**
→ Memory map (RM0390 Table 1) → `0x4000_0000` = **TIM2** (same on the F446)
→ TIM2's register map → offset `0x00` = **TIM2_CR1**
→ So `0x4000_0000` is **TIM2_CR1** → first appearance of the rule **register address = peripheral base + offset**

---

## Peripheral base addresses: AHB1, APB1, APB2

<sub>📅 2026-12-04 · [day log](../../days/2026-12-04_device-header-base-addresses/README.md)</sub>

![Bus domains and peripherals](diagrams/bus-domains-peripherals.svg)

**Rule:** peripheral base = **bus base + offset** (the offset = start address from RM0390 Table 1 − bus base)

```c
/*
 * Base addresses of peripherals on the AHB1 bus (RM0390 §2.2.2)
 * F446 has ports A to H only (no GPIOI)
 */
#define GPIOA_BASEADDR      (AHB1PERIPH_BASEADDR + 0x0000)
#define GPIOB_BASEADDR      (AHB1PERIPH_BASEADDR + 0x0400)
#define GPIOC_BASEADDR      (AHB1PERIPH_BASEADDR + 0x0800)
#define GPIOD_BASEADDR      (AHB1PERIPH_BASEADDR + 0x0C00)
#define GPIOE_BASEADDR      (AHB1PERIPH_BASEADDR + 0x1000)
#define GPIOF_BASEADDR      (AHB1PERIPH_BASEADDR + 0x1400)
#define GPIOG_BASEADDR      (AHB1PERIPH_BASEADDR + 0x1800)
#define GPIOH_BASEADDR      (AHB1PERIPH_BASEADDR + 0x1C00)
#define RCC_BASEADDR        (AHB1PERIPH_BASEADDR + 0x3800)    /* 0x4002_3800 */

/*
 * Base addresses of peripherals on the APB1 bus (RM0390 Table 1)
 */
#define SPI2_BASEADDR       (APB1PERIPH_BASEADDR + 0x3800)
#define SPI3_BASEADDR       (APB1PERIPH_BASEADDR + 0x3C00)
#define USART2_BASEADDR     (APB1PERIPH_BASEADDR + 0x4400)
#define USART3_BASEADDR     (APB1PERIPH_BASEADDR + 0x4800)
#define UART4_BASEADDR      (APB1PERIPH_BASEADDR + 0x4C00)
#define UART5_BASEADDR      (APB1PERIPH_BASEADDR + 0x5000)
#define I2C1_BASEADDR       (APB1PERIPH_BASEADDR + 0x5400)
#define I2C2_BASEADDR       (APB1PERIPH_BASEADDR + 0x5800)
#define I2C3_BASEADDR       (APB1PERIPH_BASEADDR + 0x5C00)

/*
 * Base addresses of peripherals on the APB2 bus (RM0390 Table 1)
 */
#define USART1_BASEADDR     (APB2PERIPH_BASEADDR + 0x1000)
#define USART6_BASEADDR     (APB2PERIPH_BASEADDR + 0x1400)
#define SPI1_BASEADDR       (APB2PERIPH_BASEADDR + 0x3000)
#define SYSCFG_BASEADDR     (APB2PERIPH_BASEADDR + 0x3800)
#define EXTI_BASEADDR       (APB2PERIPH_BASEADDR + 0x3C00)
```

**Patterns that make it easy**
→ Each peripheral here is 1 KB wide → neighbours are `0x400` apart → the 000 → 400 → 800 → C00 cycle
→ The I2Cs sit together (`5400 → 5800 → 5C00`), and so do SYSCFG and EXTI (`3800 → 3C00`)
→ All 14 APB offsets checked against RM0390 Table 1 on 4 Dec: same as the instructor's F407

**⚠️ F446 vs F407**
→ He defines up to **GPIOI**. The F446 stops at **GPIOH**. Don't define `GPIOI_BASEADDR`: it would point at memory that isn't there
→ RCC isn't in his list yet; he adds `RCC_BASEADDR` (AHB1 + `0x3800`) in the clock lecture

**Keep the brackets `( )`** → a macro is plain copy-paste. Without them, `GPIOA_BASEADDR * 2` would multiply only the offset. He forgot them once on camera.

**Explain to a friend** → the peripherals are flats in buildings (buses). Flat address = building's street number + the flat's offset inside it.

---

## USART vs UART, and naming rules for macros

<sub>📅 2026-12-04 · [day log](../../days/2026-12-04_device-header-base-addresses/README.md)</sub>

| | USART | UART |
|---|---|---|
| Name | Universal **S**ynchronous/Asynchronous R/T | Universal Asynchronous R/T |
| Own clock wire (CK pin)? | ✅ yes | ❌ no |
| Modes | sync **and** async | async only |
| On my F446 | USART1, 2, 3, 6 | UART4, 5 |

→ For a normal PC serial terminal both behave the same (async, no clock)
→ So name them correctly: `UART4_BASEADDR`, never `USART4_BASEADDR`

**Naming rules from the lecture**
→ Macros in **CAPITALS**: a style, not a C rule. Seeing `GPIOA_BASEADDR` in a `.c` file instantly says "macro"
→ Same suffix everywhere: all mine end in `_BASEADDR`
→ Big projects add **prefixes** per layer (`HAL_`, `LL_`, `DRV_`) so two layers never define the same name. (The caption said "HL" and "suffix": he means the `HAL_` **prefix**)
→ ST's CMSIS header uses `GPIOA_BASE`; mine is `GPIOA_BASEADDR`, so the two can never clash

**Explain to a friend** → UART talks without a metronome (both sides agree the speed beforehand). USART can also bring its own metronome, a clock wire.

---

## Register addresses: base + offset

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)</sub>

![Building a register address](diagrams/address-chain.svg)

> **Register address = peripheral base + register offset**

→ The offset is printed at the top of each register's page in the RM ("Address offset: 0x14")
→ Every register is **32 bits = 4 bytes**, so offsets go `0x00 → 0x04 → 0x08 → 0x0C → 0x10 …` (`0x0C + 4 = 0x10`)

**Exercise: SPI1 registers (base `0x4001_3000`)**

| Register | Offset | Address |
|---|---|---|
| SPI1_CR1 (control 1) | `0x00` | `0x4001_3000` |
| SPI1_CR2 (control 2) | `0x04` | `0x4001_3004` |
| SPI1_SR (status) | `0x08` | `0x4001_3008` |
| SPI1_DR (data) | `0x0C` | `0x4001_300C` |

**Explain to a friend** → a peripheral is a building, each register a 4-byte-wide room. Room 0 is at the door, room 1 four steps in, room 2 eight steps in.

---

## Register definition structs: the stencil

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)</sub>

**The problem:** one `#define` per register = thousands of macros (10 GPIO registers × 8 ports, then RCC, SPI, I2C…).

**The fix:** one **struct per peripheral type**, members in the **same order as the RM's register map**. Lay it on a base address and the compiler finds every register.

![Struct stencil over GPIOA](diagrams/struct-stencil.svg)

```c
#include <stdint.h>          /* uint32_t; without it: lots of errors */

#define __vo volatile        /* short form for volatile */

/*
 * GPIO register definition structure (RM0390 §7.4.11 GPIO register map)
 */
typedef struct
{
    __vo uint32_t MODER;     /* GPIO port mode register            offset 0x00 */
    __vo uint32_t OTYPER;    /* GPIO port output type register     offset 0x04 */
    __vo uint32_t OSPEEDR;   /* GPIO port output speed register    offset 0x08 */
    __vo uint32_t PUPDR;     /* GPIO port pull-up/pull-down reg    offset 0x0C */
    __vo uint32_t IDR;       /* GPIO port input data register      offset 0x10 */
    __vo uint32_t ODR;       /* GPIO port output data register     offset 0x14 */
    __vo uint32_t BSRR;      /* GPIO port bit set/reset register   offset 0x18 */
    __vo uint32_t LCKR;      /* GPIO port lock register            offset 0x1C */
    __vo uint32_t AFR[2];    /* AFR[0] = AFRL (pins 0-7), AFR[1] = AFRH (pins 8-15)  0x20/0x24 */
} GPIO_RegDef_t;
```

**Why it lines up**
→ Each member is a `uint32_t` = 4 bytes, so member *n* sits at offset *n* × 4: exactly the RM offsets
→ AFRL/AFRH become one array `AFR[2]`. The comment must say which is which, or the next reader gets lost
→ **Order is everything:** swap two members and the code writes the wrong register **with no error**

**Why `volatile` (`__vo`) on every member**
→ **IDR** is changed **by the hardware** (the pin's voltage) every AHB clock, not by my code
→ Without `volatile` the optimiser may read it once and reuse that stale value → the button press never shows up
→ It's the bug from [concept 06](../06-volatile/README.md), now for real. Members that don't strictly need it get it too: harmless

**Notes**
→ Captions: "MODAR" = MODER · "04 offset should go to the 0th offset" = it goes **second** · "one HB clock" = **AHB** clock
→ Names starting with `__` are officially reserved for the compiler in C. `__vo` works fine in practice; I keep the course name
→ Register lists change between families (F0, L4…): always copy from **my** RM's register map
→ Checked on 5 Dec: `offsetof(GPIO_RegDef_t, ODR) == 0x14` and `AFR == 0x20` compile-time asserts pass on my header

**Explain to a friend** → the struct is a stencil with labelled holes in register order. Lay it on GPIOA's base address and each hole sits over the right register.

---

## Peripheral definitions: from number to pointer

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md) · my doubt: "why `(GPIO_RegDef_t*)` and not `(GPIO_RegDef_t)`?"</sub>

```c
/*
 * Peripheral definitions: base addresses typecast to xxx_RegDef_t pointers
 */
#define GPIOA   ((GPIO_RegDef_t*)GPIOA_BASEADDR)
#define GPIOB   ((GPIO_RegDef_t*)GPIOB_BASEADDR)
#define GPIOC   ((GPIO_RegDef_t*)GPIOC_BASEADDR)
#define GPIOD   ((GPIO_RegDef_t*)GPIOD_BASEADDR)
#define GPIOE   ((GPIO_RegDef_t*)GPIOE_BASEADDR)
#define GPIOF   ((GPIO_RegDef_t*)GPIOF_BASEADDR)
#define GPIOG   ((GPIO_RegDef_t*)GPIOG_BASEADDR)
#define GPIOH   ((GPIO_RegDef_t*)GPIOH_BASEADDR)   /* F446 stops at H: no GPIOI */

#define RCC     ((RCC_RegDef_t*)RCC_BASEADDR)

GPIOA->MODER = 25;   /* the compiler writes 25 to 0x4002_0000 + 0x00 */
GPIOA->ODR   = 1;    /* the compiler writes 1  to 0x4002_0000 + 0x14 */
```

→ "Type consted" in the caption = **typecast**

**Why the `*`**
→ `0x40020000` is an **address**, a location, not the registers themselves
→ `(GPIO_RegDef_t*)` says "**at** this address there is a GPIO block" → that's a **pointer**
→ Without `*`, `(GPIO_RegDef_t)0x40020000` asks C to turn a number **into** a 40-byte struct → **compile error**, and even if it worked it would be a copy in RAM, not the real hardware
→ `->` works only on pointers: "go to the address, then step to this member"

**Rule:** a hardware address always becomes a **pointer** (`*`), and you reach inside with `->`.

**Explain to a friend** → `0x40020000` is the address on an envelope. `(GPIO_RegDef_t*)` says "this envelope points at a GPIO house". `->MODER` = go there and open the MODER room.

---

## The RCC struct and the reserved-gap trap

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)</sub>

**Exercise from the lecture:** write `RCC_RegDef_t` from the RCC register map (RM0390 §6.3.28, checked on 5 Dec).

![Reserved gap trap](diagrams/reserved-gap-trap.svg)

```c
/*
 * RCC register definition structure (RM0390 §6.3.28, F446)
 */
typedef struct
{
    __vo uint32_t CR;            /* clock control                     0x00 */
    __vo uint32_t PLLCFGR;       /* PLL configuration                 0x04 */
    __vo uint32_t CFGR;          /* clock configuration               0x08 */
    __vo uint32_t CIR;           /* clock interrupt                   0x0C */
    __vo uint32_t AHB1RSTR;      /* AHB1 peripheral reset             0x10 */
    __vo uint32_t AHB2RSTR;      /* AHB2 peripheral reset             0x14 */
    __vo uint32_t AHB3RSTR;      /* AHB3 peripheral reset             0x18 */
         uint32_t RESERVED0;     /* reserved                          0x1C */
    __vo uint32_t APB1RSTR;      /* APB1 peripheral reset             0x20 */
    __vo uint32_t APB2RSTR;      /* APB2 peripheral reset             0x24 */
         uint32_t RESERVED1[2];  /* reserved                     0x28-0x2C */
    __vo uint32_t AHB1ENR;       /* AHB1 clock enable  <- GPIO clocks 0x30 */
    __vo uint32_t AHB2ENR;       /* AHB2 clock enable                 0x34 */
    __vo uint32_t AHB3ENR;       /* AHB3 clock enable                 0x38 */
         uint32_t RESERVED2;     /* reserved                          0x3C */
    __vo uint32_t APB1ENR;       /* APB1 clock enable                 0x40 */
    __vo uint32_t APB2ENR;       /* APB2 clock enable  <- SYSCFG      0x44 */
         uint32_t RESERVED3[2];  /* reserved                     0x48-0x4C */
    __vo uint32_t AHB1LPENR;     /* AHB1 clock enable in low power    0x50 */
    __vo uint32_t AHB2LPENR;     /* AHB2 low power                    0x54 */
    __vo uint32_t AHB3LPENR;     /* AHB3 low power                    0x58 */
         uint32_t RESERVED4;     /* reserved                          0x5C */
    __vo uint32_t APB1LPENR;     /* APB1 low power                    0x60 */
    __vo uint32_t APB2LPENR;     /* APB2 low power                    0x64 */
         uint32_t RESERVED5[2];  /* reserved                     0x68-0x6C */
    __vo uint32_t BDCR;          /* backup domain control             0x70 */
    __vo uint32_t CSR;           /* clock control & status            0x74 */
         uint32_t RESERVED6[2];  /* reserved                     0x78-0x7C */
    __vo uint32_t SSCGR;         /* spread spectrum clock gen         0x80 */
    __vo uint32_t PLLI2SCFGR;    /* PLLI2S configuration              0x84 */
    __vo uint32_t PLLSAICFGR;    /* PLLSAI configuration              0x88 */
    __vo uint32_t DCKCFGR;       /* dedicated clocks config           0x8C */
    __vo uint32_t CKGATENR;      /* clock gating enable               0x90 */
    __vo uint32_t DCKCFGR2;      /* dedicated clocks config 2         0x94 */
} RCC_RegDef_t;
```

**Trap 1: reserved holes still take space**
→ The map has holes at `0x1C`, `0x28–0x2C`, `0x3C`, `0x48–0x4C`, `0x5C`, `0x68–0x6C`, `0x78–0x7C`
→ Skip one and every later member **slides up 4 bytes** → `RCC->AHB1ENR` writes a reserved word → the GPIO clock never turns on → dead LED, no error
→ Fix: a `RESERVEDx` placeholder for each hole (an array when there are two in a row)
→ **Self-check:** AHB1ENR is member 12 counting from 0 (arrays count by their size) → 12 × 4 = 48 = `0x30` ✓ (also checked with `offsetof` on 5 Dec)

**Trap 2: copy *my* chip's map**
→ The F446 map runs to `DCKCFGR2` at `0x94`. Always build the struct from RM0390, not from someone's F407 header
→ (I first thought his F407 struct stopped at `PLLI2SCFGR`; his screen on 5 Dec showed it does list the last four. Either way, mine follows RM0390.)

**Style note:** in my file `#define RCC (...)` sits *above* the `RCC_RegDef_t` typedef. It still compiles, because a macro is only pasted where it's used (below the typedef). Moving it under the struct reads better.

---

## RSTR, ENR, LPENR: same bits, three jobs

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md) · my doubt: "multiple sections show RCC APB1 … why, those are same?"</sub>

![RCC register trio](diagrams/rcc-register-trio.svg)

Each bus has **three** RCC registers with the **same peripheral → bit layout**:

| Register | Offset (APB1) | A `1` in a peripheral's bit… |
|---|---|---|
| **APB1RSTR** | `0x20` | holds it in **reset** (wipes all its registers) |
| **APB1ENR** | `0x40` | turns its **clock on** ← the one we use now |
| **APB1LPENR** | `0x60` | keeps its clock on **in sleep mode** |

→ Same bit numbers in all three: I2C1 = bit **21** in RSTR, ENR and LPENR
→ Offsets step by `0x20`: AHB1 `0x10/0x30/0x50` · APB1 `0x20/0x40/0x60` · APB2 `0x24/0x44/0x64`
→ Tell them apart by the heading or the bit names: `…RST` / `…EN` / `…LPEN`
→ RSTR gets used by `GPIO_DeInit()` (one-shot reset of a whole port); LPENR much later, for low-power work

**Explain to a friend** → each room has three switches with the same layout: a **reset** button, a **power** switch, and a **night-light** switch (stays on while the house sleeps).

---

## Clock enable and disable macros

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)</sub>

**Naming:** `EN` = enable · `DI` = disable · `PCLK` = peripheral clock → `GPIOA_PCLK_EN()`

![RCC enable registers as bit maps](diagrams/rcc-enr-bits.svg)

**F446 bits (RM0390 §6.3.10, §6.3.13, §6.3.14, checked 3 and 5 Dec)**

| Peripheral | Bus | Register | Bit |
|---|---|---|---|
| GPIOA … GPIOH | AHB1 | AHB1ENR | 0 … 7 |
| SPI1 | APB2 | APB2ENR | 12 |
| SPI2 / SPI3 | APB1 | APB1ENR | 14 / 15 |
| USART2 / USART3 | APB1 | APB1ENR | 17 / 18 |
| UART4 / UART5 | APB1 | APB1ENR | 19 / 20 |
| I2C1 / I2C2 / I2C3 | APB1 | APB1ENR | 21 / 22 / 23 |
| USART1 / USART6 | APB2 | APB2ENR | 4 / 5 |
| SYSCFG | APB2 | APB2ENR | 14 |

→ Rule: the **bus** a peripheral hangs on picks the **register** (AHB1 → AHB1ENR, APB1 → APB1ENR, APB2 → APB2ENR); its RM page gives the **bit**

```c
/*
 * Clock ENABLE macros
 */
/* GPIOx: RCC_AHB1ENR */
#define GPIOA_PCLK_EN()     (RCC->AHB1ENR |= (1 << 0))
#define GPIOB_PCLK_EN()     (RCC->AHB1ENR |= (1 << 1))
#define GPIOC_PCLK_EN()     (RCC->AHB1ENR |= (1 << 2))
#define GPIOD_PCLK_EN()     (RCC->AHB1ENR |= (1 << 3))
#define GPIOE_PCLK_EN()     (RCC->AHB1ENR |= (1 << 4))
#define GPIOF_PCLK_EN()     (RCC->AHB1ENR |= (1 << 5))
#define GPIOG_PCLK_EN()     (RCC->AHB1ENR |= (1 << 6))
#define GPIOH_PCLK_EN()     (RCC->AHB1ENR |= (1 << 7))

/* I2Cx: RCC_APB1ENR */
#define I2C1_PCLK_EN()      (RCC->APB1ENR |= (1 << 21))
#define I2C2_PCLK_EN()      (RCC->APB1ENR |= (1 << 22))
#define I2C3_PCLK_EN()      (RCC->APB1ENR |= (1 << 23))

/* SPIx */
#define SPI1_PCLK_EN()      (RCC->APB2ENR |= (1 << 12))
#define SPI2_PCLK_EN()      (RCC->APB1ENR |= (1 << 14))
#define SPI3_PCLK_EN()      (RCC->APB1ENR |= (1 << 15))

/* USARTx / UARTx */
#define USART1_PCLK_EN()    (RCC->APB2ENR |= (1 << 4))
#define USART2_PCLK_EN()    (RCC->APB1ENR |= (1 << 17))
#define USART3_PCLK_EN()    (RCC->APB1ENR |= (1 << 18))
#define UART4_PCLK_EN()     (RCC->APB1ENR |= (1 << 19))
#define UART5_PCLK_EN()     (RCC->APB1ENR |= (1 << 20))
#define USART6_PCLK_EN()    (RCC->APB2ENR |= (1 << 5))

/* SYSCFG: RCC_APB2ENR */
#define SYSCFG_PCLK_EN()    (RCC->APB2ENR |= (1 << 14))

/*
 * Clock DISABLE macros: same list, &= ~(1 << n)   (still to add in my file)
 */
#define GPIOA_PCLK_DI()     (RCC->AHB1ENR &= ~(1 << 0))
/* … one per EN macro above … */
#define SYSCFG_PCLK_DI()    (RCC->APB2ENR &= ~(1 << 14))
```

**Set vs clear, bit by bit** (my doubt: "why AND with NOT to clear?")

![Set and clear bits](diagrams/set-clear-bits.svg)

→ **SET:** `reg |= (1 << n)`: OR with 0 keeps a bit, OR with 1 forces 1
→ **CLEAR:** `reg &= ~(1 << n)`: the `~` builds a mask that is all 1s except one 0; AND with 1 keeps, AND with 0 forces 0
→ Never plain `reg = (1 << n)`: it wipes every other bit (switches GPIOA off while switching GPIOC on)

**How do I choose, with so many bits?** (my doubt, 5 Dec)
→ There is only **one** APB1ENR. Each bit is a power switch for **one** peripheral; turn on only what the project uses
→ The chain: **need → instance (which pins are wired) → bus (memory map) → register → bit (RM page)**
→ Example: `printf` over USB → the ST-LINK serial is wired to **PA2/PA3 = USART2** → APB1 → APB1ENR → bit 17
→ For the button interrupt: GPIOA (LED), GPIOC (button), SYSCFG (routes PC13 to EXTI13). Forget SYSCFG and the interrupt never fires, silently

**Explain to a friend** → OR = "switch this one light on, leave the rest". AND + NOT = "switch this one light off, leave the rest".

---

## Defining is not running

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md) · my doubt: "just by defining they won't run, we need to call in main?"</sub>

→ A `#define` is **find-and-replace text** before compiling. It is pasted only where it's used: no use → nothing happens
→ A `typedef struct` is only a **shape**: no memory, no hardware touched
→ The build proved it: the whole header added **0 bytes** to the program

**Nothing happens until code calls it.** This lights LD2 using only the header:

```c
#include "stm32f446xx.h"

int main(void)
{
    GPIOA_PCLK_EN();                 /* NOW the bit is set: GPIOA clock ON */

    GPIOA->MODER &= ~(3 << (5 * 2)); /* clear PA5 mode bits                */
    GPIOA->MODER |=  (1 << (5 * 2)); /* PA5 = output (01)                  */
    GPIOA->ODR   |=  (1 << 5);       /* LD2 ON                             */

    for (;;);
}
```

→ Soon the GPIO driver wraps these in functions (`GPIO_PeriClockControl`, `GPIO_Init`), and `main.c` calls the functions instead

**Explain to a friend** → `#define` is writing a recipe in the notebook; calling it in `main()` is cooking. A notebook of recipes feeds nobody.

---

## The header so far, and the build check

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md) · my step-back: "show it as a picture"</sub>

![The device header so far](diagrams/header-recap.svg)

| Layer | What | Status (5 Dec) |
|---|---|---|
| 1 · Base addresses | memory, buses, peripherals (numbers) | ✅ all |
| 2 · Register structs | `GPIO_RegDef_t`, `RCC_RegDef_t` | 2 of 7 (SPI, I2C, USART, EXTI, SYSCFG later) |
| 3 · Peripheral definitions | `GPIOA…GPIOH`, `RCC` pointers | GPIO + RCC |
| 4 · Clock macros | `xxx_PCLK_EN()` | EN ✅ · DI to add |
| + generic macros | `ENABLE DISABLE SET RESET GPIO_PIN_SET GPIO_PIN_RESET` | ✅ |

**Build check** (`#include "stm32f446xx.h"` in `Src/main.c`, Clean + Build)
→ **0 errors, 1 warning** ✅ (proof test: a stray `x` in the header breaks the build, so it really is included)

**Reading the size line**

| Column | Mine | Lives in | Meaning |
|---|---|---|---|
| text | 712 B | flash | code + startup code |
| data | 0 | flash → copied to SRAM at boot | variables with a start value |
| bss | 1568 B | SRAM | zero-start variables + CubeIDE's heap/stack reserve |

**The one warning: "FPU is not initialized"** (my doubt)
→ CubeIDE's template warns: built for the **FPU** (float hardware), but code never switches it on
→ Harmless while I use only integers. Using `float` without enabling it → the chip faults
→ When I need floats (sensors, PID), first line of `main()`:

```c
*(volatile uint32_t*)0xE000ED88 |= (0xF << 20);   /* CPACR: CP10 + CP11 full access (PM0214) */
```

---

## Driver files and who includes whom

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)</sub>

| Right-click on | New → | Name |
|---|---|---|
| `drivers/src` | Source File | `stm32f446xx_gpio_driver.c` |
| `drivers/inc` | Header File | `stm32f446xx_gpio_driver.h` |

```
main.c ──► stm32f446xx_gpio_driver.h ──► stm32f446xx.h
                       ▲                  (addresses, structs, clock macros)
stm32f446xx_gpio_driver.c
(the function bodies)
```

→ **MCU header** = facts about the **chip** · **driver header** = the GPIO driver's structs + function list · **driver .c** = the code that does the work
→ The driver `.c` always includes its own `.h`; the driver `.h` includes the MCU header; `main.c` includes only the driver `.h` and gets the rest for free
→ Header guards (`#ifndef … #define … #endif`) stop a header being pasted twice

**Explain to a friend** → the MCU header is the building's floor plan, the driver header is the GPIO department's menu, the driver `.c` is the kitchen. `main.c` only reads the menu.

---

## Handle and configuration structs: WHERE + WHAT

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md) · my doubts: "too fast, explain easily" and "why no * on GPIO_PinConfig but * on pGPIOx?"</sub>

**The idea:** `main.c` never touches registers. It **fills in a form** ("pin 5, output, fast") and hands it to the driver, which turns the form into register writes.

![Handle and config map](diagrams/handle-config-map.svg)

**Step 1 · the form for one pin** (in `stm32f446xx_gpio_driver.h`)

```c
/*
 * Configuration structure for a GPIO pin
 */
typedef struct
{
    uint8_t GPIO_PinNumber;        /* 0..15                           */
    uint8_t GPIO_PinMode;          /* input/output/AF/analog → MODER   */
    uint8_t GPIO_PinSpeed;         /* low..very high         → OSPEEDR */
    uint8_t GPIO_PinPuPdControl;   /* none/pull-up/pull-down → PUPDR   */
    uint8_t GPIO_PinOPType;        /* push-pull/open-drain   → OTYPER  */
    uint8_t GPIO_PinAltFunMode;    /* AF0..AF15              → AFR[0/1] */
} GPIO_PinConfig_t;
```
→ `uint8_t`: pins go 0–15 and every option is a small number, so 1 byte each is plenty

**Step 2 · the folder: WHERE + the form**

```c
/*
 * Handle structure for a GPIO pin
 */
typedef struct
{
    GPIO_RegDef_t    *pGPIOx;          /* WHERE: base address of the port (GPIOA, GPIOB…) */
    GPIO_PinConfig_t  GPIO_PinConfig;  /* WHAT:  the pin's settings                       */
} GPIO_Handle_t;
```
→ Lowercase **`p`** in `pGPIOx` = naming habit for "**p**ointer"
→ Order matters: `GPIO_PinConfig_t` must be written **above** `GPIO_Handle_t` (C reads top to bottom)

**Why `*` on one and not the other**
→ `pGPIOx`: the registers **already exist** inside the chip at `0x4002_0000`. You can't copy hardware into a struct, only note **where** it is → pointer
→ `GPIO_PinConfig`: 6 small numbers **I make up**. They exist nowhere else, so they live **inside** the folder → no pointer
→ Rule of thumb: something that exists elsewhere → store a **pointer**; something this struct owns → store it **directly**

**Step 3 · filling it (dots = "go inside")**

```c
GPIO_Handle_t led;                              /* empty folder                 */
led.pGPIOx = GPIOA;                             /* WHERE: port A                */
led.GPIO_PinConfig.GPIO_PinNumber = 5;          /* folder → form → pin number   */
led.GPIO_PinConfig.GPIO_PinMode   = 1;          /* output (named macros coming) */
GPIO_Init(&led);                                /* & = hand over the folder's address */
```

**What "port" means** → a group of 16 pins sharing one register block: port A = PA0–PA15 = `GPIOA`. Drawn in [concept 07](../07-gpio/README.md#what-a-port-is-and-how-a-function-finds-a-pin).

**One line to remember:** **Handle = WHERE (port address) + WHAT (settings form).**

---

## The driver's API menu: 10 functions

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md) · flagged as important: "I'll get confused in future"</sub>

**API** = a function the driver offers to `main.c`. **Prototype** = its one-line promise in the `.h`; the body comes later in the `.c`.

![GPIO driver API map](diagrams/gpio-api-map.svg)

**One rule for every function**
> **Inputs** = what it needs to **find** the pin + what it needs to **know** · **Return** = only what it **reads back** (writes return `void`)

| Group | Function | Find | Know | Returns | Will touch |
|---|---|---|---|---|---|
| Clock | `GPIO_PeriClockControl` | port | ENABLE / DISABLE | – | RCC_AHB1ENR bit |
| Setup | `GPIO_Init` | the handle | (inside the handle) | – | MODER, OTYPER, OSPEEDR, PUPDR, AFR |
| | `GPIO_DeInit` | port | – | – | RCC_AHB1RSTR bit (one-shot reset) |
| Data | `GPIO_ReadFromInputPin` | port + pin | – | `uint8_t` 0/1 | IDR bit |
| | `GPIO_ReadFromInputPort` | port | – | `uint16_t` (16 pins) | IDR |
| | `GPIO_WriteToOutputPin` | port + pin | `GPIO_PIN_SET` / `RESET` | – | ODR bit |
| | `GPIO_WriteToOutputPort` | port | `uint16_t` value | – | ODR |
| | `GPIO_ToggleOutputPin` | port + pin | – | – | ODR bit flipped |
| Interrupts | `GPIO_IRQConfig` | IRQ number | priority, ENABLE / DISABLE | – | NVIC (core) |
| | `GPIO_IRQHandling` | pin that fired | – | – | EXTI pending bit |

```c
/*
 * APIs supported by this driver   (stm32f446xx_gpio_driver.h)
 */

/* Peripheral clock setup */
void GPIO_PeriClockControl(GPIO_RegDef_t *pGPIOx, uint8_t EnorDi);

/* Init and De-init */
void GPIO_Init(GPIO_Handle_t *pGPIOHandle);
void GPIO_DeInit(GPIO_RegDef_t *pGPIOx);

/* Data read and write */
uint8_t  GPIO_ReadFromInputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber);
uint16_t GPIO_ReadFromInputPort(GPIO_RegDef_t *pGPIOx);
void     GPIO_WriteToOutputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber, uint8_t Value);
void     GPIO_WriteToOutputPort(GPIO_RegDef_t *pGPIOx, uint16_t Value);
void     GPIO_ToggleOutputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber);

/* IRQ configuration and ISR handling */
void GPIO_IRQConfig(uint8_t IRQNumber, uint8_t IRQPriority, uint8_t EnorDi);
void GPIO_IRQHandling(uint8_t PinNumber);
```

**Generic helper macros** (in `stm32f446xx.h`, not the GPIO header, so the SPI/I2C/USART drivers can use them too)

```c
/*
 * Generic macros (all drivers can use these)
 */
#define ENABLE          1
#define DISABLE         0
#define SET             ENABLE
#define RESET           DISABLE
#define GPIO_PIN_SET    SET
#define GPIO_PIN_RESET  RESET
```

**Why each input looks the way it does**
→ `*pGPIOx`: a **pointer** to the port's registers (they already exist; point, don't copy)
→ `*pGPIOHandle`: called as `GPIO_Init(&led)`. `&` = "address of my folder", so the driver reads it where it is, no copy
→ `uint8_t` for one pin (0–15, or a 0/1 value) · `uint16_t` for a whole port (16 pins = 16 bits)
→ `EnorDi` takes `ENABLE`/`DISABLE` instead of a bare `1`/`0`, so the call reads like English
→ IRQ grouping (sub-priority) left out to keep it simple, as in the course

**Explain to a friend** → every function is a worker. Give it only what it needs to find the job (port, pin) and what to do (on/off, value). Only the "read" workers bring something back.

---

## Driver source skeleton with doc comments

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)</sub>

1. Copy all 10 prototypes into `stm32f446xx_gpio_driver.c`
2. Remove each `;`, add `{ }` → empty functions
3. Above each: a **doc block**: name, what it does, each input, return, special note

```c
#include "stm32f446xx_gpio_driver.h"   /* driver .c always includes its own .h */

/*********************************************************************
 * @fn          GPIO_PeriClockControl
 * @brief       Enables or disables the peripheral clock for a GPIO port
 * @param[in]   pGPIOx : base address of the GPIO port (GPIOA, GPIOB …)
 * @param[in]   EnorDi : ENABLE or DISABLE macro
 * @return      none
 * @Note        none
 *********************************************************************/
void GPIO_PeriClockControl(GPIO_RegDef_t *pGPIOx, uint8_t EnorDi)
{
}

/* … same block for the other 9 (full file in the project folder) … */

uint8_t GPIO_ReadFromInputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber)
{
    return 0;   /* placeholder until the body is written */
}
```

→ The two **read** functions promise a value, so they get `return 0;` for now: no "missing return" warning
→ Empty functions give "unused parameter" warnings until the bodies are written: expected
→ Full file: [stm32f446xx_gpio_driver.c](../../projects/P1-gpio-driver-button-interrupt/stm32f4xx_drivers/drivers/src/stm32f446xx_gpio_driver.c)

**Explain to a friend** → the kitchen shelves are built and labelled ("Toggle: flips a pin"), but still empty. The next lectures put the cooking inside.

---

## The big picture: how main.c reaches the LED

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md) · my ask: "I'm lost in typedef structs, show the big picture"</sub>

![The big picture](diagrams/driver-big-picture.svg)

| Layer | Nickname | Holds |
|---|---|---|
| `main.c` | the customer | fills a handle, calls driver functions, never touches registers |
| `stm32f446xx_gpio_driver.h` | the menu | `GPIO_PinConfig_t`, `GPIO_Handle_t`, the 10 prototypes |
| `stm32f446xx_gpio_driver.c` | the kitchen | the function bodies: read the handle, write registers |
| `stm32f446xx.h` | the floor plan | addresses, `GPIO_RegDef_t` / `RCC_RegDef_t`, `GPIOA`, clock macros |
| hardware | the real chip | RCC_AHB1ENR, GPIOA_MODER, ODR … pin PA5 → LD2 |

**Two kinds of struct, don't mix them up**
→ `GPIO_RegDef_t` / `RCC_RegDef_t` describe the **chip's registers** → floor plan, used by the kitchen
→ `GPIO_PinConfig_t` / `GPIO_Handle_t` describe **what I want** → menu, filled by `main.c`

**One order, start to finish (turn LD2 on)**
1. `GPIO_Handle_t led;` → empty folder
2. fill WHERE (`GPIOA`) + WHAT (pin 5, output)
3. `GPIO_PeriClockControl(GPIOA, ENABLE);` → kitchen uses `GPIOA_PCLK_EN()` → RCC bit 0 = 1
4. `GPIO_Init(&led);` → kitchen sets MODER bits 11:10 = 01
5. `GPIO_WriteToOutputPin(GPIOA, 5, GPIO_PIN_SET);` → ODR bit 5 = 1
6. PA5 = 3.3 V → LD2 on

**Rule:** main.c → menu → kitchen → floor plan → chip. Each layer talks only to the one below it.

---

## Read it in RM0390

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)</sub>

| Topic | Link |
|---|---|
| Memory map and register boundary addresses (Table 1: every peripheral's base) | [RM0390 §2.2.2](https://docs.dirba.io/rm0390-stm32f446/02-memory-and-bus-architecture/#2-2-2-memory-map-and-register-boundary-addresses) |
| Embedded SRAM (SRAM1 / SRAM2) | [§2.2.3](https://docs.dirba.io/rm0390-stm32f446/02-memory-and-bus-architecture/#2-2-3-embedded-sram) |
| Flash organization (Table 4: main flash, system memory, OTP) | [§3.3](https://docs.dirba.io/rm0390-stm32f446/03-embedded-flash-memory-interface/) |
| Boot configuration (system memory) | [§2.3](https://docs.dirba.io/rm0390-stm32f446/02-memory-and-bus-architecture/#2-3-boot-configuration) |
| GPIO register map (offsets for `GPIO_RegDef_t`) | [§7.4.11](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-11-gpio-register-map) |
| RCC register map (offsets + reserved holes for `RCC_RegDef_t`) | [§6.3.28](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/) |
| RCC enable registers (clock macros) | [§6.3.10 AHB1ENR](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-10-rcc-ahb1-peripheral-clock-enable-register-rcc-ahb1enr) · [§6.3.13 APB1ENR](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/) · [§6.3.14 APB2ENR](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-14-rcc-apb2-peripheral-clock-enable-register-rcc-apb2enr) |
| RCC reset registers (`GPIO_DeInit`) | [§6.3.5 AHB1RSTR, §6.3.8 APB1RSTR](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/) |
| Vector table (IRQ numbers) | [§10.1.3](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/#10-1-3-interrupt-and-exception-vectors) |

docs.dirba.io is an unofficial HTML copy of RM0390 (auto-converted). For anything that goes into code, check the number in the [official PDF](https://www.st.com/resource/en/reference_manual/rm0390-stm32f446xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf).

---

## Common mistakes

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)</sub>

**Project setup (3 Dec)**
→ Choosing the STM32Cube project type → CubeMX-generated HAL code fights my own driver
→ Forgetting to untick "Exclude resource from build" → `drivers/src/*.c` silently not compiled → "undefined reference" at link time
→ Adding the include path only for Debug. **My project has exactly this:** the Release configuration has neither `drivers/inc` in its include paths nor `drivers` as a source folder. Debug builds fine; Release would fail. Fix: Properties → Configuration = **[All configurations]** → add both
→ Clicking "No" on Rebuild Index, then chasing editor errors that the compiler doesn't have

**Header (4–5 Dec)**
→ Typing `_` digit separators (`0x2001_C000`) into C → compile error
→ Copying the F407's `GPIOI` or addresses → the F446 has no GPIOI, no CCM RAM, no Ethernet
→ Leaving out the `( )` around `(BASE + offset)` macros
→ Members out of register-map order, or a **reserved hole skipped** → wrong register, no error
→ Forgetting `volatile` on struct members → reads of IDR get optimised away
→ Casting to `(GPIO_RegDef_t)` instead of `(GPIO_RegDef_t*)` → compile error
→ Writing `reg = (1 << n)` instead of `|=` → wipes the other peripherals' clock bits
→ Naming `USART4` / `USART5`: on the F446 they are **UART4 / UART5**

**Driver (5 Dec)**
→ Declaring `GPIO_Handle_t` above `GPIO_PinConfig_t` → "unknown type name"
→ Putting `ENABLE` / `SET` in the GPIO header → the I2C/SPI drivers can't see them later
→ Forgetting `return` in the read functions → warning now, garbage values later
→ Using `float` without enabling the FPU (CPACR) → fault

---

## Revision quiz

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)</sub>

**3 Dec**
1. Name the 3 layers and what each one contains.
2. Why is the device header written first?
3. Which project type must be chosen in CubeIDE, and why?
4. What causes "No such file or directory" for `stm32f446xx.h`, and the fix?

**4 Dec**
5. Where do flash, SRAM1, SRAM2 and ROM start? Which ones lose data at power-off?
6. Convert 112 KB and 30 KB to hex. What is 5 KB?
7. What lives at `0x4000_0000`?
8. GPIOC's and USART2's base addresses, written as bus base + offset?
9. USART vs UART: what's the difference, and which are which on the F446?

**5 Dec**
10. Why do GPIO register offsets go up by 4?
11. Why must struct members follow the register-map order?
12. Why `(GPIO_RegDef_t*)` and not `(GPIO_RegDef_t)`?
13. What goes wrong if the RCC struct skips the reserved word at `0x1C`?
14. RSTR, ENR, LPENR: what does a 1 do in each?
15. Write the macros to enable and disable SYSCFG's clock.
16. Does `#define GPIOA_PCLK_EN() …` change any hardware by itself?
17. What are the two parts of `GPIO_Handle_t`, and why is only one a pointer?
18. Which register will `GPIO_DeInit` use? `GPIO_ToggleOutputPin`? `GPIO_ReadFromInputPort`'s return type, and why?

<details>
<summary>Answers</summary>

1. **Application** (main.c tests) → **driver layer** (peripheral .c/.h + device header) → **hardware** (registers)
2. Every driver and app **includes** it: it holds the addresses and structs they all use
3. **Empty**: no generated HAL code, I write the drivers
4. `drivers/inc` isn't in the compiler's include paths → MCU/MPU GCC Compiler → Include paths, **all configurations**
5. Flash `0x0800_0000`, SRAM1 `0x2000_0000`, SRAM2 `0x2001_C000`, ROM `0x1FFF_0000`. **SRAM1/SRAM2** lose data at power-off
6. 112 KB = `0x1C000` · 30 KB = `0x7800` · 5 KB = `0x1400`
7. **TIM2**, and at offset 0 its **CR1** register
8. GPIOC = AHB1 `0x4002_0000` + `0x0800` = `0x4002_0800` · USART2 = APB1 `0x4000_0000` + `0x4400` = `0x4000_4400`
9. USART can also run synchronous with its own clock pin; UART is async only. F446: **USART1/2/3/6**, **UART4/5**
10. Each register is 32 bits = **4 bytes**
11. The compiler places member *n* at *n* × 4; a wrong order points a name at the wrong register, with no error
12. The number is an **address**; it must become a **pointer** to a GPIO block. Casting a number to a struct is a compile error (and would be a copy, not the hardware)
13. Every later member slides up 4 bytes: `AHB1ENR` would land on a reserved word, so the GPIO clock never turns on
14. RSTR: hold in reset · ENR: clock on · LPENR: clock stays on in sleep
15. `#define SYSCFG_PCLK_EN() (RCC->APB2ENR |= (1 << 14))` · `#define SYSCFG_PCLK_DI() (RCC->APB2ENR &= ~(1 << 14))`
16. **No.** It's text pasted where it's used; only a call from code changes the register
17. `pGPIOx` (WHERE: pointer, because the port registers already exist) + `GPIO_PinConfig` (WHAT: the settings I own, stored inside)
18. DeInit → **RCC_AHB1RSTR** · Toggle → **ODR** · `uint16_t`, because a port has **16 pins**

</details>
