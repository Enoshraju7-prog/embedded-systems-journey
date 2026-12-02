# Logic analyzer, sample rate and aliasing

> My 24 MHz USB logic analyzer: what it can and can't see, why 16 MHz showed up as 8 MHz, and how to set up PulseView.

**Board:** NUCLEO-F446RE (STM32F446RET6 · Cortex-M4F · 180 MHz) · **Course:** FastBit MCU1 · **Instructor's board:** STM32F407 Discovery (differences called out)

**Learned on:** [2026-11-10](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)

---

## Contents

- [Logic analyzer: what it is](#logic-analyzer-what-it-is) <sub>2026-11-10</sub>
- [Logic analyzer vs oscilloscope](#logic-analyzer-vs-oscilloscope) <sub>2026-11-10</sub>
- [Sample rate: the 24 MHz trap](#sample-rate-the-24-mhz-trap) <sub>2026-11-10</sub>
- [Aliasing: why 16 MHz looked like 8 MHz](#aliasing-why-16-mhz-looked-like-8-mhz) <sub>2026-11-10</sub>
- [PulseView setup for my analyzer](#pulseview-setup-for-my-analyzer) <sub>2026-11-10</sub>

---

## Logic analyzer: what it is

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

**What it is**
→ A small USB box that **watches pins** and shows them as 0/1 waveforms on the laptop
→ It can **decode protocols**: UART, I2C, SPI, CAN…

**Why it exists**
→ The CPU is too fast to "see". The analyzer is your **eyes on the wire** 👀
→ A cheap alternative to an oscilloscope for digital signals

**Why it matters for my plan**
→ Every project's "measured number" (loop time, interrupt latency) = toggle a GPIO and measure it here
→ P2 UART, P3 I2C, P6 SPI/CAN debugging = protocol decode

---

## Logic analyzer vs oscilloscope

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

| | Logic analyzer | Oscilloscope |
|---|---|---|
| Sees | only **0 or 1** at each snapshot | the **real voltage shape** |
| Good for | timing, protocol decode, many channels | noise, rise time, voltage levels |
| Channels | 8 (mine) | usually 2–4 |
| Price | ~₹500 (clone) | much more |

**Analogy**
→ Logic analyzer = **attendance register** (present / absent at each roll call) 📋
→ Oscilloscope = a **video** of the voltage 🎥

---

## Sample rate: the 24 MHz trap

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

**⚠️ Correction to the lecture**
→ The lecture implies "24 MHz = the max signal it can measure"
→ Wrong: **24 MHz is the sample rate** = 24 million snapshots per second = one every **41.7 ns**

**The rule**
→ Snapshots per wave = **sample rate ÷ signal frequency**
→ You need about **4–6** snapshots per wave for a clean picture
→ So a 24 MS/s analyzer is reliable up to about **4–6 MHz**

| Signal | Snapshots per wave | Result |
|---|---|---|
| HSI raw 16 MHz | 24 ÷ 16 = **1.5** | ❌ garbage |
| HSI ÷4 = 4 MHz | 24 ÷ 4 = **6** | ✅ clean |
| UART 115200, I2C 400 kHz | 60+ | ✅ easy |

**The maths, slowly**
→ Wave length (period) = 1 ÷ frequency → 16 MHz → **62.5 ns** · 4 MHz → **250 ns**
→ Gap between snapshots = 1 ÷ 24 MHz = **41.7 ns**
→ Snapshots per wave = 62.5 ÷ 41.7 = **1.5** · 250 ÷ 41.7 = **6**

---

## Aliasing: why 16 MHz looked like 8 MHz

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

![Aliasing](diagrams/aliasing.svg)

**What happened in the lecture**
→ Raw 16 MHz HSI on the analyzer showed **8 MHz**
→ Instructor called it a "hardware limit". The real reason is **aliasing**

**How the fake wave forms**
→ At 1.5 snapshots per wave, the snapshots read `1 0 1 | 1 0 1 | …`
→ That pattern repeats every 3 snapshots = 3 × 41.7 = **125 ns** → the screen reports **8 MHz** (fake)
→ Neat check: 24 − 16 = **8** ✅

**🗣️ Student definition**
> Aliasing: when a signal is sampled with too few samples per period (below the Nyquist rate of 2), the samples fit a slower, false signal, so the instrument reports a wrong, lower frequency. A logic analyzer needs about 4–6 samples per period for a clean waveform.

**👫 Explain to a friend**
> "My analyzer takes 24 million photos a second. The pin flipped 16 million times a second, so it got about 1.5 photos per flip. Joining those few dots drew a fake, slower wave. It's like a car wheel looking slow or backwards in a video. I slowed the clock to 4 MHz, got 6 photos per flip, and the true wave showed up."

**Which number is which? (my 13:31 confusion)**

| Number | What it is |
|---|---|
| **24 MHz** | the analyzer's snapshot speed (the camera 📷) |
| **16 MHz** | the real signal on PA8 (the fan 🌀) |
| **8 MHz** | the **fake** number on screen (aliasing) |
| **4 MHz** | the real signal after ÷4, shown correctly |

**Measuring tip**
→ At 6 snapshots per wave, one period can read 5 or 7 snapshots → jumpy numbers
→ Measure across **~10 periods** with cursors and divide → ≈ 4.0 MHz (another F446 student measured **4.032 MHz**, HSI is ±1 %)

---

## PulseView setup for my analyzer

<sub>📅 2026-11-10 · [day log](../../days/2026-11-10_logic-analyzer-hsi-mco-code/README.md)</sub>

My clone is **not** a Saleae → use **sigrok PulseView**, not the Saleae app.

```mermaid
flowchart LR
    A["Wire<br/>CH → pin<br/>GND → board GND"] --> B["Install PulseView"]
    B --> C["Driver: fx2lafw<br/>Scan for devices"]
    C --> D["Set samples (1M)<br/>+ sample rate"]
    D --> E["Run → cursors<br/>measure edges"]
```

1. **GND to GND is a must.** No shared ground = no reference = garbage
2. Driver: **fx2lafw** (generic FX2-based analyzers) → Scan
3. Windows only: if not found, run **Zadig** and reinstall the USB driver
4. Capture time = samples ÷ sample rate → 1M ÷ 24 MHz ≈ **0.04 s** · 1M ÷ 20 kHz = 50 s
5. Box label CH1 may show as **D0** in PulseView (labels off by one)

**For the HSI exercise:** CH → **D7 (PA8)**, GND → Nucleo GND, 24 MHz, 1M samples, measure 10 periods

> ⚠️ **Risk:** my Mac is **Apple Silicon**. PulseView's macOS builds are Intel-only (needs Rosetta 2) and some users can't get this analyzer working on a Mac. Plan: test on day one → fallback Windows laptop + Zadig → check Robu's return window.
