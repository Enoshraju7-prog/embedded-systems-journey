# 2026-11-10 · Logic analyzer, aliasing, and my first register code (HSI → PA8)

**Board:** NUCLEO-F446RE (STM32F446RET6)  
**Course:** FastBit MCU1 → *Understanding MCU Clock tree* → About USB logic analyzer · HSI measurement code · HSE measurement  
**Docs used:** RM0390 §6.2.10 (clock-out), §6.3 (RCC registers), §7.3.2 (I/O pin multiplexer) · STM32F446 datasheet AF table · UM1724  

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[Logic analyzer, sample rate and aliasing](../../concepts/03-logic-analyzer/README.md)**
→ [Logic analyzer: what it is](../../concepts/03-logic-analyzer/README.md#logic-analyzer-what-it-is)
→ [Logic analyzer vs oscilloscope](../../concepts/03-logic-analyzer/README.md#logic-analyzer-vs-oscilloscope)
→ [Sample rate: the 24 MHz trap](../../concepts/03-logic-analyzer/README.md#sample-rate-the-24-mhz-trap)
→ [Aliasing: why 16 MHz looked like 8 MHz](../../concepts/03-logic-analyzer/README.md#aliasing-why-16-mhz-looked-like-8-mhz)
→ [PulseView setup for my analyzer](../../concepts/03-logic-analyzer/README.md#pulseview-setup-for-my-analyzer)

**[Register programming: the pattern, the names, my first code](../../concepts/04-register-programming/README.md)**
→ [Names decoded: RCC, RCC_CFGR, MCO1](../../concepts/04-register-programming/README.md#names-decoded-rcc-rcc_cfgr-mco1)
→ [My code: HSI out on PA8](../../concepts/04-register-programming/README.md#my-code-hsi-out-on-pa8)
→ [Proof in the debugger (SFR view)](../../concepts/04-register-programming/README.md#proof-in-the-debugger-sfr-view)
→ [How do I know which registers to set?](../../concepts/04-register-programming/README.md#how-do-i-know-which-registers-to-set)
→ [Common mistakes](../../concepts/04-register-programming/README.md#common-mistakes)
→ [Revision quiz](../../concepts/04-register-programming/README.md#revision-quiz)

**[MCU clocks: HSI, HSE, PLL, the clock tree and MCO](../../concepts/02-clocks/README.md)**
→ [The MCO1PRE trap: 0xx means no division](../../concepts/02-clocks/README.md#the-mco1pre-trap-0xx-means-no-division)
→ [HSE on the Nucleo: the bypass trap](../../concepts/02-clocks/README.md#hse-on-the-nucleo-the-bypass-trap)

**Thinking pattern saved:** [The 5-question pattern for any peripheral](../../concepts/04-register-programming/README.md#the-5-question-pattern-for-any-peripheral)

---

## Doubts I asked today

1. How does 62.5 ns become "1.5 snapshots per wave"? → [Sample rate](../../concepts/03-logic-analyzer/README.md#sample-rate-the-24-mhz-trap)
2. HSE should be 6? / MCO1PRE "what?" → [MCO1PRE trap](../../concepts/02-clocks/README.md#the-mco1pre-trap-0xx-means-no-division)
3. Give me the blank code → [My code](../../concepts/04-register-programming/README.md#my-code-hsi-out-on-pa8)
4. Where is the RCC base address? → RM0390 memory map §2.2.2 → `0x4002_3800`
5. What is CFGR / RCC / MCO1 / AFRH? Why AF0? → [Names decoded](../../concepts/04-register-programming/README.md#names-decoded-rcc-rcc_cfgr-mco1)
6. How does PA2 vs PA8 map in AFRL/AFRH? → [Names decoded](../../concepts/04-register-programming/README.md#names-decoded-rcc-rcc_cfgr-mco1)
7. How can my brain think in this pattern? → [Which registers](../../concepts/04-register-programming/README.md#how-do-i-know-which-registers-to-set) · [the guide](../../concepts/04-register-programming/README.md)
8. Analyzer 16 vs 8 vs 24 confusion · why 4–6 → [Aliasing](../../concepts/03-logic-analyzer/README.md#aliasing-why-16-mhz-looked-like-8-mhz)
9. "Why am I learning all this?" → every project number gets measured on this analyzer; clocks decide every baud rate and timer
10. CubeIDE vs CubeMX vs CubeMonitor? → CubeIDE = editor + compiler + debugger (CubeMX is separate in 2.x); CubeMonitor = live variable plots

---

## Handoff

- **Done:** analyzer lecture + video, HSI code (mine, verified), HSE lecture (read)
- **Bug of the day:** none
- **Pending:** measure HSI ÷4 and HSE ÷2 on D7 when the analyzer arrives (~15 min) · test PulseView on Apple Silicon first
- **Next:** FastBit → *Understanding MCU Vector table*
