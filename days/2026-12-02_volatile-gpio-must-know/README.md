# 2026-12-02 · volatile, GPIO must-know concepts, GPIO programming structure

**Board:** NUCLEO-F446RE (STM32F446RET6)  
**Course:** FastBit MCU1 → *Importance of "volatile" keyword* · *GPIO Must know concepts* · *GPIO Programming structure and Registers* (section completed ✅)  
**Docs used:** RM0390 GPIO chapter · STM32F446 datasheet (I/O static characteristics) · UM1724  

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[The volatile keyword](../../concepts/06-volatile/README.md)**
→ [Volatile: stop the compiler from guessing](../../concepts/06-volatile/README.md#volatile-stop-the-compiler-from-guessing)
→ [The instructor's proof in the disassembly](../../concepts/06-volatile/README.md#the-instructors-proof-in-the-disassembly)
→ [When to use volatile: the 3 cases](../../concepts/06-volatile/README.md#when-to-use-volatile-the-3-cases)
→ [Why my HSI code worked without it](../../concepts/06-volatile/README.md#why-my-hsi-code-worked-without-it)

**[GPIO](../../concepts/07-gpio/README.md): must-know concepts**
→ [Behind the scene: buffers and two transistors](../../concepts/07-gpio/README.md#behind-the-scene-buffers-and-two-transistors)
→ [Input floating (high-Z): noise and leakage](../../concepts/07-gpio/README.md#input-floating-high-z-noise-and-leakage)
→ [Pull-up and pull-down resistors](../../concepts/07-gpio/README.md#pull-up-and-pull-down-resistors)
→ [Open-drain output](../../concepts/07-gpio/README.md#open-drain-output)
→ [Push-pull output](../../concepts/07-gpio/README.md#push-pull-output)

**[GPIO](../../concepts/07-gpio/README.md): programming structure and registers**
→ [GPIO programming structure: one register set per port](../../concepts/07-gpio/README.md#gpio-programming-structure-one-register-set-per-port)
→ [Ports and pins on my F446 Nucleo](../../concepts/07-gpio/README.md#ports-and-pins-on-my-f446-nucleo)
→ [MODER: the mode register](../../concepts/07-gpio/README.md#moder-the-mode-register)
→ [The real pin structure in the reference manual](../../concepts/07-gpio/README.md#the-real-pin-structure-in-the-reference-manual)
→ [Input mode inside the chip](../../concepts/07-gpio/README.md#input-mode-inside-the-chip)
→ [Push-pull](../../concepts/07-gpio/README.md#push-pull-output) and [open-drain](../../concepts/07-gpio/README.md#open-drain-output) in the real diagram
→ [Output mode: the input stage stays on](../../concepts/07-gpio/README.md#output-mode-the-input-stage-stays-on)
→ [Alternate function mode](../../concepts/07-gpio/README.md#alternate-function-mode)
→ [OTYPER: the output type register](../../concepts/07-gpio/README.md#otyper-the-output-type-register)

---

## Doubts I asked today

1. The volatile transcript came out as the course sidebar → used DevTools on the player frame again
2. I forgot PMOS/NMOS: which one connects to what? → [Behind the scene](../../concepts/07-gpio/README.md#behind-the-scene-buffers-and-two-transistors)
3. Buffers, high-Z and pull-up slides → [Input floating](../../concepts/07-gpio/README.md#input-floating-high-z-noise-and-leakage) · [Pull-up/down](../../concepts/07-gpio/README.md#pull-up-and-pull-down-resistors)
4. How is the LED driven to GND in open-drain? Is this for I2C later? → [Open-drain](../../concepts/07-gpio/README.md#open-drain-output) · [Which one when](../../concepts/07-gpio/README.md#push-pull-or-open-drain-which-one-when)
5. Push-pull + leakage: show every GPIO mode as a diagram and test me → [cheat sheet](../../concepts/07-gpio/README.md) · [quiz](../../concepts/07-gpio/README.md#revision-quiz)
6. "Show visually so I don't make this mistake again" (pull-up idle value) → [the rule](../../concepts/07-gpio/README.md#pull-up-and-pull-down-resistors)
7. Open-drain LED question: show and explain → [Open-drain](../../concepts/07-gpio/README.md#open-drain-output)
8. Quiz 7/12: explain the gaps and test again → gaps were: idle value with a pull-up, open-drain write 1, the inverter before the gates
9. "Write 1 → N-MOS off: is there an inverter? Mention it properly" → **yes**, [explained here](../../concepts/07-gpio/README.md#behind-the-scene-buffers-and-two-transistors)
10. Push-pull LED question "I don't understand" → [Push-pull](../../concepts/07-gpio/README.md#push-pull-output)
11. "The block diagram is a little big" → read it in 4 zones: [pin structure](../../concepts/07-gpio/README.md#the-real-pin-structure-in-the-reference-manual)

---

## Handoff

- **Done:** volatile (Parts 1–2) · GPIO must-know concepts · GPIO programming structure and registers (whole section ✅)
- **Bug of the day:** none (theory day)
- **Score:** quiz 7/12 → retest (10 questions) still owed
- **Next:** *GPIO Registers: SPEED, PULL UP/DOWN, IDR and ODR*
- **Open:** B1 pull-up resistor value in the UM1724 schematic · F446 R_PU exceptions in the datasheet · GPIOA/B MODER reset values in RM0390 §7.4.1
