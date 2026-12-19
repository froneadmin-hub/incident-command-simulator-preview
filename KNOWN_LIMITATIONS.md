# Known limitations

- This application is a personal development prototype, not approved training, formal assessment, or operational guidance.
- DEV-001 scene dimensions, fire behavior, resource flow, task durations, vehicle appearance, and personnel actions are illustrative and unvalidated.
- Fire is represented by one abstract scalar, not a compartment-based fire/smoke model.
- Personnel move in straight lines and do not avoid buildings, obstacles, vehicles, or one another.
- Equipment is implied by task state; no inventory ownership, physical collection, hose geometry, pump model, or equipment limitations exist.
- The UI's scenario facts and on-scene resource setup are a development fixture, not dynamically generated or discovered.
- There are no casualties, service mobilisation, command structure, tactical modes, sectors, multi-agency coordination, or other incident disciplines.
- Typed command interpretation uses a small local phrase set only. It is not general language understanding; ambiguous/unsupported instructions are not converted into simulation commands.
- The application has no active-incident save/restore, scenario editor, complete incident timeline, replay, formal assessment, instructor mode, or external AI integration. Personal debrief records and guidance links do persist locally in browser storage.
- Visuals are original procedural primitives and do not meet the master brief's high-fidelity asset target.
- There is no physics engine, navmesh, Web Worker, IndexedDB, or Playwright suite yet.
- The production JavaScript bundle is currently about 807 kB minified (216 kB gzip); further code splitting and profiling are outstanding.
- The new overview, mode labels and command-skills choices organise access to one existing scenario; they do not yet create a full 5–45 minute exercise lifecycle or instructor-led adaptation.
- Debrief content is a prompt and a record of the user's notes plus prototype communications. It does not interpret decisions, provide operational feedback, or identify validated learning outcomes.
- Exercise records and guidance URLs remain in browser localStorage only. They are not encrypted, synced, exported or recoverable across devices.
- Follow-up suggestions repeat the theme the user selected in their most recent debrief; they do not infer development needs or adapt scenarios.
