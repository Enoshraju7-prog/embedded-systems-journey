# 2026-12-05 · Register structs, clock macros and the GPIO driver's API menu

**Board:** NUCLEO-F446RE (STM32F446RET6)  
**Course:** FastBit MCU1 Part II → register addresses · peripheral register definition structures · peripheral definitions · RCC struct · clock enable/disable macros · build check · GPIO driver files · handle and configuration structures · driver APIs, parameters and return types · API documentation  
**Docs used:** RM0390 §6.3 (RCC registers and map §6.3.28) · §7.4.11 (GPIO register map) · Table 1 (memory map) · PM0214 (CPACR, for the FPU warning)  
**Time:** 1:39 pm – 6:30 pm  
**Code:** [stm32f4xx_drivers project](../../projects/P1-gpio-driver-button-interrupt/README.md) (pushed tonight, copied from my CubeIDE workspace)

> **Day log.** The full explanations live in the concept pages; this page is what I did today, in order, with links.

---

## What I studied

**[Driver development](../../concepts/08-driver-development/README.md): `stm32f446xx.h`, part 2**
→ [Register addresses: base + offset](../../concepts/08-driver-development/README.md#register-addresses-base--offset)
→ [Register definition structs: the stencil](../../concepts/08-driver-development/README.md#register-definition-structs-the-stencil)
→ [Peripheral definitions: from number to pointer](../../concepts/08-driver-development/README.md#peripheral-definitions-from-number-to-pointer)
→ [The RCC struct and the reserved-gap trap](../../concepts/08-driver-development/README.md#the-rcc-struct-and-the-reserved-gap-trap)
→ [RSTR, ENR, LPENR: same bits, three jobs](../../concepts/08-driver-development/README.md#rstr-enr-lpenr-same-bits-three-jobs)
→ [Clock enable and disable macros](../../concepts/08-driver-development/README.md#clock-enable-and-disable-macros)
→ [Defining is not running](../../concepts/08-driver-development/README.md#defining-is-not-running)
→ [The header so far, and the build check](../../concepts/08-driver-development/README.md#the-header-so-far-and-the-build-check): **0 errors** ✅

**[Driver development](../../concepts/08-driver-development/README.md): the GPIO driver**
→ [Driver files and who includes whom](../../concepts/08-driver-development/README.md#driver-files-and-who-includes-whom)
→ [Handle and configuration structs: WHERE + WHAT](../../concepts/08-driver-development/README.md#handle-and-configuration-structs-where--what)
→ [The driver's API menu: 10 functions](../../concepts/08-driver-development/README.md#the-drivers-api-menu-10-functions)
→ [Driver source skeleton with doc comments](../../concepts/08-driver-development/README.md#driver-source-skeleton-with-doc-comments)
→ [The big picture: how main.c reaches the LED](../../concepts/08-driver-development/README.md#the-big-picture-how-mainc-reaches-the-led)

**[GPIO](../../concepts/07-gpio/README.md): revisited**
→ [What a port is (and how a function finds a pin)](../../concepts/07-gpio/README.md#what-a-port-is-and-how-a-function-finds-a-pin)

**Diagrams made (11):** [address chain](../../concepts/08-driver-development/diagrams/address-chain.svg) · [struct stencil](../../concepts/08-driver-development/diagrams/struct-stencil.svg) · [reserved-gap trap](../../concepts/08-driver-development/diagrams/reserved-gap-trap.svg) · [RCC register trio](../../concepts/08-driver-development/diagrams/rcc-register-trio.svg) · [RCC enable bits](../../concepts/08-driver-development/diagrams/rcc-enr-bits.svg) · [set / clear bits](../../concepts/08-driver-development/diagrams/set-clear-bits.svg) · [header so far](../../concepts/08-driver-development/diagrams/header-recap.svg) · [handle map](../../concepts/08-driver-development/diagrams/handle-config-map.svg) · [API map](../../concepts/08-driver-development/diagrams/gpio-api-map.svg) · [big picture](../../concepts/08-driver-development/diagrams/driver-big-picture.svg) · [port and pins](../../concepts/07-gpio/diagrams/port-and-pins.svg)

---

## Verified today

→ F446 RCC register map: every offset and reserved hole, up to DCKCFGR2 at `0x94` (RM0390 §6.3.28)
→ Clock bits: APB1ENR SPI2 14 · SPI3 15 · USART2 17 · USART3 18 · UART4 19 · UART5 20 · I2C1–3 21–23 · APB2ENR USART1 4 · USART6 5 · SPI1 12 · SYSCFG 14 (§6.3.13, §6.3.14)
→ My header's struct offsets, checked with compile-time `offsetof` asserts: GPIO ODR `0x14`, AFR `0x20` · RCC AHB1RSTR `0x10`, AHB1ENR `0x30`, APB1ENR `0x40`, APB2ENR `0x44`, BDCR `0x70`, DCKCFGR2 `0x94` ✅
→ My driver files compile cleanly (only "unused parameter" warnings from the empty bodies)

---

## Doubts I asked today

1. "Why `(GPIO_RegDef_t*)` and not `(GPIO_RegDef_t)`?" → [number to pointer](../../concepts/08-driver-development/README.md#peripheral-definitions-from-number-to-pointer)
2. "Why AND with NOT to clear a bit?" → [set vs clear](../../concepts/08-driver-development/README.md#clock-enable-and-disable-macros)
3. "Step back: RCC, GPIOA, I2C/SPI/USART… show it as a table or picture" → [the header so far](../../concepts/08-driver-development/README.md#the-header-so-far-and-the-build-check) + RCC bit-map diagram
4. "Just by defining, they won't run? We need to call in main?" → [defining is not running](../../concepts/08-driver-development/README.md#defining-is-not-running)
5. "So many APB1ENR bits, how to choose?" → [the choosing chain](../../concepts/08-driver-development/README.md#clock-enable-and-disable-macros)
6. "Why are there several 'RCC APB1 peripheral …' sections, aren't they the same?" → [RSTR / ENR / LPENR](../../concepts/08-driver-development/README.md#rstr-enr-lpenr-same-bits-three-jobs)
7. "FPU warning?" → [build check](../../concepts/08-driver-development/README.md#the-header-so-far-and-the-build-check)
8. "Too fast, explain the handle struct easily" → [WHERE + WHAT](../../concepts/08-driver-development/README.md#handle-and-configuration-structs-where--what)
9. "Lost in typedef structs: big picture?" → [the big picture](../../concepts/08-driver-development/README.md#the-big-picture-how-mainc-reaches-the-led)
10. "Why `*` on `pGPIOx` but not on `GPIO_PinConfig`?" → [WHERE + WHAT](../../concepts/08-driver-development/README.md#handle-and-configuration-structs-where--what)
11. "What is a port, with an example?" → [what a port is](../../concepts/07-gpio/README.md#what-a-port-is-and-how-a-function-finds-a-pin)

---

## Corrections

→ I said the instructor's F407 RCC struct ends at `PLLI2SCFGR`; his screen showed it lists the last four registers too. My F446 struct follows RM0390 either way
→ Caption slips: "MODAR" = MODER · "type consted" = typecast · "one HB clock" = AHB clock

---

## Bug of the day (found while pushing)

→ My CubeIDE project's **Release** configuration has neither the `drivers/inc` include path nor the `drivers` source folder. Debug builds fine; Release would fail with "No such file or directory". Fix: Properties → Configuration = **[All configurations]** → add both ([common mistakes](../../concepts/08-driver-development/README.md#common-mistakes))

---

## Plan update

→ **P1 moved: Sun 6 Dec → Wed 9 Dec** (buffer Sat 12 Dec). Sun 6 – Tue 8 mornings: driver bodies, LED/button exercises and the GPIO interrupt lectures. Wed 9 evening block: build P1 on the board, debounce, 50-press test, demo video

---

## Handoff

- **Done:** `stm32f446xx.h` (addresses, GPIO + RCC structs, peripheral definitions, clock EN macros, generic macros) ✅ · GPIO driver `.h` (handle, config, 10 prototypes) ✅ · driver `.c` skeleton with doc blocks ✅ · build 0 errors ✅
- **To add in my file:** the clock **DI** (disable) macros
- **Next:** the function bodies, starting with `GPIO_PeriClockControl` and `GPIO_Init`
- **Still owed:** GPIO retest (10 questions)
