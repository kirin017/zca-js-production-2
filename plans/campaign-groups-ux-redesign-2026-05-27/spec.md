# Campaign Groups UX Redesign

Date: 2026-05-27

## Objective

Redesign the `Nhóm` screen inside the Campaign tab so operators can understand and use the group workflow with less
visual load, while preserving every existing DOM ID, handler, and backend route.

## Scope

- Campaign tab, `Nhóm` subtab only.
- Preserve import, inspect, convert-to-members, score, scan, friend batch, message batch, gender enrich, refresh, and CSV
  actions.
- Preserve table data surfaces for group candidates and group members.
- Improve responsive behavior at `390x844`, `768x1024`, and `1440x900`.

## Non-Goals

- No backend route changes.
- No credentialed Zalo mutation during QA.
- No broad refactor of the monolithic HTML architecture.
