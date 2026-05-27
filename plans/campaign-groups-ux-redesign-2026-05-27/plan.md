# Plan

## Parallelism Decision

Implementation runs as a local controller rather than spawned subagents. The changed UI is concentrated in
`server/src/ui.ts`, where markup, CSS, DOM IDs, and inline handlers are tightly coupled. Splitting edits across agents
would create merge risk without meaningful speedup.

## Lanes

1. Audit and design system alignment
   - Capture the current pain points in `docs/FRONTEND_AUDIT.md`.
   - Lock a rubric before coding.

2. Implementation
   - Rebuild the Campaign > `Nhóm` markup into a task-led workbench.
   - Add scoped CSS for the new group workbench.
   - Preserve all IDs and existing function calls.

3. Evaluation
   - Run lint, typecheck, syntax checks, and build where available.
   - Run Playwright visual QA at mobile, tablet, and desktop widths.
   - Update `docs/FRONTEND_FINAL_REPORT.md` and meta-harness artifacts.
