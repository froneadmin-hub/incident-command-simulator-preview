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

## DEV-RESET-001 — Existing application audit

**Retained functionality:** React/TypeScript/Vite, Three.js procedural residential street, camera interaction, Zustand adapter, fixed-step engine, crew task progression, fire/water approximation, local command matcher, communications and Vitest coverage.

**Reusable boundaries:** Rendering reads incident snapshots; the model has no React or Three.js dependency; Zustand remains a thin adapter; tests run the model without WebGL.

**Gaps against the revised training brief:** The application started directly inside an incident; no personal training navigation, lifecycle, notebook, local development history, user guidance register, participant knowledge separation, instructor, voice, or reflective debrief existed.

**Technical debt:** One compact fire-specific simulation, straight-line crew movement, hard-coded scenario facts, phrase-matcher commands and a large Three.js bundle. These are documented and preserved; no simulation feature was deleted.

## DEV-RESET-002 — Training suite foundation

**Implemented:** Overview-first navigation; incident exercise/mode launchers; command-skills entry points; tactical sandbox entry; locally stored guidance links; local exercise preferences; incident workspace retained; timestamped user rationale; self-reflection, alternative approach, communication reconstruction and locally saved exercise records.

**Architecture:** Added `src/training/trainingData.ts` for validated, version-keyed local storage operations. Simulation adds explicit reset command for new runs. Records distinguish user reflection and selected theme from actual simulation communications; no automated competence score or AI instructor is generated.

**Validation:** `npm run build`, `npm run test` (11 tests), `npm run lint`, and `git diff --check` pass. Browser smoke checks verified all seven navigation destinations; quick/full/unassisted/sandbox launches; returning to the same in-memory exercise; a real crew report and hose-task acknowledgement; unsupported command feedback without task creation; the reflection-first debrief gate; saved reflection/alternative approach in local history; a user reference link and rejection of a `javascript:` URL; speed preference and record persistence; mobile navigation without page overflow; and no browser console errors.

**Known limitations:** Only one small illustrative fire scenario exists. Exercise modes are different entry labels around the existing model, not different time-bound or adaptive exercise engines. No user knowledge model, voice, AI, instructor interventions, resource mobilisation, formal scenario timeline or export/import. Production bundle remains above Vite's 500 kB warning threshold.

**Recommended next package:** DEV-RESET-003 — typed incident state, participants and individual knowledge, with deterministic events and tests.
