# Development roadmap

Packages are sequential milestones, not claims that a capability exists. Every model needs scoped validation before operational representations are made.

| Package | Objective | Status |
|---|---|---|
| DEV-001 | Project foundation, architecture, tests, app shell, first procedural 3D scene | Complete (initial prototype) |
| DEV-002 | Higher-quality UK residential environment, appliances, selectable entities, camera presets | Planned |
| DEV-003 | Personnel identities, obstacle-aware navigation, task lifecycle, equipment collection and reports | Planned |
| DEV-004 | Appliance inventories, equipment ownership/deployment, delayed resource mobilisation | Planned |
| DEV-005 | Documented compartment-based fire/smoke approximation and water/ventilation interactions | Planned |
| DEV-006 | Structured commands, discovery, reconnaissance, objectives, command communications | Planned |
| DEV-007 | Shared-architecture RTC scenario | Planned |
| DEV-008 | Abstracted dynamic water rescue scenario | Planned |
| DEV-009 | Configurable, abstracted hazardous-material scenarios | Planned |
| DEV-010 | Technical rescue and simultaneous hazards | Planned |
| DEV-011 | Sectors, subordinate command, multi-agency resources and handover | Planned |
| DEV-012 | Incident timeline, event recording, replay and decision review | Planned |
| DEV-013 | Scenario editor, import/export, sandbox and instructor events | Planned |
| DEV-014 | Visual, behaviour and performance refinement | Planned |

## DEV-001 acceptance

- React/Vite/TypeScript app runs locally with no paid service.
- Procedural Three.js residential street fills the main viewport; camera supports orbit, zoom, and pan.
- A fixed-step simulation clock has functioning pause and speed controls.
- Typed and structured commands drive a task sequence; unsupported text is surfaced.
- Crew visibly move, the task consumes water, and fire state responds only during the simulated application stage.
- Communications are linked to actual commands and model transitions.
- Unit tests cover fixed-step pause, movement/task progression, resource effect, and repeatability.
- Architecture, scope, model limitations, validation, and run instructions are documented.

## Package practice

Keep the application runnable at every milestone. Record scope, dependencies, changed files, tests, model assumptions, validation status, known defects, and acceptance results in `DEVELOPMENT_LOG.md` and the relevant model/validation documents.
