# Incident Command Simulator

A browser-based, local-first prototype for exploring the consequences of incident-command decisions. This is a personal development project, not an accredited training product or a source of operational guidance.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and npm.

```sh
npm install
npm run dev
```

Vite prints the local URL (normally `http://localhost:5173`). In Codespaces, forward port 5173 and open the forwarded address.

## Current prototype

DEV-001 establishes the application shell, a procedural Three.js residential street, camera orbit/zoom/pan, a fixed-step simulation clock, and a small local command-to-task loop. Try **Deploy hose reel** or enter “deploy hose reel”; the crew collect equipment, walk to the frontage, and apply water. **Request crew report**, pause, and speed controls are functional. Fire, water, crew positions, task stages, and radio messages come from the simulation model, not the renderer.

The fire model, personnel behaviours, timings, scene assets, incident facts, and equipment assumptions are simplified placeholders. Do not use the prototype for operational decisions or formal assessment.

## Commands

```sh
npm run dev       # development server
npm run build     # TypeScript checks and production bundle
npm run test      # deterministic simulation tests
npm run lint      # Oxlint
```

## Project documentation

See [PROJECT_BRIEF.md](PROJECT_BRIEF.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md), [SIMULATION_MODELS.md](SIMULATION_MODELS.md), [VALIDATION_REGISTER.md](VALIDATION_REGISTER.md), [TESTING.md](TESTING.md), and [KNOWN_LIMITATIONS.md](KNOWN_LIMITATIONS.md).

## Stack decision

TypeScript, React, Vite, Three.js, Zustand, and Vitest are used for the initial browser prototype. The Three.js scene is intentionally imperative and reads simulation snapshots; React and Zustand manage the command interface and UI state. See [ARCHITECTURE.md](ARCHITECTURE.md) for alternatives and when to revisit them.
