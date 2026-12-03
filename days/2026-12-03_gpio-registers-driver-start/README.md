# 2026-12-03 · GPIO registers, alternate functions, clock control, and the start of driver development

**Board:** NUCLEO-F446RE (STM32F446RET6)  
**Course:** FastBit MCU1 → *GPIO Registers: SPEED, PULL UP/DOWN, IDR and ODR* · *GPIO alternate functionality register* · *GPIO peripheral clock control* · *GPIO driver development overview and project creation* (**Part I of MCU1 complete**)  
**Docs used:** RM0390 (§2, §6, §7, §8, §10) · STM32F446 datasheet DS10693 (Tables 11, 56, 58) · errata ES0298  

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[GPIO](../../concepts/07-gpio/README.md): registers, alternate functions, clock control** (11:21 am – 12:33 pm)
→ [OSPEEDR: output speed (slew rate)](../../concepts/07-gpio/README.md#ospeedr-output-speed-slew-rate)
→ [Reading the speed table in the datasheet](../../concepts/07-gpio/README.md#reading-the-speed-table-in-the-datasheet)
→ [Port bit configuration table: which bits matter in each mode](../../concepts/07-gpio/README.md#port-bit-configuration-table-which-bits-matter-in-each-mode)
→ [PUPDR: the pull-up/pull-down register](../../concepts/07-gpio/README.md#pupdr-the-pull-uppull-down-register)
→ [IDR: reading the pins](../../concepts/07-gpio/README.md#idr-reading-the-pins)
→ [ODR and BSRR: writing the pins](../../concepts/07-gpio/README.md#odr-and-bsrr-writing-the-pins)
→ [The 8 GPIO configurations](../../concepts/07-gpio/README.md#the-8-gpio-configurations)
→ [Alternate function mapping: the datasheet table](../../concepts/07-gpio/README.md#alternate-function-mapping-the-datasheet-table)
→ [AFRL and AFRH: selecting the AF number](../../concepts/07-gpio/README.md#afrl-and-afrh-selecting-the-af-number)
→ [Peripheral clock control: RCC_AHB1ENR](../../concepts/07-gpio/README.md#peripheral-clock-control-rcc_ahb1enr)

**[Driver development](../../concepts/08-driver-development/README.md): Part II begins** (7:05 – 7:36 pm)
→ [The 3 layers: application, driver, hardware](../../concepts/08-driver-development/README.md#the-3-layers-application-driver-hardware)
→ [Build order: header first, then one peripheral at a time](../../concepts/08-driver-development/README.md#build-order-header-first-then-one-peripheral-at-a-time)
→ [What goes in the device header](../../concepts/08-driver-development/README.md#what-goes-in-the-device-header)
→ [Creating the project in STM32CubeIDE](../../concepts/08-driver-development/README.md#creating-the-project-in-stm32cubeide): `stm32f4xx_drivers` created ✅
→ [No such file or directory: the include path](../../concepts/08-driver-development/README.md#no-such-file-or-directory-the-include-path): fixed + index rebuilt ✅
→ [System Workbench videos, CubeIDE screen](../../concepts/08-driver-development/README.md#system-workbench-videos-cubeide-screen)

**[Docs](../../concepts/00-board-docs-and-method/README.md#reference-docs-online-and-official): the full reference shelf**
→ Found docs.dirba.io (RM0390 as clickable pages) → linked the exact sections from concepts [01](../../concepts/01-bus-interfaces/README.md#read-it-in-rm0390), [02](../../concepts/02-clocks/README.md#read-it-in-rm0390), [04](../../concepts/04-register-programming/README.md#read-it-in-rm0390), [05](../../concepts/05-interrupts/README.md#read-it-in-rm0390), [07](../../concepts/07-gpio/README.md#read-it-in-rm0390), [08](../../concepts/08-driver-development/README.md#read-it-in-rm0390)

---

## Verified today (open items closed)

→ GPIOA/GPIOB reset values: MODER `0xA800_0000` / `0x0000_0280` · OSPEEDR `0x0C00_0000` / `0x0000_00C0` · PUPDR `0x6400_0000` / `0x0000_0100` (RM0390 §7.4)
→ SYSCFG_EXTICR4: EXTI13 = **bits 7:4**, `0010` = port C (§8.2.6)
→ RCC_CR HSEBYP = **bit 18** · RCC_AHB1ENR reset = `0x0000_0000` on the F446 (§6.3)
→ Memory map: SRAM1 112 KB @ `0x2000_0000`, SRAM2 16 KB @ `0x2001_C000` (§2.2.2)
→ Pull resistors 30/40/50 kΩ, PA10/PB12 7/10/14 kΩ (DS10693 Table 56) · I/O speeds (Table 58)
→ B1 on the Nucleo has an external pull-up (pressed = GND)
→ Errata ES0298 §2.2.7: delay after enabling an RCC peripheral clock

---

## Doubts I asked today

1. "Input mode doesn't work, only output mode?" → input mode works fine; **OSPEEDR and OTYPER** are what's ignored, because the output driver is off → [port bit configuration table](../../concepts/07-gpio/README.md#port-bit-configuration-table-which-bits-matter-in-each-mode)
2. What do CL and the datasheet speed rows mean? → [reading the speed table](../../concepts/07-gpio/README.md#reading-the-speed-table-in-the-datasheet)
3. How do I pick AFRL vs AFRH and the value (0001 or 1000)? → pin number picks the register, the datasheet table picks the value → [AFRL and AFRH](../../concepts/07-gpio/README.md#afrl-and-afrh-selecting-the-af-number)
4. What board settings for the new project in CubeIDE? → [creating the project](../../concepts/08-driver-development/README.md#creating-the-project-in-stm32cubeide)
5. "Rebuild index?" pop-up → yes → [include path](../../concepts/08-driver-development/README.md#no-such-file-or-directory-the-include-path)

---

## Scores

→ Course quiz, alternate function registers: **3 / 3** (PD8 → AFRH · PB8 I2C → AFRH bits 3:0 = 4 · PC6 TIM3 → AFRL bits 27:24 = 2)
→ PC6 exercise: spotted that the F446 table differs from the F407 at **AF4 = FMPI2C1_SCL**

---

## Plan update

→ Schedule re-timed after the wedding weeks: **MCU1 by Sat 19 Dec** (16 lectures a day) · **P1 by Sun 6 Dec** · MCU2 21 Dec → 24 Jan
→ Date checks now go against the plan page "Embedded Year 2027"

---

## Handoff

- **Done:** GPIO registers section ✅ · AF registers ✅ · clock control ✅ · **MCU1 Part I complete** · driver project created and building
- **Bug of the day:** "No such file or directory" for the device header → include path (fixed)
- **Tomorrow (Fri 4 Dec), 9:30:** Part II → fill `stm32f446xx.h` (memory, bus, peripheral base addresses) → register structs → clock macros
- **P1 by Sun 6 Dec:** header → GPIO driver → button interrupt → debounce → 50-press test
- **Still owed:** GPIO retest (10 questions)
