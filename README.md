# Amer Karim · Electric Motor and Torque

The coil between the poles, the torque it feels at any angle, the back emf that keeps the current sane, the power it turns into, the speed and the efficiency. In Arabic.

**Live:** https://amerkarimhamdy.github.io/Amer-Karim-Electric-Motor-and-Torque/

## What it does

1. **The torque.** `τ = N B I A sin θ`, with the peak and the average over a half turn (`2/π` of the peak) beside it. Fifty turns of 100 cm² in 0.4 T at 2 A peak at 0.4 N·m, and the page shows it fall to half at 30 degrees.
2. **The back emf.** `V = E_b + IR`. Twelve volts and 2 A through 2 ohms leaves 8 V of back emf, so 24 W in, 8 W lost in the coil and 16 W turning, which is the whole reason a motor does not burn out when it spins and does when it stalls.
3. **The speed.** `E_b = N B A ω`, so the back emf sets the speed: 8 V on that coil is 40 rad/s, about 382 rpm. The loop closes the other way too, because a faster coil makes more back emf and so draws less current.

A zero turn count, field, current or area, a negative resistance, and a current larger than the resistance allows at that supply are refused in Arabic. A stalled motor, where the resistance takes exactly the whole supply, is allowed and shows a back emf of zero with all the input turning into heat, which is the case worth seeing.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Motor.torque(50, 0.4, 2, 100, 90)   // 0.4 N·m peak
Motor.circuit(12, 2, 2)             // back emf 8 V, 16 W mechanical
Motor.speed(50, 0.4, 100, 8)        // 40 rad/s, 382 rpm
```

## Tests

```bash
npm test
```

Eleven tests with the built-in `node:test` runner: the peak torque, the sine at 30 degrees and the zero along the field, the two-over-pi average, the doubling with turns and current, the 8 V back emf with its power split, the loss and mechanical power adding to the input, the stalled case, the 40 rad/s and 382 rpm, seven refusals with their Arabic messages, the library in a bare `vm` context, and the page loading that same library without converting units itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
