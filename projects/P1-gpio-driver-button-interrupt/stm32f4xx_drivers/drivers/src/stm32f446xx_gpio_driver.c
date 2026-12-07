/*
 * stm32f446xx_gpio_driver.c
 *
 *  Created on: Dec 5, 2026
 *      Author: enoshrajudevisetty
 */

 /* driver .c always includes its own .h */
#include "stm32f446xx_gpio_driver.h"

/*********************************************************************
 * @fn          GPIO_PeriClockControl
 * @brief       Enables or disables the peripheral clock for a GPIO port
 * @param[in]   pGPIOx : base address of the GPIO port (GPIOA, GPIOB …)
 * @param[in]   EnorDi : ENABLE or DISABLE macro
 * @return      none
 * @Note        none
 *********************************************************************/
void GPIO_PeriClockControl(GPIO_RegDef_t *pGPIOx, uint8_t EnorDi)
{
    if (EnorDi == ENABLE)
    {
        if      (pGPIOx == GPIOA) { GPIOA_PCLK_EN(); }
        else if (pGPIOx == GPIOB) { GPIOB_PCLK_EN(); }
        else if (pGPIOx == GPIOC) { GPIOC_PCLK_EN(); }
        else if (pGPIOx == GPIOD) { GPIOD_PCLK_EN(); }
        else if (pGPIOx == GPIOE) { GPIOE_PCLK_EN(); }
        else if (pGPIOx == GPIOF) { GPIOF_PCLK_EN(); }
        else if (pGPIOx == GPIOG) { GPIOG_PCLK_EN(); }
        else if (pGPIOx == GPIOH) { GPIOH_PCLK_EN(); }   /* F446 stops at H */
    }
    else
    {
        if      (pGPIOx == GPIOA) { GPIOA_PCLK_DI(); }
        else if (pGPIOx == GPIOB) { GPIOB_PCLK_DI(); }
        else if (pGPIOx == GPIOC) { GPIOC_PCLK_DI(); }
        else if (pGPIOx == GPIOD) { GPIOD_PCLK_DI(); }
        else if (pGPIOx == GPIOE) { GPIOE_PCLK_DI(); }
        else if (pGPIOx == GPIOF) { GPIOF_PCLK_DI(); }
        else if (pGPIOx == GPIOG) { GPIOG_PCLK_DI(); }
        else if (pGPIOx == GPIOH) { GPIOH_PCLK_DI(); }
    }
}
/*********************************************************************
 * @fn          GPIO_Init
 * @brief       Sets up one pin from the settings in the handle
 * @param[in]   pGPIOHandle : address of a filled GPIO_Handle_t
 * @return      none
 * @Note        enable the port clock first
 *********************************************************************/
void GPIO_Init(GPIO_Handle_t *pGPIOHandle)
{
    uint32_t temp = 0;
    uint8_t  pin  = pGPIOHandle->GPIO_PinConfig.GPIO_PinNumber;

    /* 1. Mode */
    if (pGPIOHandle->GPIO_PinConfig.GPIO_PinMode <= GPIO_MODE_ANALOG)
    {
        /* non-interrupt modes: input, output, AF, analog */
        temp = pGPIOHandle->GPIO_PinConfig.GPIO_PinMode << (2 * pin);
        pGPIOHandle->pGPIOx->MODER &= ~(3U << (2 * pin));   /* empty pin's 2 bits */
        pGPIOHandle->pGPIOx->MODER |= temp;                 /* put new value in   */
    }
    else
    {
        /* interrupt modes: later (EXTI) */
    }

    /* 2. Speed */
    temp = pGPIOHandle->GPIO_PinConfig.GPIO_PinSpeed << (2 * pin);
    pGPIOHandle->pGPIOx->OSPEEDR &= ~(3U << (2 * pin));
    pGPIOHandle->pGPIOx->OSPEEDR |= temp;

    /* 3. Pull-up / pull-down */
    temp = pGPIOHandle->GPIO_PinConfig.GPIO_PinPuPdControl << (2 * pin);
    pGPIOHandle->pGPIOx->PUPDR &= ~(3U << (2 * pin));
    pGPIOHandle->pGPIOx->PUPDR |= temp;

    /* 4. Output type (1 bit per pin, so no × 2) */
    temp = pGPIOHandle->GPIO_PinConfig.GPIO_PinOPType << pin;
    pGPIOHandle->pGPIOx->OTYPER &= ~(1U << pin);
    pGPIOHandle->pGPIOx->OTYPER |= temp;

    /* 5. Alternate function: only if mode == GPIO_MODE_ALTFN (next lecture) */
    /* 5. Alternate function (only in AF mode, 4 bits per pin) */
    if (pGPIOHandle->GPIO_PinConfig.GPIO_PinMode == GPIO_MODE_ALTFN)
    {
        uint8_t temp1 = pin / 8;   /* 0 → AFR[0] (AFRL), 1 → AFR[1] (AFRH) */
        uint8_t temp2 = pin % 8;   /* slot inside that register            */
        pGPIOHandle->pGPIOx->AFR[temp1] &= ~(15U << (4 * temp2));
        pGPIOHandle->pGPIOx->AFR[temp1] |= (pGPIOHandle->GPIO_PinConfig.GPIO_PinAltFunMode << (4 * temp2));
    }
}

