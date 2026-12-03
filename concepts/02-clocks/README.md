# MCU clocks: HSI, HSE, PLL, the clock tree and MCO

> Where every clock on the F446 comes from, how it is divided down to the buses, and how to send one out on a pin to measure it.

**Board:** NUCLEO-F446RE (STM32F446RET6 · Cortex-M4F · 180 MHz) · **Course:** FastBit MCU1 · **Instructor's board:** STM32F407 Discovery (differences called out)

**Learned on:** [2026-11-09](../../days/2026-11-09_clocks-hsi-hse-pll/README.md) · [2026-11-10](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)

**Instructor's board vs mine**

| | Instructor's F407 Discovery | My F446 Nucleo |
|---|---|---|
| Max SYSCLK | 168 MHz | **180 MHz** |
| APB1 / APB2 max | 42 / 84 MHz | **45 / 90 MHz** |
| HSE | 8 MHz **crystal** on the board | 8 MHz **clock signal from the ST-LINK** (no crystal fitted) |
| Package | LQFP100 (PA8 = pin 67) | LQFP64 (PA8 = pin 41, confirm in datasheet) |

![F446 clock tree](diagrams/clock-tree.svg)

---

## Contents

- [What a clock is and why the MCU needs one](#what-a-clock-is-and-why-the-mcu-needs-one) <sub>2026-11-09</sub>
- [The three main clock sources: HSI, HSE, PLL](#the-three-main-clock-sources-hsi-hse-pll) <sub>2026-11-09</sub>
- [Slow clocks: LSE and LSI](#slow-clocks-lse-and-lsi) <sub>2026-11-09</sub>
- [Nucleo HSE: where the 8 MHz really comes from](#nucleo-hse-where-the-8-mhz-really-comes-from) <sub>2026-11-09</sub>
- [8 MHz vs 32.768 kHz: two different jobs](#8-mhz-vs-32768-khz-two-different-jobs) <sub>2026-11-09</sub>
- [The clock tree after reset](#the-clock-tree-after-reset) <sub>2026-11-09</sub>
- [PLL example: boosting 16 MHz to 100 MHz](#pll-example-boosting-16-mhz-to-100-mhz) <sub>2026-11-09</sub>
- [Bus prescalers and the timer x2 rule](#bus-prescalers-and-the-timer-x2-rule) <sub>2026-11-09</sub>
- [Exercise 2: send HSI out on PA8 with MCO1](#exercise-2-send-hsi-out-on-pa8-with-mco1) <sub>2026-11-09</sub>
- [The MCO1PRE trap: 0xx means no division](#the-mco1pre-trap-0xx-means-no-division) <sub>2026-11-10</sub>
- [HSE on the Nucleo: the bypass trap](#hse-on-the-nucleo-the-bypass-trap) <sub>2026-11-10</sub>
- [Read it in RM0390](#read-it-in-rm0390) <sub>2026-12-03</sub>
- [Common mistakes](#common-mistakes) <sub>2026-11-09</sub>
- [Revision quiz](#revision-quiz) <sub>2026-11-09</sub>

---

## What a clock is and why the MCU needs one

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

**What it is**
→ A clock is a signal that flips 0 → 1 → 0 at a fixed speed, like a heartbeat 💓
→ Every flip = one "tick". The CPU does one small step per tick

**Why it exists**
→ Digital circuits need a shared beat so everything moves **in step**
→ Timers count ticks, UART sends bits at a rate made from ticks, PWM is built from ticks

**Analogy**
→ A drummer in a marching band 🥁. No drummer = everyone walks at their own speed = chaos

**Two rules to remember forever**
1. **Clock gate OFF** → that peripheral is dead, and you get **no error**
2. **Clock value wrong** → timing is wrong (wrong baud = garbage on the terminal, wrong delays)

---

## The three main clock sources: HSI, HSE, PLL

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

| Source | Full name | Where | F446 value | Good | Bad |
|---|---|---|---|---|---|
| **HSI** | High-Speed **Internal** | inside the chip (RC oscillator) | **16 MHz** | no parts, **default after reset** | drifts with temperature (~1 %) |
| **HSE** | High-Speed **External** | outside: crystal or clock signal | 4–26 MHz (Nucleo: **8 MHz**) | accurate | needs external parts |
| **PLL** | Phase-Locked Loop | inside the chip | up to **180 MHz** | the only way to go fast | not a source by itself |

```mermaid
flowchart LR
    HSI["HSI 16 MHz<br/>internal RC"] --> PLLIN{{"PLL source mux"}}
    HSE["HSE 8 MHz<br/>external"] --> PLLIN
    PLLIN --> PLL["PLL<br/>÷M ×N ÷P"]
    HSI --> SW{{"SW mux<br/>RCC_CFGR SW"}}
    HSE --> SW
    PLL --> SW
    SW --> SYSCLK["SYSCLK<br/>max 180 MHz"]
```

**Key point: the PLL is a multiplier, not an oscillator**
→ It **takes** HSI or HSE and multiplies it
→ No input = no PLL output

**How each one works (simple)**
→ **RC oscillator (HSI):** a resistor and capacitor charge and discharge again and again. Cheap, but temperature and voltage change it a little
→ **Crystal (HSE):** a tiny piece of quartz vibrates at one exact frequency. Very accurate ⏱️
→ **PLL:** a circuit that locks onto the input frequency and produces a multiple of it

---

## Slow clocks: LSE and LSI

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

| Source | Value | Drives |
|---|---|---|
| **LSE** (Low-Speed External) | 32.768 kHz crystal | RTC (real-time clock and calendar) |
| **LSI** (Low-Speed Internal) | ~32 kHz RC | independent watchdog (IWDG), RTC as a backup |

→ On the Nucleo, the LSE crystal is fitted only on board revision **MB1136 C-02 or later** (UM1724 §6.7.2). Check the marking on my board.

---

## Nucleo HSE: where the 8 MHz really comes from

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

**The surprise:** my Nucleo has **no HSE crystal** for the F446 💡
→ The crystal spot (**X3**, with its caps) is marked **N/A**: empty, not fitted

**So where does the 8 MHz come from?**

```mermaid
flowchart LR
    XTAL["ST-LINK chip<br/>has its own 8 MHz clock"] -->|"MCO pin"| SB["solder bridge SB50<br/>(closed by default)"]
    SB --> PH0["F446 PH0 / OSC_IN"]
    PH0 --> BYP["HSE in BYPASS mode<br/>(OSC_OUT unused)"]
```

1. The ST-LINK debugger chip on the top part of the board has its own 8 MHz clock
2. It sends a copy out of its **MCO** pin
3. That wire goes through **SB50** into the F446's **PH0 / OSC_IN**
4. The F446 receives a **ready-made clock signal**, not a crystal

**Why that matters in code**
→ Crystal → just `HSEON`
→ Ready-made signal → must set **`HSEBYP`** (bypass) first. Order: **HSEBYP → HSEON → wait HSERDY** (covered on [10 Nov](#hse-on-the-nucleo-the-bypass-trap))

| | Crystal | External clock (bypass) |
|---|---|---|
| Pins used | OSC_IN **and** OSC_OUT + 2 load caps | **OSC_IN only** |
| RCC_CR | HSEON | **HSEBYP** + HSEON |
| My Nucleo | ❌ not fitted | ✅ this one |

> **Correction I made to myself:** an older schematic labels the crystal spot "X2 8MHz" on PH0/PH1. That spot is the **F446's** own (empty) HSE spot, **not** the ST-LINK crystal. Go by **net names** (PH0-OSC_IN), not by X-numbers, because they change between schematic versions.

---

## 8 MHz vs 32.768 kHz: two different jobs

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

| | 8 MHz (HSE) | 32.768 kHz (LSE) |
|---|---|---|
| Job | run the CPU fast (via PLL → 180 MHz) | keep real time for the RTC |
| Power | higher | tiny, can run on a battery |
| Why this number | common, easy to multiply | **32768 = 2¹⁵** |

**Why 32.768 kHz? 🤯**
→ Divide 32768 by 2 fifteen times → exactly **1** → one tick per second
→ A simple 15-stage counter becomes a perfect seconds counter

---

## The clock tree after reset

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

**Default (nothing configured), everything = 16 MHz:**

```
HSI 16 ─▶ SYSCLK 16 ─▶ AHB ÷1 ─▶ HCLK 16 ─┬─▶ APB1 ÷1 ─▶ PCLK1 16
                                          └─▶ APB2 ÷1 ─▶ PCLK2 16
```

| Clock | Feeds | F446 max |
|---|---|---|
| SYSCLK | the system | 180 MHz |
| **HCLK** | CPU, memory, DMA, **GPIO (AHB1)** | 180 MHz |
| **PCLK1** | APB1 peripherals (USART2, I2C1, SPI2, TIM2…) | **45 MHz** |
| **PCLK2** | APB2 peripherals (USART1, SPI1, SYSCFG, EXTI, ADC…) | **90 MHz** |

→ GPIO clock = HCLK, because GPIO sits on AHB1 ([2 Nov](../../days/2026-11-02_bus-interfaces-bus-matrix/README.md))
→ PLL programming is covered in **FastBit MCU2**, not MCU1

---

## PLL example: boosting 16 MHz to 100 MHz

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

The instructor's CubeMX screen:

```
HSI 16 ─▶ ÷M (8) = 2 MHz ─▶ ×N (200) = 400 MHz ─▶ ÷P (4) = 100 MHz ─▶ SYSCLK
```

→ **÷M** brings the input down to a small, safe number (1–2 MHz)
→ **×N** multiplies it up a lot
→ **÷P** brings it down to the final speed
→ The PLL can use HSI **or** HSE (the PLL source mux picks)

Then the buses: APB1 ÷4 → **25 MHz** · APB2 ÷2 → **50 MHz**

---

## Bus prescalers and the timer x2 rule

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

**RCC_CFGR prescaler fields** (RM0390, RCC chapter)

| Field | Divides |
|---|---|
| HPRE | AHB (HCLK) |
| PPRE1 (bits 12:10) | APB1 (PCLK1) |
| PPRE2 | APB2 (PCLK2) |

**PPRE encoding** ⚠️ read it carefully

| Bits | Result |
|---|---|
| `0xx` | **not divided** (reset default) |
| `100` | ÷2 |
| `101` | ÷4 |
| `110` | ÷8 |
| `111` | ÷16 |

→ "0xx" means: if the **top bit is 0**, the other two bits don't matter, there's no division
→ The same pattern bites again in MCO1PRE ([10 Nov](#the-mco1pre-trap-0xx-means-no-division))

**Timer x2 rule** ⏲️
→ APB prescaler = 1 → timer clock = PCLK
→ APB prescaler ≠ 1 → timer clock = **2 × PCLK**
→ Example above: APB1 = 25 MHz → APB1 timers run at **50 MHz**

> The instructor's page shows caution limits 42 / 84 MHz (F407). On **my F446** the limits are **45 / 90 MHz**.

---

## Exercise 2: send HSI out on PA8 with MCO1

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

**Goal:** prove HSI is 16 MHz by sending it out of a pin and measuring it

**What MCO1 is**
→ **M**icrocontroller **C**lock **O**utput 1: an internal "window" that lets one internal clock leave the chip
→ It's an **internal signal**, not a pin. It must be **routed** to PA8 (alternate function **AF0**)

**The 3 checks (same pattern for every peripheral)**

```mermaid
flowchart LR
    A["1 · CLOCK<br/>RCC_AHB1ENR bit 0<br/>GPIOA ON"] --> B["2 · PIN<br/>GPIOA_MODER 17:16 = 10 (AF)<br/>GPIOA_AFRH 3:0 = 0000 (AF0)"]
    B --> C["3 · FEATURE<br/>RCC_CFGR MCO1 22:21 = 00 (HSI)<br/>MCO1PRE 26:24 = 110 (÷4)"]
    C --> D["measure D7 (PA8)<br/>expect ≈ 4 MHz"]
```

**MCO1 source bits (RCC_CFGR 22:21)**

| Bits | Source |
|---|---|
| 00 | **HSI** |
| 01 | LSE |
| 10 | HSE |
| 11 | PLL |

→ RM note: change MCO settings **right after reset**, before enabling the clocks (switching later can glitch the pin)

**Why divide by 4?**
→ My logic analyzer samples at 24 MHz, which is too slow to see 16 MHz properly
→ ÷4 → 4 MHz → easy to see ([aliasing explained on 10 Nov](../03-logic-analyzer/README.md#aliasing-why-16-mhz-looked-like-8-mhz))
→ A multimeter **cannot** measure MHz frequency

---

## The MCO1PRE trap: 0xx means no division

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

**What the instructor did**
→ Set bit 24 only → still 8 MHz (aliased) → set 24 + 25 → still 8 → set 25 + 26 → **4 MHz** ✅
→ He said "the reference manual has a mistake"

**What really happened**

| MCO1PRE[26:24] | Meaning |
|---|---|
| `0xx` | **no division** |
| `100` | ÷2 |
| `101` | ÷3 |
| `110` | **÷4** |
| `111` | ÷5 |

→ `001` and `011` both start with 0 → **no division**. The manual was right
→ **Top bit (26) must be 1** to divide at all
→ Lesson: **read the whole encoding table**, not just "set bit 24"

---

## HSE on the Nucleo: the bypass trap

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

Instructor's steps (Discovery has a real crystal):
1. `HSEON` (RCC_CR bit 16)
2. wait for `HSERDY` (bit 17)
3. switch SYSCLK to HSE: RCC_CFGR `SW[1:0]` = 01
4. MCO1 = HSE (`10`) + ÷4 → 2 MHz

**My Nucleo is different** ⚠️ no crystal, a ready-made 8 MHz signal from the ST-LINK
→ Must set **`HSEBYP`** (RCC_CR bit 18) **before** HSEON
→ RM0390 §6.3.1: *"HSEBYP can be written only if the HSE oscillator is disabled"*

```mermaid
flowchart LR
    A["HSEBYP = 1<br/>(bit 18)"] --> B["HSEON = 1<br/>(bit 16)"] --> C["wait HSERDY<br/>(bit 17)"] --> D["MCO1 = 10 (HSE)<br/>÷2 → 4 MHz"]
```

→ Skip bypass → `while (!(RCC_CR & (1U << 17)));` **hangs forever** 🔁
→ Switching SYSCLK to HSE isn't needed to output HSE (MCO1 can pick HSE directly). Side effect: CPU drops to 8 MHz. Check **SWS** (bits 3:2) to see what the hardware actually switched to
→ His shortcut `|= (1 << 22)` works only because bit 21 was already 0. Clean way: `&= ~(3U << 21); |= (2U << 21);`

---

## Read it in RM0390

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

| Topic | Link |
|---|---|
| Clocks (sources, tree) | [§6.2](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-2-clocks) |
| HSE clock (crystal vs bypass) | [§6.2.1](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-2-1-hse-clock) |
| Clock-out capability (MCO1/MCO2) | [§6.2.10](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-2-10-clock-out-capability) |
| RCC_CR (HSEON 16, HSERDY 17, HSEBYP 18) | [§6.3.1](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-1-rcc-clock-control-register-rcc-cr) |
| RCC_CFGR (SW, prescalers, MCO1 22:21, MCO1PRE 26:24) | [§6.3.3](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-3-rcc-clock-configuration-register-rcc-cfgr) |


docs.dirba.io = unofficial HTML copy of RM0390 (auto-converted). Check numbers that go into code against the [official PDF](https://www.st.com/resource/en/reference_manual/rm0390-stm32f446xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf).

✅ Verified 3 Dec: HSEBYP = RCC_CR bit 18 · MCO1 = bits 22:21 · MCO1PRE = bits 26:24.

---

## Common mistakes

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

→ Forgetting the **clock enable** → peripheral silently ignores every write
→ Thinking the PLL is a clock **source** (it needs HSI or HSE in)
→ Using `HSEON` alone on the Nucleo → `HSERDY` never comes → code hangs (needs **HSEBYP**)
→ Reading "0xx" as "001" → no division happens
→ Copying the F407's 168 / 42 / 84 MHz onto the F446 (**180 / 45 / 90**)
→ Using "PA8" as a physical pin number when wiring

---

## Revision quiz

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

1. Which clock runs the F446 right after reset, and at what frequency?
2. Why does the Nucleo need HSE **bypass** mode?
3. Is the PLL a clock source? Why or why not?
4. Why is the RTC crystal 32.768 kHz?
5. PPRE1 = `011`. What is the APB1 divider?
6. APB1 = 25 MHz with prescaler ÷4. What is the APB1 timer clock?
7. You write ADC_CR1 before RCC_APB2ENR. What happens?
8. Which 3 registers route HSI ÷4 to PA8?
9. Where do you find "PA8 AF0 = MCO1": datasheet or RM?

<details>
<summary>Answers</summary>

1. **HSI, 16 MHz**
2. There's no crystal. The ST-LINK sends a ready-made 8 MHz **signal** into OSC_IN
3. **No.** It multiplies HSI or HSE
4. **32768 = 2¹⁵** → divide by 2 fifteen times = exactly 1 Hz
5. **No division** (top bit 0 = "0xx")
6. **50 MHz** (prescaler ≠ 1 → timers get 2 × PCLK)
7. The write is **ignored**, with no error
8. **RCC_CFGR** (MCO1 + MCO1PRE), **GPIOA_MODER** (AF), **GPIOA_AFRH** (AF0), plus the clock enable **RCC_AHB1ENR**
9. **Datasheet** (alternate function mapping table)

</details>
