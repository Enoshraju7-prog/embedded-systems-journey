# My board, the documents, and how to study embedded

> The NUCLEO-F446RE, which ST document answers which question, and the debugging/study method I follow.

**Board:** NUCLEO-F446RE (STM32F446RET6 · Cortex-M4F · 180 MHz) · **Course:** FastBit MCU1 · **Instructor's board:** STM32F407 Discovery (differences called out)

**Learned on:** [2026-11-02](../../days/2026-11-02_bus-interfaces-bus-matrix/README.md) · [2026-11-09](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)

---

## Contents

- [Documents for my board](#documents-for-my-board) <sub>2026-11-02</sub>
- [Datasheet vs reference manual](#datasheet-vs-reference-manual) <sub>2026-11-09</sub>
- [PA8 is a name, not a pin number](#pa8-is-a-name-not-a-pin-number) <sub>2026-11-09</sub>
- [Study method: why MCUs feel hard](#study-method-why-mcus-feel-hard) <sub>2026-11-09</sub>
- [Video: what a HAL really is](#video-what-a-hal-really-is) <sub>2026-11-09</sub>

---

## Documents for my board

<sub>📅 2026-11-02 · [day log](../../days/2026-11-02_bus-interfaces-bus-matrix/README.md)</sub>

| Document | Code | Open it for | Link |
|---|---|---|---|
| Reference manual | **RM0390** | Registers, memory map, buses, RCC, GPIO, EXTI | [ST product page](https://www.st.com/en/microcontrollers-microprocessors/stm32f446re.html) → Documentation tab |
| Datasheet | **STM32F446xC/E** (DS10693) | Pinout, alternate-function table, 5 V-tolerant pins, electrical limits, max clocks | [stm32f446re.pdf](https://st.com/resource/en/datasheet/stm32f446re.pdf) |
| Board manual | **UM1724** (Nucleo-64) | What's wired on the board: LED LD2 = PA5 (D13), button B1 = PC13, ST-LINK, solder bridges, clock options | [UM1724](https://www.st.com/resource/en/user_manual/DM00105823-.pdf) |
| App note | **AN4031** | Bus matrix, masters/slaves, DMA | PDF from the course |

**Which one to open, when**

| Question | Open |
|---|---|
| Which register or bit? | RM0390 |
| Which pin, what voltage? | Datasheet |
| What's wired on the board? | UM1724 |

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
