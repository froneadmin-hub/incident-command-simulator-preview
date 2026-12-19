# Validation register

This register records model maturity, not formal accreditation.

| Behaviour/system | Status | Evidence / limitation | Required next validation |
|---|---|---|---|
| Training navigation and mode entry | Implemented but unvalidated | UI paths enter one existing scenario; mode labels do not change simulation rules | Browser interaction coverage and user review |
| Reflective exercise record | Implemented but unvalidated | Saves learner-entered reflection, theme, decision notes and simulation communications locally; no automated judgement | Verify record lifecycle, persistence boundaries and export before wider use |
| User guidance links | Placeholder | HTTP(S) links saved locally; the platform does not ingest or validate their content | Review source provenance and safe reference handling |
| Instructor / participant knowledge | Not implemented | No AI instructor, participant-specific knowledge or contextual conversation | Define authoritative state and information-boundary contracts before dialogue |
| Simulation fixed-step progression and pause | Implemented but unvalidated | Covered by unit tests; timing policy is technical, not operational | Extend tests for speed and long-frame behavior |
| Reproducibility | Implemented but unvalidated | Same command/time input yields equal state; no random source yet | Add seeded RNG tests when stochastic behaviour is introduced |
| Crew movement | Simplified approximation | Straight-line interpolation, no obstacles or navigation mesh | Define navigation acceptance tests and validate against environment geometry |
| Task lifecycle | Simplified approximation | Collection/deploy/application stages; provisional durations | Validate task dependencies and wording with supplied training materials and SME review |
| Fire/smoke response | Simplified approximation | Abstract scalar and visual effect; no compartment physics | Review model scope and assumptions against authoritative sources and qualified subject-matter expertise |
| Hose/water reserve | Placeholder | Single provisional reserve and constant consumption | Confirm appliance/equipment specification sources before representing actual performance |
| Radio communications | Simplified approximation | Messages emitted on actual model transitions; no radio fidelity | Validate role, information boundaries, and protocol against supplied/local materials |
| Residential scene | Placeholder | Original procedural geometry, illustrative dimensions and layout | Review environment dimensions and accessibility for intended training scenarios |
| Casualty / RTC / water / HazMat / technical rescue | Not implemented | No corresponding models | Use validated scenario materials and documented domain review before implementation |
| Incident command/assessment | Not implemented | No doctrine or scoring model | Establish applicable current guidance and validated criteria before adding assessment |
| Exercise history persistence | Simplified approximation | localStorage on this browser; no export, sync or recovery | Validate migrations and provide explicit user export/import |
| Incident replay | Not implemented | No event-sourced simulation record | Define event schema and deterministic replay acceptance tests |

Never infer `validated` status from visual plausibility or passing software tests.
