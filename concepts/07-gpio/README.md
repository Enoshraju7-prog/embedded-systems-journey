# GPIO: what's inside a pin, its modes, and its registers

> From transistors to registers: how one STM32 pin reads a button, drives an LED, hands itself to a peripheral, or goes analog.

**Board:** NUCLEO-F446RE (STM32F446RET6, LQFP64) · **Course:** FastBit MCU1 → *GPIO Must know concepts* · *GPIO Programming structure and Registers* · **Instructor's board:** STM32F407 Discovery (LQFP100, RM0090)
**Docs:** RM0390 GPIO chapter (§7) · STM32F446 datasheet (pinout, I/O static characteristics) · UM1724 (LD2 = PA5, B1 = PC13)

**Learned on:** [2026-12-02](../../days/2026-12-02_volatile-gpio-must-know/README.md)

| | Instructor's F407 Discovery | My F446 Nucleo |
|---|---|---|
| Ports | GPIOA … GPIOI (100 pins) | **A, B, C** (16 pins each) + **PD2** + **PH0/PH1** |
| Reference manual | RM0090, GPIO = chapter 8 | **RM0390, GPIO = chapter 7** |
| AHB1 / GPIO clock max | 168 MHz | **180 MHz** |
| User LED / button | PD12–15 / PA0 | **LD2 = PA5 / B1 = PC13** |

**Everything on one page: the 6 modes 👇**

![GPIO modes cheat sheet](diagrams/gpio-modes-cheatsheet.svg)

---

## Contents

