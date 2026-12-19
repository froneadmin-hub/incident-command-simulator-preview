# Development roadmap

The revised direction prioritises professional incident-command practice and reflective learning over game mechanics or graphical complexity. Each stage keeps the running application intact and labels unvalidated models.

| Package | Objective | Status |
|---|---|---|
| DEV-RESET-001 | Audit the current app, identify reusable functionality and gaps | Complete |
| DEV-RESET-002 | Training suite foundation: navigation, launchable exercises, local reflection/history, user guidance links | Complete (foundation; scenario model remains partial) |
| DEV-RESET-003 | Authoritative incident state, participant knowledge and virtual exercise instructor | Planned |
| DEV-RESET-004 | Contextual command interaction, communications, optional voice/provider abstraction | Planned |
| DEV-RESET-005 | One complete incident exercise from mobilisation through handover/resolution | Planned |
| DEV-RESET-006 | Evidence-aware structured reflective debrief | Foundation started; planned to deepen |
| DEV-RESET-007 | Shared architecture for RTC, water rescue and HazMat exercises | Planned |
| DEV-RESET-008 | Focused command-skills exercises with reviewed learning materials | Planned |
| DEV-RESET-009 | Personal development themes and transparent follow-up suggestions | Foundation started; planned to deepen |
| DEV-RESET-010 | Visual, navigation, simulation and accessibility refinement | Planned |

## DEV-RESET-001 audit

**Retain:** React/TypeScript/Vite shell; direct Three.js renderer; procedural residential street and appliance geometry; camera orbit/zoom/pan; Zustand boundary; fixed-step simulation; crew movement/task stages; water/fire approximation; simulation pause/speed controls; Vitest and existing operational limitations documentation.

**Adapt:** The direct-to-incident launch becomes an overview-first training suite. Existing command panel, communication log and simulation controls become an exercise workspace. A local notebook and reflective record wrap the current scenario.

**Defer:** Instructor/LLM, voice, unknown-information model, scenarios beyond fire, resource mobilisation, assessment, detailed command doctrine, replay, and navigation/physics. They require a documented domain model and supplied/reviewed operational materials.

**Replace/remove:** The generic app title/entry flow and unused Vite demo assets. No functioning simulation or rendering feature was removed.

## DEV-RESET-002 acceptance

- Overview is the default landing area and provides functional paths to exercises, skills, sandbox, guidance, development history and settings.
- A user can start an existing scenario in quick, full, unassisted or sandbox mode and return to it without losing in-memory exercise state.
- The current 3D incident, camera, fixed-step clock, pause/speed, crew task and actual communications remain available.
- The user can record decision rationale, end the exercise, reflect on their experience and an alternative approach, and save a local record.
- Saved history shows evidence and user-selected themes without arbitrary scores.
- Users can save/remove their own HTTP(S) reference links; content is not represented as approved guidance.
- Browser persistence failures are surfaced. No API key, paid service, or external AI is required.
- Automated tests cover simulation reset and training data read/write validation.

## Next package

DEV-RESET-003 should establish typed incident entities, event history, participant-specific knowledge and a deterministic scenario configuration. Only then should instructor dialogue or autonomous scenario developments be added.
