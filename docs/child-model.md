# Child and infant patient model: awaiting clinician review

Patients under 16 are the adult rig re-proportioned at load time (`components/childProportions.mjs`).
The values are teaching approximations, not measured anthropometry. Tick after review.

- [ ] Height in head lengths: about 4 (infant), 5 (age 4), 6 (age 8), 6.75 (age 12).
- [ ] Limb, neck, girth and face factors in the table at the top of the module.
- [ ] Heights: 0.75 m under age 1, then the existing WHO boys' median (ages under 2 use the age-2 value).
- [ ] Girls use the female adult rig on the chart route and the male rig on the case route.
- [ ] Not modelled: fontanelle, fat distribution, infant flexed posture, child-sized equipment.
- [ ] Separate issue: every bed patient shows the pack's splint, airway and line accessories,
      whether or not the case calls for them.
