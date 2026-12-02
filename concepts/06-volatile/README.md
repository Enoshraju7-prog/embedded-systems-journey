# The `volatile` keyword

> Why the compiler can silently break register and interrupt code, and the one keyword that stops it.

**Board:** NUCLEO-F446RE · **Course:** FastBit MCU1 → *Importance of "volatile" keyword* (Parts 1–2)

**Learned on:** [2026-12-02](../../days/2026-12-02_volatile-gpio-must-know/README.md)

---

## Contents

- [Volatile: stop the compiler from guessing](#volatile-stop-the-compiler-from-guessing) <sub>2026-12-02</sub>
- [The instructor's proof in the disassembly](#the-instructors-proof-in-the-disassembly) <sub>2026-12-02</sub>
- [When to use volatile: the 3 cases](#when-to-use-volatile-the-3-cases) <sub>2026-12-02</sub>
- [Where the word goes in a pointer](#where-the-word-goes-in-a-pointer) <sub>2026-12-02</sub>
- [What volatile does NOT do](#what-volatile-does-not-do) <sub>2026-12-02</sub>
- [Why my HSI code worked without it](#why-my-hsi-code-worked-without-it) <sub>2026-12-02</sub>
- [Common mistakes](#common-mistakes) <sub>2026-12-02</sub>
- [Revision quiz](#revision-quiz) <sub>2026-12-02</sub>

---

## Volatile: stop the compiler from guessing

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

**The problem**
→ Reading memory costs clock cycles, so an optimizing compiler reads a value **once**, keeps a copy in a CPU register (R0, R1…), and **reuses the copy**
→ On a PC that's a safe guess: a RAM variable normally changes only when *your code* changes it
→ In embedded, some memory changes **behind your code's back**: hardware, DMA, or an interrupt handler

```c
uint32_t *pStatus = (uint32_t *)0x40013C14;   // EXTI_PR, NOT volatile
while (*pStatus == 0) { }                     // wait for the button
```

What the optimizer may turn it into:

```
LDR  R0, [pStatus]      ← read memory ONCE
loop:
CMP  R0, #0             ← compare the stale copy
BEQ  loop               ← forever. Memory changed, R0 never did.
```

**The fix**
```c
volatile uint32_t *pStatus = (volatile uint32_t *)0x40013C14;
```
→ `volatile` = *"this value can change at any time. Read it from memory **every** time, write it **every** time, never cache it, never delete the access."*

**Analogy** 🚦
→ Without volatile: you glance at a traffic light once, remember "red", and wait forever
→ With volatile: you **look again every second**

---

## The instructor's proof in the disassembly

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

He turned optimization on and looked at the loop in the **Disassembly** view:

| | Without `volatile` | With `volatile` |
|---|---|---|
| Branch goes back to | the **compare** (CMP) | the **load** (LDR) |
| Reads memory each loop? | ❌ no (stale R0) | ✅ yes |
| Result | hangs even after the value changes | exits as soon as the value changes |

→ Lesson: when "the code is right but it hangs only with optimization", suspect a missing `volatile`.

---

## When to use volatile: the 3 cases

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

| # | Case | Example | Who changes it behind my back |
|---|---|---|---|
| 1 | **Peripheral registers** | `GPIOA_IDR`, `EXTI_PR`, UART data register, status flags | the hardware |
| 2 | **Globals shared with an ISR** | `volatile uint8_t g_button_pressed;` | the interrupt handler |
| 3 | **Memory written by DMA** | a receive buffer | the DMA controller |

**My P1 (button interrupt) uses cases 1 and 2**

```c
volatile uint8_t g_button_pressed = 0;       // shared: ISR writes, main reads

void EXTI15_10_IRQHandler(void)
{
    if (EXTI->PR & (1U << 13)) {
        EXTI->PR = (1U << 13);               // EXTI->PR is already volatile in the ST header
        g_button_pressed = 1;
    }
}

int main(void)
{
    /* ...setup... */
    while (1) {
        if (g_button_pressed) {              // without volatile, main may never see the 1
            g_button_pressed = 0;
            /* toggle LED */
        }
    }
}
```

→ ST's device header (`stm32f446xx.h`) already marks every register with `__IO` = `volatile`. When I write my own driver, I must do it myself.

---

## Where the word goes in a pointer

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

Read the declaration **right to left**:

| Declaration | What is volatile | Use it for |
|---|---|---|
| `volatile uint32_t *p` | the **data p points to** | ✅ register pointers (the normal case) |
| `uint32_t * volatile p` | the **pointer itself** | rare (a pointer an ISR changes) |
| `volatile uint32_t * volatile p` | both | rare |
| `const volatile uint32_t *p` | data, and **I** won't write it | read-only registers (e.g. IDR) |

→ `const volatile` sounds odd but makes sense: *"I can't change it, but the hardware can."*

---

## What volatile does NOT do

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

→ It does **not** make code thread-safe or atomic
→ `g_count++` on a volatile is still **read → add → write**: an interrupt can land in the middle
→ For that you need atomic access or briefly disabling interrupts (comes later with RTOS/critical sections)
→ It only stops the **compiler** from caching or removing accesses

---

## Why my HSI code worked without it

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

→ On 10 Nov I used plain `uint32_t *` ([the code](../04-register-programming/README.md#my-code-hsi-out-on-pa8)) and it worked
→ Reason: the **Debug** build uses **-O0** (no optimization), so nothing was cached
→ In a **Release** build (-O2/-Os) the same code can break
→ **Habit from now:** every register pointer is `volatile uint32_t *`, every ISR-shared global is `volatile`

---

## Common mistakes

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

→ Testing only in Debug (-O0) and declaring "it works"
→ `uint32_t * volatile p` when you meant `volatile uint32_t *p`
→ Forgetting `volatile` on the ISR flag → main loop never sees the button
→ Thinking `volatile` makes `count++` safe from interrupts

---

## Revision quiz

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

1. In one line: what does `volatile` tell the compiler?
2. Name the 3 things that change memory behind the code's back.
3. Which is right for a GPIO register: `volatile uint32_t *p` or `uint32_t * volatile p`?
4. Why did the non-volatile loop hang only with optimization on?
5. Is `volatile uint32_t count; count++;` safe if an ISR also changes `count`?

<details>
<summary>Answers</summary>

1. "This can change at any time: read/write memory every time, don't cache or remove it."
2. **Hardware** (peripheral registers), **ISRs**, **DMA**
3. **`volatile uint32_t *p`** (the data is volatile)
4. The optimizer read memory once into R0 and branched back to the **compare**, not the **load**
5. **No.** `volatile` ≠ atomic. `count++` is read-modify-write and can be interrupted

</details>
