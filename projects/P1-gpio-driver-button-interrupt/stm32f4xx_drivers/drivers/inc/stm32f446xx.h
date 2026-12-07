/*
 * stm32f446xx.h
 *
 *  Created on: Dec 3, 2026
 *      Author: enoshrajudevisetty
 */

#ifndef INC_STM32F446XX_H_
#define INC_STM32F446XX_H_


/*
 * Generic macros (all drivers can use these)
 */
#define ENABLE          1
#define DISABLE         0
#define SET             ENABLE
#define RESET           DISABLE
#define GPIO_PIN_SET    SET
#define GPIO_PIN_RESET  RESET

#include <stdint.h>          /* for uint32_t; without it: lots of errors */

#define __vo volatile  /* short form for volatile */
/*
 * Base addresses of flash and SRAM memories (RM0390 §2.2.2, §3.3)
 */
#define FLASH_BASEADDR      0x08000000U   /* main flash, 512 KB: my program lives here     */
#define SRAM1_BASEADDR      0x20000000U   /* main RAM, 112 KB: variables + stack           */
#define SRAM2_BASEADDR      0x2001C000U   /* extra RAM, 16 KB: starts right after SRAM1    */
#define ROM                 0x1FFF0000U   /* system memory: ST's factory bootloader, 30 KB */
#define SRAM                SRAM1_BASEADDR /* "SRAM" means the main one                    */



/*
 * AHBx and APBx bus peripheral base addresses (RM0390 §2.2.2)
*/
#define PERIPH_BASEADDR         0x40000000U      /* all peripherals start here */
#define APB1PERIPH_BASEADDR     PERIPH_BASEADDR  /* APB1 is the first block: same address */
#define APB2PERIPH_BASEADDR     0x40010000U
#define AHB1PERIPH_BASEADDR     0x40020000U      /* GPIOs + RCC live here                 */
#define AHB2PERIPH_BASEADDR     0x50000000U


/*
 * Base addresses of peripherals on the AHB1 bus (RM0390 §2.2.2)
 * F446 has ports A to H only (no GPIOI)
 */
#define GPIOA_BASEADDR      (AHB1PERIPH_BASEADDR + 0x0000)
#define GPIOB_BASEADDR      (AHB1PERIPH_BASEADDR + 0x0400)
#define GPIOC_BASEADDR      (AHB1PERIPH_BASEADDR + 0x0800)
#define GPIOD_BASEADDR      (AHB1PERIPH_BASEADDR + 0x0C00)
#define GPIOE_BASEADDR      (AHB1PERIPH_BASEADDR + 0x1000)
#define GPIOF_BASEADDR      (AHB1PERIPH_BASEADDR + 0x1400)
#define GPIOG_BASEADDR      (AHB1PERIPH_BASEADDR + 0x1800)
#define GPIOH_BASEADDR      (AHB1PERIPH_BASEADDR + 0x1C00)
#define RCC_BASEADDR        (AHB1PERIPH_BASEADDR + 0x3800)    /* 0x4002_3800 */


/*
 * Base addresses of peripherals on the APB1 bus (RM0390 Table 1)
 */
#define SPI2_BASEADDR       (APB1PERIPH_BASEADDR + 0x3800)
#define SPI3_BASEADDR       (APB1PERIPH_BASEADDR + 0x3C00)
#define USART2_BASEADDR     (APB1PERIPH_BASEADDR + 0x4400)
#define USART3_BASEADDR     (APB1PERIPH_BASEADDR + 0x4800)
#define UART4_BASEADDR      (APB1PERIPH_BASEADDR + 0x4C00)
#define UART5_BASEADDR      (APB1PERIPH_BASEADDR + 0x5000)
#define I2C1_BASEADDR       (APB1PERIPH_BASEADDR + 0x5400)
#define I2C2_BASEADDR       (APB1PERIPH_BASEADDR + 0x5800)
#define I2C3_BASEADDR       (APB1PERIPH_BASEADDR + 0x5C00)

/*
 * Base addresses of peripherals on the APB2 bus (RM0390 Table 1)
 */
#define USART1_BASEADDR     (APB2PERIPH_BASEADDR + 0x1000)
#define USART6_BASEADDR     (APB2PERIPH_BASEADDR + 0x1400)
#define SPI1_BASEADDR       (APB2PERIPH_BASEADDR + 0x3000)
#define SYSCFG_BASEADDR     (APB2PERIPH_BASEADDR + 0x3800)
#define EXTI_BASEADDR       (APB2PERIPH_BASEADDR + 0x3C00)




/*
 * GPIO register definition structure (RM0390 GPIO register map)
 */
