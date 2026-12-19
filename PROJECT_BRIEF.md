# Incident Command Training Suite

## Strategic objective

Develop a personal, browser-based training platform that helps a UK Fire and Rescue Service incident commander practise situational awareness, decision-making, risk management, leadership, communication, resource management, delegation, joint working and reflective review.

The user commands the exercise. They do not control individual emergency service characters. The application is a personal learning aid, not approved operational guidance, an accredited training product, or a formal competence assessment.

## Training principles

- Support multiple defensible command approaches; do not score incident outcomes as competence.
- Keep true incident state separate from information known by the commander and each participant.
- The incident model, not the renderer or AI, is authoritative.
- Commands and task outcomes must be based on valid model actions and scenario facts.
- Exercise developments must be documented as model progression, scheduled scenario events, conditional events or instructor interventions.
- During unassisted exercises, do not provide tactical guidance.
- Debriefs should begin with the learner's reflection and distinguish observed events, simulated consequences, instructor interpretation and validated guidance.
- Keep the core usable without a paid AI or voice service.
- Label approximations and validation status; do not invent operational criteria.

## Current package

DEV-RESET-001 audits and preserves the existing 3D incident baseline. DEV-RESET-002 moves the entry point to a personal training suite, offers launchable exercise modes, retains the incident command workspace, adds a personal notebook and reflective debrief, stores exercise history locally, and lets users save links to their own guidance.

## Technical direction

TypeScript, React, Vite, Three.js, Zustand and Vitest remain appropriate. The simulation is independent of rendering and uses fixed-step time. Personal records are local to the browser. The virtual instructor, voice, provider integration, multi-discipline scenarios, authoritative knowledge model and replay are future packages, not current features.

## Safety and scope

No scenario content or simulation output should be treated as operationally reliable without appropriate supplied sources and qualified review. Do not claim accreditation, certification, clinical/engineering accuracy, or universal tactical correctness.

See `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `SIMULATION_MODELS.md`, `VALIDATION_REGISTER.md`, `KNOWN_LIMITATIONS.md` and `TESTING.md`.
