# Project brief

## Objective

Build a modular, browser-based incident command simulator that lets a user issue command-level instructions, observe personnel and incident state evolve, and review consequences. The initial focus is a UK residential fire scenario; the shared architecture is intended to support other disciplines later.

This is a personal development and learning prototype. It is not accredited, operationally validated, or a substitute for current service guidance, local procedures, qualified instruction, or formal assessment.

## Non-negotiable principles

- The simulation, not rendering or a language model, is authoritative for incident outcomes.
- Incidents and tasks evolve over simulation time; instructions do not instantly resolve hazards.
- Personnel are independent entities and visibly move to carry out tasks.
- Information is surfaced through observations, reports, and communications rather than hidden state indicators.
- Keep simulation time independent of frame rate and make tests reproducible.
- Prefer modular systems that can be tested independently and reused across incident disciplines.
- Label approximations and unvalidated assumptions; do not imply operational accuracy.
- The core application works without a paid external service.

## DEV-001 scope

Establish a runnable React/TypeScript application, evaluate and document the stack, define an initial simulation/rendering boundary, set up unit tests, and deliver an original procedural 3D residential environment. The shell includes a fixed-step incident clock, a small local command interpreter, visible crew movement, an equipment/task lifecycle, water use, fire response, and event-linked radio reports to prove the boundary is viable.

Explicitly out of scope: detailed incident command doctrine, validated fire behaviour, navigable building interiors, collision-aware pathfinding, deployment-ready appliance specifications, resource mobilisation, assessment, save/replay, and other incident disciplines.

## Measurable acceptance

- `npm run dev` starts the app and presents an interactive 3D scene.
- Orbit, zoom, and pan are available without issuing operational commands.
- Simulation time advances at a fixed step, pauses, and supports 1×/2×/4× speed.
- A hose-reel instruction moves personnel through visible task stages and causes water use and fire-state change only after deployment.
- Radio messages reflect actual command/task state.
- Unsupported text produces a visible error; known local commands work without external AI.
- Simulation unit tests cover pause, task progression, resource effect, and repeatability.
- Architecture, model assumptions, validation status, and outstanding work are documented.
