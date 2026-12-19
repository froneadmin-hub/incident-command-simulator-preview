# Incident Command Training Suite

A personal, local-first incident-command training prototype. The revised direction puts practice and reflection ahead of game mechanics. This is not approved operational guidance, accredited training or formal competence assessment.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```sh
npm install
npm run dev
```

In Codespaces, forward Vite's printed port. The public preview is published from the `incident-command-simulator-preview` repository using GitHub Pages.

## Current functionality

- Training-suite overview with links to incident exercises, command skills, sandbox, knowledge references, personal development and settings.
- Launchable quick, full, unassisted and sandbox modes using the retained Willow Road residential fire prototype.
- Existing Three.js environment, camera controls, fixed-step simulation, crew task progression, pause/speed controls and communications.
- Command notebook with timestamped decision rationale; reflective debrief with alternative-approach note and user-selected development theme.
- Local exercise records and user-provided HTTP(S) reference links in browser localStorage.
- A transparent follow-up suggestion based only on the theme selected in the last reflection.

The command parser recognises only the hose-reel task and crew status request. Fire behaviour, resource details, scenario events and crew movement remain illustrative, unvalidated placeholders. Voice, virtual instructor, AI, other incident disciplines and formal assessment are not implemented.

## Commands

```sh
npm run dev       # local development
npm run build     # TypeScript checks and production bundle
npm run test      # simulation and training-data tests
npm run lint      # Oxlint
```

See `PROJECT_BRIEF.md`, `ARCHITECTURE.md`, `DEVELOPMENT_ROADMAP.md`, `DEVELOPMENT_LOG.md`, `SIMULATION_MODELS.md`, `VALIDATION_REGISTER.md`, `TESTING.md` and `KNOWN_LIMITATIONS.md`.