**Part 1 · GPIO must-know concepts (the electronics)**
- [What makes a pin "general purpose"](#what-makes-a-pin-general-purpose)
- [Behind the scene: buffers and two transistors](#behind-the-scene-buffers-and-two-transistors)
- [Input floating (high-Z): noise and leakage](#input-floating-high-z-noise-and-leakage)
- [Pull-up and pull-down resistors](#pull-up-and-pull-down-resistors)
- [Push-pull output](#push-pull-output)
- [Open-drain output](#open-drain-output)
- [Push-pull or open-drain: which one when](#push-pull-or-open-drain-which-one-when)

**Part 2 · GPIO programming structure and registers (the chip)**
- [The real pin structure in the reference manual](#the-real-pin-structure-in-the-reference-manual)
- [Input mode inside the chip](#input-mode-inside-the-chip)
- [Output mode: the input stage stays on](#output-mode-the-input-stage-stays-on)
- [Alternate function mode](#alternate-function-mode)
- [Analog mode and unused pins](#analog-mode-and-unused-pins)
- [GPIO programming structure: one register set per port](#gpio-programming-structure-one-register-set-per-port)
- [Ports and pins on my F446 Nucleo](#ports-and-pins-on-my-f446-nucleo)
- [MODER: the mode register](#moder-the-mode-register)
- [OTYPER: the output type register](#otyper-the-output-type-register)
- [Common mistakes](#common-mistakes)
- [Revision quiz](#revision-quiz)

All sections: 📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)

---

## What makes a pin "general purpose"

A pin is a **GPIO** only if it can do **all** of these:

| Job | Example |
|---|---|
| Input | read a button |
| Output | drive an LED |
| Alternate function | become UART_TX, SPI_SCK, I2C_SDA, a timer channel… |
| Analog | feed the ADC |
| Interrupt (while input) | wake the CPU on a button press ([EXTI](../05-interrupts/README.md#exti-sts-gatekeeper-and-its-23-lines)) |

→ VDD, VSS, NRST, BOOT0 can't do these → they're just "pins", not GPIOs

---

## Behind the scene: buffers and two transistors

**What sits between the CPU and the pin**
→ An **output buffer** (to drive the pin) and an **input buffer** (to read it)
→ An **enable** line picks which one is active. In real chips that choice is made by **MODER**

**Why buffers exist**
1. **Protect** the CPU's tiny internal logic from the messy outside wire
2. **Drive strength:** the output buffer can push real current into an LED
3. The input buffer barely loads the outside circuit and turns a messy voltage into a clean 0/1

**The output buffer = 2 transistors (CMOS)**

| Transistor | Connects pin to | Turns ON when gate is | Symbol hint |
|---|---|---|---|
| **P-MOS** (top) | **VDD** | **LOW** (0) | bubble on the gate = "works opposite" |
| **N-MOS** (bottom) | **GND** | **HIGH** (1) | no bubble |

→ Gates are tied together → **exactly one** is ON at a time
→ There's an **inverter (NOT)** before the gates:

```
write 1 → NOT → gates = 0 → P-MOS ON,  N-MOS OFF → pin = VDD = 1 ✅
write 0 → NOT → gates = 1 → N-MOS ON,  P-MOS OFF → pin = GND = 0 ✅
```

→ That inverter is why "write 1 → pin high" works even though P-MOS needs a 0 to turn on (my doubt: *"write 1, N-MOS off, is there an inverter?"* → **yes**)

**Analogy:** a light switch with two hands 🤲. One hand connects the bulb to power, the other to ground. Never both.

---

## Input floating (high-Z): noise and leakage

**High-Z** = high impedance = the pin is connected to **neither** VDD nor GND → it **floats**
→ After reset, most GPIOs are **input + floating**

**Problem 1: noise** 📻
→ A floating wire acts like an antenna. Your hand, a nearby wire, mains hum can push it either way
→ IDR reads random `0 1 1 0 1…` → buggy code like `if (pin == HIGH) motor_on();` fires randomly

**Problem 2: leakage current** 🔋
→ The input buffer is also a P-MOS + N-MOS pair
→ At a clean 0 or 1, one transistor is **fully OFF** → no path VDD→GND
→ If the voltage drifts into the **middle** (the "indeterminate region" between V_IL max and V_IH min), **both** are partly ON → current leaks VDD → GND inside the chip → wasted power and heat
→ Tap analogy 🚰: fully closed = no water; half open = a steady trickle

**Schmitt trigger: the input's noise filter**
→ It has **two** thresholds (hysteresis): switch up at a higher voltage, switch down at a lower one
→ A slow or noisy signal crosses once → **one** clean flip instead of chattering

```
voltage  ↗ noisy rise ↘
upper threshold ─────────────── flips to 1 here, once
lower threshold ─────────────── flips back to 0 only here
```

→ The thresholds for the F446 are in its datasheet ("I/O static characteristics"). The slide's 0.8 V / 2.0 V are old 5 V TTL numbers.

---

## Pull-up and pull-down resistors

![Pull-up and button](diagrams/pull-up-button.svg)

**What it is**
→ A resistor that **gently ties** the pin to a known level when nothing else is driving it

| Type | Tied to | Idle reads | PUPDR |
|---|---|---|---|
| **Pull-up** | VDD | **1** | `01` |
| **Pull-down** | GND | **0** | `10` |
| none | – | floating | `00` |

**The rule to never get wrong again** 🧠
→ The **resistor decides the idle value**
→ The **button forces the opposite**
→ Button to GND + pull-up → released = 1, **pressed = 0**
→ Button to VDD + pull-down → released = 0, **pressed = 1**

**Why "weak" (high value)?**
→ When the button is pressed, current flows VDD → resistor → button → GND
→ 40 kΩ → only 3.3 V ÷ 40 kΩ ≈ **82 µA**. A small resistor would waste power, or fight a real driver

**Internal vs external**

| | Internal | External |
|---|---|---|
| Value | fixed ~**40 kΩ** (datasheet "I/O static characteristics": R_PU/R_PD) | you choose (e.g. 4.7 kΩ, 10 kΩ) |
| Use for | tests, simple buttons | products, I2C, anything with timing/speed requirements |
| Setup | PUPDR bits | a resistor on the board, PUPDR = 00 |

→ The instructor's F407 datasheet lists PA10/PB12 (USB OTG ID pins) at ~10 kΩ. Check the F446 datasheet table for its exceptions.

**🎯 My Nucleo button**
→ B1 (PC13) already has an **external pull-up** on the board: pressed connects PC13 to GND ([ST community](https://community.st.com/stm32-mcus-products-25/stm32f411re-pc13-user-button-mode-is-only-pull-up-128573), same Nucleo-64 design)
→ So: PC13 input, **PUPDR = 00**, press = **falling edge** → EXTI **FTSR** for P1
→ Resistor value: still to read in the UM1724 schematic

**Unused pins**
→ Don't leave them floating. The instructor says: give them a pull-up/down. ST's power notes prefer **analog mode** (lowest power). See [Analog mode](#analog-mode-and-unused-pins).

---

## Push-pull output

![Push-pull LED](diagrams/push-pull-led.svg)

**What it is:** both transistors in use → the pin is **always actively driven**, high or low
→ `OTYPER` bit = **0** (reset default)

| Write | Gates | ON | Pin |
|---|---|---|---|
| 1 | 0 | P-MOS (**push** up) | VDD |
| 0 | 1 | N-MOS (**pull** down) | GND |

**Driving an LED**
→ Pin → resistor → LED → GND (**sourcing**: current flows **out** of the pin): write 1 = ON
→ VDD → resistor → LED → pin (**sinking**: current flows **into** the pin): write 0 = ON (active-low)

**Two wording fixes vs the lecture**
1. "Goes into high impedance" for one transistor = that transistor is **OFF**. The pin itself is not floating; the other transistor drives it
2. Write 0 with pin → LED → GND: the LED is **zero-biased** (both ends at 0 V), not "reverse-biased"

→ Always add a **series resistor** to an LED. Each pin has a current limit (datasheet "absolute maximum ratings", ~25 mA per pin on F4 chips; check the F446 number)
→ My board: **LD2 = PA5**, LED on when PA5 is high (UM1724)

---

## Open-drain output

![Open-drain LED](diagrams/open-drain-led.svg)

**What it is:** the P-MOS is **disabled** → only the N-MOS remains → `OTYPER` bit = **1**

| Write | N-MOS | Pin |
|---|---|---|
| 0 | ON | **GND** |
| 1 | OFF | **floating** (open drain) → needs a pull-up to become 1 |

→ The lecture says "high or floating". It's really **low or floating**. The chip can never push the pin high by itself; the **resistor** makes the high

**LED with open-drain**
→ **Internal 40 kΩ pull-up:** the LED is forward-biased but only ~30 µA flows → barely glows
→ **External 1 kΩ pull-up** (internal OFF), LED from the pull-up node to GND:
  - **Case 0 (write 0):** N-MOS ON → current takes the short path VCC → 1 kΩ → pin → GND → LED gets 0 V → **OFF** (but ~3.3 mA is still flowing, wasted)
  - **Case 1 (write 1):** N-MOS OFF → the only path is through the LED → **ON** (~1.3 mA)

→ The pull-up can go to a different voltage than the chip's 3.3 V, but anything above 3.3 V (like 5 V) is only safe on **FT (5 V-tolerant)** pins. Check the datasheet pin table

---

## Push-pull or open-drain: which one when

| I need… | Use | Why |
|---|---|---|
| clean high and low (LED, relay driver input, motor driver signal) | **Push-pull** | drives both levels, no resistor, no wasted current |
| the pin to be able to **let go** (high-Z) | **Open-drain** | write 1 = release the line |
| **I2C** SDA/SCL | **Open-drain** + pull-ups | the I2C spec requires it |
| many devices sharing one wire | **Open-drain** | any device can pull low; nobody fights (no short VDD↔GND) |
| a pull-up to a different voltage | **Open-drain** (FT pin) | level shifting |

→ I2C pull-ups are typically 4.7–10 kΩ (depends on bus speed and wire capacitance). My GY-521 MPU6050 boards already carry them → **P3**

---

## The real pin structure in the reference manual

![GPIO pin structure](diagrams/gpio-pin-structure.svg)

**Where to find it:** RM0390 → GPIO chapter → functional description → *"Basic structure of a five-volt tolerant I/O port bit"*

**Read it right → left, in 4 zones** (this is what made the "big diagram" easy)

| Zone | Parts | Controlled by |
|---|---|---|
| 1 · The pin | pull-up / pull-down (switch + ~40 kΩ), 2 protection diodes | **PUPDR** |
| 2 · Input driver | TTL Schmitt trigger → IDR and AF input | on in input, output and AF modes |
| 3 · Output driver | mux (ODR or AF output) → output control → P-MOS / N-MOS | **MODER**, **OTYPER**, OSPEEDR |
| 4 · Registers | IDR, ODR, BSRR (set/reset bits of ODR) | my code |

**Protection diodes** clamp spikes above VDD or below VSS. **VDD_FT** marks the 5 V-tolerant pin version.

**Analog** taps the pin **before** the Schmitt trigger and goes straight to the ADC/DAC.

---

## Input mode inside the chip

`MODER` = **00**. What switches on/off:

| Part | State |
|---|---|
| Output driver | **OFF** (open switch) |
| Schmitt trigger | **ON** |
| Pull-up / pull-down | whatever **PUPDR** says (reset = off → floating) |
| IDR | **sampled every AHB1 clock cycle** |
| My code | reads **IDR** |

→ GPIO sits on **AHB1** ([buses](../01-bus-interfaces/README.md#ahb-vs-apb-highway-and-city-roads)), so IDR is refreshed at HCLK speed (16 MHz after reset, up to 180 MHz)

**🗣️ Student definition**
> In input mode the output driver is off, the Schmitt trigger is on, and the pin level is copied into IDR every AHB1 clock. With no pull resistor the pin floats and reads noise, so we enable a pull-up or pull-down (PUPDR) to give it a fixed default.

**👫 Explain to a friend**
> "An unconnected wire is an antenna that picks up junk. The pull-up is a weak rubber band holding it at 1 until the button yanks it to 0."

---

## Output mode: the input stage stays on

`MODER` = **01** → ODR drives the output control → P/N-MOS
→ The **Schmitt trigger stays ON**, so **IDR still reads the real pin**

| Register | Tells me |
|---|---|
| **ODR** | what I **asked** the pin to be |
| **IDR** | what the pin **really is** on the wire |

**Why that's useful**
→ **I2C (open-drain):** I write 1 (let go), but another device holds the line low → IDR = 0. That's how I2C detects a slow slave (**clock stretching**) or a competing master (**arbitration**) → P3
→ **Fault check:** ODR = 1 but IDR = 0 → the pin is shorted or overloaded

**Contrast:** input mode → output driver OFF · output mode → input driver still ON

---

## Alternate function mode

`MODER` = **10** → the pin is **handed to a peripheral**

**Output side**
→ The output control's input switches from **ODR** to **AF output** → writing ODR now does **nothing** to the pin ⚠️
→ OTYPER and PUPDR **still apply** (I2C = AF + open-drain)

**Input side**
→ Pin → Schmitt trigger → goes to **both** the peripheral (AF input, e.g. UART_RX) **and** IDR

**Which peripheral? → AFRL / AFRH**
→ MODER only says "some AF". The **AF number (AF0–AF15)** picks which one
→ **AFRL** = pins 0–7, **AFRH** = pins 8–15, **4 bits per pin**
→ The mapping table is in the **datasheet** ("Alternate function mapping")

**I already did this on 10 Nov:** PA8 with `MODER` = 10 + `AFRH` = **AF0** → MCO1 drives PA8, not my code ([the code](../04-register-programming/README.md#my-code-hsi-out-on-pa8))

→ One slide lists "ADCIN" as an AF input. On STM32, ADC pins use **analog mode (11)**, not AF

**🗣️ Student definition**
> In alternate function mode the output driver is fed by a peripheral instead of ODR, and the input goes to both that peripheral and IDR. AFRL/AFRH pick which peripheral (AF0–AF15).

**👫 Explain to a friend**
> "The pin is a car. Output mode: I drive. AF mode: I hand the keys to a chauffeur (UART, SPI…). AFR says *which* chauffeur."

---

## Analog mode and unused pins

`MODER` = **11**
→ Schmitt trigger and digital buffers **OFF**
→ The pin voltage goes straight to the **ADC** (or comes from the DAC)
→ No digital input switching → **no leakage** from a mid-level voltage → **lowest power**
→ That's why ST recommends analog mode for **unused pins** (the course covers this in "Optimizing I/O power consumption")

---

## GPIO programming structure: one register set per port

Every port (GPIOA, GPIOB…) has its **own copy** of these registers:

| Register | Offset | Job | Bits per pin |
|---|---|---|---|
| **MODER** | 0x00 | mode: in / out / AF / analog | 2 |
| **OTYPER** | 0x04 | push-pull / open-drain | 1 |
| **OSPEEDR** | 0x08 | output edge speed | 2 |
| **PUPDR** | 0x0C | pull-up / pull-down / none | 2 |
| **IDR** | 0x10 | read pin levels | 1 |
| **ODR** | 0x14 | write pin levels | 1 |
| **BSRR** | 0x18 | set/reset single pins atomically | 1 + 1 |
| LCKR | 0x1C | lock the configuration | 1 |
| **AFRL / AFRH** | 0x20 / 0x24 | alternate function number | 4 |

→ The minimum any MCU needs: **mode, input data, output data**. The rest are extras
→ All GPIO ports sit on **AHB1** → clock enable in **RCC_AHB1ENR** (GPIOA = bit 0, GPIOB = bit 1, GPIOC = bit 2…)
→ Next section of the course covers OSPEEDR, PUPDR, IDR, ODR in detail

---

## Ports and pins on my F446 Nucleo

My chip is the **64-pin** package, so not every port is bonded out:

| Port | Pins available | Notes |
|---|---|---|
| GPIOA | PA0–PA15 | **PA5 = LD2** · PA2/PA3 = USART2 → ST-LINK virtual COM · **PA13/PA14 = SWD debug** · PA8 = MCO1 (D7) |
| GPIOB | PB0–PB15 | PB3 = SWO (debug trace) |
| GPIOC | PC0–PC15 | **PC13 = B1 button** · PC14/PC15 = LSE crystal |
| GPIOD | **PD2 only** | |
| GPIOH | **PH0, PH1** | PH0 = HSE clock in from the ST-LINK |
| GPIOE–G | not bonded out on 64-pin | they exist in the chip family |

**🚫 Pins I must not repurpose:** PA13/PA14 (I lose the debugger), PA2/PA3 (serial console), PH0 (HSE clock), PC14/PC15 (LSE)

---

## MODER: the mode register

`GPIOx_MODER`, offset **0x00**, **2 bits per pin** → 16 pins fill all 32 bits

```
bits:  31:30 │ 29:28 │ … │ 17:16 │ … │ 11:10 │ … │ 1:0
pin:    15   │  14   │ … │   8   │ … │   5   │ … │  0
```
→ Pin **n** → bits **2n+1 : 2n** (PA5 → 11:10 · PA8 → 17:16 · PC13 → 27:26)

| Bits | Mode |
|---|---|
| 00 | Input (reset for most pins) |
| 01 | General-purpose output |
| 10 | Alternate function |
| 11 | Analog |

**⚠️ Reset values are NOT all zero**
→ **GPIOA** resets to `0xA800_0000` (PA13, PA14, PA15 = AF: debug pins)
→ **GPIOB** resets to `0x0000_0280` (PB3, PB4 = AF: debug pins)
→ Other ports reset to 0 (all input)
→ (F4 family values; confirm in RM0390 §7.4.1)

**🎯 I've seen this myself:** on 10 Nov my SFR view showed `GPIOA_MODER = 0xA802_0000` = reset `0xA800_0000` + my PA8 AF bits `0x0002_0000`

**So always clear-then-set, never `=`**
```c
GPIOA_MODER &= ~(3U << (2 * 5));   // clear PA5 bits 11:10
GPIOA_MODER |=  (1U << (2 * 5));   // 01 = output
// GPIOA_MODER = (1U << 10);       ❌ wipes PA13/PA14 → debugger disconnects
```

---

## OTYPER: the output type register

`GPIOx_OTYPER`, offset **0x04**, reset **0x0000_0000**, **1 bit per pin** (bits 31:16 reserved, keep at reset)

| OTn | Type |
|---|---|
| 0 | Push-pull (reset) |
| 1 | Open-drain |

→ Matters whenever the output driver is active: **output mode and AF mode** (I2C!). Ignored in input and analog modes
```c
GPIOx_OTYPER |=  (1U << n);   // open-drain
GPIOx_OTYPER &= ~(1U << n);   // push-pull
```

---

## Common mistakes

→ Leaving a button pin floating (no pull-up/down, no external resistor)
→ Mixing up the rule: it's the **resistor** that sets idle, the **button** forces the opposite
→ Expecting open-drain "write 1" to output a high with no pull-up
→ Driving an LED from open-drain with only the internal 40 kΩ (barely glows)
→ Writing `MODER = value` → kills the debug pins on GPIOA/GPIOB
→ Writing ODR on an AF pin and wondering why nothing changes
→ Using the instructor's port list (GPIOE–I) on my 64-pin chip
→ Forgetting the GPIO clock (RCC_AHB1ENR) before touching any GPIO register

---

## Revision quiz

1. P-MOS turns ON with gate = ? N-MOS with gate = ?
2. In push-pull, you write 1. Which transistor is ON, and why (mention the inverter)?
3. Button to GND, internal pull-up ON. IDR when released? When pressed?
4. Two reasons a floating input is bad?
5. Open-drain, no pull-up, write 1: what is the pin?
6. Why does the internal pull-up make an open-drain LED so dim?
7. Open-drain + 1 kΩ, write 0: LED state and where the current goes?
8. Which bus clocks GPIO, and how often is IDR sampled?
9. In output mode, can I read the pin? Which register?
10. PA8 in AF mode: which two registers, which bits, which values for MCO1?
11. MODER bits for PC13? Value for input?
12. `GPIOA_MODER = 0x0000_0400;` What breaks?
13. Which OTYPER value does I2C need, and in which MODER mode?
14. Best mode for an unused pin, and why?

<details>
<summary>Answers</summary>

1. P-MOS: **0** · N-MOS: **1**
2. **P-MOS**: write 1 → inverter → gates = 0 → P-MOS ON → pin = VDD
3. Released **1**, pressed **0**
4. **Noise** (random reads) and **leakage current** (both input transistors partly on)
5. **Floating** (high-Z)
6. ~40 kΩ → only ~30 µA flows
7. **OFF**; current goes VCC → 1 kΩ → pin → N-MOS → GND (~3.3 mA wasted)
8. **AHB1**, every AHB1 clock cycle
9. **Yes**, IDR (the input stage stays on)
10. MODER bits 17:16 = **10**, AFRH bits 3:0 = **0000** (AF0)
11. Bits **27:26** = **00**
12. Overwrites PA13/PA14/PA15 (debug AF) → **debugger disconnects**
13. OTYPER = **1** (open-drain), MODER = **10** (AF)
14. **Analog** (11): digital input off → no leakage → lowest power

</details>