/*********************************************************************
 * @fn          GPIO_DeInit
 * @brief       Resets all registers of a port to reset values (RCC_AHB1RSTR)
 * @param[in]   pGPIOx : base address of the GPIO port
 * @return      none
 * @Note        none
 *********************************************************************/
void GPIO_DeInit(GPIO_RegDef_t *pGPIOx)
{
    if      (pGPIOx == GPIOA) { GPIOA_REG_RESET(); }
    else if (pGPIOx == GPIOB) { GPIOB_REG_RESET(); }
    else if (pGPIOx == GPIOC) { GPIOC_REG_RESET(); }
    else if (pGPIOx == GPIOD) { GPIOD_REG_RESET(); }
    else if (pGPIOx == GPIOE) { GPIOE_REG_RESET(); }
    else if (pGPIOx == GPIOF) { GPIOF_REG_RESET(); }
    else if (pGPIOx == GPIOG) { GPIOG_REG_RESET(); }
    else if (pGPIOx == GPIOH) { GPIOH_REG_RESET(); }   /* F446 stops at H */
}

/*********************************************************************
 * @fn          GPIO_ReadFromInputPin
 * @brief       Reads one input pin
 * @param[in]   pGPIOx    : base address of the GPIO port
 * @param[in]   PinNumber : 0..15
 * @return      0 or 1
 * @Note        none
 *********************************************************************/
uint8_t GPIO_ReadFromInputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber)
{
    return 0;   /* placeholder until we write the body */
}

/*********************************************************************
 * @fn          GPIO_ReadFromInputPort
 * @brief       Reads all 16 pins of a port
 * @param[in]   pGPIOx : base address of the GPIO port
 * @return      16-bit value, one bit per pin
 * @Note        none
 *********************************************************************/
uint16_t GPIO_ReadFromInputPort(GPIO_RegDef_t *pGPIOx)
{
    return 0;   /* placeholder */
}

/*********************************************************************
 * @fn          GPIO_WriteToOutputPin
 * @brief       Sets one output pin high or low
 * @param[in]   pGPIOx    : base address of the GPIO port
 * @param[in]   PinNumber : 0..15
 * @param[in]   Value     : GPIO_PIN_SET or GPIO_PIN_RESET
 * @return      none
 * @Note        none
 *********************************************************************/
void GPIO_WriteToOutputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber, uint8_t Value)
{
}

/*********************************************************************
 * @fn          GPIO_WriteToOutputPort
 * @brief       Writes all 16 pins of a port at once
 * @param[in]   pGPIOx : base address of the GPIO port
 * @param[in]   Value  : 16-bit value, one bit per pin
 * @return      none
 * @Note        none
 *********************************************************************/
void GPIO_WriteToOutputPort(GPIO_RegDef_t *pGPIOx, uint16_t Value)
{
}

/*********************************************************************
 * @fn          GPIO_ToggleOutputPin
 * @brief       Flips one output pin (1 → 0, 0 → 1)
 * @param[in]   pGPIOx    : base address of the GPIO port
 * @param[in]   PinNumber : 0..15
 * @return      none
 * @Note        none
 *********************************************************************/
void GPIO_ToggleOutputPin(GPIO_RegDef_t *pGPIOx, uint8_t PinNumber)
{
}

/*********************************************************************
 * @fn          GPIO_IRQConfig
 * @brief       Enables/disables an IRQ in the NVIC and sets its priority
 * @param[in]   IRQNumber   : IRQ number (e.g. EXTI15_10 = 40)
 * @param[in]   IRQPriority : priority level
 * @param[in]   EnorDi      : ENABLE or DISABLE
 * @return      none
 * @Note        none
 *********************************************************************/
void GPIO_IRQConfig(uint8_t IRQNumber, uint8_t IRQPriority, uint8_t EnorDi)
{
}

/*********************************************************************
 * @fn          GPIO_IRQHandling
 * @brief       Handles the interrupt for a pin (clears its pending bit)
 * @param[in]   PinNumber : the pin that triggered the interrupt
 * @return      none
 * @Note        call this from the ISR
 *********************************************************************/
void GPIO_IRQHandling(uint8_t PinNumber)
{
}
