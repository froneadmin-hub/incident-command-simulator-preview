# Testing

## Automated checks

```sh
npm run test
npm run lint
npm run build
```

Simulation tests run in Node without WebGL. They cover pause/fixed-step progression, crew task transitions and movement, effect on water/fire state, duplicate active task rejection, and deterministic repeatability.

## Manual DEV-001 acceptance checklist

- [ ] `npm run dev` opens the command simulator shell.
- [ ] 3D street, houses, fire, personnel, and two appliances render in the main view.
- [ ] Drag orbits; wheel zooms; right-drag or Shift-drag pans; camera interactions do not dispatch commands.
- [ ] Incident clock advances; pause/resume and 1×/2×/4× controls change progression.
- [ ] “Deploy hose reel” starts a task; personnel visibly move after equipment collection.
- [ ] Fire state changes only after the crew reaches the application phase; water reserve is consumed.
- [ ] Request report yields a message based on actual task state.
- [ ] Unsupported typed instruction shows a visible error without mutating simulation state.
- [ ] Scene remains usable on a narrow viewport.
- [ ] No hidden model values, casualty status, or operational advice are exposed in the normal UI.

## Future test areas

Add targeted tests before introducing each system: navigation and collision; inventory ownership; conflicting tasks; delayed mobilisation; command target validation; information boundaries; save/load; event sourcing and replay; resource/timestep invariants. Browser end-to-end testing is not configured in DEV-001.
