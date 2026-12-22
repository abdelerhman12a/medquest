# MedSim Quest

An open-source, 3D interactive microbiology clinical-simulation game for medical students. Synthetic patients, game mechanics, and textbook-grounded educational content.

## What it is

- 10 clinical cases across General Bacteriology I & II, each with 4 decision stages: patient assessment, investigations, diagnosis, treatment.
- A 3D exam room (React Three Fiber) with orbit/zoom and clickable scene markers tied to each stage.
- Vital-signs monitor with an animated ECG strip.
- Hearts + XP game loop, streak bonuses, browser-local progress (localStorage).

## Important scope notes

- Educational simulation with synthetic patients only. Not for clinical care or diagnosis of real patients.
- Case answers and explanations follow the cited textbook pages ("Infection and Immunity (S5) Theoretical - Section 1: Bacteriology"); current clinical guidelines and local protocols may differ. The textbook itself is not distributed in this repository.
- Vital-sign changes are a narrative game mechanic, not a validated physiological model.
- Progress is saved on the player's own browser only; there are no accounts and no server-side scores.

## Stack

Next.js 15 (App Router, API routes for server-side answer evaluation), React 19, three.js + @react-three/fiber + @react-three/drei, framer-motion, plain CSS. All 3D geometry is original primitives - no external or paid assets.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000

## License

MIT (see LICENSE).

