# 2026-11-02 · MCU Bus Interfaces & Bus Matrix

**Board:** NUCLEO-F446RE (STM32F446RET6 · Cortex-M4F · 180 MHz)  
**Course:** FastBit MCU1 → *MCU Bus Interfaces* (Explanation Parts 1–3 · Understanding MCU Bus Matrix · Test your understanding)  
**Docs used:** RM0390 (F446 reference manual) · STM32F446xC/E datasheet · UM1724 (Nucleo-64 board manual) · AN4031 (ST app note: DMA controller and bus matrix)  

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[MCU bus interfaces and the bus matrix](../../concepts/01-bus-interfaces/README.md)**
→ [The three CPU buses: I-Code, D-Code, S-Bus](../../concepts/01-bus-interfaces/README.md#the-three-cpu-buses-i-code-d-code-s-bus)
→ [The address decides the bus](../../concepts/01-bus-interfaces/README.md#the-address-decides-the-bus)
→ [F446 memory map: the addresses that matter](../../concepts/01-bus-interfaces/README.md#f446-memory-map-the-addresses-that-matter)
→ [AHB vs APB: highway and city roads](../../concepts/01-bus-interfaces/README.md#ahb-vs-apb-highway-and-city-roads)
→ [Why the bus matters in my code](../../concepts/01-bus-interfaces/README.md#why-the-bus-matters-in-my-code)
→ [Instructions from SRAM over I-Code? (memory remap)](../../concepts/01-bus-interfaces/README.md#instructions-from-sram-over-i-code-memory-remap)
→ [Bus matrix: masters, slaves, traffic lights](../../concepts/01-bus-interfaces/README.md#bus-matrix-masters-slaves-traffic-lights)
→ [Reading the bus-matrix figure (the dots)](../../concepts/01-bus-interfaces/README.md#reading-the-bus-matrix-figure-the-dots)
→ [I-Bus vs I-Code, D-Bus vs D-Code](../../concepts/01-bus-interfaces/README.md#i-bus-vs-i-code-d-bus-vs-d-code)
→ [Bus width: 32 bits](../../concepts/01-bus-interfaces/README.md#bus-width-32-bits)
→ [FastBit quiz: all 15 questions](../../concepts/01-bus-interfaces/README.md#fastbit-quiz-all-15-questions)
→ [Common mistakes](../../concepts/01-bus-interfaces/README.md#common-mistakes)
→ [Revision quiz](../../concepts/01-bus-interfaces/README.md#revision-quiz)

**[My board, the documents, and how to study embedded](../../concepts/00-board-docs-and-method/README.md)**
→ [Documents for my board](../../concepts/00-board-docs-and-method/README.md#documents-for-my-board)

---

## Doubts I asked today

1. Why does the I-Code range end at `…FC` but the D-Code range at `…FF`? → [The address decides the bus](../../concepts/01-bus-interfaces/README.md#the-address-decides-the-bus)
2. What did the instructor mean by "the system bus meets a converter → APB1/APB2"? → [AHB vs APB](../../concepts/01-bus-interfaces/README.md#ahb-vs-apb-highway-and-city-roads)
3. Where are the datasheet and reference manual for my NUCLEO-F446RE? → [Documents for my board](../../concepts/00-board-docs-and-method/README.md#documents-for-my-board)
4. "SRAM over I-Code is false for now, but possible": what does that mean? → [Memory remap](../../concepts/01-bus-interfaces/README.md#instructions-from-sram-over-i-code-memory-remap)
5. Store all the quiz questions with answers → [FastBit quiz](../../concepts/01-bus-interfaces/README.md#fastbit-quiz-all-15-questions)
6. What is AN4031, and why did the instructor open it? → [Bus matrix](../../concepts/01-bus-interfaces/README.md#bus-matrix-masters-slaves-traffic-lights)
7. How do I read the bus-matrix figure the instructor drew on? → [Reading the dots](../../concepts/01-bus-interfaces/README.md#reading-the-bus-matrix-figure-the-dots)
8. I-Bus vs I-Code, D-Bus vs D-Code: what's the difference? → [I-Bus vs I-Code](../../concepts/01-bus-interfaces/README.md#i-bus-vs-i-code-d-bus-vs-d-code)
9. The system bus width on the STM32F407 Discovery: 32? → [Bus width](../../concepts/01-bus-interfaces/README.md#bus-width-32-bits)

---

## Handoff

- **Done:** FastBit *MCU Bus Interfaces* Parts 1–3, bus matrix, the 15-question quiz; collected RM0390 / datasheet / UM1724; read AN4031 Fig 7–9
- **Dragged or flowed:** not recorded
- **Bug of the day:** none (no code today)
- **Tomorrow's first task:** FastBit → *Understanding MCU Clocks*
- **Open question:** does the F446's bus-matrix figure (RM0390) have the same CPU dots as the F407's?
