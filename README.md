# Embedded Systems Journey

[![Embedded Systems Journey: STM32 study log, by concept and by day](assets/readme-banner.svg)](https://enosh-embedded.vercel.app)

**Live site:** [enosh-embedded.vercel.app](https://enosh-embedded.vercel.app) · every concept and day log, searchable, rebuilt on every push

My study log for an embedded + control track on STM32, building toward cars and drones.
Notes are kept **two ways**: by **concept** (the full explanation, with diagrams) and by **date** (what I did each day, with links into the concepts).

**Author:** Enosh RD · 2026 E&I graduate, BITS Pilani Hyderabad

---

## How to find anything

| I want… | Go to |
|---|---|
| to learn or revise a topic properly | **[Concepts](#browse-by-concept)**: one folder per topic, in course order |
| to see what I did on a given day | **[Days](#browse-by-date)**: one short log per study day |
| one specific topic, fast | **[TOPICS.md](TOPICS.md)**: every topic → its section → the day I learned it |

Each concept section is stamped with the date I learned it, and each day log links back to the exact sections. Topics learned out of order still land in the right concept folder.

---

## Browse by concept

FastBit MCU1 course order. Board: **NUCLEO-F446RE** (the instructor uses an F407 Discovery; every page calls out the differences).

| # | Concept | What's inside | Diagrams |
|---|---|---|---|
| 00 | [My board, the documents, and how to study](concepts/00-board-docs-and-method/README.md) | the full doc shelf (RM0390, DS10693, UM1724, PM0214, ES0298) + clickable RM0390 · RM0390 vs datasheet vs UM1724 · PA8 ≠ pin 8 · the clock → pin → feature debug order · what a HAL is | |
| 01 | [Bus interfaces and the bus matrix](concepts/01-bus-interfaces/README.md) | I-Code / D-Code / S-Bus · AHB vs APB · memory map · bus matrix · 15-question quiz | mermaid |
| 02 | [Clocks: HSI, HSE, PLL, clock tree, MCO](concepts/02-clocks/README.md) | 3 sources · Nucleo HSE from the ST-LINK (bypass) · prescalers · timer ×2 rule · MCO1PRE trap | clock tree |
| 03 | [Logic analyzer and aliasing](concepts/03-logic-analyzer/README.md) | sample rate ≠ max signal · why 16 MHz showed as 8 MHz · PulseView setup | aliasing |
| 04 | [Register programming](concepts/04-register-programming/README.md) | the 5-question pattern · clear-then-set · reading the RM · my HSI → PA8 code + debugger proof | |
| 05 | [Interrupts: vector table, NVIC, EXTI](concepts/05-interrupts/README.md) | vector table · 0x40 + 4n · weak handlers · NVIC · EXTI lines · SYSCFG mux · SYSCFG + EXTI as a team · write-1-to-clear | button → handler path |
| 06 | [The `volatile` keyword](concepts/06-volatile/README.md) | why optimized code hangs · the 3 cases · pointer placement · not atomic | |
| 07 | [GPIO](concepts/07-gpio/README.md) | transistors · floating / pull-up / pull-down · push-pull vs open-drain · real pin structure · input/output/AF/analog · MODER · OTYPER · OSPEEDR · PUPDR · IDR · ODR/BSRR · AF table · AFRL/AFRH · RCC_AHB1ENR · what a port is | 8 diagrams |
| 08 | [Driver development](concepts/08-driver-development/README.md) | 3 layers · CubeIDE project · **device header**: memory/bus/peripheral bases, KB → hex, register structs, number → pointer, RCC struct + reserved-gap trap, RSTR/ENR/LPENR, clock macros · **GPIO driver**: handle + config, 10-function API menu, big picture, **driver bodies**: clock control, bit slots, clear-then-set, AF block, DeInit + do-while(0), practice blanks | 21 diagrams |

---

## Browse by date

| Date | What I did | Concepts touched | Log |
|---|---|---|---|
| 2026-11-02 | Bus interfaces, bus matrix, AN4031, 15-question quiz | 01 · 00 | [day log](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| 2026-11-09 | Clocks, clock tree, MCO1 theory, ADC clock exercise, HAL video | 02 · 04 · 00 | [day log](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| 2026-11-10 | Logic analyzer, aliasing, **wrote and verified my first register code** (HSI → PA8), HSE bypass | 03 · 04 · 02 | [day log](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| 2026-12-01 | Vector table, NVIC, EXTI, SYSCFG, pending-bit clearing | 05 | [day log](days/2026-12-01_vector-table-nvic-exti/README.md) |
| 2026-12-02 | `volatile`, GPIO must-know concepts, GPIO programming structure (section done) | 06 · 07 | [day log](days/2026-12-02_volatile-gpio-must-know/README.md) |
| 2026-12-03 | GPIO registers (speed, pulls, IDR, ODR/BSRR), alternate functions, clock control · **MCU1 Part I done** · driver project created · docs shelf | 07 · 08 · 00 | [day log](days/2026-12-03_gpio-registers-driver-start/README.md) |
| 2026-12-04 | Device header part 1: memory, bus and peripheral base addresses · KB → hex method · USART vs UART | 08 · 05 | [day log](days/2026-12-04_device-header-base-addresses/README.md) |
| 2026-12-05 | Register structs, RCC struct, clock macros, build ✅ · GPIO driver: handle + config, 10 API prototypes, `.c` skeleton · **code pushed** | 08 · 07 | [day log](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| 2026-12-06 | `GPIO_PeriClockControl` · config macros · `GPIO_Init` part 1 (bit slots, clear then set) · plan re-timed | 08 | [day log](days/2026-12-06_gpio-periclock-config-macros/README.md) |
| 2026-12-07 | `GPIO_Init` finished (alternate function block) · `GPIO_DeInit` + do-while(0) · practice blanks | 08 | [day log](days/2026-12-07_gpio-init-af-deinit/README.md) |

---

## FastBit MCU1 progress

| Course section | Status | Concept |
|---|---|---|
| Embedded code debugging tips · MCU memory map | ✅ before this log | |
| MCU bus interfaces | ✅ | [01](concepts/01-bus-interfaces/README.md) |
| MCU clocks and details · clock tree | ✅ | [02](concepts/02-clocks/README.md) · [03](concepts/03-logic-analyzer/README.md) · [04](concepts/04-register-programming/README.md) |
| MCU vector table · interrupt design / NVIC | ✅ | [05](concepts/05-interrupts/README.md) |
| Importance of "volatile" | ✅ | [06](concepts/06-volatile/README.md) |
| GPIO must-know concepts · GPIO programming structure and registers | ✅ | [07](concepts/07-gpio/README.md) |
| GPIO registers: SPEED, PULL UP/DOWN, IDR, ODR | ✅ | [07](concepts/07-gpio/README.md) |
| GPIO alternate function registers · peripheral clock control | ✅ | [07](concepts/07-gpio/README.md) |
| GPIO driver: MCU header, register structures, clock macros, handle + config, API prototypes | ✅ 4–5 Dec | [08](concepts/08-driver-development/README.md) → [P1 code](projects/P1-gpio-driver-button-interrupt/README.md) |
| GPIO driver: API implementation (clock control, Init, DeInit) | ✅ 6–7 Dec | [08](concepts/08-driver-development/README.md) |
| GPIO driver: read/write/toggle, interrupts, button + LED exercises | ⏭️ next | [08](concepts/08-driver-development/README.md) → **P1** |
| SPI → I2C → USART | ⬜ | |

**Pending hands-on:** measure HSI ÷4 and HSE ÷2 on D7 (PA8) when the logic analyzer arrives.

---

## Reference docs

Everything for my board, checked 3 Dec. Full shelf with chapter links: [concept 00](concepts/00-board-docs-and-method/README.md#reference-docs-online-and-official).

| Document | What for | Link |
|---|---|---|
| RM0390 reference manual | registers, memory map, peripherals | [ST PDF](https://www.st.com/resource/en/reference_manual/rm0390-stm32f446xx-advanced-armbased-32bit-mcus-stmicroelectronics.pdf) · [clickable HTML (docs.dirba.io, unofficial)](https://docs.dirba.io/rm0390-stm32f446/) |
| DS10693 datasheet | pinout, AF table, electrical limits, I/O speeds | [ST PDF](https://st.com/resource/en/datasheet/stm32f446re.pdf) |
| UM1724 Nucleo-64 manual | what's wired on the board | [ST PDF](https://www.st.com/resource/en/user_manual/um1724-stm32-nucleo64-boards-mb1136-stmicroelectronics.pdf) |
| PM0214 Cortex-M4 programming manual | NVIC, SysTick, core instructions | [ST PDF](https://www.st.com/resource/en/programming_manual/pm0214-stm32-cortexm4-mcus-and-mpus-programming-manual-stmicroelectronics.pdf) |
| ES0298 errata | silicon bugs and workarounds | [ST PDF](https://www.st.com/resource/en/errata_sheet/es0298-stm32f446xcxe-device-errata-stmicroelectronics.pdf) |

---

## Diagram style

Every diagram uses the same colour code, so a colour always means the same thing:

| Colour | Always means |
|---|---|
| 🟦 Blue | registers, my code, the CPU |
| 🟩 Mint / green | input, ON, "this works" |
| 🟪 Lavender | output, peripherals |
| 🟨 Yellow | power, clocks, resistors, "notice this" |
| 🟥 Coral | danger, current to GND, bugs |

Circuits use datasheet symbols: zigzag resistors, VDD/VSS rails, P-MOS (gate bubble) / N-MOS, diodes, LEDs, push-buttons.

---

## Boards

| Board | Core | Used for |
|---|---|---|
| NUCLEO-F030R8 | Cortex-M0, 48 MHz, no FPU, no CAN | 11-hour STM32 course, P2 |
| NUCLEO-F446RE | Cortex-M4F, 180 MHz, FPU, 2× CAN | FastBit MCU1/MCU2, drone work |

Tools: STM32CubeIDE · ST-LINK · multimeter · 24 MHz 8-channel logic analyzer (PulseView)

---

## Plan (fixed deadlines)

Re-timed on Sun 6 Dec 2026 (the plan page "Embedded Year 2027" wins if anything conflicts). **Re-checked every Sunday** against my actual speed.

**Day:** exams 7:45–12:30 · Block A 12:30–1:30 · German 2:00–2:30 (from 21 Dec) · Block B 2:30–4:30 · DSA 7:30 · Block C 8:15–10:00 · wrap up 10:00
**No building in exam weeks:** 11–17 Jan · 8–14 Feb · 26 Apr–2 May

| Track | Scope | Done by |
|---|---|---|
| 11-hour STM32 course (F030R8) | Projects 19–31 (25–26 with MPU6050) | Sun 13 Dec |
| FastBit MCU1 (F446RE) | 98 / 286 on 6 Dec → 12 a day (5 on Fri) → 160 by Sun 13 Dec → 225 by Sun 20 Dec → 260 by Sat 26 Dec (7 a day in Christmas week) · **stretch: done 19–22 Dec** | Thu 31 Dec |
| FastBit MCU2 (F446RE) | full course: clocks, timers, PWM, RTC, low power, CAN | starts Mon 21 Dec |
| DMA course | | 1–7 Feb |
| FreeRTOS · MCU3 | after the THD test | |
| Parked | Cortex-M course · Embedded Linux · Rust | |
| DSA in C | pointers/arrays/strings → linked lists → bits → stacks/queues/ring buffer → sort/search → trees | daily at 7:30 |

## Projects

| # | Project | Window | Status |
|---|---|---|---|
| P1 | [Debounced button interrupt toggles an LED, on my own GPIO driver](projects/P1-gpio-driver-button-interrupt/README.md) | **by Sun 13 Dec** | 🟡 header ✅ · `GPIO_PeriClockControl`, `GPIO_Init`, `GPIO_DeInit` written → read/write/toggle next |
| P2 | UART + LCD console on the F030 | 14–20 Dec | Not started |
| P3 | MPU6050 over I2C, streamed over UART (solder headers first) | 21 Dec–3 Jan | Not started |
| P4 | Tilt angle with a complementary filter | 4–10 Jan | Not started |
| P5 | Camera gimbal: 2 axes, PID per axis (demo Sun 31 Jan) | 18–31 Jan | Not started |
| Sound Eyes v1 | I2S mic + DMA + FFT | 1 Feb–Sun 14 Mar | Not started |
| Balancing robot | covers M1 (motor control) | 15 Mar–Sun 18 Apr | Not started |
| Drone | bring-up 19–25 Apr → seesaw rig holds level Sun 30 May → tethered hover after the THD test (late Jun) | 19 Apr → late Jun | Not started |

After the THD test, one at a time: P8 drone on FreeRTOS (Jul) → CAN block: P6, then P7 or B1 (19 Jul–15 Aug) → Sound Eyes v2 (16 Aug–12 Sep) → MCU3 if time

Every project ships with a 30-second demo video, one measured number (loop time, interrupt latency or RAM), and one bug with its fix.

---

## Folder layout

```
README.md                 ← you are here: indexes by concept and by date
TOPICS.md                 ← every topic → concept section → date learned
concepts/
  NN-topic-name/
    README.md             ← full explanation: what, why, analogy, diagrams, my-board notes, mistakes, quiz
    diagrams/             ← SVG diagrams for this concept
days/
  YYYY-MM-DD_topic/
    README.md             ← what I studied (links), doubts asked (links), bug of the day, handoff
projects/
  P1-gpio-driver-button-interrupt/  ← CubeIDE project (stm32f4xx_drivers) + README with the code
site/                     ← builds the searchable website from these notes (no need to edit)
assets/                   ← the banner at the top of this page
```
