# Implementation Status Matrix

Last reviewed: 2026-06-01.

Tài liệu này giúp dev, agent và operator biết phần nào đã có trong code, phần nào mới là docs/plan, issue nào đang
chịu trách nhiệm implement, và đọc file nào trước khi làm.

## 1. Legend

| Status | Nghĩa |
| --- | --- |
| `existing` | Đã có surface chạy được trong repo hiện tại |
| `partial` | Đã có nền hoặc primitive, nhưng thiếu operating layer/gate/log/schema |
| `docs-only` | Đã có playbook/schema trong docs, chưa có implementation đáng tin |
| `missing` | Chưa có implementation rõ ràng |
| `blocked-by-policy` | Có primitive nhưng không được chạy trực tiếp ở batch scale; phải qua queue/authorization |

## 2. Current Code Surface

| Area | Current status | Existing surface | Gap | Issue |
| --- | --- | --- | --- | --- |
| SDK Zalo primitives | `existing` | Group create/name/avatar/settings/deputy/owner/invite/remove/block/history/send message/login QR | Chỉ là primitive, không phải operating workflow | N/A |
| Phase 1 store | `partial` | Account snapshots, Zalo accounts, profile sets, lead sources, phone leads, group candidates, group members, action queue, conversation events, customer stage history, notifications, agent jobs | Thiếu operating registry chuẩn cho Account/Group/Customer/Data/Business Inventory | `#20` |
| Phase 1 action queue | `partial` | Queue action types: resolve phone, inspect group, join group, scan member, send message, friend request, invite group, post group, update profile | Thiếu Run Authorization fields, policy evaluator, risk/approval reason, human/block workflow | `#21` |
| Account roles/status | `partial` | `scan`, `friend`, `invite`, `group_care`, `inbox_sale`, `cskh`; status warming/active/limited/reported/locked | Thiếu guardian owner, human deputy, engagement bot, unified private care bot, recovery lookup, SIM/phone readiness | `#22` |
| Profile set | `partial` | Avatar path, display name, bio, target segment, script ID | Thiếu persona score, role fit, recovery/health gate, versioned Account Profile Blueprint | `#22` |
| Target Group Blueprint | `docs-only` | Docs define blueprint and readiness states | Chưa có persisted blueprint library, expansion boundary, setup planner | `#23` |
| Real owned group registry | `partial` | Account snapshots can show group summaries; group candidates exist for source groups | Thiếu owned group record, role roster, settings profile, setup state, live operating state | `#23` |
| Group setup actions | `partial` | SDK/MCP direct tools can create group, change identity/settings/roles/owner | Phase 1 queue chưa có setup action types và verification; direct batch mutation không an toàn | `#23` |
| Business inventory | `docs-only` | Docs define product/offer/policy/campaign/partner/asset/fulfillment libraries | Chưa có registry, approval/version/retrieval gate | `#24` |
| BYT brand concept alignment | `docs-only` | [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md) defines BYT concept, B2B2C model, membership, đại sứ, trạm chạm, alliance and guardrails | Chưa có persisted brand profile/policy gate để agent auto-check output lệch concept | `#24` / `#31` |
| Target customer research | `docs-only` | Docs define research pack, segment scoring, trust bar, brand fit and group implications | Chưa có persisted research pack hoặc link bắt buộc từ blueprint sang research evidence | `#20` / `#23` |
| Source discovery | `partial` | Import links, inspect link, join/scan members, enrich gender, score basic candidate | Thiếu V2 metrics, source buckets, large-weak-match research bucket, source quality tier | `#25` |
| Approved Invite Audience | `docs-only` | Docs define audience header/member schema | Existing invite/message batch can use raw UIDs/group members but chưa có approved audience record | `#26` |
| Invite batch | `partial` | Message campaigns, group-invite batch, dry run, rate limits, stats, duplicate guard | Thiếu invite conversion pack metadata, sender persona validation, image/message variants as first-class records | `#26` |
| Invite-to-care handoff | `docs-only` | Docs define handoff and onboarding logic | Chưa có handoff record, care asset selection, private onboarding queue | `#27` |
| Customer care profile | `partial` | Phone leads, group members, customer stage history, bot user/thread memory, synced messages | Thiếu unified customer profile, memory item with confidence/sensitivity/expiry, multi-track state | `#28` |
| Unified private care bot | `partial` | Existing bot memory and inbox/conversation events; legacy roles `inbox_sale`/`cskh` | Thiếu mode policy, reply signal analysis, human confirmation gate, context pack | `#29` |
| Sale kit | `docs-only` | Docs define Sale Kit Pack, eligibility, usage log | Chưa có storage/retrieval/eligibility/logging | `#30` |
| Quote follow-up | `docs-only` | Docs define quote states and follow-up limits | Chưa có quote record, state transition, follow-up scheduler/log | `#30` |
| Content care | `partial` | Queue supports `post_group`; docs define rhythm/campaign/content memory | Thiếu care program records, content quality gate, anti-repeat memory, schedule planner | `#31` |
| Moderation | `partial` | SDK can read history, delete message, remove/block member, update settings | Chưa có moderation task/safety signal/ladder/authorized queue actions | `#32` |
| Group operating snapshot | `partial` | Dashboard has Phase 1 stats, group invite stats, message campaign stats | Thiếu live group snapshot, health state, group-specific metrics, daily/two-week cadence | `#33` |
| MCP operating tools | `partial` | Phase 1 MCP tools and raw Zalo MCP tools | Thiếu operating-level tools for registry/blueprint/inventory/audience/customer/snapshot/run plan | `#34` |
| Agent jobs | `partial` | Jobs for discovery, inspect, score, care sample, mapping, content, queue, run queue, audit | Thiếu dependency across operating records and audit feedback loop | `#34` |

