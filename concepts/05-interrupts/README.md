# Interrupts: vector table, NVIC, EXTI, SYSCFG

> How a button press on PC13 travels through SYSCFG, EXTI and the NVIC to my handler, and how to clear it.

**Board:** NUCLEO-F446RE (STM32F446RET6 · Cortex-M4F · 180 MHz) · **Course:** FastBit MCU1 · **Instructor's board:** STM32F407 Discovery (differences called out)

**Learned on:** [2026-12-01](../../days/2026-12-01_vector-table-nvic-exti/README.md) · [2026-12-04](../../days/2026-12-04_device-header-base-addresses/README.md)

**Instructor's board vs mine**

| | Instructor's F407 Discovery | My F446 Nucleo |
|---|---|---|
| User button | PA0, pressed = 1 | **PC13**, pressed = **0** |
| EXTI line | EXTI0 | **EXTI13** |
| IRQ | EXTI0 = IRQ 6 (own) | **EXTI15_10 = IRQ 40 (shared by 6 lines)** |
| Handler | `EXTI0_IRQHandler` | **`EXTI15_10_IRQHandler`** |
| Trigger edge | rising (RTSR) | **falling (FTSR)** |
| Peripheral IRQs | 82 | **96** |

![P1 button interrupt path](diagrams/button-interrupt-path.svg)

---

## Contents

