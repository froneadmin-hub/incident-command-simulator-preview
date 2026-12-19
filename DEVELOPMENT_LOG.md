# Development log

## DEV-001 — Project foundation

**Objective:** Establish the browser app, simulation/rendering boundary, test framework, project docs, and a working 3D environment.

**Scope and architecture:** React + TypeScript + Vite; imperative Three.js renderer; Zustand adapter; Vitest unit tests. Simulation uses a fixed 1/20 s timestep and exposes snapshots; renderer reads snapshots and does not determine incident state.

**Implemented:** Procedural residential street and two appliance forms; orbit/zoom/pan; elapsed clock, pause/speed controls; local command matching; hose task stages; crew movement; water consumption; abstract fire response; task-linked radio messages.

**Model assumptions:** One abstract fire-intensity scalar; one appliance water reserve; straight-line crew movement; provisional timings and rates; no compartments, pressure/flow network, suppression tactics, validated equipment specification, or casualty model. See `SIMULATION_MODELS.md`.

**Checks completed:** `npm run build` passed; `npm run test` passed (5 tests); `npm run lint` passed; `npm audit` reported zero vulnerabilities. Browser smoke check confirmed the app renders at desktop and mobile widths, and the typed hose command creates an active task. Browser console reported no errors or warnings after cleanup. The build reports a 778.56 kB minified JavaScript chunk (208.66 kB gzip); Three.js code splitting is a follow-up performance task.

**Known limitations:** No obstacle-aware navigation, physical interaction, typed tactical command validation, scenario/resource editor, persistence, replay, or operational validation.

**Outstanding:** Replace straight-line movement with validated navigation; separate tasking/equipment/fire systems; add detailed assets; introduce full incident timeline, resource management, and additional disciplines.

**Validation status:** DEV-001 acceptance met for the documented prototype scope. Operational model behaviour remains unvalidated.
