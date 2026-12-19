# Known limitations

- This application is a personal development prototype, not approved training, formal assessment, or operational guidance.
- DEV-001 scene dimensions, fire behavior, resource flow, task durations, vehicle appearance, and personnel actions are illustrative and unvalidated.
- Fire is represented by one abstract scalar, not a compartment-based fire/smoke model.
- Personnel move in straight lines and do not avoid buildings, obstacles, vehicles, or one another.
- Equipment is implied by task state; no inventory ownership, physical collection, hose geometry, pump model, or equipment limitations exist.
- The UI's scenario facts and on-scene resource setup are a development fixture, not dynamically generated or discovered.
- There are no casualties, service mobilisation, command structure, tactical modes, sectors, multi-agency coordination, or other incident disciplines.
- Typed command interpretation uses two local phrase matches only. It is not general language understanding; ambiguous/unsupported instructions are not converted into simulation commands.
- The application has no save/load, scenario editor, timeline history, replay, assessment, instructor mode, persistence, or external AI integration.
- Visuals are original procedural primitives and do not meet the master brief's high-fidelity asset target.
- There is no physics engine, navmesh, Web Worker, IndexedDB, or Playwright suite yet.
- The production JavaScript bundle is currently about 779 kB minified (209 kB gzip); further code splitting and profiling are outstanding.
