/*
 * stm32f446xx_gpio_driver.h
 *
 *  Created on: Dec 5, 2026
 *      Author: enoshrajudevisetty
 */

#ifndef INC_STM32F446XX_GPIO_DRIVER_H_
#define INC_STM32F446XX_GPIO_DRIVER_H_

#include "stm32f446xx.h"      /* driver header needs the MCU header */
/*
 * Configuration structure for a GPIO pin
 */
typedef struct
{
    uint8_t GPIO_PinNumber;        /* 0..15                         */
    uint8_t GPIO_PinMode;          /* input/output/AF/analog → MODER  */
    uint8_t GPIO_PinSpeed;         /* low..very high         → OSPEEDR */
    uint8_t GPIO_PinPuPdControl;   /* none/pull-up/pull-down → PUPDR   */
    uint8_t GPIO_PinOPType;        /* push-pull/open-drain   → OTYPER  */
    uint8_t GPIO_PinAltFunMode;    /* AF0..AF15              → AFR[0/1] */
} GPIO_PinConfig_t;

/*
 * Handle structure for a GPIO pin
 */
typedef struct
{
    GPIO_RegDef_t    *pGPIOx;          /* base address of the port (GPIOA, GPIOB…) */
    GPIO_PinConfig_t  GPIO_PinConfig;  /* the pin's settings                        */
} GPIO_Handle_t;


/*
 * APIs supported by this driver
 * (parameters and return types: next lecture)
 */

/* Peripheral clock setup */
void GPIO_PeriClockControl(GPIO_RegDef_t *pGPIOx, uint8_t EnorDi);

/* Init and De-init */
void GPIO_Init(GPIO_Handle_t *pGPIOHandle);
void GPIO_DeInit(GPIO_RegDef_t *pGPIOx);

/* Data read and write */
uint8_t  GPIO_ReadFromInputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber);
uint16_t GPIO_ReadFromInputPort(GPIO_RegDef_t *pGPIOx);
void     GPIO_WriteToOutputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber, uint8_t Value);
void     GPIO_WriteToOutputPort(GPIO_RegDef_t *pGPIOx, uint16_t Value);
void     GPIO_ToggleOutputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber);

/* IRQ configuration and ISR handling */
void GPIO_IRQConfig(uint8_t IRQNumber, uint8_t IRQPriority, uint8_t EnorDi);
void GPIO_IRQHandling(uint8_t PinNumber);


#endif /* INC_STM32F446XX_GPIO_DRIVER_H_ */