typedef struct
{
    __vo uint32_t MODER;     /* GPIO port mode register            offset 0x00 */
    __vo uint32_t OTYPER;    /* GPIO port output type register     offset 0x04 */
    __vo uint32_t OSPEEDR;   /* GPIO port output speed register    offset 0x08 */
    __vo uint32_t PUPDR;     /* GPIO port pull-up/pull-down reg    offset 0x0C */
    __vo uint32_t IDR;       /* GPIO port input data register      offset 0x10 */
    __vo uint32_t ODR;       /* GPIO port output data register     offset 0x14 */
    __vo uint32_t BSRR;      /* GPIO port bit set/reset register   offset 0x18 */
    __vo uint32_t LCKR;      /* GPIO port lock register            offset 0x1C */
    __vo uint32_t AFR[2];    /* AFR[0] = AFRL (pins 0-7), AFR[1] = AFRH (pins 8-15)  0x20/0x24 */
} GPIO_RegDef_t;


/*
 * Peripheral definitions: base addresses typecast to xxx_RegDef_t pointers
 */
#define GPIOA   ((GPIO_RegDef_t*)GPIOA_BASEADDR)
#define GPIOB   ((GPIO_RegDef_t*)GPIOB_BASEADDR)
#define GPIOC   ((GPIO_RegDef_t*)GPIOC_BASEADDR)
#define GPIOD   ((GPIO_RegDef_t*)GPIOD_BASEADDR)
#define GPIOE   ((GPIO_RegDef_t*)GPIOE_BASEADDR)
#define GPIOF   ((GPIO_RegDef_t*)GPIOF_BASEADDR)
#define GPIOG   ((GPIO_RegDef_t*)GPIOG_BASEADDR)
#define GPIOH   ((GPIO_RegDef_t*)GPIOH_BASEADDR)   /* F446 stops at H: no GPIOI */

#define RCC             ((RCC_RegDef_t*)RCC_BASEADDR)

/*
 * RCC register definition structure (RM0390 §6.3.28, F446)
 */
typedef struct
{
    __vo uint32_t CR;            /* clock control                     0x00 */
    __vo uint32_t PLLCFGR;       /* PLL configuration                 0x04 */
    __vo uint32_t CFGR;          /* clock configuration               0x08 */
    __vo uint32_t CIR;           /* clock interrupt                   0x0C */
    __vo uint32_t AHB1RSTR;      /* AHB1 peripheral reset             0x10 */
    __vo uint32_t AHB2RSTR;      /* AHB2 peripheral reset             0x14 */
    __vo uint32_t AHB3RSTR;      /* AHB3 peripheral reset             0x18 */
         uint32_t RESERVED0;     /* reserved                          0x1C */
    __vo uint32_t APB1RSTR;      /* APB1 peripheral reset             0x20 */
    __vo uint32_t APB2RSTR;      /* APB2 peripheral reset             0x24 */
         uint32_t RESERVED1[2];  /* reserved                     0x28-0x2C */
    __vo uint32_t AHB1ENR;       /* AHB1 clock enable  ← GPIO clocks  0x30 */
    __vo uint32_t AHB2ENR;       /* AHB2 clock enable                 0x34 */
    __vo uint32_t AHB3ENR;       /* AHB3 clock enable                 0x38 */
         uint32_t RESERVED2;     /* reserved                          0x3C */
    __vo uint32_t APB1ENR;       /* APB1 clock enable                 0x40 */
    __vo uint32_t APB2ENR;       /* APB2 clock enable  ← SYSCFG clock 0x44 */
         uint32_t RESERVED3[2];  /* reserved                     0x48-0x4C */
    __vo uint32_t AHB1LPENR;     /* AHB1 clock enable in low power    0x50 */
    __vo uint32_t AHB2LPENR;     /* AHB2 low power                    0x54 */
    __vo uint32_t AHB3LPENR;     /* AHB3 low power                    0x58 */
         uint32_t RESERVED4;     /* reserved                          0x5C */
    __vo uint32_t APB1LPENR;     /* APB1 low power                    0x60 */
    __vo uint32_t APB2LPENR;     /* APB2 low power                    0x64 */
         uint32_t RESERVED5[2];  /* reserved                     0x68-0x6C */
    __vo uint32_t BDCR;          /* backup domain control             0x70 */
    __vo uint32_t CSR;           /* clock control & status            0x74 */
         uint32_t RESERVED6[2];  /* reserved                     0x78-0x7C */
    __vo uint32_t SSCGR;         /* spread spectrum clock gen         0x80 */
    __vo uint32_t PLLI2SCFGR;    /* PLLI2S configuration              0x84 */
    __vo uint32_t PLLSAICFGR;    /* PLLSAI configuration  (F446 only) 0x88 */
    __vo uint32_t DCKCFGR;       /* dedicated clocks config (F446)    0x8C */
    __vo uint32_t CKGATENR;      /* clock gating enable  (F446)       0x90 */
    __vo uint32_t DCKCFGR2;      /* dedicated clocks config 2 (F446)  0x94 */
} RCC_RegDef_t;

