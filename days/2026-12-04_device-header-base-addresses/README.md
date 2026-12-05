# 2026-12-04 · Device header: memory, bus and peripheral base addresses

**Board:** NUCLEO-F446RE (STM32F446RET6)  
**Course:** FastBit MCU1 Part II → *MCU specific header file*: memory base addresses · bus domain base addresses · peripheral base addresses (AHB1, APB1, APB2) · naming macros  
**Docs used:** RM0390 §2.2.2 (memory map, Table 1) · §3.3 (flash organization, Table 4)  
**Time:** 12:11 pm – 1:17 pm  

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[Driver development](../../concepts/08-driver-development/README.md): writing `stm32f446xx.h`, part 1**
→ [Memory base addresses: flash, SRAM, ROM](../../concepts/08-driver-development/README.md#memory-base-addresses-flash-sram-rom)
→ [Flash vs SRAM vs ROM, in plain words](../../concepts/08-driver-development/README.md#flash-vs-sram-vs-rom-in-plain-words)
→ [Hex for addresses: the KB → hex method](../../concepts/08-driver-development/README.md#hex-for-addresses-the-kb--hex-method)
→ [Bus domain base addresses](../../concepts/08-driver-development/README.md#bus-domain-base-addresses)
→ [Peripheral base addresses: AHB1, APB1, APB2](../../concepts/08-driver-development/README.md#peripheral-base-addresses-ahb1-apb1-apb2)
→ [USART vs UART, and naming rules for macros](../../concepts/08-driver-development/README.md#usart-vs-uart-and-naming-rules-for-macros)

**[Interrupts](../../concepts/05-interrupts/README.md): revisited**
→ [SYSCFG and EXTI as a team: the selector switch and the watchman](../../concepts/05-interrupts/README.md#syscfg-and-exti-as-a-team-the-selector-switch-and-the-watchman)

**Diagrams made:** [memory map strip](../../concepts/08-driver-development/diagrams/memory-map-strip.svg) · [hex cheat card](../../concepts/08-driver-development/diagrams/hex-kb-card.svg) · [bus domains → peripherals](../../concepts/08-driver-development/diagrams/bus-domains-peripherals.svg)

---

## Verified today

→ Flash `0x0800_0000` (512 KB) · system memory `0x1FFF_0000` (30 KB) · OTP `0x1FFF_7800` (528 B) (RM0390 Table 4)
→ All 14 APB1/APB2 peripheral offsets (SPI2/3, USART2/3, UART4/5, I2C1–3, USART1/6, SPI1, SYSCFG, EXTI) match RM0390 Table 1, and match the instructor's F407
→ `0x4000_0000` = TIM2 on the F446 too

---

## Instructor / caption slips caught

→ "SRAM1 starts at 0x00000000" → real **`0x2000_0000`** (`0x0` is the boot area)
→ "112 KB = 1C00" → real **`0x1C000`** (one zero short)
→ He defines GPIOI → **the F446 has no GPIOI**
→ "HL_" / "suffix" → he means the **`HAL_` prefix**

---

## Doubts I asked today

1. "Flash is like RAM? SRAM is like? Flash is RAM or ROM?" → [flash vs SRAM vs ROM](../../concepts/08-driver-development/README.md#flash-vs-sram-vs-rom-in-plain-words)
2. "How did you calculate `0x2001C000`? Any trick to remember?" → [KB → hex method](../../concepts/08-driver-development/README.md#hex-for-addresses-the-kb--hex-method)
3. "I don't get `0x1_0000`, `0x4_000`" → the `_` is only for reading + hex from zero → [same section](../../concepts/08-driver-development/README.md#hex-for-addresses-the-kb--hex-method)
4. "What if KB doesn't divide by 4?" → leftover 1/2/3 KB = `0x400`/`0x800`/`0xC00` → [same section](../../concepts/08-driver-development/README.md#hex-for-addresses-the-kb--hex-method)
5. "SYSCFG and EXTI are neighbours, explain more easily" → [selector switch + watchman](../../concepts/05-interrupts/README.md#syscfg-and-exti-as-a-team-the-selector-switch-and-the-watchman)

---

## Scores

→ Flash or SRAM check: **2 / 2** (code → flash, loop counter → SRAM)
→ Hex: 32 KB = `0x8000` ✅
→ Still open: 5 KB = ? (self-test in the [hex section](../../concepts/08-driver-development/README.md#hex-for-addresses-the-kb--hex-method))

---

## Handoff

- **Done:** memory + bus + peripheral base addresses typed into `stm32f446xx.h` ✅
- **Not pushed on the day:** the session stopped after the USART lecture, so this log was written and pushed with 5 Dec's
- **Next:** register addresses → register structs → clock macros
