# GPIO: what's inside a pin, its modes, and its registers

> From transistors to registers: how one STM32 pin reads a button, drives an LED, hands itself to a peripheral, or goes analog.

**Board:** NUCLEO-F446RE (STM32F446RET6, LQFP64) · **Course:** FastBit MCU1 → *GPIO Must know concepts* · *GPIO Programming structure and Registers* · *GPIO Registers: SPEED, PULL UP/DOWN, IDR and ODR* · **Instructor's board:** STM32F407 Discovery (LQFP100, RM0090)
**Docs:** [RM0390 GPIO chapter (§7)](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/) · [all links](#read-it-in-rm0390) · STM32F446 datasheet (pinout, I/O static characteristics) · UM1724 (LD2 = PA5, B1 = PC13)

**Learned on:** [2026-12-02](../../days/2026-12-02_volatile-gpio-must-know/README.md) · [2026-12-03](../../days/2026-12-03_gpio-registers-driver-start/README.md) · [2026-12-05](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md)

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
- [What a port is (and how a function finds a pin)](#what-a-port-is-and-how-a-function-finds-a-pin)
- [MODER: the mode register](#moder-the-mode-register)
- [OTYPER: the output type register](#otyper-the-output-type-register)

**Part 3 · GPIO registers, alternate functions, clock control**
- [OSPEEDR: output speed (slew rate)](#ospeedr-output-speed-slew-rate)
- [Reading the speed table in the datasheet](#reading-the-speed-table-in-the-datasheet)
- [Port bit configuration table: which bits matter in each mode](#port-bit-configuration-table-which-bits-matter-in-each-mode)
- [PUPDR: the pull-up/pull-down register](#pupdr-the-pull-uppull-down-register)
- [IDR: reading the pins](#idr-reading-the-pins)
- [ODR and BSRR: writing the pins](#odr-and-bsrr-writing-the-pins)
- [The 8 GPIO configurations](#the-8-gpio-configurations)
- [Alternate function mapping: the datasheet table](#alternate-function-mapping-the-datasheet-table)
- [AFRL and AFRH: selecting the AF number](#afrl-and-afrh-selecting-the-af-number)
- [Peripheral clock control: RCC_AHB1ENR](#peripheral-clock-control-rcc_ahb1enr)
- [Read it in RM0390](#read-it-in-rm0390)
- [Common mistakes](#common-mistakes)
- [Revision quiz](#revision-quiz)

Parts 1–2: 📅 [2026-12-02](../../days/2026-12-02_volatile-gpio-must-know/README.md) · Part 3: 📅 [2026-12-03](../../days/2026-12-03_gpio-registers-driver-start/README.md)

---

## What makes a pin "general purpose"

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

`MODER` = **11**
→ Schmitt trigger and digital buffers **OFF**
→ The pin voltage goes straight to the **ADC** (or comes from the DAC)
→ No digital input switching → **no leakage** from a mid-level voltage → **lowest power**
→ That's why ST recommends analog mode for **unused pins** (the course covers this in "Optimizing I/O power consumption")

---

## GPIO programming structure: one register set per port

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

## What a port is (and how a function finds a pin)

<sub>📅 2026-12-05 · [day log](../../days/2026-12-05_register-structs-gpio-driver-apis/README.md) · my doubt: "what is a port? GPIOA register port? RCC contains GPIOAEN bit, GPIOA contains speed, MODER, right?"</sub>

![Port and pins](diagrams/port-and-pins.svg)

→ **Port** = a group of **16 pins** sharing **one register block**. Port A = PA0–PA15 = `GPIOA` at `0x4002_0000`
→ **RCC_AHB1ENR** has **one power switch per port** (GPIOAEN = bit 0, GPIOCEN = bit 2): yes, that's where the clock lives
→ The **GPIOA block** holds MODER, OTYPER, OSPEEDR, PUPDR, IDR, ODR, BSRR, LCKR, AFR: yes, that's where speed and mode live
→ **One register covers all 16 pins**; each pin owns a slice: PA5 = MODER bits 11:10, ODR bit 5, AFR[0] bits 23:20

| On my Nucleo | Pin | Port block | RCC bit |
|---|---|---|---|
| LD2 (green LED) | PA**5** | GPIOA `0x4002_0000` | AHB1ENR bit **0** |
| B1 (blue button) | PC**13** | GPIOC `0x4002_0800` | AHB1ENR bit **2** |

→ So a driver call like `GPIO_WriteToOutputPin(GPIOA, 5, 1)` = **port** (which block) + **pin** (which slice) → see the [driver API menu](../08-driver-development/README.md#the-drivers-api-menu-10-functions)

**Explain to a friend** → RCC is the main switch for each building. A port is a building with 16 flats (pins); its registers are control panels with one row of switches per flat.

---

## MODER: the mode register

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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
→ ✅ Verified for the F446 in [RM0390 §7.4.1](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-1-gpio-port-mode-register-gpiox-moder-x-a-h)

**🎯 I've seen this myself:** on 10 Nov my SFR view showed `GPIOA_MODER = 0xA802_0000` = reset `0xA800_0000` + my PA8 AF bits `0x0002_0000`

**So always clear-then-set, never `=`**
```c
GPIOA_MODER &= ~(3U << (2 * 5));   // clear PA5 bits 11:10
GPIOA_MODER |=  (1U << (2 * 5));   // 01 = output
// GPIOA_MODER = (1U << 10);       ❌ wipes PA13/PA14 → debugger disconnects
```

---

## OTYPER: the output type register

<sub>📅 2026-12-02 · [day log](../../days/2026-12-02_volatile-gpio-must-know/README.md)</sub>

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

## OSPEEDR: output speed (slew rate)

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

![OSPEEDR edge shapes](diagrams/ospeedr-slew.svg)

**What it is**
→ `GPIOx_OSPEEDR`, offset **0x08**, **2 bits per pin** (same layout as MODER)
→ It sets the **slew rate**: how *steep* each edge is, i.e. how fast the pin goes low → high (**t_rise**) and high → low (**t_fall**)

**⚠️ The #1 misunderstanding**
→ "Speed" is **not** how often the pin toggles. Your code decides that
→ It is how fast **one edge** climbs or drops. A steeper edge is what *allows* a higher toggle rate

| OSPEEDR | Name | Max toggle @ 10 pF | @ heavier load | Edge time |
|---|---|---|---|---|
| 00 | Low (reset for most pins) | 8 MHz | 4 MHz @ 50 pF | ~100 ns |
| 01 | Medium | 50 MHz | 25 MHz @ 50 pF | 6–10 ns |
| 10 | High | 100 MHz | 50 MHz @ 40 pF | 4–6 ns |
| 11 | Very high | 180 MHz | 100 MHz @ 30 pF | 2.5–4 ns |

✅ Verified in the F446 datasheet (DS10693, Table 58 "I/O AC characteristics", VDD ≥ 2.7 V). Same numbers as the instructor's F407 at 10 pF.

**Why not set every pin to very high?**
→ Sharp edges radiate **EMI** (radio noise), cause **ringing/overshoot** on long wires, draw **current spikes** and couple into nearby wires
→ **Rule: use the lowest speed that meets the signal**

| Signal | Speed |
|---|---|
| LED, button, relay, UART at normal baud | **00** (leave the default) |
| SPI at tens of MHz, MCO at high frequency, fast bit-banging | **10 / 11** |
| Bit-banged I2C | tune it to meet the I2C spec's rise/fall times |

**When it applies**
→ Only when the **output driver** is on: **output mode and AF mode** (SPI SCK, UART TX and MCO1 all use the same driver)
→ Ignored in input and analog mode. The lecture says "only output mode", which misses AF

**Reset values (verified, RM0390 §7.4.3)**
→ GPIOA `0x0C00_0000` (PA13 = very high) · GPIOB `0x0000_00C0` (PB3 = very high) · others 0
→ The debug pins again, so **clear-then-set**, never `=`

**🎯 Link to my MCO1 exercise**
→ PA8 at reset = low speed → clean up to **4–8 MHz**
→ HSI ÷4 = **4 MHz** ✅ fine. Raw 16 MHz would need PA8's OSPEEDR ≥ 01, or the edges turn into a mushy triangle

---

## Reading the speed table in the datasheet

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

**Where:** the F446 datasheet (not the RM) → "I/O AC characteristics" (his F407: Table 50 · mine: **Table 58**)

**3 steps**
```
1. Pick your VDD  → the Nucleo runs at 3.3 V → use the "VDD > 2.70 V" rows
2. Pick your CL   → how much capacitance hangs on the pin
3. Read "Max"     → the fastest clean toggle for that speed setting
```

**What CL really is**
→ **C_L = load capacitance on the pin**: PCB trace + jumper wire + analyzer probe + the input of the chip you drive
→ The lecture says "load capacitance in the clock circuitry". That's a slip: it's the **pin's** load
→ Every edge has to charge or empty that capacitance → **more CL = slower edges = lower max frequency** (low speed: 8 MHz at 10 pF → 4 MHz at 50 pF)

**Footnote (4)** on the 50/100/180 MHz rows: above 50 MHz with VDD > 2.4 V, enable the **I/O compensation cell** (SYSCFG_CMPCR, RM0390 §8.1). Not needed for anything in MCU1

---

## Port bit configuration table: which bits matter in each mode

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

The RM's GPIO functional description has one table listing **every legal combination** of MODER + OTYPER + OSPEEDR + PUPDR. **x = don't care** (ignored in that mode).

| MODER | OTYPER | OSPEEDR | PUPDR | Result |
|---|---|---|---|---|
| 00 Input | x | x | 00 / 01 / 10 | floating / pull-up / pull-down (11 = reserved) |
| 01 Output | 0 / 1 | **applies** | 00 / 01 / 10 | PP or OD, optionally + PU / PD |
| 10 AF | 0 / 1 | **applies** | 00 / 01 / 10 | AF PP or AF OD, optionally + PU / PD |
| 11 Analog | x | x | must be 00 | analog |

**Why OTYPER and OSPEEDR are "x" in input mode**
→ Both shape the **output driver**. In input mode that driver is **off**: nobody inside the chip pushes the pin, something outside sets it
→ Analogy 🚪: OSPEEDR is how hard *you* push a door. In input mode someone else opens it and you only watch
→ For my button (PC13): only **MODER + PUPDR** matter

**Two combos worth understanding**
→ **PP + PU** is legal but pointless: the strong push-pull driver overpowers the weak 40 kΩ
→ **OD + PU** is the useful one: the internal pull-up makes the "high" for open-drain (fine for slow signals, too weak for an LED or fast I2C)

---

## PUPDR: the pull-up/pull-down register

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

→ `GPIOx_PUPDR`, offset **0x0C**, **2 bits per pin**

| Bits | Meaning |
|---|---|
| 00 | no pull (floating) |
| 01 | pull-up |
| 10 | pull-down |
| 11 | reserved, never use |

→ Works in input, output and AF modes. Must be 00 in analog
→ Values (verified, F446 datasheet Table 56): **30 / 40 / 50 kΩ** (min / typ / max). Exceptions **PA10 / PB12** (USB OTG ID pins): **7 / 10 / 14 kΩ**

**Reset values (verified, RM0390 §7.4.4)**
→ GPIOA `0x6400_0000` → PA13 pull-up, PA14 pull-down, PA15 pull-up (SWD/JTAG pins)
→ GPIOB `0x0000_0100` → PB4 pull-up · other ports 0

**P1:** PC13 → PUPDR = **00**, because the Nucleo board already has an external pull-up on B1 ([why](#pull-up-and-pull-down-resistors))

---

## IDR: reading the pins

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

→ `GPIOx_IDR`, offset **0x10**, **read-only** (`r`): writing it does nothing
→ Bits 15:0 = pins 0–15 · bits 31:16 reserved
→ Reset value `0x0000_XXXX`: **X = undefined** because it is simply **whatever the pins are** at that moment
→ "Word access only": read it as one 32-bit register
→ Refreshed **every AHB1 clock cycle**

**Read one pin**
```c
uint8_t level   = (GPIOC->IDR >> 13) & 1U;   // 1 = released, 0 = pressed (B1)
uint8_t pressed = !level;
```

---

## ODR and BSRR: writing the pins

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

**ODR**
→ `GPIOx_ODR`, offset **0x14**, read/write, reset 0
→ Bit n = 1 → pin n high · 0 → low (in output mode)

**⚠️ The RM note: "for atomic bit set/reset, use BSRR"**
`ODR |= (1U << 5)` is really 3 steps:
```
1. read ODR        ← an interrupt fires here and its ISR changes PA6 in ODR
2. OR in bit 5
3. write ODR back  ← writes the OLD PA6 value → the ISR's change is lost
```

**BSRR (bit set/reset register)**
→ Offset **0x18**, write-only
→ Bits **15:0 = BSy** → write 1 → pin y goes **high**
→ Bits **31:16 = BRy** → write 1 → pin y goes **low**
→ Writing 0 does nothing → other pins untouched, in **one** write (atomic). If both BS and BR are set, **set wins**
→ Same trick as [EXTI_PR](../05-interrupts/README.md#write-1-to-clear-how-the-pending-bit-works): write 1 to act, 0 is ignored

```c
GPIOA->BSRR = (1U << 5);          // LD2 ON  (atomic)
GPIOA->BSRR = (1U << (5 + 16));   // LD2 OFF (atomic)
GPIOA->ODR ^= (1U << 5);          // toggle (read-modify-write, fine in simple code)
```

---

## The 8 GPIO configurations

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

| Mode | Variants |
|---|---|
| **Input** | floating · pull-up · pull-down |
| **Analog** | no pulls |
| **Output** | push-pull (+PU/PD) · open-drain (+PU/PD) |
| **Alternate function** | push-pull (+PU/PD) · open-drain (+PU/PD) |

→ **MODER** picks the row, **OTYPER** picks PP/OD, **PUPDR** adds the pull, **OSPEEDR** shapes the edge

---

## Alternate function mapping: the datasheet table

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

**The idea**
→ In AF mode every pin has **16 slots: AF0 → AF15**. Each slot can connect the pin to one peripheral signal
→ What is in each slot is in the **datasheet** ("Alternate function" table: his F407 Table 9, my F446 **Table 11**), never in the RM

**Reading the table**
```
         AF0    AF1       AF2  AF3  AF4       …  AF7        …  AF15
PA8  →  MCO1   TIM1_CH1   -    -   I2C3_SCL   …  USART1_CK  …  EVENTOUT
```
→ Columns are grouped by family: **AF0 SYS** (MCO, debug) · AF1 TIM1/2 · AF2 TIM3/4/5 · AF3 TIM8–11 · AF4 I2C · … · **AF15 EVENTOUT** on every pin

**PA8 on my F446** (verified, same as F407): AF0 **MCO1** · AF1 TIM1_CH1 · AF4 I2C3_SCL · AF7 USART1_CK · AF10 OTG_FS_SOF · AF15 EVENTOUT

**Exercise: PC6**

| AF | Instructor's F407 | My F446 |
|---|---|---|
| AF2 | TIM3_CH1 | TIM3_CH1 |
| AF3 | TIM8_CH1 | TIM8_CH1 |
| **AF4** | not supported | **FMPI2C1_SCL** ⚠️ |
| AF5 | I2S2_MCK | I2S2_MCK |
| AF8 | USART6_TX | USART6_TX |
| AF12 | SDIO_D6 | SDIO_D6 |
| AF13 | DCMI_D0 | DCMI_D0 |
| AF15 | EVENTOUT | EVENTOUT |

→ **FMPI2C** = Fast-mode Plus I2C (1 MHz), on the F446 but not the F407. Same family ≠ same table: always use **my chip's** datasheet
→ (My F446 row came from a text copy of the datasheet, so check the column alignment once in the PDF)

**Two lecture slips**
1. "Pin number 18" in the transcript → it's **8**
2. "An empty slot makes the pin a normal GPIO" → no. In AF mode the ODR is disconnected, so an empty slot leaves the pin **undriven**. To use it as GPIO, set MODER to 00/01

---

## AFRL and AFRH: selecting the AF number

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

![AFRL and AFRH bit map](diagrams/afr-register-map.svg)

| Register | Offset | Pins | Bits per pin |
|---|---|---|---|
| `GPIOx_AFRL` | 0x20 | 0–7 | 4 |
| `GPIOx_AFRH` | 0x24 | 8–15 | 4 |

→ **Why 4 bits?** 16 choices (AF0–AF15) need 4 bits. 8 pins × 4 bits fill one 32-bit register, so 16 pins need two
→ In ST's header (and mine) they are one array: **`AFR[0]` = AFRL, `AFR[1]` = AFRH**

**🧠 The 5-step recipe**
```
1. Datasheet AF table → the AF number for the job       (e.g. AF8)
2. Pin < 8 ?          → AFRL, otherwise AFRH
3. Start bit          → (pin % 8) × 4
4. Write              → the AF number in binary         (8 = 1000)
5. MODER = 10         → or the AFR setting does nothing
```

```c
// PA10 → AF1 (TIM1_CH3)
GPIOA->MODER  &= ~(3U   << (10 * 2));
GPIOA->MODER  |=  (2U   << (10 * 2));          // 10 = AF mode
GPIOA->AFR[1] &= ~(0xFU << ((10 % 8) * 4));    // AFRH, bits 11:8
GPIOA->AFR[1] |=  (1U   << ((10 % 8) * 4));    // AF1
```

→ The transcript calls PA10's job "TIM3_CH1". The slide and the table say **TIM1_CH3** (AF1)
→ **Course quiz (3 Dec): 3 / 3** · PD8 USART → AFRH · PB8 I2C → AFRH bits 3:0 = 4 · PC6 TIM3 → AFRL bits 27:24 = 2

---

## Peripheral clock control: RCC_AHB1ENR

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

→ **RCC** gates the clock of every peripheral. A peripheral whose clock is off **ignores every write, silently**
→ 5 enable registers, one per bus: **AHB1ENR · AHB2ENR · AHB3ENR · APB1ENR · APB2ENR**. Pick the one for the bus the peripheral hangs on (datasheet block diagram)

**GPIO is on AHB1 → `RCC_AHB1ENR`** (verified, RM0390 §6.3.10)
→ Offset **0x30**, reset **0x0000_0000** (his F407 shows `0x0010_0000`: a CCM RAM bit my F446 doesn't have)
→ `GPIOAEN` bit 0 · `GPIOBEN` 1 · **`GPIOCEN` 2** · … · `GPIOHEN` 7. **No GPIOI** on my chip

```c
RCC->AHB1ENR |=  (1U << 0);   // GPIOA on  (LD2 = PA5, MCO1 = PA8)
RCC->AHB1ENR |=  (1U << 2);   // GPIOC on  (B1 = PC13)
RCC->AHB1ENR &= ~(1U << 2);   // GPIOC off (saves power)
```

**Two driver-level extras**
1. **Reset ≠ disable:** `RCC_AHB1RSTR` (§6.3.5) puts a peripheral back to its reset state → my future `GPIO_DeInit()`
2. **Wait after enabling** (verified, errata **ES0298 §2.2.7 "Delay after an RCC peripheral clock enabling"**): a dummy read of the peripheral, a `DSB`, or a couple of NOPs before the first register access

---

## Read it in RM0390

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

Clickable chapter links (unofficial HTML copy of RM0390 on docs.dirba.io, auto-converted, so check numbers against the [ST PDF](https://www.st.com/resource/en/reference_manual/rm0390-stm32f446xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf)):

| Topic | RM0390 section |
|---|---|
| GPIO functional description (pin structure, modes) | [§7.3](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-3-gpio-functional-description) |
| Pin multiplexer and AF mapping | [§7.3.2](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-3-2-i-o-pin-multiplexer-and-mapping) |
| Atomic bit set/reset (BSRR) | [§7.3.5](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-3-5-i-o-data-bitwise-handling) |
| Input / output / AF / analog configuration | [§7.3.9](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-3-9-input-configuration) · [§7.3.10](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-3-10-output-configuration) · [§7.3.11](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-3-11-alternate-function-configuration) · [§7.3.12](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-3-12-analog-configuration) |
| MODER · OTYPER · OSPEEDR · PUPDR | [§7.4.1](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-1-gpio-port-mode-register-gpiox-moder-x-a-h) · [§7.4.2](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-2-gpio-port-output-type-register-gpiox-otyper-x-a-h) · [§7.4.3](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-3-gpio-port-output-speed-register-gpiox-ospeedr-x-a-h) · [§7.4.4](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-4-gpio-port-pull-up-pull-down-register-gpiox-pupdr-x-a-h) |
| IDR · ODR · BSRR | [§7.4.5](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-5-gpio-port-input-data-register-gpiox-idr-x-a-h) · [§7.4.6](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-6-gpio-port-output-data-register-gpiox-odr-x-a-h) · [§7.4.7](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-7-gpio-port-bit-set-reset-register-gpiox-bsrr-x-a-h) |
| AFRL · AFRH | [§7.4.9](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-9-gpio-alternate-function-low-register-gpiox-afrl-x-a-h) · [§7.4.10](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-10-gpio-alternate-function-high-register-gpiox-afrh-x-a) |
| GPIO register map (all offsets) | [§7.4.11](https://docs.dirba.io/rm0390-stm32f446/07-general-purpose-i-os-gpio/#7-4-11-gpio-register-map) |
| RCC_AHB1ENR · RCC_AHB1RSTR | [§6.3.10](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-10-rcc-ahb1-peripheral-clock-enable-register-rcc-ahb1enr) · [§6.3.5](https://docs.dirba.io/rm0390-stm32f446/06-reset-and-clock-control-rcc/#6-3-5-rcc-ahb1-peripheral-reset-register-rcc-ahb1rstr) |
| I/O compensation cell | [§8.1](https://docs.dirba.io/rm0390-stm32f446/08-system-configuration-controller-syscfg/#8-1-i-o-compensation-cell) |

Not in the RM (datasheet [DS10693](https://st.com/resource/en/datasheet/stm32f446re.pdf)): speed table (Table 58), pull resistor values (Table 56), alternate function table (Table 11), pinout.

---

## Common mistakes

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

→ Leaving a button pin floating (no pull-up/down, no external resistor)
→ Mixing up the rule: it's the **resistor** that sets idle, the **button** forces the opposite
→ Expecting open-drain "write 1" to output a high with no pull-up
→ Driving an LED from open-drain with only the internal 40 kΩ (barely glows)
→ Writing `MODER = value` → kills the debug pins on GPIOA/GPIOB
→ Writing ODR on an AF pin and wondering why nothing changes
→ Using the instructor's port list (GPIOE–I) on my 64-pin chip
→ Forgetting the GPIO clock (RCC_AHB1ENR) before touching any GPIO register
→ Setting OSPEEDR to 11 "to be safe" → more EMI and ringing for nothing
→ Using `ODR |=` from both main and an ISR → lost updates; use BSRR
→ Writing the AF number into AFRL for pin ≥ 8 (or the wrong 4-bit field)
→ Setting AFR but forgetting MODER = 10
→ Copying the instructor's F407 AF table: my F446 differs (e.g. PC6 AF4 = FMPI2C1_SCL)

---

## Revision quiz

<sub>📅 2026-12-03 · [day log](../../days/2026-12-03_gpio-registers-driver-start/README.md)</sub>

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
15. OSPEEDR = 00 on the F446: max toggle rate at 10 pF? Does it matter for a button input?
16. Why is IDR's reset value `0x0000_XXXX`?
17. Write the BSRR line that turns PA5 off. Why is it safer than `ODR &=` with interrupts running?
18. PB8 as I2C1_SCL (AF4): register, bits, value?
19. Where do you find "PC6 AF8 = USART6_TX": RM or datasheet?
20. Which register enables GPIOC's clock, and which bit?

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
15. **8 MHz**. No: speed only shapes the output driver (output/AF modes)
16. It's whatever the pins are at that moment (**undefined** until read)
17. `GPIOA->BSRR = (1U << 21);` One atomic write; `ODR &=` is read-modify-write and can lose an ISR's change
18. **AFRH, bits 3:0, 0100**
19. **Datasheet** (alternate function table)
20. **RCC_AHB1ENR, bit 2** (GPIOCEN)

</details>
