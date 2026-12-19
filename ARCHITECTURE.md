# Architecture

## Product direction

The application is a personal incident-command training suite. Training and reflection lead; the incident scene is an exercise aid, not a game. The existing React shell, procedural Three.js street, fixed-step simulation and local hose task remain in use. The revised shell introduces overview, exercise selection, skills practice, sandbox, user-supplied references, development history and local settings.

## Technology evaluation

| Area | Choice | Boundary |
|---|---|---|
| Language/UI/build | TypeScript, React, Vite | Training navigation and interaction. Vite produces provider-independent static output. |
| 3D | Three.js | Existing scene renders model snapshots; retain while it supports observable exercise context. |
| State/UI bridge | Zustand | Commands and immutable incident snapshots; no training policy or assessment logic. |
| Simulation tests | Vitest | Node tests for fixed-step model and persistence validation. |
| Training record storage | Browser localStorage | Personal reflections and user links stay on device. No account sync or cloud persistence. |
| Voice / language models | Not integrated | Future provider adapter must keep keys server-side; validated typed commands remain the only path to state mutation. |
| Navigation physics / workers | Deferred | No navmesh, collision physics, worker, or expensive model currently warrants these dependencies. |

## Boundaries

```text
Training suite UI
  ├─ exercise lifecycle, notebook, reflective debrief
  ├─ validated local training-data adapter ──> browser localStorage
  └─ typed exercise commands ──> Zustand adapter ──> IncidentSimulation
                                                    │
Three.js renderer <── immutable incident snapshots ─┘
```

- `src/training/` stores and validates user-owned training history and references. It does not judge performance.
- `src/simulation/` is independent of React/DOM/rendering and owns incident clock, tasks, crew positions and simplified environmental state.
- `src/state/` adapts the simulation engine to Zustand.
- `src/components/IncidentScene.tsx` renders the procedural environment and reads state. It cannot change incident outcomes.
- `src/App.tsx` composes suite navigation, exercise interaction, notes and debrief.

## Simulation and training record

The engine advances at a fixed 1/20-second step and caps wall-frame deltas. The model remains deterministic for equivalent inputs. Exercise records are saved only after an explicit user action at debrief; they include user reflection, alternative approach, selected development theme, recorded rationale and actual simulation communications. The application does not calculate competence scores.

## Planned instructor boundary

An eventual exercise instructor must receive only appropriately scoped participant knowledge, request structured actions through a typed validator, and receive authoritative state events back. It must not write directly to the incident engine. No AI provider or AI-generated scenario behaviour exists in this package.

## Architectural limitations

- The simulation is a single illustrative fire scenario, not a universal multi-discipline model.
- Crew movement is a straight-line approximation; current environment lacks reliable navigation or collision.
- `IncidentSimulation` is a compact demonstrator and needs decomposition into environment, tasks, personnel, resources and communication contracts before the first full exercise.
- localStorage can be cleared by the user or browser. No export/import or cross-device backup exists yet.
- Three.js contributes to a large initial bundle; profile and split rendering code before increasing asset complexity.
