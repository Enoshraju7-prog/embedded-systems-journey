# Topic index

Every topic I've learned → the concept page section → the day I learned it.
Concept pages hold the full explanation; day logs show what I did that day.

## [My board, the documents, and how to study embedded](concepts/00-board-docs-and-method/README.md)

| Topic | Learned on |
|---|---|
| [Documents for my board](concepts/00-board-docs-and-method/README.md#documents-for-my-board) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [Reference docs: online and official](concepts/00-board-docs-and-method/README.md#reference-docs-online-and-official) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [Datasheet vs reference manual](concepts/00-board-docs-and-method/README.md#datasheet-vs-reference-manual) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [PA8 is a name, not a pin number](concepts/00-board-docs-and-method/README.md#pa8-is-a-name-not-a-pin-number) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [Study method: why MCUs feel hard](concepts/00-board-docs-and-method/README.md#study-method-why-mcus-feel-hard) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [Video: what a HAL really is](concepts/00-board-docs-and-method/README.md#video-what-a-hal-really-is) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |

## [MCU bus interfaces and the bus matrix](concepts/01-bus-interfaces/README.md)

| Topic | Learned on |
|---|---|
| [The three CPU buses: I-Code, D-Code, S-Bus](concepts/01-bus-interfaces/README.md#the-three-cpu-buses-i-code-d-code-s-bus) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [The address decides the bus](concepts/01-bus-interfaces/README.md#the-address-decides-the-bus) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [F446 memory map: the addresses that matter](concepts/01-bus-interfaces/README.md#f446-memory-map-the-addresses-that-matter) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [AHB vs APB: highway and city roads](concepts/01-bus-interfaces/README.md#ahb-vs-apb-highway-and-city-roads) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [Why the bus matters in my code](concepts/01-bus-interfaces/README.md#why-the-bus-matters-in-my-code) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [Instructions from SRAM over I-Code? (memory remap)](concepts/01-bus-interfaces/README.md#instructions-from-sram-over-i-code-memory-remap) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [Bus matrix: masters, slaves, traffic lights](concepts/01-bus-interfaces/README.md#bus-matrix-masters-slaves-traffic-lights) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [Reading the bus-matrix figure (the dots)](concepts/01-bus-interfaces/README.md#reading-the-bus-matrix-figure-the-dots) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [I-Bus vs I-Code, D-Bus vs D-Code](concepts/01-bus-interfaces/README.md#i-bus-vs-i-code-d-bus-vs-d-code) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [Bus width: 32 bits](concepts/01-bus-interfaces/README.md#bus-width-32-bits) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [FastBit quiz: all 15 questions](concepts/01-bus-interfaces/README.md#fastbit-quiz-all-15-questions) | [2026-11-02](days/2026-11-02_bus-interfaces-bus-matrix/README.md) |
| [Read it in RM0390](concepts/01-bus-interfaces/README.md#read-it-in-rm0390) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |

## [MCU clocks: HSI, HSE, PLL, the clock tree and MCO](concepts/02-clocks/README.md)

| Topic | Learned on |
|---|---|
| [What a clock is and why the MCU needs one](concepts/02-clocks/README.md#what-a-clock-is-and-why-the-mcu-needs-one) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [The three main clock sources: HSI, HSE, PLL](concepts/02-clocks/README.md#the-three-main-clock-sources-hsi-hse-pll) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [Slow clocks: LSE and LSI](concepts/02-clocks/README.md#slow-clocks-lse-and-lsi) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [Nucleo HSE: where the 8 MHz really comes from](concepts/02-clocks/README.md#nucleo-hse-where-the-8-mhz-really-comes-from) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [8 MHz vs 32.768 kHz: two different jobs](concepts/02-clocks/README.md#8-mhz-vs-32768-khz-two-different-jobs) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [The clock tree after reset](concepts/02-clocks/README.md#the-clock-tree-after-reset) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [PLL example: boosting 16 MHz to 100 MHz](concepts/02-clocks/README.md#pll-example-boosting-16-mhz-to-100-mhz) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [Bus prescalers and the timer x2 rule](concepts/02-clocks/README.md#bus-prescalers-and-the-timer-x2-rule) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [Exercise 2: send HSI out on PA8 with MCO1](concepts/02-clocks/README.md#exercise-2-send-hsi-out-on-pa8-with-mco1) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [The MCO1PRE trap: 0xx means no division](concepts/02-clocks/README.md#the-mco1pre-trap-0xx-means-no-division) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [HSE on the Nucleo: the bypass trap](concepts/02-clocks/README.md#hse-on-the-nucleo-the-bypass-trap) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [Read it in RM0390](concepts/02-clocks/README.md#read-it-in-rm0390) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |

## [Logic analyzer, sample rate and aliasing](concepts/03-logic-analyzer/README.md)

| Topic | Learned on |
|---|---|
| [Logic analyzer: what it is](concepts/03-logic-analyzer/README.md#logic-analyzer-what-it-is) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [Logic analyzer vs oscilloscope](concepts/03-logic-analyzer/README.md#logic-analyzer-vs-oscilloscope) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [Sample rate: the 24 MHz trap](concepts/03-logic-analyzer/README.md#sample-rate-the-24-mhz-trap) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [Aliasing: why 16 MHz looked like 8 MHz](concepts/03-logic-analyzer/README.md#aliasing-why-16-mhz-looked-like-8-mhz) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [PulseView setup for my analyzer](concepts/03-logic-analyzer/README.md#pulseview-setup-for-my-analyzer) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |

## [Register programming: the pattern, the names, my first code](concepts/04-register-programming/README.md)

| Topic | Learned on |
|---|---|
| [The 5-question pattern for any peripheral](concepts/04-register-programming/README.md#the-5-question-pattern-for-any-peripheral) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [Names decoded: RCC, RCC_CFGR, MCO1](concepts/04-register-programming/README.md#names-decoded-rcc-rcc_cfgr-mco1) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [How do I know which registers to set?](concepts/04-register-programming/README.md#how-do-i-know-which-registers-to-set) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [Exercise 1: clock first, then registers (ADC)](concepts/04-register-programming/README.md#exercise-1-clock-first-then-registers-adc) | [2026-11-09](days/2026-11-09_clocks-hsi-hse-pll/README.md) |
| [My code: HSI out on PA8](concepts/04-register-programming/README.md#my-code-hsi-out-on-pa8) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [Proof in the debugger (SFR view)](concepts/04-register-programming/README.md#proof-in-the-debugger-sfr-view) | [2026-11-10](days/2026-11-10_logic-analyzer-hsi-mco-code/README.md) |
| [Read it in RM0390](concepts/04-register-programming/README.md#read-it-in-rm0390) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |

## [Interrupts: vector table, NVIC, EXTI, SYSCFG](concepts/05-interrupts/README.md)

| Topic | Learned on |
|---|---|
| [Interrupt vs polling: why interrupts exist](concepts/05-interrupts/README.md#interrupt-vs-polling-why-interrupts-exist) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [Exception vs interrupt](concepts/05-interrupts/README.md#exception-vs-interrupt) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [The vector table](concepts/05-interrupts/README.md#the-vector-table) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [Finding any IRQ's slot: 0x40 + 4n](concepts/05-interrupts/README.md#finding-any-irqs-slot-0x40--4n) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [Who decides what: ARM vs ST](concepts/05-interrupts/README.md#who-decides-what-arm-vs-st) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [Startup file, weak handlers and the +1 Thumb bit](concepts/05-interrupts/README.md#startup-file-weak-handlers-and-the-1-thumb-bit) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [NVIC: ARM's interrupt manager](concepts/05-interrupts/README.md#nvic-arms-interrupt-manager) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [EXTI: ST's gatekeeper and its 23 lines](concepts/05-interrupts/README.md#exti-sts-gatekeeper-and-its-23-lines) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [Inside one EXTI line: edge, OR, AND, pending](concepts/05-interrupts/README.md#inside-one-exti-line-edge-or-and-pending) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [How GPIO pins reach EXTI: the SYSCFG mux](concepts/05-interrupts/README.md#how-gpio-pins-reach-exti-the-syscfg-mux) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [SYSCFG and EXTI as a team: the selector switch and the watchman](concepts/05-interrupts/README.md#syscfg-and-exti-as-a-team-the-selector-switch-and-the-watchman) | [2026-12-04](days/2026-12-04_device-header-base-addresses/README.md) |
| [EXTI registers on the F446](concepts/05-interrupts/README.md#exti-registers-on-the-f446) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [Write 1 to clear: how the pending bit works](concepts/05-interrupts/README.md#write-1-to-clear-how-the-pending-bit-works) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [P1 setup checklist](concepts/05-interrupts/README.md#p1-setup-checklist) | [2026-12-01](days/2026-12-01_vector-table-nvic-exti/README.md) |
| [Read it in RM0390](concepts/05-interrupts/README.md#read-it-in-rm0390) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |

## [The `volatile` keyword](concepts/06-volatile/README.md)

| Topic | Learned on |
|---|---|
| [Volatile: stop the compiler from guessing](concepts/06-volatile/README.md#volatile-stop-the-compiler-from-guessing) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [The instructor's proof in the disassembly](concepts/06-volatile/README.md#the-instructors-proof-in-the-disassembly) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [When to use volatile: the 3 cases](concepts/06-volatile/README.md#when-to-use-volatile-the-3-cases) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Where the word goes in a pointer](concepts/06-volatile/README.md#where-the-word-goes-in-a-pointer) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [What volatile does NOT do](concepts/06-volatile/README.md#what-volatile-does-not-do) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Why my HSI code worked without it](concepts/06-volatile/README.md#why-my-hsi-code-worked-without-it) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |

## [GPIO: what's inside a pin, its modes, and its registers](concepts/07-gpio/README.md)

| Topic | Learned on |
|---|---|
| [What makes a pin "general purpose"](concepts/07-gpio/README.md#what-makes-a-pin-general-purpose) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Behind the scene: buffers and two transistors](concepts/07-gpio/README.md#behind-the-scene-buffers-and-two-transistors) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Input floating (high-Z): noise and leakage](concepts/07-gpio/README.md#input-floating-high-z-noise-and-leakage) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Pull-up and pull-down resistors](concepts/07-gpio/README.md#pull-up-and-pull-down-resistors) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Push-pull output](concepts/07-gpio/README.md#push-pull-output) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Open-drain output](concepts/07-gpio/README.md#open-drain-output) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Push-pull or open-drain: which one when](concepts/07-gpio/README.md#push-pull-or-open-drain-which-one-when) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [The real pin structure in the reference manual](concepts/07-gpio/README.md#the-real-pin-structure-in-the-reference-manual) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Input mode inside the chip](concepts/07-gpio/README.md#input-mode-inside-the-chip) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Output mode: the input stage stays on](concepts/07-gpio/README.md#output-mode-the-input-stage-stays-on) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Alternate function mode](concepts/07-gpio/README.md#alternate-function-mode) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Analog mode and unused pins](concepts/07-gpio/README.md#analog-mode-and-unused-pins) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [GPIO programming structure: one register set per port](concepts/07-gpio/README.md#gpio-programming-structure-one-register-set-per-port) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [Ports and pins on my F446 Nucleo](concepts/07-gpio/README.md#ports-and-pins-on-my-f446-nucleo) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [What a port is (and how a function finds a pin)](concepts/07-gpio/README.md#what-a-port-is-and-how-a-function-finds-a-pin) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [MODER: the mode register](concepts/07-gpio/README.md#moder-the-mode-register) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [OTYPER: the output type register](concepts/07-gpio/README.md#otyper-the-output-type-register) | [2026-12-02](days/2026-12-02_volatile-gpio-must-know/README.md) |
| [OSPEEDR: output speed (slew rate)](concepts/07-gpio/README.md#ospeedr-output-speed-slew-rate) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [Reading the speed table in the datasheet](concepts/07-gpio/README.md#reading-the-speed-table-in-the-datasheet) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [Port bit configuration table: which bits matter in each mode](concepts/07-gpio/README.md#port-bit-configuration-table-which-bits-matter-in-each-mode) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [PUPDR: the pull-up/pull-down register](concepts/07-gpio/README.md#pupdr-the-pull-uppull-down-register) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [IDR: reading the pins](concepts/07-gpio/README.md#idr-reading-the-pins) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [ODR and BSRR: writing the pins](concepts/07-gpio/README.md#odr-and-bsrr-writing-the-pins) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [The 8 GPIO configurations](concepts/07-gpio/README.md#the-8-gpio-configurations) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [Alternate function mapping: the datasheet table](concepts/07-gpio/README.md#alternate-function-mapping-the-datasheet-table) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [AFRL and AFRH: selecting the AF number](concepts/07-gpio/README.md#afrl-and-afrh-selecting-the-af-number) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [Peripheral clock control: RCC_AHB1ENR](concepts/07-gpio/README.md#peripheral-clock-control-rcc_ahb1enr) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [Read it in RM0390](concepts/07-gpio/README.md#read-it-in-rm0390) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |

## [Driver development: device header, register structs, GPIO driver](concepts/08-driver-development/README.md)

| Topic | Learned on |
|---|---|
| [The 3 layers: application, driver, hardware](concepts/08-driver-development/README.md#the-3-layers-application-driver-hardware) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [Build order: header first, then one peripheral at a time](concepts/08-driver-development/README.md#build-order-header-first-then-one-peripheral-at-a-time) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [What goes in the device header](concepts/08-driver-development/README.md#what-goes-in-the-device-header) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [F446 addresses for my header (verified)](concepts/08-driver-development/README.md#f446-addresses-for-my-header-verified) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [Creating the project in STM32CubeIDE](concepts/08-driver-development/README.md#creating-the-project-in-stm32cubeide) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [No such file or directory: the include path](concepts/08-driver-development/README.md#no-such-file-or-directory-the-include-path) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [System Workbench videos, CubeIDE screen](concepts/08-driver-development/README.md#system-workbench-videos-cubeide-screen) | [2026-12-03](days/2026-12-03_gpio-registers-driver-start/README.md) |
| [Memory base addresses: flash, SRAM, ROM](concepts/08-driver-development/README.md#memory-base-addresses-flash-sram-rom) | [2026-12-04](days/2026-12-04_device-header-base-addresses/README.md) |
| [Flash vs SRAM vs ROM, in plain words](concepts/08-driver-development/README.md#flash-vs-sram-vs-rom-in-plain-words) | [2026-12-04](days/2026-12-04_device-header-base-addresses/README.md) |
| [Hex for addresses: the KB → hex method](concepts/08-driver-development/README.md#hex-for-addresses-the-kb--hex-method) | [2026-12-04](days/2026-12-04_device-header-base-addresses/README.md) |
| [Bus domain base addresses](concepts/08-driver-development/README.md#bus-domain-base-addresses) | [2026-12-04](days/2026-12-04_device-header-base-addresses/README.md) |
| [Peripheral base addresses: AHB1, APB1, APB2](concepts/08-driver-development/README.md#peripheral-base-addresses-ahb1-apb1-apb2) | [2026-12-04](days/2026-12-04_device-header-base-addresses/README.md) |
| [USART vs UART, and naming rules for macros](concepts/08-driver-development/README.md#usart-vs-uart-and-naming-rules-for-macros) | [2026-12-04](days/2026-12-04_device-header-base-addresses/README.md) |
| [Register addresses: base + offset](concepts/08-driver-development/README.md#register-addresses-base--offset) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [Register definition structs: the stencil](concepts/08-driver-development/README.md#register-definition-structs-the-stencil) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [Peripheral definitions: from number to pointer](concepts/08-driver-development/README.md#peripheral-definitions-from-number-to-pointer) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [The RCC struct and the reserved-gap trap](concepts/08-driver-development/README.md#the-rcc-struct-and-the-reserved-gap-trap) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [RSTR, ENR, LPENR: same bits, three jobs](concepts/08-driver-development/README.md#rstr-enr-lpenr-same-bits-three-jobs) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [Clock enable and disable macros](concepts/08-driver-development/README.md#clock-enable-and-disable-macros) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [Defining is not running](concepts/08-driver-development/README.md#defining-is-not-running) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [The header so far, and the build check](concepts/08-driver-development/README.md#the-header-so-far-and-the-build-check) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [Driver files and who includes whom](concepts/08-driver-development/README.md#driver-files-and-who-includes-whom) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [Handle and configuration structs: WHERE + WHAT](concepts/08-driver-development/README.md#handle-and-configuration-structs-where--what) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [The driver's API menu: 10 functions](concepts/08-driver-development/README.md#the-drivers-api-menu-10-functions) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [Driver source skeleton with doc comments](concepts/08-driver-development/README.md#driver-source-skeleton-with-doc-comments) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [The big picture: how main.c reaches the LED](concepts/08-driver-development/README.md#the-big-picture-how-mainc-reaches-the-led) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
| [GPIO_PeriClockControl: the first real body](concepts/08-driver-development/README.md#gpio_periclockcontrol-the-first-real-body) | [2026-12-06](days/2026-12-06_gpio-periclock-config-macros/README.md) |
| [Config macros: named values for the form](concepts/08-driver-development/README.md#config-macros-named-values-for-the-form) | [2026-12-06](days/2026-12-06_gpio-periclock-config-macros/README.md) |
| [GPIO_Init: where a pin lives inside a register](concepts/08-driver-development/README.md#gpio_init-where-a-pin-lives-inside-a-register) | [2026-12-06](days/2026-12-06_gpio-periclock-config-macros/README.md) |
| [GPIO_Init: clear, then set (never plain =)](concepts/08-driver-development/README.md#gpio_init-clear-then-set-never-plain-) | [2026-12-07](days/2026-12-07_gpio-init-af-deinit/README.md) |
| [GPIO_Init: the alternate function block](concepts/08-driver-development/README.md#gpio_init-the-alternate-function-block) | [2026-12-07](days/2026-12-07_gpio-init-af-deinit/README.md) |
| [How to write a member path without help](concepts/08-driver-development/README.md#how-to-write-a-member-path-without-help) | [2026-12-07](days/2026-12-07_gpio-init-af-deinit/README.md) |
| [GPIO_DeInit and the do-while(0) macro](concepts/08-driver-development/README.md#gpio_deinit-and-the-do-while0-macro) | [2026-12-07](days/2026-12-07_gpio-init-af-deinit/README.md) |
| [GPIO_Init in full (5 Dec–7 Dec)](concepts/08-driver-development/README.md#gpio_init-in-full-5-dec7-dec) | [2026-12-07](days/2026-12-07_gpio-init-af-deinit/README.md) |
| [Practice blanks: where I struggled](concepts/08-driver-development/README.md#practice-blanks-where-i-struggled) | [2026-12-07](days/2026-12-07_gpio-init-af-deinit/README.md) |
| [Read it in RM0390](concepts/08-driver-development/README.md#read-it-in-rm0390) | [2026-12-05](days/2026-12-05_register-structs-gpio-driver-apis/README.md) |
