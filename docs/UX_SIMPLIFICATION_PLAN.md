# UX Simplification Plan

Date: 2026-05-21

## Simplified Navigation

Primary navigation should contain only:

- API
- Chat AI
- Listener
- Accounts
- Campaigns

Secondary/advanced surfaces should remain available contextually:

- API History from the API response toolbar.
- Datasets from Chat AI and export flows.
- MCP sessions as an advanced hidden panel, not a primary tab.
- Proxy setup collapsed inside the account sidebar and account manager.

## Simplified Page Structure

API:

- Left pane: account, search, method status filters, method list, args.
- Main pane: response viewer.
- Secondary action: History.
- Main CTA: Send.

Chat AI:

- Top controls: account, MCP status/connect, New chat, History, Datasets, Tools.
- Main pane: conversation.
- Secondary panel: chat session history with delete controls.
- Main CTA: Send.

Listener:

- Account selector, compact event filters, connect/disconnect, clear log.
- Main CTA: Connect.

Accounts:

- Account overview, status/sync actions, friends/groups, bot, export, proxy assignment.
- Main CTA: Sync all.

Campaigns:

- Dashboard, Leads, Groups, Queue.
- Advanced pages hidden by default: Accounts, CRM Sync.
- Main CTA depends on view:
  - Dashboard: Refresh.
  - Leads: Import.
  - Groups: Import group links.
  - Queue: Run next.

## Recommended Route Changes

No server route changes are needed.

The `/ui` route should preserve all panels and functions, but primary navigation should no longer expose low-value utility tabs by default.

## Sidebar/Navbar Changes

- Keep account list visible.
- Keep Add account as the primary sidebar action.
- Collapse proxy settings by default.
- Rename product tabs to plain, product-oriented labels instead of implementation labels.
- Hide MCP/Data/History from primary nav.

## Features Removed From Primary UI

- MCP primary tab.
- Data primary tab.
- History primary tab.
- Phase 1 Accounts subtab.
- Phase 1 CRM Sync subtab.
- Manual Phase 1 create-action card.
- Destructive active-chat delete button in the chat toolbar.

## Features Moved To Secondary UI

- API History: API response toolbar.
- Datasets: Chat AI toolbar and export-generated flow.
- MCP tools: Chat AI status/connect and tools drawer.
- Proxy creation: collapsed sidebar section and account manager proxy panel.
- Chat deletion: chat history panel session rows.

## Features Hidden For Later

- Standalone MCP sessions page.
- Standalone Data page as a primary tab.
- Standalone History page as a primary tab.
- Phase 1 Accounts.
- Phase 1 CRM Sync.
- Manual Phase 1 action creation.

## Empty And Error States Needed

- API: no account selected, no method selected, invalid args, request error.
- Chat: no account selected, no conversation, MCP unavailable, streaming error.
- Listener: no account selected, no events yet, disconnected/error.
- Accounts: no account, no friends/groups synced yet, bot logs unavailable.
- Campaigns: no Phase 1 data, empty leads/groups/queue, action failures.
- Data: no datasets saved.
- History: no API calls yet.

## New Simplified User Flow

1. Add or select an account in the sidebar.
2. Use API or Chat AI as the main work surface.
3. Use Listener only when monitoring live events.
4. Use Accounts for account health/sync/export.
5. Use Campaigns for Phase 1 operational work.
6. Open History, Datasets, Tools, or proxy settings only when the active workflow requires them.