/*
 * Clock ENABLE macros
 */
/* GPIOx: RCC_AHB1ENR */
#define GPIOA_PCLK_EN()     (RCC->AHB1ENR |= (1 << 0))
#define GPIOB_PCLK_EN()     (RCC->AHB1ENR |= (1 << 1))
#define GPIOC_PCLK_EN()     (RCC->AHB1ENR |= (1 << 2))
#define GPIOD_PCLK_EN()     (RCC->AHB1ENR |= (1 << 3))
#define GPIOE_PCLK_EN()     (RCC->AHB1ENR |= (1 << 4))
#define GPIOF_PCLK_EN()     (RCC->AHB1ENR |= (1 << 5))
#define GPIOG_PCLK_EN()     (RCC->AHB1ENR |= (1 << 6))
#define GPIOH_PCLK_EN()     (RCC->AHB1ENR |= (1 << 7))

/*
 * Clock DISABLE macros for GPIOx
 */
#define GPIOA_PCLK_DI()     (RCC->AHB1ENR &= ~(1 << 0))
#define GPIOB_PCLK_DI()     (RCC->AHB1ENR &= ~(1 << 1))
#define GPIOC_PCLK_DI()     (RCC->AHB1ENR &= ~(1 << 2))
#define GPIOD_PCLK_DI()     (RCC->AHB1ENR &= ~(1 << 3))
#define GPIOE_PCLK_DI()     (RCC->AHB1ENR &= ~(1 << 4))
#define GPIOF_PCLK_DI()     (RCC->AHB1ENR &= ~(1 << 5))
#define GPIOG_PCLK_DI()     (RCC->AHB1ENR &= ~(1 << 6))
#define GPIOH_PCLK_DI()     (RCC->AHB1ENR &= ~(1 << 7))


/*
 * Macros to reset GPIOx peripherals (RCC_AHB1RSTR: set, then clear)
 */
#define GPIOA_REG_RESET()   do{ (RCC->AHB1RSTR |= (1U << 0)); (RCC->AHB1RSTR &= ~(1U << 0)); }while(0)
#define GPIOB_REG_RESET()   do{ (RCC->AHB1RSTR |= (1U << 1)); (RCC->AHB1RSTR &= ~(1U << 1)); }while(0)
#define GPIOC_REG_RESET()   do{ (RCC->AHB1RSTR |= (1U << 2)); (RCC->AHB1RSTR &= ~(1U << 2)); }while(0)
#define GPIOD_REG_RESET()   do{ (RCC->AHB1RSTR |= (1U << 3)); (RCC->AHB1RSTR &= ~(1U << 3)); }while(0)
#define GPIOE_REG_RESET()   do{ (RCC->AHB1RSTR |= (1U << 4)); (RCC->AHB1RSTR &= ~(1U << 4)); }while(0)
#define GPIOF_REG_RESET()   do{ (RCC->AHB1RSTR |= (1U << 5)); (RCC->AHB1RSTR &= ~(1U << 5)); }while(0)
#define GPIOG_REG_RESET()   do{ (RCC->AHB1RSTR |= (1U << 6)); (RCC->AHB1RSTR &= ~(1U << 6)); }while(0)
#define GPIOH_REG_RESET()   do{ (RCC->AHB1RSTR |= (1U << 7)); (RCC->AHB1RSTR &= ~(1U << 7)); }while(0)

/* I2Cx: RCC_APB1ENR */
#define I2C1_PCLK_EN()      (RCC->APB1ENR |= (1 << 21))
#define I2C2_PCLK_EN()      (RCC->APB1ENR |= (1 << 22))
#define I2C3_PCLK_EN()      (RCC->APB1ENR |= (1 << 23))

/* SPIx */
#define SPI1_PCLK_EN()      (RCC->APB2ENR |= (1 << 12))
#define SPI2_PCLK_EN()      (RCC->APB1ENR |= (1 << 14))
#define SPI3_PCLK_EN()      (RCC->APB1ENR |= (1 << 15))

/* USARTx / UARTx */
#define USART1_PCLK_EN()    (RCC->APB2ENR |= (1 << 4))
#define USART2_PCLK_EN()    (RCC->APB1ENR |= (1 << 17))
#define USART3_PCLK_EN()    (RCC->APB1ENR |= (1 << 18))
#define UART4_PCLK_EN()     (RCC->APB1ENR |= (1 << 19))
#define UART5_PCLK_EN()     (RCC->APB1ENR |= (1 << 20))
#define USART6_PCLK_EN()    (RCC->APB2ENR |= (1 << 5))

/* SYSCFG: RCC_APB2ENR */
#define SYSCFG_PCLK_EN()    (RCC->APB2ENR |= (1 << 14))


#endif /* INC_STM32F446XX_H_ */