## 3. Issue-To-Implementation Map

| Issue | Slice | Starts from | Must not rebuild | Demo when done |
| --- | --- | --- | --- | --- |
| `#20` | Operating registry foundation | Existing Phase 1 store | Existing account/lead/group/action/job records | Agent can fetch compact operating context |
| `#21` | Run Authorization | Existing action queue | Queue execution and daily limits | Block/approve/auto-approve decisions are visible and tested |
| `#22` | Account readiness | Existing Zalo accounts and profile sets | Session snapshots and account status | Operator can find QR recovery and allowed role scope |
| `#23` | Group blueprint/setup | SDK group primitives and Phase 1 queue | Direct SDK methods | Blueprint creates setup plan and verification state |
| `#24` | Business inventory | Docs schema | Existing product/ZBusiness SDK models are not enough | Bot can retrieve approved price/policy/script refs |
| `#25` | Source scoring V2 | Existing group candidates | Import/inspect/scan routes | Candidate bucketed by full metric model |
| `#26` | Invite audience/batch V2 | Existing message campaigns and group invites | Queue/rate limit/dedupe logic | Approved audience powers invite batch with persona validation |
| `#27` | Invite-to-care handoff | Existing invite outcomes and conversation events | Invite batch execution | Join/reply outcome creates onboarding/care handoff |
| `#28` | Customer profile/memory/state | Leads, members, bot memory, stage history, messages | Existing stage history route | Customer context pack includes source, group, memory, state |
| `#29` | Unified private care bot | Bot memory and conversation events | Existing inbox/logging | Bot proposes mode-aware reply or human handoff |
| `#30` | Sale kit/quote follow-up | Business inventory and customer profile | Existing message queue | Sale kit and quote follow-up state are logged and reportable |
| `#31` | Content care | Existing `post_group` action | Queue execution | Content plan generates gated post queue and content memory |
| `#32` | Moderation | SDK moderation primitives | Direct delete/remove/block batch calls | Safety signal creates authorized moderation task |
| `#33` | Group snapshot | Existing dashboard/stats | Existing stats routes | Snapshot reports health, drift, metrics and next action |
| `#34` | Agent run plan/MCP | Existing MCP + agent jobs | Raw mutating tool bypass | Agent creates run plan, queue work and audit feedback |

## 4. Implementation Readiness By Track

| Track | Ready to implement now? | Reason | First issue |
| --- | --- | --- | --- |
| Registry/data foundation | Yes | Docs and current store are clear enough | `#20` |
| Run Authorization | Yes | Existing queue already has guards; can extend safely | `#21` |
| Account readiness | Yes | Existing account/profile/session data is enough for P1 | `#22` |
| Group setup | Yes, after `#21` | SDK primitives exist; needs queue/gates | `#23` |
| Business inventory | Yes | Pure storage/retrieval first, no external dependency | `#24` |
| Target customer research | Yes | Docs define record/template; can start as Data Library record and blueprint ref | `#20` / `#23` |
| Source scoring | Yes | Existing group candidate flow already works | `#25` |
| Invite V2 | After `#22-#25` | Needs account readiness, target group and source scoring | `#26` |
| Private bot | After `#24` and `#28` | Needs customer context and business inventory | `#29` |
| Sale kit/quote | After `#24`, `#28`, `#29` | Needs inventory, customer state and bot mode | `#30` |
| Content/moderation/snapshot | After core records | Needs group/role/settings and content/customer logs | `#31-#33` |
| Agent operating MCP | Last integration layer | Needs most records/tools to exist | `#34` |

## 5. Known Tech Risks

| Risk | Why it matters | Mitigation |
| --- | --- | --- |
| Direct raw MCP tools bypass queue | Agents can mutate Zalo state without audit | Operating tools must enqueue; raw tools are operator-only |
| Business inventory not versioned | Bot may quote stale price/policy | Require approved/versioned inventory refs |
| Account role mismatch | Invite/profile can reduce trust or risk account | Account readiness gate before outbound/setup |
| Customer duplicate identity | Same person can appear across phone lead, group member, chat | Customer identity merge and evidence refs |
| Over-broad automation | New segment/claim/owner transfer should not auto-run | Human approval gates for strategic or asset-critical changes |
| Content repetition | Groups can feel spammy after a few weeks | Content memory and 4-week review |
| Moderation without log | Open groups can become risky or messy | Moderation task and ladder |

## 6. How To Update This Matrix

Update this file whenever one of these changes:

- A PR adds a new operating record, route, MCP tool, or dashboard surface.
- A PR closes one of issues `#20-#34`.
- A docs-only concept becomes implemented.
- A primitive becomes queue-protected.
- A field or term is renamed in [`CONTEXT.md`](CONTEXT.md) or [`zalo-operating-data-model.md`](zalo-operating-data-model.md).

Minimum update:

1. Change the row status.
2. Add the new surface.
3. Link the issue/PR in the row if useful.
4. Update `Known Tech Risks` if the risk is closed or a new risk appears.
