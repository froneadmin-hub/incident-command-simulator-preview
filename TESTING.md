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

## DEV-RESET-002 manual checks

- [x] Overview is the default page; every navigation entry opens its corresponding training area.
- [x] Quick, full, unassisted and sandbox entries launch the retained scenario.
- [x] Leaving the exercise for the suite pauses it; continuing returns to the same in-memory exercise.
- [x] Record a decision rationale, end the exercise, enter reflection and an alternative approach, and save.
- [x] The exercise appears in development history after reload; it shows the learner's own notes and recorded messages without scoring.
- [x] Save an HTTP(S) guidance link; a `javascript:` URL is rejected visibly. Removal is available from the saved list.
- [x] Change the default simulation speed and verify it persists after reload.
- [x] Unsupported command text is explicitly reported; existing hose and status commands still work.
