# 2026-11-09 · MCU Clocks: HSI, HSE, PLL and the clock tree

**Board:** NUCLEO-F446RE (STM32F446RET6 · Cortex-M4F · 180 MHz)  
**Course:** FastBit MCU1 → *Understanding MCU Clocks and Details* · *Understanding MCU Clock tree* (HSI measurement exercise)  
**Docs used:** RM0390 (RCC chapter) · STM32F446xC/E datasheet (alternate-function table) · UM1724 (Nucleo-64 board manual, clock section)  

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[MCU clocks: HSI, HSE, PLL, the clock tree and MCO](../../concepts/02-clocks/README.md)**
→ [What a clock is and why the MCU needs one](../../concepts/02-clocks/README.md#what-a-clock-is-and-why-the-mcu-needs-one)
→ [The three main clock sources: HSI, HSE, PLL](../../concepts/02-clocks/README.md#the-three-main-clock-sources-hsi-hse-pll)
→ [Slow clocks: LSE and LSI](../../concepts/02-clocks/README.md#slow-clocks-lse-and-lsi)
→ [Nucleo HSE: where the 8 MHz really comes from](../../concepts/02-clocks/README.md#nucleo-hse-where-the-8-mhz-really-comes-from)
→ [8 MHz vs 32.768 kHz: two different jobs](../../concepts/02-clocks/README.md#8-mhz-vs-32768-khz-two-different-jobs)
→ [The clock tree after reset](../../concepts/02-clocks/README.md#the-clock-tree-after-reset)
→ [PLL example: boosting 16 MHz to 100 MHz](../../concepts/02-clocks/README.md#pll-example-boosting-16-mhz-to-100-mhz)
→ [Bus prescalers and the timer x2 rule](../../concepts/02-clocks/README.md#bus-prescalers-and-the-timer-x2-rule)
→ [Exercise 2: send HSI out on PA8 with MCO1](../../concepts/02-clocks/README.md#exercise-2-send-hsi-out-on-pa8-with-mco1)
→ [Common mistakes](../../concepts/02-clocks/README.md#common-mistakes)
→ [Revision quiz](../../concepts/02-clocks/README.md#revision-quiz)

**[Register programming: the pattern, the names, my first code](../../concepts/04-register-programming/README.md)**
→ [Exercise 1: clock first, then registers (ADC)](../../concepts/04-register-programming/README.md#exercise-1-clock-first-then-registers-adc)

**[My board, the documents, and how to study embedded](../../concepts/00-board-docs-and-method/README.md)**
→ [Datasheet vs reference manual](../../concepts/00-board-docs-and-method/README.md#datasheet-vs-reference-manual)
→ [PA8 is a name, not a pin number](../../concepts/00-board-docs-and-method/README.md#pa8-is-a-name-not-a-pin-number)
→ [Study method: why MCUs feel hard](../../concepts/00-board-docs-and-method/README.md#study-method-why-mcus-feel-hard)
→ [Video: what a HAL really is](../../concepts/00-board-docs-and-method/README.md#video-what-a-hal-really-is)

---

## Doubts I asked today

1. "In the Nucleo there is no crystal?" → [Nucleo HSE](../../concepts/02-clocks/README.md#nucleo-hse-where-the-8-mhz-really-comes-from)
2. 8 MHz and 32 kHz: what's each for? → [Two different jobs](../../concepts/02-clocks/README.md#8-mhz-vs-32768-khz-two-different-jobs)
3. What do HSE, HSI and PLL stand for? → [Three sources](../../concepts/02-clocks/README.md#the-three-main-clock-sources-hsi-hse-pll)
4. HCLK → PCLK chain, PLL boost and the defaults? → [Clock tree](../../concepts/02-clocks/README.md#the-clock-tree-after-reset) · [PLL example](../../concepts/02-clocks/README.md#pll-example-boosting-16-mhz-to-100-mhz)
5. Do the ADC exercise for my Nucleo → [Exercise 1](../../concepts/04-register-programming/README.md#exercise-1-clock-first-then-registers-adc)
6. Why use HSI for the MCO exercise, not HSE from the ST-LINK? → HSI is the default and needs no setup; HSE needs bypass first ([10 Nov](../../concepts/02-clocks/README.md#hse-on-the-nucleo-the-bypass-trap))
7. MCO1 / AF0 slides: what's going on? → [Exercise 2](../../concepts/02-clocks/README.md#exercise-2-send-hsi-out-on-pa8-with-mco1)
8. Logic analyzer and MPU6050: which to buy? → Ordered 9 Nov: Robu 24 MHz 8-ch analyzer · Robocraze 2 × MPU6050

---

## Handoff

- **Done:** Clocks lectures, clock tree, ADC clock exercise, MCO1 setup theory, HAL video
- **Bug of the day:** none (theory day)
- **Tomorrow's first task:** logic analyzer lecture → write the HSI → PA8 code myself
- **Open:** confirm PA8 = pin 41 (LQFP64) · confirm my board revision (LSE fitted?)
