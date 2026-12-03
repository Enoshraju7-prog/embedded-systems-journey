# My board, the documents, and how to study embedded

> The NUCLEO-F446RE, which ST document answers which question, and the debugging/study method I follow.

**Board:** NUCLEO-F446RE (STM32F446RET6 · Cortex-M4F · 180 MHz) · **Course:** FastBit MCU1 · **Instructor's board:** STM32F407 Discovery (differences called out)

**Learned on:** [2026-11-02](../../days/2026-11-02_bus-interfaces-bus-matrix/README.md) · [2026-11-09](../../days/2026-11-09_clocks-hsi-hse-pll/README.md) · [2026-12-03](../../days/2026-12-03_gpio-registers-driver-start/README.md)

---

## Contents

- [Documents for my board](#documents-for-my-board) <sub>2026-11-02</sub>
- [Reference docs: online and official](#reference-docs-online-and-official) <sub>2026-12-03</sub>
- [Datasheet vs reference manual](#datasheet-vs-reference-manual) <sub>2026-11-09</sub>
- [PA8 is a name, not a pin number](#pa8-is-a-name-not-a-pin-number) <sub>2026-11-09</sub>
- [Study method: why MCUs feel hard](#study-method-why-mcus-feel-hard) <sub>2026-11-09</sub>
- [Video: what a HAL really is](#video-what-a-hal-really-is) <sub>2026-11-09</sub>

---

## Documents for my board

<sub>📅 2026-11-02 · [day log](../../days/2026-11-02_bus-interfaces-bus-matrix/README.md)</sub>

| Document | Code | Open it for | Link |
|---|---|---|---|
| Reference manual | **RM0390** | Registers, memory map, buses, RCC, GPIO, EXTI | [RM0390 PDF](https://www.st.com/resource/en/reference_manual/rm0390-stm32f446xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf) · [clickable HTML](https://docs.dirba.io/rm0390-stm32f446/) |
| Datasheet | **STM32F446xC/E** (DS10693) | Pinout, alternate-function table, 5 V-tolerant pins, electrical limits, max clocks | [stm32f446re.pdf](https://st.com/resource/en/datasheet/stm32f446re.pdf) |
| Board manual | **UM1724** (Nucleo-64) | What's wired on the board: LED LD2 = PA5 (D13), button B1 = PC13, ST-LINK, solder bridges, clock options | [UM1724 PDF](https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf) |
| App note | **AN4031** | Bus matrix, masters/slaves, DMA | PDF from the course |

**Which one to open, when**

| Question | Open |
|---|---|
| Which register or bit? | RM0390 |
| Which pin, what voltage? | Datasheet |
| What's wired on the board? | UM1724 |

---

## Reference docs: online and official

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

**The full shelf for my board** (all links checked 3 Dec)

| Document | Code | Open it for | Link |
|---|---|---|---|
| Reference manual | **RM0390** | every register, memory map, buses, RCC, GPIO, EXTI, SPI, I2C, USART | [PDF](https://www.st.com/resource/en/reference_manual/rm0390-stm32f446xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf) · [clickable HTML](https://docs.dirba.io/rm0390-stm32f446/) |
| Datasheet | **DS10693** | pinout, AF table (Table 11), pull values (Table 56), I/O speeds (Table 58), electrical limits | [PDF](https://st.com/resource/en/datasheet/stm32f446re.pdf) |
| Board manual | **UM1724** | LD2 = PA5, B1 = PC13, ST-LINK, HSE from MCO, solder bridges | [PDF](https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf) |
| Cortex-M4 programming manual | **PM0214** | NVIC registers (ISER, IPR), SysTick, core registers, instructions (DSB, NOP) | [PDF](https://www.st.com/resource/en/programming_manual/pm0214-stm32-cortexm4-mcus-and-mpus-programming-manual-stmicroelectronics.pdf) |
| Errata sheet | **ES0298** | known silicon bugs and workarounds (e.g. §2.2.7: delay after enabling an RCC clock) | [PDF](https://www.st.com/resource/en/errata_sheet/es0298-stm32f446xcxe-device-errata-stmicroelectronics.pdf) |

**docs.dirba.io: RM0390 as clickable web pages**
→ Every chapter is one page, every section has its own link, so a note can point at the exact register
→ It is **unofficial and auto-converted from the PDF**, so it can contain conversion errors (e.g. its EXTICR4 note lists `0110` twice)
→ Use it to **find and read** fast. Before a number goes into code, check it in the **ST PDF**
→ The same site has the instructor's [RM0090 (F407)](https://docs.dirba.io/rm0090-stm32f405-415-407-417-427-437-429-439/) and my F030's [RM0360](https://docs.dirba.io/rm0360-stm32f030x4-x6-x8-xc-070x6-xb/). The datasheet, UM1724 and PM0214 are not on it

**RM0390 chapters I use (MCU1)**

| Ch | Topic | Link | My concept page |
|---|---|---|---|
| 1 | Conventions: `rw`, `r`, `rc_w1`, reset values | [open](https://docs.dirba.io/rm0390-stm32f446/01-documentation-conventions/#1-2-list-of-abbreviations-for-registers) | [04](../04-register-programming/README.md) |
| 2 | Memory and bus architecture, memory map | [open](https://docs.dirba.io/rm0390-stm32f446/02-memory-and-bus-architecture/) | [01](../01-bus-interfaces/README.md) · [08](../08-driver-development/README.md) |
| 6 | RCC: clocks, enable registers | [open](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/) | [02](../02-clocks/README.md) |
| 7 | GPIO | [open](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/) | [07](../07-gpio/README.md) |
| 8 | SYSCFG: EXTICR, memory remap | [open](https://docs.dirba.io/rm0390-stm32f446/08-system-configuration-controller-syscfg/) | [05](../05-interrupts/README.md) |
| 10 | Interrupts and events: vector table, EXTI | [open](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/) | [05](../05-interrupts/README.md) |
| 24 | I2C (next: P3 MPU6050) | [open](https://docs.dirba.io/rm0390-stm32f446/24-inter-integrated-circuit-i-2-c-interface/) | coming |
| 25 | USART | [open](https://docs.dirba.io/rm0390-stm32f446/25-universal-synchronous-receiver-transmitter-usart-universal-a/) | coming |
| 26 | SPI | [open](https://docs.dirba.io/rm0390-stm32f446/26-serial-peripheral-interface-inter-ic-sound-spi-i2s/) | coming |
| 30 | bxCAN (P6, P7) | [open](https://docs.dirba.io/rm0390-stm32f446/30-controller-area-network-bxcan/) | coming |

---

## Datasheet vs reference manual

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

| Datasheet (STM32F446xC/E) | Reference manual (RM0390) |
|---|---|
| **pins**, packages | **peripherals** and **registers** |
| electrical limits (voltage, current) | how each peripheral works |
| **alternate function table** | bit-by-bit register descriptions |

**Reading the AF table**
→ Row = pin, column = AF number
→ PA8 + **AF0** = **MCO1** ✅
→ The same pin has other jobs: AF1 = TIM1_CH1 · AF4 = I2C3_SCL · AF7 = USART1_CK
→ **One pin, many jobs. The AF number picks the job.**

---

## PA8 is a name, not a pin number

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

→ **PA8** = Port **A**, bit **8**, a logical name
→ The **physical pin number** depends on the package:

| Package | PA8 physical pin |
|---|---|
| LQFP100 (instructor's Discovery) | 67 |
| **LQFP64 (my STM32F446RET6)** | **41** (confirm in the datasheet pin table) |

**Decoding my chip's name: STM32F446**R**E**T**6**
→ **R** = 64 pins · **E** = 512 KB Flash · **T** = LQFP package · **6** = −40 to 85 °C

On the Nucleo, PA8 is on the Arduino header as **D7** (UM1724).

---

## Study method: why MCUs feel hard

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

From the video *"why MCUs feel hard"*. When something doesn't work, check **in this order, before the code**:

```mermaid
flowchart LR
    A["1 · Clock<br/>is it ON?"] --> B["2 · Pin role<br/>MODER / AF right?"] --> C["3 · Feature<br/>peripheral enabled?"] --> D["4 · Then<br/>read the code"]
```

→ Learn by setting registers yourself first (GPIO → timers/PWM → UART → ADC), HAL later
→ "Example runs" ≠ "I understand". List what setup the example hides
→ Debug code **and** hardware together: UART logs, multimeter, logic analyzer
→ **IO registers** (RCC, GPIOx_MODER: peripheral settings at memory addresses) ≠ **CPU registers** (R0–R12, PC: inside the core)

---

## Video: what a HAL really is

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

**HAL = Hardware Abstraction Layer**
→ A fixed set of functions (a "contract"), e.g. `HAL_GPIO_WritePin(port, pin, state)`
→ Underneath, it's just **writing values to addresses** (MMIO)

```
HAL_GPIO_WritePin(GPIOA, GPIO_PIN_5, SET)
          │
          ▼
GPIOA->BSRR = (1 << 5);     ← one register write
          │
          ▼
pin PA5 goes HIGH
```

→ Addresses differ per chip → the **device header** (`stm32f446xx.h`) holds them
→ HAL adds handles, state (READY/BUSY), errors, timeouts → safer but slower
→ **Advice:** build your own driver to learn, use vendor HAL in production
→ **Link to my plan:** FastBit MCU1 + P1 = writing my **own GPIO driver** = my own mini-HAL ✅
