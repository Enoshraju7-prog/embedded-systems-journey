# 2026-12-07 · GPIO_Init finished (alternate functions), GPIO_DeInit, and the do-while(0) trick

**Board:** NUCLEO-F446RE (STM32F446RET6)  
**Course:** FastBit MCU1 Part II → *GPIO_Init: fatal-mistake update* · *alternate function registers + clear before set* · *GPIO_DeInit*  
**Time:** 8:19 pm – 10:13 pm (Block C)  
**Code:** [stm32f4xx_drivers](../../projects/P1-gpio-driver-button-interrupt/README.md) (pushed tonight from my CubeIDE workspace)

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[Driver development](../../concepts/08-driver-development/README.md): finishing GPIO_Init, DeInit**
→ [GPIO_Init: clear, then set (never plain =)](../../concepts/08-driver-development/README.md#gpio_init-clear-then-set-never-plain-): the course's "fatal mistake" update
→ [GPIO_Init: the alternate function block](../../concepts/08-driver-development/README.md#gpio_init-the-alternate-function-block)
→ [How to write a member path without help](../../concepts/08-driver-development/README.md#how-to-write-a-member-path-without-help)
→ [GPIO_DeInit and the do-while(0) macro](../../concepts/08-driver-development/README.md#gpio_deinit-and-the-do-while0-macro)
→ [GPIO_Init in full](../../concepts/08-driver-development/README.md#gpio_init-in-full-5-dec7-dec)
→ [Practice blanks: where I struggled](../../concepts/08-driver-development/README.md#practice-blanks-where-i-struggled)

**Diagram:** [the AF block](../../concepts/08-driver-development/diagrams/afr-box-select.svg)

---

## Instructor / caption slips caught

→ Clear mask "`0x3` shifted by the pin number" → must be **`3U << (2 * pin)`**
→ "load register" = AF **low** register · "seven pins, 0 to 7" = **eight** pins
→ His update says "use `|=` everywhere"; `|=` alone can't change `11` to `01`, so **clear first**. He adds the clear lines in the same lecture

---

## Doubts I asked today

1. "What does `if (GPIO_PinMode == GPIO_MODE_ALTFN)` mean?" (with an example) → only lend-the-pin cases write AFR → [AF block](../../concepts/08-driver-development/README.md#gpio_init-the-alternate-function-block)
2. "I'm confused about PA2 / AF7" → three questions: lend? to whom? where? → [AF block](../../concepts/08-driver-development/README.md#gpio_init-the-alternate-function-block)
3. "How can I decide `led.GPIO_PinConfig.GPIO_…` without your help?" → [member path recipe](../../concepts/08-driver-development/README.md#how-to-write-a-member-path-without-help)
4. "Pin 2, mode is 3, where does 7 come from?" → AF mode is **2**; 7 = **Table 11**, PA2 row, USART2_TX column → [AF block](../../concepts/08-driver-development/README.md#gpio_init-the-alternate-function-block)
5. "Explain the AF block line by line, inside the driver, not main.c" → [AF block + diagram](../../concepts/08-driver-development/README.md#gpio_init-the-alternate-function-block)
6. "`GPIO_PinAltFunMode` is ours, not a register; `AFR[temp1]` is the register?" → **yes**: right side = form, left side = hardware → [AF block](../../concepts/08-driver-development/README.md#gpio_init-the-alternate-function-block)
7. "do-while(0) runs once, got it, but why does `{ }` break if/else?" → [the pasted expansion](../../concepts/08-driver-development/README.md#gpio_deinit-and-the-do-while0-macro)

---

## How it felt

→ "First time it's like my brain exploding. Can I write it on my own?" → yes, by knowing the 3 questions behind every line (which register? which box? how wide?) and doing **blank-page rewrites** of `GPIO_Init` → [practice blanks](../../concepts/08-driver-development/README.md#practice-blanks-where-i-struggled)

---

## Tomorrow (Tue 8 Dec): warm-up before the first lecture

→ Concept check (multiple choice) + **fill-in-the-blank code with hints**, on the spots I struggled with: bit slots, clear + set, the AF block (`/ 8`, `% 8`, Table 11), DeInit + do-while(0), member paths

---

## Handoff

- **Done:** `GPIO_Init` complete except interrupt modes ✅ · reset macros + `GPIO_DeInit` ✅ · build: 0 errors
- **Next:** read / write / toggle bodies → LED + button tests on the board → GPIO interrupts → P1 (by Sun 13 Dec)
- **Pace:** today was a Block C-only session. Target for 22 Dec is about 13 lectures a day
