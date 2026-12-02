# 2026-12-01 · Vector table, NVIC, EXTI: how a button press reaches my code

**Board:** NUCLEO-F446RE (STM32F446RET6 · Cortex-M4F)  
**Course:** FastBit MCU1 → *Understanding MCU Vector table* · *Understanding MCU interrupt Design, NVIC, Interrupt handling* (Parts 1–3)  
**Docs used:** RM0390 §10.1.3 Table 38 (F446 vector table) · §10.2 EXTI · §10.3 EXTI registers · §8.2.3–8.2.6 SYSCFG_EXTICRx · startup file `startup_stm32f446retx.s`  

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[Interrupts: vector table, NVIC, EXTI, SYSCFG](../../concepts/05-interrupts/README.md)**
→ [Interrupt vs polling: why interrupts exist](../../concepts/05-interrupts/README.md#interrupt-vs-polling-why-interrupts-exist)
→ [Exception vs interrupt](../../concepts/05-interrupts/README.md#exception-vs-interrupt)
→ [The vector table](../../concepts/05-interrupts/README.md#the-vector-table)
→ [Finding any IRQ's slot: 0x40 + 4n](../../concepts/05-interrupts/README.md#finding-any-irqs-slot-0x40--4n)
→ [Who decides what: ARM vs ST](../../concepts/05-interrupts/README.md#who-decides-what-arm-vs-st)
→ [Startup file, weak handlers and the +1 Thumb bit](../../concepts/05-interrupts/README.md#startup-file-weak-handlers-and-the-1-thumb-bit)
→ [NVIC: ARM's interrupt manager](../../concepts/05-interrupts/README.md#nvic-arms-interrupt-manager)
→ [EXTI: ST's gatekeeper and its 23 lines](../../concepts/05-interrupts/README.md#exti-sts-gatekeeper-and-its-23-lines)
→ [Inside one EXTI line: edge, OR, AND, pending](../../concepts/05-interrupts/README.md#inside-one-exti-line-edge-or-and-pending)
→ [How GPIO pins reach EXTI: the SYSCFG mux](../../concepts/05-interrupts/README.md#how-gpio-pins-reach-exti-the-syscfg-mux)
→ [EXTI registers on the F446](../../concepts/05-interrupts/README.md#exti-registers-on-the-f446)
→ [Write 1 to clear: how the pending bit works](../../concepts/05-interrupts/README.md#write-1-to-clear-how-the-pending-bit-works)
→ [P1 setup checklist](../../concepts/05-interrupts/README.md#p1-setup-checklist)
→ [Common mistakes](../../concepts/05-interrupts/README.md#common-mistakes)
→ [Revision quiz](../../concepts/05-interrupts/README.md#revision-quiz)

---

## Doubts I asked today

1. What are the "15 system exceptions" and the "240 interrupts"? → [Vector table](../../concepts/05-interrupts/README.md#the-vector-table)
2. Which RM section has the vector table? → RM0390 §10.1.3, Table 38
3. Does ARM fix the positions, not ST? → [ARM vs ST](../../concepts/05-interrupts/README.md#who-decides-what-arm-vs-st)
4. What is WWDG? → [Vector table](../../concepts/05-interrupts/README.md#the-vector-table)
5. Should I learn startup files from scratch now? → [Startup file](../../concepts/05-interrupts/README.md#startup-file-weak-handlers-and-the-1-thumb-bit) (not now)
6. Why is CAN in the vector table? → CAN is used in cars; it'll matter in **P6** (CAN loopback)
7. How to copy the course transcript instead of screenshots? → DevTools → frame dropdown "top" → the player frame → `copy(document.body.innerText)`; shrink the window and copy in chunks
8. What are NVIC, EXTI, "lines", and why the NVIC? → [NVIC](../../concepts/05-interrupts/README.md#nvic-arms-interrupt-manager) · [EXTI](../../concepts/05-interrupts/README.md#exti-sts-gatekeeper-and-its-23-lines)
9. Why IRQ 40? → [EXTI lines → NVIC IRQs](../../concepts/05-interrupts/README.md#exti-sts-gatekeeper-and-its-23-lines)
10. Where are the mask and the AND gate, and how does it know it's allowed? → [Inside one EXTI line](../../concepts/05-interrupts/README.md#inside-one-exti-line-edge-or-and-pending)
11. "Should keep it 1 if off, right?" → IMR **1 = allowed**; the "mask" name is backwards
12. How does writing 1 make it 0? → [Write 1 to clear](../../concepts/05-interrupts/README.md#write-1-to-clear-how-the-pending-bit-works)

---

## Handoff

- **Done:** vector table, NVIC + interrupt design Parts 1–3, EXTI registers
- **Bug of the day:** none (theory day)
- **Next:** *Importance of "volatile"* → GPIO must-know concepts
- **Open:** confirm EXTICR4 bit layout in the RM0390 PDF (web copy was garbled) · still owe the interrupt-quiz score
