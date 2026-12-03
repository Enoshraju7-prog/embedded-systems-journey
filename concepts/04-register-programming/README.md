# Register programming: the pattern, the names, my first code

> How to go from 'I want X' to the exact register writes, using the reference manual. Worked example: HSI out on PA8.

**Board:** NUCLEO-F446RE (STM32F446RET6 · Cortex-M4F · 180 MHz) · **Course:** FastBit MCU1 · **Instructor's board:** STM32F407 Discovery (differences called out)

**Learned on:** [2026-11-09](../../days/2026-11-09_clocks-hsi-hse-pll/README.md) · [2026-11-10](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)

---

## Contents

- [The 5-question pattern for any peripheral](#the-5-question-pattern-for-any-peripheral)
- [Names decoded: RCC, RCC_CFGR, MCO1](#names-decoded-rcc-rcc_cfgr-mco1) <sub>2026-11-10</sub>
- [How do I know which registers to set?](#how-do-i-know-which-registers-to-set) <sub>2026-11-10</sub>
- [Exercise 1: clock first, then registers (ADC)](#exercise-1-clock-first-then-registers-adc) <sub>2026-11-09</sub>
- [My code: HSI out on PA8](#my-code-hsi-out-on-pa8) <sub>2026-11-10</sub>
- [Proof in the debugger (SFR view)](#proof-in-the-debugger-sfr-view) <sub>2026-11-10</sub>
- [Read it in RM0390](#read-it-in-rm0390) <sub>2026-12-03</sub>
- [Common mistakes](#common-mistakes) <sub>2026-11-10</sub>
- [Revision quiz](#revision-quiz) <sub>2026-11-10</sub>

---

## The 5-question pattern for any peripheral

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

**Why I need a pattern**
→ Every peripheral (GPIO, UART, SPI, timers…) is set up the **same way**. Learn the pattern once, reuse it forever
→ Most "it doesn't work" bugs are a **skipped step**, not wrong logic

```mermaid
flowchart LR
    G["0 · GOAL<br/>what should happen?"] --> W["1 · WHO<br/>which peripheral?<br/>which bus?"]
    W --> C["2 · CLOCK<br/>RCC_xxxENR bit ON"]
    C --> P["3 · PIN<br/>MODER / AFR / PUPDR"]
    P --> F["4 · FEATURE<br/>the peripheral's own registers"]
    F --> V["5 · VERIFY<br/>SFR view / analyzer / LED"]
```

| Step | Question to ask | Where the answer is | HSI → PA8 example |
|---|---|---|---|
| 0 · GOAL | What do I want to see? | my head | HSI clock visible on pin D7 |
| 1 · WHO | Which peripheral does it? Which bus is it on? | RM functional description + memory map §2.2.2 | RCC (MCO1) + GPIOA (on AHB1) |
| 2 · CLOCK | Is its clock ON? | RCC_AHB1ENR / APB1ENR / APB2ENR | RCC_AHB1ENR bit 0 = 1 |
| 3 · PIN | Is the pin given the right job? | RM GPIO chapter + datasheet AF table | MODER8 = 10 · AFRH8 = AF0 |
| 4 · FEATURE | What do the peripheral's own bits say? | RM register section | MCO1 = 00 (HSI) · MCO1PRE = 110 (÷4) |
| 5 · VERIFY | Did the hardware really change? | debugger SFR view, analyzer, LED | CFGR = 0x0600_0000 ✅ |

**Every single register write follows the same 3 lines**

```c
volatile uint32_t *pReg = (uint32_t *)(BASE + OFFSET);   // 1. address = base + offset
*pReg &= ~(MASK  << POS);                               // 2. clear my field (others untouched)
*pReg |=  (VALUE << POS);                               // 3. write my value
```

| Field width | MASK | Example |
|---|---|---|
| 1 bit | `0x1` | OTYPER, EXTI_IMR |
| 2 bits | `0x3` | MODER, PUPDR, OSPEEDR |
| 3 bits | `0x7` | MCO1PRE |
| 4 bits | `0xF` | AFRL/AFRH, EXTICR |

**Field position shortcut**
→ 2 bits per pin → pin n starts at bit **2n** (PA8 → 16)
→ 4 bits per pin → pin n starts at bit **4n** (AFRH: pin n − 8)

**Blank template (copy for every new peripheral)**

```
GOAL    :
WHO     : peripheral ______  bus ______  base 0x________
CLOCK   : RCC_______ENR  bit ___
PIN     : port ___ pin ___  MODER=__  AF=__  PUPDR=__  OTYPER=_
FEATURE : register ________ offset 0x__  field [__:__] = ____
          register ________ offset 0x__  field [__:__] = ____
VERIFY  : what I expect to see ____________________
```

**Traps this pattern catches**
→ Clock forgotten → writes silently ignored
→ `=` instead of clear-then-set → other pins/fields wiped (e.g. the debug pins PA13/PA14)
→ Wrong ENR register (AHB1 vs APB2) → peripheral stays dead
→ Encoding misread (`0xx` = no divide) → feature "on" but doing nothing

---

## Names decoded: RCC, RCC_CFGR, MCO1

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

| Name | Stands for | What it does |
|---|---|---|
| **RCC** | **R**eset and **C**lock **C**ontrol | the chip's "power room": picks clock sources, sets dividers, switches each peripheral's clock on/off. Base `0x4002_3800` (AHB1) |
| **RCC_CFGR** | RCC **C**on**F**i**G**uration **R**egister (offset `0x08`) | which clock runs the system (SW), bus dividers, **MCO outputs** |
| **RCC_CR** | RCC **C**ontrol **R**egister (offset `0x00`) | turn oscillators on/off (HSION, HSEON, HSEBYP, PLLON) |
| **RCC_AHB1ENR** | AHB1 **EN**able **R**egister (offset `0x30`) | clock switches for AHB1 peripherals like GPIOA |
| **MCO1** | **M**icrocontroller **C**lock **O**utput 1 | sends HSI / LSE / HSE / PLL out on **PA8** |
| **MCO2** | second clock output | SYSCLK / PLLI2S / HSE / PLL on **PC9** |
| **AFRH** | **A**lternate **F**unction **R**egister **H**igh | picks the AF number for pins **8–15** (AFRL = pins 0–7) |

**Why AFRH for PA8?** → AFRL covers pins 0–7, AFRH covers 8–15. PA8 is the first pin in AFRH → bits **3:0**. PA2 would be in AFRL bits 11:8.

```
AFRH bits:  31-28  27-24  23-20  19-16  15-12  11-8   7-4    3-0
pin:        PA15   PA14   PA13   PA12   PA11   PA10   PA9    PA8  ← 4 bits each
```

---

## How do I know which registers to set?

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

The RM has **3 layers** for every peripheral:

```mermaid
flowchart TB
    A["1 · Functional description<br/>= the RECIPE<br/>which registers, in what order"] --> B["2 · Register section<br/>= the INGREDIENTS<br/>offsets + bit fields"]
    B --> C["3 · Memory map §2.2.2<br/>= the ADDRESS<br/>base address + which bus"]
```

**Today's recipe chain**
→ §6.2.10 Clock-out: *"select the source with MCO1PRE[2:0] and MCO1[1:0]"* + *"the GPIO port has to be programmed in alternate function mode"*
→ That sends me to §7.3.2 I/O pin multiplexer: *"configure the I/O as AF in GPIOx_MODER"* + *"connect it to AFx in GPIOx_AFRL/AFRH"*
→ Memory map: GPIOA is on **AHB1** → clock = **RCC_AHB1ENR**

→ **One recipe points to the next.** Full template: [the 5-question pattern](#the-5-question-pattern-for-any-peripheral) at the top of this page

---

## Exercise 1: clock first, then registers (ADC)

<sub>📅 2026-11-09 · [day log](../../days/2026-11-09_clocks-hsi-hse-pll/README.md)</sub>

**The lesson:** writing to a peripheral whose clock is OFF is **silently ignored** 🔇

```c
// WRONG ORDER
ADC1_CR1 |= (1U << 8);        // SCAN bit → ignored! ADC1 has no clock yet
RCC_APB2ENR |= (1U << 8);     // ADC1EN

// RIGHT ORDER
RCC_APB2ENR |= (1U << 8);     // 1. clock ON
ADC1_CR1 |= (1U << 8);        // 2. now the write sticks
```

| Thing | Address |
|---|---|
| RCC base | `0x4002_3800` |
| RCC_APB2ENR | base + `0x44` → ADC1EN = bit 8 |
| ADC1 base | `0x4001_2000` |
| ADC_CR1 | base + `0x04` |

→ Bug in the instructor's code: the RCC_APB2ENR address was built from **ADC base + offset**. It must be **RCC base + 0x44**.

---

## My code: HSI out on PA8

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

All 10 blanks filled by me, offsets read from RM0390 ✅

```c
#include <stdint.h>

#define RCC_BASE_ADDR       0x40023800UL
#define RCC_CFGR_OFFSET     0x08UL
#define RCC_AHB1ENR_OFFSET  0x30UL
#define GPIOA_BASE_ADDR     0x40020000UL
#define GPIOA_MODER_OFFSET  0x00UL
#define GPIOA_AFRH_OFFSET   0x24UL

int main(void)
{
    volatile uint32_t *pRccCfgr    = (uint32_t *)(RCC_BASE_ADDR + RCC_CFGR_OFFSET);
    volatile uint32_t *pRccAhb1Enr = (uint32_t *)(RCC_BASE_ADDR + RCC_AHB1ENR_OFFSET);
    volatile uint32_t *pGpioaModer = (uint32_t *)(GPIOA_BASE_ADDR + GPIOA_MODER_OFFSET);
    volatile uint32_t *pGpioaAfrh  = (uint32_t *)(GPIOA_BASE_ADDR + GPIOA_AFRH_OFFSET);

    /* FEATURE: MCO1 source = HSI (00), prescaler = ÷4 (110) */
    *pRccCfgr &= ~(3U << 21);          // MCO1[22:21] = 00 → HSI
    *pRccCfgr &= ~(7U << 24);          // clear MCO1PRE[26:24]
    *pRccCfgr |=  (6U << 24);          // 110 → ÷4

    /* CLOCK: GPIOA on (AHB1) */
    *pRccAhb1Enr |= (1U << 0);         // GPIOAEN

    /* PIN: PA8 = alternate function, AF0 */
    *pGpioaModer &= ~(3U << 16);       // MODER8[17:16] clear
    *pGpioaModer |=  (2U << 16);       // 10 = AF mode
    *pGpioaAfrh  &= ~(15U << 0);       // AFRH8[3:0] = 0000 → AF0 (MCO1)

    for (;;) { }
}
```

> I first wrote `uint32_t *` without `volatile`. It worked only because the debug build has **no optimization (-O0)**. From 2 Dec on: **always `volatile`** for register pointers ([why](../06-volatile/README.md#volatile-stop-the-compiler-from-guessing)).

**The pattern in every line: clear, then set**
```
reg &= ~(mask  << pos);   // 1. wipe my field to 0 (other bits untouched)
reg |=  (value << pos);   // 2. write my value
```

---

## Proof in the debugger (SFR view)

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

| Register | Value seen | Meaning |
|---|---|---|
| RCC_CFGR | `0x0600_0000` | MCO1PRE = 110 (÷4) ✅ · MCO1 = 00 (HSI) ✅ |
| RCC_AHB1ENR | GPIOAEN = 1 | GPIOA clock on ✅ |
| GPIOA_MODER | `0xA802_0000` | `0x0002_0000` = **my** PA8 AF bits ✅ · `0xA800_0000` = PA13/14/15 already AF after reset (**debug pins, don't touch**) |
| GPIOA_AFRH | `0x0` | AF0 ✅ |
| GPIOA_IDR | `0x8108` | bit 8 = 1 at that instant (PA8 is toggling, changes on refresh) |

**Bug of the day:** none 🎉
**Still pending:** measure D7 with the analyzer when it arrives → expect ≈ 4 MHz

---

## Read it in RM0390

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

| Topic | Link |
|---|---|
| Register access abbreviations (rw, r, w, rc_w1…) | [§1.2](https://docs.dirba.io/rm0390-stm32f446/01-documentation-conventions/#1-2-list-of-abbreviations-for-registers) |
| Register reset value notation | [§1.3](https://docs.dirba.io/rm0390-stm32f446/01-documentation-conventions/#1-3-register-reset-value) |
| Memory map (base addresses) | [§2.2.2](https://docs.dirba.io/rm0390-stm32f446/02-memory-and-bus-architecture/#2-2-2-memory-map-and-register-boundary-addresses) |
| The recipe for MCO1 | [§6.2.10 clock-out](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-2-10-clock-out-capability) → [§7.3.2 pin multiplexer](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-3-2-i-o-pin-multiplexer-and-mapping) |
| RCC_CFGR · RCC_AHB1ENR | [§6.3.3](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-3-rcc-clock-configuration-register-rcc-cfgr) · [§6.3.10](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-10-rcc-ahb1-peripheral-clock-enable-register-rcc-ahb1enr) |
| GPIOx_MODER · GPIOx_AFRH | [§7.4.1](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-1-gpio-port-mode-register-gpiox-moder-x-a-h) · [§7.4.10](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-10-gpio-alternate-function-high-register-gpiox-afrh-x-a) |


docs.dirba.io = unofficial HTML copy of RM0390 (auto-converted). Check numbers that go into code against the [official PDF](https://www.st.com/resource/en/reference_manual/rm0390-stm32f446xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf).

**Tip:** §1.2 is where `rc_w1` ("read, clear by writing 1") is defined: the access code on EXTI_PR.

---

## Common mistakes

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

→ Reading "24 MHz analyzer" as "can measure 24 MHz" (it's the **sample rate**)
→ Forgetting **GND to GND** between analyzer and board
→ Setting only bit 24 of MCO1PRE and expecting ÷2
→ `=` instead of `&=`/`|=` on GPIOA_MODER → kills the **debug pins** PA13/PA14 → debugger disconnects
→ AFRL vs AFRH mix-up (pins 0–7 vs 8–15)
→ HSEON without HSEBYP on the Nucleo → hang

---

## Revision quiz

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

1. 24 MS/s analyzer, 6 MHz signal: how many snapshots per wave? Clean or not?
2. Why did 16 MHz show as 8 MHz?
3. Which register and bits pick the MCO1 source?
4. MCO1PRE = `011`. What's the divider?
5. PA8's AF number lives in AFRL or AFRH? Which bits?
6. GPIOA_MODER = `0xA802_0000`. Which part is mine?
7. Order of HSE setup on the Nucleo?
8. Why did my non-volatile code still work?

<details>
<summary>Answers</summary>

1. 24 ÷ 6 = **4** → borderline OK
2. **Aliasing**: 1.5 snapshots per wave → the dots fit a fake 125 ns pattern
3. **RCC_CFGR MCO1[22:21]**
4. **No division** (top bit 0)
5. **AFRH, bits 3:0**
6. `0x0002_0000` (bits 17:16 = 10). The `0xA800_0000` part is the reset value (debug pins)
7. **HSEBYP → HSEON → wait HSERDY**
8. Debug build = **-O0**, so the compiler didn't cache anything

</details>
