# Documentation Index

This folder is the source of truth for repository documentation. Keep active documents here and keep dated,
superseded, or evidence-only material out of the deployment repo unless it is explicitly needed for traceability.

## Current Product And Operations Docs

- `PRODUCTION_RUNBOOK.md` - production runtime, deployment, health checks, rollback, and operations notes.
- `VERCEL_SUPABASE_DEPLOYMENT.md` - target Vercel + Supabase deployment path and current worker split.
- `FRONTEND_AUDIT.md` - current frontend audit thread and active UI constraints.
- `FRONTEND_FINAL_REPORT.md` - latest frontend validation summary. Older entries inside the file are historical notes.
- `DESIGN_SYSTEM_NOTES.md` - current UI token/component direction for the main operations console.
- `DESIGN_SYSTEM.md` - original baseline design-system notes retained for reference.

## Domain Docs

- `community-commerce-os/` - product strategy, business model, operating model, and Zalo growth domain documents.
- `zalo-group-workflows/` - workflow-level operating docs for Zalo groups, accounts, source groups, moderation, and implementation status.
- `agents/` - repository agent operating docs, issue tracking, and triage labels.

## Execution Plans And Specs

- `superpowers/plans/` - current implementation plans that are still useful for active work.
- `superpowers/specs/` - detailed specs produced by the planning workflow.
- `archive/` - placeholder for local or separately retained historical material.

## QA Evidence

- `frontend-qa/` - latest active frontend QA screenshots and reports only.
- Older screenshots, logs, snapshots, and browser evidence should stay out of the deployment repo by default.

## Archive Policy

Archived files are not current product guidance unless an active doc links to them explicitly. Bulky archive payloads
are ignored in the deployment repo to keep Git history and Vercel clones small.
