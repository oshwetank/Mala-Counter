# Compass, direction and place

1 January 2027. How the app finds "which way", how exact it is, and what is not tested. What custom says about directions: [practice.md](practice.md), [sects.md](sects.md).

## From the phone to the true north

1. **The sensor.** Android: the fused rotation sensor (gyroscope, accelerometer, magnetometer), else the geomagnetic one, else accelerometer and magnetometer mixed by us. iPhone: Core Motion, frame "magnetic north, Z vertical". Browsers: `deviceorientationabsolute`, or Safari's own heading after the person allows it. Without a magnetometer the needle stands still and the app only names the direction. It never guesses.
2. **How the phone is held.** Lying, the top edge of the screen points. Standing up, the back of the phone looks where the person looks. The change comes at about 45 to 50 degrees, with a small gap so that it does not flicker. Turned sideways, the edge that is then on top counts.
3. **Magnetic to true north.** A phone feels the magnetic north. Maps, the qibla and the Sun use the true one. The difference comes from the World Magnetic Model 2025 of NOAA and the British Geological Survey, worked out on the phone ([NOAA](https://www.ncei.noaa.gov/products/world-magnetic-model)); it is valid until the end of 2029, **then the numbers in `compass.ts` must be renewed**.
4. **The line to the place** is the great circle: the shortest way over the globe, which the qibla is measured by.

## How exact

| Step | Error | Checked how |
|---|---|---|
| Magnetic model | 0.0004 degrees from another implementation (`geomagnetism`) at ten places; the model itself is stated to be good to a few tenths of a degree in India, less near the magnetic poles | compared once by script |
| Qibla | within 0.4 degrees of published values for Delhi, Mumbai, Kolkata, Chennai | `test/sky.test.mjs` |
| Place | about 2 km with the rough permission. At 3,000 km that is 0.04 degrees. Within a few kilometres of Makkah or a temple it is no longer good enough | arithmetic |
| The phone's magnetometer | often several degrees, much more near metal, a magnetic cover or in a car. By far the largest (experience, no source) | **not measured by us** |

So the sheet shows the possible error when the phone tells it, asks for the figure of eight when the phone says it is not calibrated, and turns green within 6 degrees. As a check that needs no magnet, it shows where the Sun stands now.

## Place

Asked only after a touch, roughly, and optional: 59 cities are there to choose from. Kept rounded to three decimals on the phone, never sent (Android has no internet permission), and left out of the saved copy. See [PRIVACY](../../PRIVACY.md).

## Temples

`data/temples.json`: one to three main temples of a deity. Coordinates were compared between Wikidata, Wikipedia and OpenStreetMap by an agent, and read through once more by eye; anything that did not agree was left out. No scripture was found that asks to face one's temple: the app offers it below the custom, without a word of duty.

## Not tested

No real phone has run this. The Android and iPhone code was compiled, and the arithmetic for lying and standing has the same unit tests on both (`SenseTest.java`, `SenseTests.swift`). Please try it against another compass, lying and standing, and sideways.
