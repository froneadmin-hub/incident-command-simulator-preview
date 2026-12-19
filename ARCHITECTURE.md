# Architecture

## Technology evaluation

| Area | Choice | Reason and boundary |
|---|---|---|
| Language | TypeScript | Static contracts for the evolving simulation, UI, and rendering interfaces. |
| UI | React | Suitable for command panels and operational information; it does not own simulation outcomes. |
| Development/build | Vite | Fast local development, static production output, and no proprietary hosting dependency. |
| 3D | Three.js | Direct control over an original procedural scene with a modest dependency surface. React Three Fiber remains a viable alternative if scene composition becomes component-heavy. |
| State/UI bridge | Zustand | Small store exposes immutable snapshots and commands without coupling the engine to React. |
| Tests | Vitest | Shares the TypeScript/Vite ecosystem and can test the simulation without a browser. |
| Physics/navigation | Deferred | DEV-001 has no collision physics or navmesh. Evaluate Rapier and Recast-based navigation when tasks need physical interaction and obstacle-aware routes; do not add them before those models exist. |
| Persistence/workers | Deferred | IndexedDB and Web Workers are later needs once save/replay and measured simulation load justify them. |

## Runtime boundaries

```text
React UI ──validated local commands──> Zustand adapter ──> IncidentSimulation
   ▲                                       │                    │
   └──────────── immutable snapshots ──────┴────────────────────┘
                                        ▲
Three.js renderer ──reads snapshots─────┘
```

- `src/simulation/` contains the frame-independent incident model, fixed-step clock, task progression, and test coverage. It has no DOM, React, or Three.js imports.
- `src/state/` adapts simulation commands/snapshots to Zustand.
- `src/components/IncidentScene.tsx` builds procedural geometry, manages camera controls and rendering, and reads snapshots. It does not update the incident model.
- `src/App.tsx` owns user interaction and uses requestAnimationFrame only to feed real elapsed time to the fixed-step simulation.

## Simulation timing and determinism

The engine advances in 1/20-second steps. Real frame gaps are capped at 0.25 seconds to avoid huge catch-up bursts; the selected speed scales accumulated simulation time. Pausing discards elapsed wall time. Current model behaviour is deterministic for the same command sequence and elapsed input; a seeded random source is not yet needed because there are no random events.

## Extension points

Add typed domain contracts and independent model modules before introducing new incident disciplines. The next likely separations are personnel/task planning, equipment/appliance inventory, environment/compartments, communications, mobilisation, knowledge/observation, scenario configuration, and recording/replay. Systems should exchange explicit events or commands instead of mutating rendering objects.

## Risks and alternatives

- The direct Three.js scene is intentionally a small DEV-001 baseline. Move to React Three Fiber only if declarative component ownership reduces complexity; avoid a migration for preference alone.
- The demo has no physics engine or navmesh. Its straight-line crew movement is not obstacle-aware and must not be presented as reliable navigation.
- A single module currently coordinates fire and task transitions. Split bounded systems and document event contracts as the model grows.
- No local model or external AI is needed. A future language layer may propose typed commands but must never authoritatively mutate state.
- Hosting is static and provider-independent; production deployment can use any static host or local server.
