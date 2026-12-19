# Simulation models and assumptions

All current behaviour is a simplified educational approximation, not operationally validated.

## DEV-001: fire progression

`fireIntensity` is an internal bounded scalar in `[0, 0.95]`. It starts at `0.38`, grows by `0.0018` per simulation second until the hose task reaches its application stage, and reduces by `0.012` per second while water is applied. Water reserve decreases at `3.3 L/s`. The graphics use these values to vary flame and smoke visibility/scale.

This is an illustrative coupling only. It is not a fire dynamics, heat-release, flow, pressure, ventilation, structural, or suppression model. No operational conclusions should be drawn from the value or timings. No claim is made that the provisional values represent a real hose reel, appliance, fire, or tactic.

## DEV-001: task and movement

The demo has one two-person crew and one active external hose-reel task. Equipment collection has a provisional four-second duration. Crew movement uses a constant 1.15 m/s straight-line interpolation in scene coordinates, with no route planning, collision, fatigue, communication delay, or human-factor variation. Task completion is tied to the simplified fire scalar or appliance reserve reaching zero; this does not represent a validated objective or real-world completion criterion.

## Future model requirements

Before representing fire/compartment interactions, RTC rescue techniques, water physics, HazMat boundaries, or casualty condition, specify model scope, source materials, expert review needs, uncertainty, limitations, and tests in this document and `VALIDATION_REGISTER.md`. Do not invent clinical, engineering, or tactical guidance to fill missing evidence.