- [Interrupt vs polling: why interrupts exist](#interrupt-vs-polling-why-interrupts-exist) <sub>2026-12-01</sub>
- [Exception vs interrupt](#exception-vs-interrupt) <sub>2026-12-01</sub>
- [The vector table](#the-vector-table) <sub>2026-12-01</sub>
- [Finding any IRQ's slot: 0x40 + 4n](#finding-any-irqs-slot-0x40--4n) <sub>2026-12-01</sub>
- [Who decides what: ARM vs ST](#who-decides-what-arm-vs-st) <sub>2026-12-01</sub>
- [Startup file, weak handlers and the +1 Thumb bit](#startup-file-weak-handlers-and-the-1-thumb-bit) <sub>2026-12-01</sub>
- [NVIC: ARM's interrupt manager](#nvic-arms-interrupt-manager) <sub>2026-12-01</sub>
- [EXTI: ST's gatekeeper and its 23 lines](#exti-sts-gatekeeper-and-its-23-lines) <sub>2026-12-01</sub>
- [Inside one EXTI line: edge, OR, AND, pending](#inside-one-exti-line-edge-or-and-pending) <sub>2026-12-01</sub>
- [How GPIO pins reach EXTI: the SYSCFG mux](#how-gpio-pins-reach-exti-the-syscfg-mux) <sub>2026-12-01</sub>
- [SYSCFG and EXTI as a team: the selector switch and the watchman](#syscfg-and-exti-as-a-team-the-selector-switch-and-the-watchman) <sub>2026-12-04</sub>
- [EXTI registers on the F446](#exti-registers-on-the-f446) <sub>2026-12-01</sub>
- [Write 1 to clear: how the pending bit works](#write-1-to-clear-how-the-pending-bit-works) <sub>2026-12-01</sub>
- [P1 setup checklist](#p1-setup-checklist) <sub>2026-12-01</sub>
- [Read it in RM0390](#read-it-in-rm0390) <sub>2026-12-03</sub>
- [Common mistakes](#common-mistakes) <sub>2026-12-01</sub>
- [Revision quiz](#revision-quiz) <sub>2026-12-01</sub>

---

## Interrupt vs polling: why interrupts exist

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

**Polling** = the CPU keeps asking "is the button pressed? is it pressed now? now?" 🔁
**Interrupt** = the hardware **taps the CPU on the shoulder** when something happens 👆

| | Polling | Interrupt |
|---|---|---|
| CPU time | wasted checking | free to do other work |
| Reaction | only when it checks | immediately |
| Power | CPU always awake | CPU can sleep until tapped |
| Code | simple loop | needs setup + a handler |

**Analogy**
→ Polling = checking your phone every 10 seconds for a message
→ Interrupt = the phone **rings** when a message arrives

---

## Exception vs interrupt

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

→ **Exception** = anything that breaks the normal flow of the program
→ **Interrupt** = an exception that comes from a **peripheral outside the CPU core** (button, UART, timer…)

```mermaid
flowchart TB
    E["Exception<br/>(anything that breaks normal flow)"] --> S["System exceptions<br/>from inside the Cortex-M4<br/>Reset, HardFault, SysTick…"]
    E --> I["Interrupts (IRQs)<br/>from peripherals outside the core<br/>EXTI, USART, TIM, I2C…"]
```

→ Every interrupt is an exception, but not every exception is an interrupt.

---

## The vector table

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

**What it is**
→ "Vector" just means **address**. The vector table is a **list of addresses**: one per exception/interrupt
→ Each entry says: *"when THIS happens, jump to THIS function"*
→ Each entry = **4 bytes** (one 32-bit address)

**Where it lives**
→ At the start of Flash, `0x0800_0000`
→ After reset, Flash is also visible at `0x0000_0000` (boot alias), so tables are written with `0x0000_xxxx` addresses

**Analogy:** the emergency numbers list on a hostel notice board 📋. Fire → call this number. Flood → call that one. The CPU reads the list, not your mind.

**F446 vector table (RM0390 §10.1.3, Table 38), simplified**

| Offset | Entry | Type |
|---|---|---|
| `0x0000` | Initial stack pointer value (`_estack`) | not a handler, just a value |
| `0x0004` | **Reset_Handler** | system exception |
| `0x0008` | NMI | system exception |
| `0x000C` | HardFault | system exception |
| `0x0010`–`0x0018` | MemManage, BusFault, UsageFault | system exceptions |
| `0x002C` | SVCall | system exception |
| `0x0038` | PendSV | system exception |
| `0x003C` | SysTick | system exception |
| `0x0040` | **IRQ 0: WWDG** | first peripheral interrupt |
| `0x0058`–`0x0068` | IRQ 6–10: EXTI0 … EXTI4 | one IRQ each |
| `0x009C` | IRQ 23: EXTI9_5 | shared by 5 lines |
| `0x00BC` | IRQ 31: I2C1_EV | |
| **`0x00E0`** | **IRQ 40: EXTI15_10** ← my button | shared by 6 lines |
| `0x01C0` | IRQ 96: FMPI2C1 error (last one) | |

**Counting**
→ First **16 slots** belong to ARM. Slot 0 is the stack pointer, so people say "15 system exceptions"
→ Then the peripheral IRQs: **96** on the F446 (RM0390 §10.1.1)
→ Table size ≈ `0x1C4` = **452 bytes**
→ **240** = the max IRQs the Cortex-M4 design *allows*. ST uses only 96 of them on this chip

**WWDG (IRQ 0)?**
→ Window watchdog: a timer that **resets the MCU if the software hangs** (or "kicks" it at the wrong time). It just happens to sit at IRQ 0.

---

## Finding any IRQ's slot: 0x40 + 4n

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

```
slot address = 0x40 + 4 × IRQ number
               ↑        ↑
     16 system slots × 4 bytes   each IRQ = 4 bytes
```

| IRQ | Calculation | Address |
|---|---|---|
| 0 (WWDG) | 0x40 + 0 | `0x40` ✅ |
| 31 (I2C1_EV) | 0x40 + 124 = 0x40 + 0x7C | `0xBC` ✅ |
| **40 (EXTI15_10)** | 0x40 + 160 = 0x40 + 0xA0 | **`0xE0`** ✅ |

---

## Who decides what: ARM vs ST

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

| Decided by | What |
|---|---|
| **ARM** (core designer) | the first 16 exception slots and their order · the NVIC · max 240 IRQs |
| **ST** (chip maker) | which peripheral sits at which IRQ number · how many IRQs (96) · EXTI and SYSCFG |

→ That's why the exception part looks the same on every Cortex-M4 chip, but the IRQ list changes from chip to chip.

---

## Startup file, weak handlers and the +1 Thumb bit

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

**The startup file** (`startup_stm32f446retx.s`) is the code that runs **before `main()`**

```mermaid
flowchart LR
    R["Power on / reset"] --> V["CPU reads entry 0 → stack pointer<br/>entry 1 → Reset_Handler"]
    V --> RH["Reset_Handler<br/>copy .data to RAM<br/>zero .bss"]
    RH --> M["call main()"]
```

→ The table itself is the array **`g_pfnVectors`**, placed in section `.isr_vector`. The linker script puts that section at the start of Flash

**Weak handlers: how my function gets used**
→ Every handler in the startup file is **weak** and points to `Default_Handler` (an infinite loop)
→ If I write a C function with the **exact same name**, the linker uses **mine** instead
```c
void EXTI15_10_IRQHandler(void) { /* my code */ }   // name must match exactly
```
→ A typo in the name = the linker silently keeps the default → the CPU hangs in `Default_Handler` when the button is pressed

**Why the table holds "address + 1"**
→ Instructor's demo: the handler was at `0x0800_0264`, but the table held `0x0800_0265`
→ The **last bit = 1** means "this is **Thumb** code". Cortex-M can only run Thumb, so every entry is odd. It's not a mistake ✅

**Should I learn to write startup files from scratch now?** → No. Know what it does (above). Writing one is in the Cortex-M4 course later.

---

## NVIC: ARM's interrupt manager

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

**NVIC = Nested Vectored Interrupt Controller**, inside the Cortex-M4 core

**Why it exists**
→ ~96 sources, but **one CPU**. Someone must decide who's allowed, who goes first, and where to jump

**Its 3 jobs**
1. **Enable / disable** each IRQ (NVIC_ISERx / ICERx)
2. **Priority**: who goes first (F446: 16 levels, 4 bits)
3. **Jump**: look up the vector table and send the CPU to the handler

**"Nested"** = a higher-priority interrupt can interrupt a lower-priority handler that's already running
**"Vectored"** = it jumps straight to the right handler using the table (no searching)

**Enabling IRQ 40**
```
NVIC_ISER0 → IRQ 0–31
NVIC_ISER1 → IRQ 32–63   ← IRQ 40 is here, bit 40 − 32 = 8
```

**Analogy:** NVIC = the hospital **triage desk** 🏥. Many patients, one doctor. Triage decides who is let in and who goes first.

---

## EXTI: ST's gatekeeper and its 23 lines

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

**EXTI = External Interrupt/Event Controller** (ST's block, on **APB2**, RM0390 §10.2)

**Why it exists**
→ The NVIC doesn't know about GPIO pins or edges. EXTI watches pins and wake-up signals, detects **edges**, and then knocks on the NVIC's door

**"Line" = one input wire into EXTI.** The F446 has **23 lines**:

| Line | Source |
|---|---|
| **0–15** | GPIO pins (pin number = line number) |
| 16 | PVD (power voltage detector) |
| 17 | RTC Alarm |
| 18 | USB OTG FS wake-up |
| 19 | reserved (F407 had Ethernet wake-up here) |
| 20 | USB OTG HS wake-up |
| 21 | RTC tamper / timestamp |
| 22 | RTC wake-up |

**Who goes through EXTI and who doesn't**
→ GPIO pins → **always through EXTI**
→ Some peripherals (RTC wake-up, USB wake-up) → through EXTI
→ Most peripherals (SPI, USART, timers) → **straight to the NVIC**

**EXTI lines → NVIC IRQs on the F446**

| EXTI lines | NVIC IRQ | Shared? |
|---|---|---|
| 0, 1, 2, 3, 4 | IRQ 6, 7, 8, 9, 10 | own IRQ each |
| 5–9 | IRQ 23 `EXTI9_5` | shared by 5 |
| **10–15** | **IRQ 40 `EXTI15_10`** | **shared by 6** ← PC13 |

→ Shared IRQ = my handler must **check which line** fired (PR bit 13)

```mermaid
flowchart LR
    P["PC13 button"] --> X["EXTI line 13"]
    X --> N["NVIC IRQ 40"]
    N --> C["CPU → EXTI15_10_IRQHandler"]
```

---

## Inside one EXTI line: edge, OR, AND, pending

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

```
                     ┌── RTSR (rising?) ──┐
 input line ───▶ edge detect              ├─▶ OR ─▶ AND ─▶ PR (pending) ─▶ NVIC
                     └── FTSR (falling?) ─┘    ▲      ▲
                                    SWIER ─────┘      │
                                    (software)    IMR (allowed?)
```

| Step | Register | What it does |
|---|---|---|
| 1 · Edge detect | **RTSR / FTSR** | which edge counts: rising, falling, or both |
| 2 · OR | **SWIER** | software can fake an edge (handy for testing) |
| 3 · AND | **IMR** | the gate. IMR bit = 0 → **blocked** (reset value!) · 1 → allowed |
| 4 · Pending | **PR** | remembers "this line fired" until software clears it |

**🔑 The AND gate (my doubt "how does it know it's allowed?")**

| Edge happened | IMR bit | Reaches NVIC? |
|---|---|---|
| 1 | 0 | ❌ no |
| 1 | **1** | ✅ yes |
| 0 | 1 | ❌ no (nothing happened) |

→ Name trap: it's called a "mask" register, but **1 = unmasked = allowed**
→ IMR resets to **0** → every line is blocked until I set my bit

There's also an **event path** (EMR → pulse generator) that wakes the CPU **without** running a handler. Not needed for P1.

---

## How GPIO pins reach EXTI: the SYSCFG mux

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

**The problem:** 16 lines, but many pins: PA13, PB13, PC13… all have the number 13

**ST's answer:** all the "pin 13s" go into **one multiplexer** → only **one** port can own EXTI13 at a time

```mermaid
flowchart LR
    A["PA13"] --> MUX{{"SYSCFG_EXTICR4<br/>EXTI13 field"}}
    B["PB13"] --> MUX
    C["PC13 ✅"] --> MUX
    D["PD13…"] --> MUX
    MUX --> L["EXTI line 13"]
```

| Register | Lines | F446 offset |
|---|---|---|
| SYSCFG_EXTICR1 | 0–3 | 0x08 |
| SYSCFG_EXTICR2 | 4–7 | 0x0C |
| SYSCFG_EXTICR3 | 8–11 | 0x10 |
| **SYSCFG_EXTICR4** | **12–15** | **0x14** |

→ 4 bits per line. EXTICR4: EXTI12 = bits 3:0, **EXTI13 = bits 7:4**
→ Values: `0000` = port A (**reset default**), `0001` = B, **`0010` = C**, …
→ SYSCFG base `0x4001_3800` (APB2) · clock: **RCC_APB2ENR (0x44) bit 14 SYSCFGEN**

**Consequence:** PA13 and PC13 can **never** both interrupt (same line 13). PA13 is a debug pin anyway, so no loss.

**Instructor's 5 steps + the 2 he adds later**
1. Button on a GPIO pin
2. Pin in **input mode**
3. Link port → EXTI line via **SYSCFG**
4. Pick the edge: **RTSR / FTSR**
5. Write the **handler**
6. Unmask: **IMR**
7. Enable the IRQ in the **NVIC**

---

## SYSCFG and EXTI as a team: the selector switch and the watchman

<sub>📅 2026-12-04 · [day log](../../days/2026-12-04_device-header-base-addresses/README.md) · my doubt: "SYSCFG and EXTI work as a team? explain more easily"</sub>

**The problem**
→ Button B1 is on **PC13**, but PA13, PB13, PC13 … PH13 all share **one** interrupt wire: **EXTI line 13**
→ Only one of those pins can use the line at a time

**Two jobs**
→ **SYSCFG = the selector switch.** It picks *which port's* pin 13 is connected to line 13 (`SYSCFG_EXTICR4` bits 7:4 = `0010` = port C)
→ **EXTI = the watchman.** It watches line 13; when the voltage falls (B1 pressed = GND) it raises the interrupt for the NVIC

```
   PA13  PB13  [PC13]  PD13 ... PH13      ← 8 pins, all "pin 13"
                  │
          ┌───────▼────────┐
          │ SYSCFG switch  │  EXTICR4 = port C   → only PC13 gets through
          └───────┬────────┘
                  │
          ┌───────▼────────┐
          │ EXTI line 13   │  falling edge?  → yes, button pressed
          └───────┬────────┘
                  │
          ┌───────▼────────┐
          │ NVIC           │  → runs EXTI15_10_IRQHandler()
          └───────┬────────┘
                  ▼
           my code: toggle LD2
```

**Why they sit next to each other in memory**
→ Two halves of one job, so ST placed them side by side on APB2: SYSCFG at `0x4001_3800`, EXTI right after at `0x4001_3C00` (found while writing the device header, [concept 08](../08-driver-development/README.md#peripheral-base-addresses-ahb1-apb1-apb2))
→ Both need setting up for the button interrupt. Forget SYSCFG (or its clock, RCC_APB2ENR bit 14) and EXTI watches **port A**'s pin 13 instead: no interrupt, no error

**Explain to a friend** → 8 houses share one doorbell wire. SYSCFG is the switch deciding whose button is plugged in (house C). EXTI is the bell that rings for the CPU when that button is pressed.

---

## EXTI registers on the F446

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

EXTI base **`0x4001_3C00`** (APB2). All reset to 0. **Bit n = line n.**

| Register | Offset | Bit 13 = 1 means |
|---|---|---|
| EXTI_IMR | `0x00` | line 13 interrupt **allowed** |
| EXTI_EMR | `0x04` | line 13 event allowed (not used now) |
| EXTI_RTSR | `0x08` | trigger on **rising** edge |
| **EXTI_FTSR** | `0x0C` | trigger on **falling** edge ← my button |
| EXTI_SWIER | `0x10` | fire line 13 from software |
| **EXTI_PR** | **`0x14`** | line 13 **is pending** (write 1 to clear) |

→ My PR address: `0x4001_3C00 + 0x14` = **`0x4001_3C14`**
→ The auto-transcript says "plus 0x40" for PR. That's a mishearing. RM0390 says **0x14**.

---

## Write 1 to clear: how the pending bit works

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

**What PR does**
→ Hardware sets PR bit 13 = 1 when my edge arrives
→ While it's 1, EXTI **keeps asking** the NVIC for IRQ 40
→ It does **not** clear itself

**If I forget to clear it**
→ Handler finishes → PR still 1 → NVIC runs the handler again → again → forever 🔁 (the CPU is stuck)

**How to clear: write 1** (RM marks it `rc_w1` = read, clear by writing 1)
```c
EXTI->PR = (1U << 13);     // ✅ clears line 13 only
```

**"How can writing 1 make it 0?!"** 🤯
→ PR is not normal memory. Behind each bit is a small circuit with one rule: *"if software writes 1 here, reset the flag"*
→ Writing **0 does nothing**, so writing `(1U << 13)` touches line 13 and leaves the other 22 lines alone
→ Why ST did it this way: you can clear one flag **without** read-modify-write, so you can't accidentally wipe a flag that arrived a moment ago

**Why `|=` is a bug here**
```c
EXTI->PR |= (1U << 13);    // ❌
// = read PR (say lines 13 AND 11 are pending → bits 13 and 11 are 1)
//   OR in bit 13
//   write it back → writes 1 to bit 11 too → line 11 gets cleared before its handler saw it
```

**Analogy:** a doorbell lamp that stays lit until someone presses its "reset" button 🔔. Pressing "reset" turns it off. Not pressing anything leaves it alone.

---

## P1 setup checklist

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

My full P1 interrupt setup, in order (code comes in the GPIO driver section):

| # | Step | Register | Value |
|---|---|---|---|
| 1 | GPIOC clock | RCC_AHB1ENR | bit 2 = 1 |
| 2 | PC13 as input, no pull (board has one) | GPIOC_MODER / PUPDR | bits 27:26 = 00 / 00 |
| 3 | SYSCFG clock | RCC_APB2ENR | bit 14 = 1 |
| 4 | Connect PC13 → EXTI13 | SYSCFG_EXTICR4 | bits 7:4 = 0010 |
| 5 | Falling edge | EXTI_FTSR | bit 13 = 1 |
| 6 | Allow line 13 | EXTI_IMR | bit 13 = 1 |
| 7 | Enable IRQ 40 | NVIC_ISER1 | bit 8 = 1 |
| 8 | Handler | `EXTI15_10_IRQHandler` | check PR bit 13 → clear with `=` → toggle PA5 |
| 9 | Shared flag | `volatile uint8_t g_button_pressed` | `volatile` because ISR and main both use it ([2 Dec](../06-volatile/README.md#volatile-stop-the-compiler-from-guessing)) |

---

## Read it in RM0390

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

| Topic | Link |
|---|---|
| NVIC (96 IRQs, 16 priority levels) | [§10.1](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/#10-1-nested-vectored-interrupt-controller-nvic) |
| Vector table (Table 38) | [§10.1.3](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/#10-1-3-interrupt-and-exception-vectors) |
| EXTI block (23 lines) | [§10.2](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/#10-2-external-interrupt-event-controller-exti) |
| EXTI registers | [§10.3](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/#10-3-exti-registers) · [IMR §10.3.1](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/#10-3-1-interrupt-mask-register-exti-imr) · [FTSR §10.3.4](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/#10-3-4-falling-trigger-selection-register-exti-ftsr) · [PR §10.3.6](https://docs.dirba.io/rm0390-stm32f446/10-interrupts-and-events/#10-3-6-pending-register-exti-pr) |
| SYSCFG_EXTICR1–4 | [§8.2.3](https://docs.dirba.io/rm0390-stm32f446/08-system-configuration-controller-syscfg/#8-2-3-syscfg-external-interrupt-configuration-register-1-sys) … [§8.2.6 EXTICR4](https://docs.dirba.io/rm0390-stm32f446/08-system-configuration-controller-syscfg/#8-2-6-syscfg-external-interrupt-configuration-register-4-sys) |
| RCC_APB2ENR (SYSCFGEN bit 14) | [§6.3.14](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-14-rcc-apb2-peripheral-clock-enable-register-rcc-apb2enr) |
| What `rc_w1` means | [§1.2](https://docs.dirba.io/rm0390-stm32f446/01-documentation-conventions/#1-2-list-of-abbreviations-for-registers) |


docs.dirba.io = unofficial HTML copy of RM0390 (auto-converted). Check numbers that go into code against the [official PDF](https://www.st.com/resource/en/reference_manual/rm0390-stm32f446xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf).

✅ Verified 3 Dec: EXTI15_10 = position 40 @ `0x0000_00E0` · EXTI_PR offset 0x14 · SYSCFG_EXTICR4 offset 0x14, **EXTI13 = bits 7:4**, `0010` = port C.

---

## Common mistakes

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

→ Handler name typo → linker keeps the weak default → stuck in `Default_Handler`
→ Forgetting **IMR** (reset = 0 = blocked) → edge detected, nothing happens
→ Forgetting the **SYSCFG clock** → EXTICR write ignored → line 13 stays on port A
→ Using **RTSR** for the Nucleo button → triggers on **release**, not press
→ Not clearing PR → handler runs forever
→ `EXTI->PR |= …` → clears other pending lines
→ Using EXTI13 for both PA13 and PC13

---

## Revision quiz

<sub>📅 2026-12-01 · [day log](../../days/2026-12-01_vector-table-nvic-exti/README.md)</sub>

1. What is at vector table offset `0x0000`? And `0x0004`?
2. Address of IRQ 23's entry?
3. Why is every vector table entry an odd number?
4. Which register picks the port for EXTI13, and which bits?
5. B1 is pressed: rising or falling edge? Which register?
6. EXTI_IMR bit 13 = 0. Edge arrives. What happens?
7. IRQ 40 is enabled in which NVIC register and bit?
8. Why must the EXTI15_10 handler check PR?
9. Why `EXTI->PR = (1U << 13)` and not `|=`?
10. Exception vs interrupt: one line.

<details>
<summary>Answers</summary>

1. Initial **stack pointer** value · **Reset_Handler** address
2. 0x40 + 4 × 23 = 0x40 + 0x5C = **`0x9C`**
3. Bit 0 = 1 = **Thumb** state (Cortex-M runs only Thumb)
4. **SYSCFG_EXTICR4, bits 7:4** (0010 = port C)
5. **Falling** (pressed = 0) → **EXTI_FTSR**
6. Blocked at the AND gate → **NVIC never hears it**
7. **NVIC_ISER1, bit 8**
8. IRQ 40 is **shared** by lines 10–15
9. `|=` writes back other pending 1s → **clears them too**
10. Exception = anything that breaks the flow; interrupt = an exception **from a peripheral**

</details>
