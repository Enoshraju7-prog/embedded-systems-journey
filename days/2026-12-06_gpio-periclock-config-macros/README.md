# 2026-12-06 · First driver bodies: clock control, config macros, GPIO_Init part 1

**Board:** NUCLEO-F446RE (STM32F446RET6)  
**Course:** FastBit MCU1 Part II → *API implementation: peripheral clock control* · *GPIO pin config macros* · *GPIO_Init: mode, speed, pull-up/down, output type*  
**Time:** 9:28 pm – 12:03 am (short evening session)  
**Code:** [stm32f4xx_drivers](../../projects/P1-gpio-driver-button-interrupt/README.md)

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[Driver development](../../concepts/08-driver-development/README.md): the first function bodies**
→ [GPIO_PeriClockControl: the first real body](../../concepts/08-driver-development/README.md#gpio_periclockcontrol-the-first-real-body): plus the clock **DI** macros it needed
→ [Config macros: named values for the form](../../concepts/08-driver-development/README.md#config-macros-named-values-for-the-form)
→ [GPIO_Init: where a pin lives inside a register](../../concepts/08-driver-development/README.md#gpio_init-where-a-pin-lives-inside-a-register)
→ [GPIO_Init: clear, then set (never plain =)](../../concepts/08-driver-development/README.md#gpio_init-clear-then-set-never-plain-)

**Diagrams:** [where a pin lives](../../concepts/08-driver-development/diagrams/register-slots.svg) · [clear, then set](../../concepts/08-driver-development/diagrams/clear-then-set.svg)

---

## Caught before the course did

→ The lecture's `GPIO_Init` wrote `pGPIOx->MODER = temp;`. On GPIOA that wipes **PA13/PA14 (the debugger pins)** and CubeIDE loses the board. My code uses **clear + set** from the start; the course fixes it on 7 Dec

---

## Doubts I asked today

1. "In input mode an interrupt happens?" → yes, interrupts need input mode; modes 4–6 = input + EXTI → [config macros](../../concepts/08-driver-development/README.md#config-macros-named-values-for-the-form)
2. "Pin 8 → bits 8,9 or 16,17? The 2 × shift is a sudden jump" → pin *n* starts at bit 2*n*, so **17:16** → [where a pin lives](../../concepts/08-driver-development/README.md#gpio_init-where-a-pin-lives-inside-a-register)
3. "Show me one example" → GPIOA MODER `0xA800_0000` → PA5 output → `0xA800_0400` → [clear, then set](../../concepts/08-driver-development/README.md#gpio_init-clear-then-set-never-plain-)
4. "What if the mode is 00 or 10, how does the shift work?" → the shift carries the whole 2-bit pattern → [where a pin lives](../../concepts/08-driver-development/README.md#gpio_init-where-a-pin-lives-inside-a-register)

**Style decided:** masks written as `3U`, `1U`, `15U` (not `0x3`, `0x1`, `0xF`)

---

## Plan update (Sun check-in)

→ New plan from the plan page: MCU1 98 / 286, 12 a day (5 on Fri) → done Thu 31 Dec, **stretch 19–22 Dec** (22 Dec = 13 a day) · P1 **by Sun 13 Dec** · P2 14–20 Dec · new project ladder (gimbal, Sound Eyes, balancing robot, drone) → [README plan](../../README.md#plan-fixed-deadlines)
→ Re-checked **every Sunday** from now on

---

## Handoff

- **Done:** `GPIO_PeriClockControl` (both branches) ✅ · DI macros ✅ · config macros ✅ · `GPIO_Init` mode / speed / PUPD / output type ✅
- **Next:** the AF part of `GPIO_Init`, then `GPIO_DeInit`
