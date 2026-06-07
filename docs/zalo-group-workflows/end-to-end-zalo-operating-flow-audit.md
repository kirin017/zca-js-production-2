# End-To-End Zalo Operating Flow Audit

Tài liệu này rà lại toàn bộ flow Zalo theo các playbook hiện có và đối chiếu nhanh với implementation surface trong
repo. Mục tiêu là giữ một **operating spine** duy nhất để các agent không nhảy thẳng vào kéo người, setup nhóm hoặc đăng
content khi các gate trước đó chưa đạt.

## 1. Boundary Thuật Ngữ

`Zalo Operating` không thay thế các khái niệm đã có. Nó là lớp điều phối để các khái niệm đó chạy đúng thứ tự.

| Term | Nghĩa đúng | Không phải |
| --- | --- | --- |
| `Zalo Community OS` | Toàn bộ hệ sinh thái community commerce trên Zalo: chiến lược, group, content, CRM, sale, repeat, CTV, điểm bán | Một workflow triển khai cụ thể |
| `Zalo Operating` | Lớp vận hành kiểm soát bên trong Zalo Community OS: spine, data model, role, queue, care, bot mode, metrics, audit | Tên mới cho toàn bộ strategy, hoặc chỉ là group setup |
| `Zalo Operating Spine` | Thứ tự end-to-end bắt buộc để không dùng playbook sai chỗ | Data schema, dashboard hoặc agent runner |
| `Zalo Operating Data Model` | Bộ record dùng chung để lưu blueprint, audience, snapshot, profile, log, sale kit, content memory, moderation task | Prompt history, Excel rời hoặc bot memory tạm |
| `Group Strategy` | Quyết định vì sao nhóm tồn tại, cho ai, promise gì, funnel gì | Tạo nhóm thật trên Zalo |
| `Group Setup` | Thao tác tạo/cài nhóm thật: owner, role, setting, welcome, verify | Nghiên cứu thị trường hoặc đặt chiến lược |
| `Agent Runner` | Lớp agent/job/tool chạy việc theo queue, Run Authorization và guardrail | Người quyết định chiến lược hoặc direct outbound không log |
| `Unified Private Care Bot` | Account inbox user-facing cho care/sale/CSKH/CTV theo mode nội bộ | Group host, invite account, moderation bot hoặc owner |

Quy tắc chống trùng logic:

- Khi nói về **toàn hệ sinh thái**, dùng `Zalo Community OS`.
- Khi nói về **lớp vận hành kiểm soát**, dùng `Zalo Operating`.
- Khi nói về **thứ tự chạy**, dùng `Zalo Operating Spine`.
- Khi nói về **schema/state**, dùng `Zalo Operating Data Model`.
- Khi nói về **tạo/cài nhóm thật**, dùng `Group Setup`.
- Khi nói về **job/tool chạy automation**, dùng `Agent Runner`.

## 2. Operating Spine

Flow chuẩn:

```text
Market Intelligence Layer
-> Brand Strategy Layer
-> BYT Brand Concept Alignment
-> Group Strategy
-> Target Group Blueprint Library
-> Zalo Operating Library Registry
-> Business Inventory Registry
-> Group Identity Pack
-> Zalo Account Readiness + Account Profile Blueprint
-> Group Setup + Settings/Profile/Role Roster
-> Source Group Discovery + Group Candidate DB
-> Approved Invite Audience
-> Invite Conversion Pack
-> Invite-to-Care Handoff
-> Owned Group Care Program
-> Unified Private Care Bot
-> Sales / CTV / CSKH / Human Confirmation
-> Moderation + Open Community
-> Group Operating Snapshot
-> Agent Runner + Audit Feedback Loop
```

Cross-channel boost là nhánh phụ theo chiến dịch, không phải nhịp chính:

```text
Owned Group Care Program
-> Occasional Boost Slot
-> Channel Boost Link
-> Destination Asset
-> return to Zalo / inbox / CRM / order
```

## 3. Flow Coverage

| Flow stage | Source docs | Current status | Gap / grill point |
| --- | --- | --- | --- |
| Market intelligence | [`zalo-community-comprehensive-research-distill.md`](zalo-community-comprehensive-research-distill.md), [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md) | Good | Cần tách rõ discovery để nghiên cứu thị trường và discovery để tạo invite audience |
| Brand strategy | [`CONTEXT.md`](CONTEXT.md), [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md), [`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md) | Good | Brand concept BYT đã có file riêng; cần giữ file này là gate cho agent/content/sale kit |
| Group strategy | [`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md) | Good | Nhóm lõi đã có membership/trạm chạm/liên minh; cần lưu thành blueprint records khi triển khai thật |
| Target Group Blueprint | [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good | Logical schema đã có; cần quyết định lưu Markdown/CSV/JSON hay Phase 1 store |
| Operating libraries | [`zalo-operating-library-registry.md`](zalo-operating-library-registry.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good in docs, not persisted | Cần lưu Account/Group/Customer/Data Library để lookup recovery, owner, role, context và provenance |
| Business inventory | [`business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good in docs, not persisted | Cần chuẩn hóa Product/SKU, Offer/Pricing, Policy/Guardrail, Program/Campaign, Partner/Leader, Asset/Rights, Fulfillment trước khi scale bot/sale/content |
| Group identity/naming/avatar | [`optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md) | Good | Có score, output pack, avatar cue; cần asset workflow thật nếu gen ảnh hàng loạt |
| Account readiness/profile | [`zalo-account-readiness-and-profile-blueprint.md`](zalo-account-readiness-and-profile-blueprint.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good in docs, not persisted | Có SIM/profile/health/readiness, primary mobile session và QR recovery model; cần quyết định inventory lưu ở đâu |
| Group setup | [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md) | Good in docs, partial in queue | Phase 1 queue chưa có action type cho create group, avatar, settings, role, owner transfer |
| Source discovery | [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md) | Good | Browser adapter output contract đã có trong agent runner; cần link rõ sang candidate DB import |
| Approved invite audience | [`CONTEXT.md`](CONTEXT.md), [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good | Logical schema đã có; cần quyết định storage |
| Invite conversion | [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md) | Good | Metrics và templates đủ; cần enforce opt-out/negative feedback ở queue layer khi chạy thật |
| New member onboarding | [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md) | Good | Silent onboarding/private drip/public batch đã rõ |
| Group care content | [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md), [`zalo-community-comprehensive-research-distill.md`](zalo-community-comprehensive-research-distill.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Medium | `Content Memory` schema đã có; `Content Quality Gate` score formula còn thiếu |
| Unified private bot | [`CONTEXT.md`](CONTEXT.md), [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md), [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md) | Good in docs, partial in code | Code Phase 1 role vẫn là `inbox_sale`/`cskh`; cần map sang unified private bot mode hoặc đổi model |
| Sales/CTV/CSKH handoff | [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md), [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md) | Good | `Sales Handoff Task` có field; CTV/CSKH task chưa tách schema riêng |
| Sale kit conversion/follow-up | [`sale-kit-conversion-and-follow-up-playbook.md`](sale-kit-conversion-and-follow-up-playbook.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good in docs, not persisted | Có `Sale Kit Pack`, eligibility, follow-up và usage log; cần quyết định lưu JSON/CSV hay Phase 1 store |
| Quote follow-up | [`quote-follow-up-playbook.md`](quote-follow-up-playbook.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good in docs, not persisted | Có state/policy/logical schema; cần quyết định lưu chung care log hay record riêng |
| Customer state/level | [`customer-state-and-level-model.md`](customer-state-and-level-model.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good in docs, not persisted | Có multi-axis state và level model; cần quyết định lưu trong profile hay bảng/state riêng |
| Customer profile/memory | [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good in docs, partial in code | Logical schema đã có; server hiện có memory đơn giản, chưa persist đủ consent/expiry/sensitivity |
| Open community/moderation | [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md) | Good in docs, partial in queue | SDK có delete/remove/block nhưng Phase 1 queue chưa có moderation action types |
| Operating snapshot/reporting | [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md), [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Good | Logical schema đã có; chưa có persisted dashboard cho `Group Operating Snapshot` |
| Agent runner | [`agent-runner-operating-model.md`](agent-runner-operating-model.md) | Good | Agent job types khớp docs; moderation/setup/private bot implementation jobs chưa tách |
| Cross-channel engagement | [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md) | Paused but documented | Không tiếp tục boost metrics khi chưa mở lại nhánh này |

## 4. Implementation Reality Check

Repo hiện hỗ trợ tương đối tốt phần Phase 1:

- `phase1_import_group_links`
- `phase1_inspect_group_links`
- `phase1_scan_group_members`
- `phase1_enqueue_action`
- `phase1_run_next_action`
- `phase1_get_dashboard`
- `phase1_create_agent_job`
- `phase1_claim_agent_job`
- `phase1_complete_agent_job`

Action queue hiện có:

```text
resolve_phone
inspect_group
join_group
scan_group_member
send_message
send_friend_request
invite_group
post_group
update_profile
```

Direct SDK/API có thêm các primitive phục vụ setup/moderation:

```text
createGroup
changeGroupName
changeGroupAvatar
addUserToGroup
addGroupDeputy
removeGroupDeputy
changeGroupOwner
updateGroupSettings
getGroupChatHistory
deleteMessage
removeUserFromGroup
addGroupBlockedMember
getGroupBlockedMember
upgradeGroupToCommunity
```

Vì vậy docs đang đúng về chiến lược, nhưng implementation chưa có queue hóa đầy đủ cho:

- group setup actions;
- role/settings/owner verification actions;
- moderation actions;
- unified private bot profile/mode/memory actions.

Không nên để agent gọi direct tools cho các phần này hàng loạt trước khi có queue/log/Run Authorization.
Nếu dữ liệu chuẩn và action nằm trong policy đã duyệt, runner có thể tự chạy bằng `Policy Auto-Approval`; approval không
nhất thiết là người bấm tay từng action.

## 5. Main Gaps To Resolve

### Gap 1: Master Data Schema

Initial logical schema đã được tạo ở [`zalo-operating-data-model.md`](zalo-operating-data-model.md) cho:

- `Zalo Operating Library Registry`
- `Account Library`
- `Group Library`
- `Customer Library`
- `Data Library`
- `Business Inventory Registry`
- `Product And SKU Library`
- `Offer And Pricing Library`
- `Policy And Guardrail Library`
- `Program And Campaign Library`
- `Partner And Leader Library`
- `Target Group Blueprint Library`
- `Zalo Account Record`
- `Account Profile Blueprint`
- `Approved Invite Audience`
- `Group Operating Snapshot`
- `Customer Care Profile`
- `Customer Operating State`
- `Care Interaction Log`
- `Sale Kit Pack`
- `Sale Kit Usage Log`
- `Quote Follow-Up Record`
- `Content Memory`
- `Moderation Task`

Việc còn lại là quyết định record nào lưu ở docs/CSV/JSON tạm và record nào đưa vào Phase 1 store.

### Gap 2: Setup Queue Boundary

Group setup đang được mô tả như workflow, nhưng Phase 1 action queue chưa có action type tương ứng.

Khuyến nghị P1.1:

```text
create_group
apply_group_identity
update_group_settings
add_group_role
transfer_group_owner
verify_group_setup
```

Tất cả action này phải có log và phải phân biệt direct operator run với agent-generated queue.

Queue boundary nên tách theo Run Authorization:

| Setup action | Default authorization |
| --- | --- |
| `verify_group_setup` | `auto_approved_by_policy` |
| `apply_group_identity` | Auto-run nếu blueprint/version/group match; human approve lần đầu nếu asset mới |
| `update_group_settings` | Auto-run nếu settings profile version đã duyệt và group nằm đúng blueprint |
| `add_group_role` | Auto-run nếu UID nằm trong approved role roster; human approve nếu role ngoài roster |
| `create_group` | Auto-run trong approved expansion boundary; human approve nếu segment/promise mới |
| `transfer_group_owner` | `human_approval_required` mặc định vì asset-critical |

### Gap 3: Unified Bot vs Existing Account Roles

Docs đã chốt một user-facing `Unified Private Care Bot Account`, nhưng server role hiện vẫn tách:

```text
group_care
inbox_sale
cskh
```

Hai cách xử lý:

1. Giữ role cũ trong code, thêm `private_bot_mode` ở conversation/task layer.
2. Đổi role model sang `private_care` và dùng mode nội bộ cho sale/CSKH/CTV.

Khuyến nghị: P1 giữ code role cũ để ít đụng hệ thống, nhưng docs/runner phải coi `inbox_sale` + `cskh` là legacy role
alias của Unified Private Care Bot nếu cùng một account vận hành.

### Gap 4: Open Community Action Safety

Docs đã có `Moderation Ladder`, nhưng queue chưa có action:

```text
delete_group_message
remove_group_member
block_group_member
lock_group_messages
```

Khuyến nghị: chưa mở full community rộng nếu chưa có moderation task/queue hoặc human trực.

### Gap 5: Content Quality Gate

Docs nói cần `Content Quality Gate`, nhưng chưa có score formula.

Khuyến nghị: score 100 điểm theo:

- entry promise fit;
- segment fit;
- CTA clarity;
- trust;
- brand voice;
- safety/claim;
- repetition risk;
- visual fit;
- conversion relevance.

### Gap 6: Customer Memory And Consent

Docs đã chốt memory/profile rất tốt, nhưng implementation mới có bot memory đơn giản. Nếu unified bot chạy thật, thiếu
memory chuẩn sẽ làm bot trả lời lệch, quên opt-out hoặc dùng dữ liệu nhạy cảm sai cách.

Khuyến nghị: trước khi auto care 1-1 ở scale, cần data model và guardrail cho:

- source/confidence;
- sensitivity;
- expiry/review;
- usable-in-reply;
- opt-out.

### Gap 7: Sale Kit Storage And Bot Execution

Docs đã có sale kit playbook, eligibility gate, follow-up sequence, usage log và logical schema. Implementation chưa thấy
persisted record riêng cho `Sale Kit Pack` hoặc `Sale Kit Usage Log`.

Khuyến nghị P1:

- bắt đầu bằng 4 kit lõi: buyer trial, pain solution, CTV starter, partner starter;
- lưu kit/version/approval bằng JSON/CSV/docs nếu chưa đưa vào store;
- chỉ cho Unified Private Care Bot dùng kit đã `approved_for_small_test` trở lên;
- ghi usage log mỗi lần gửi/follow-up;
- review theo reply, order intent, buyer, CTV signup, partner lead và opt-out trước khi scale.

### Gap 8: Quote Follow-Up Storage

Docs đã tách quote follow-up thành nhánh riêng sau khi báo giá. Implementation chưa có record riêng để lưu quote state,
touch count, next follow-up và stop reason.

Khuyến nghị P1:

- lưu tối thiểu `Quote Follow-Up Record` khi bot/sale báo giá;
- dùng `seen_no_reply` chỉ khi read signal đáng tin, còn lại dùng `delivered_no_reply` hoặc `no_signal_no_reply`;
- giới hạn mặc định 2 follow-up sau quote;
- nếu có price/trust/product-fit objection, lưu Reply Signal Analysis để cải thiện offer và script;
- nếu có order intent, tạo draft order/Sales Handoff Task, không xử lý tiền trong quote record.

### Gap 9: Customer Operating State Persistence

Docs đã tách trạng thái khách hàng thành nhiều trục: entry track, purchase, quote, follow-up, support, CTV, referral,
partner/điểm bán, risk và level vận hành. Implementation hiện chưa có persisted Customer Operating State đầy đủ.

Khuyến nghị P1:

- lưu tối thiểu các field state trong `Customer Care Profile`;
- không dùng một lifecycle stage duy nhất để thay thế purchase/CTV/referral/support state;
- tính `Customer Operating Level` bằng rule đơn giản trước, chưa cần ML;
- support/risk active phải override sale follow-up bằng `care_priority=urgent`;
- mỗi lần mua, quote, follow-up, support, CTV/referral/partner signal đều cập nhật state + source + confidence.

### Gap 10: Zalo Account Readiness Inventory

Docs đã tách account thành tài sản vận hành: SIM/recovery, Account Profile Blueprint, Account Health State và role-specific
readiness. Implementation hiện chưa có account inventory đầy đủ ngoài role/session bề mặt.

Khuyến nghị P1:

- tạo inventory tối thiểu cho các account đang dùng: account_id, role, profile version, health state, recovery owner, primary mobile device, desktop session status;
- không cho runner dùng account nếu chưa `role_ready` hoặc health xấu;
- account phải logged-in ổn trên điện thoại; nếu desktop/API logout thì pause queue, quét QR từ đúng điện thoại, verify quyền rồi mới resume;
- Guardian Owner không nối bot/outbound; Invite Account không host/sale/owner;
- profile changes phải versioned, không đổi ad hoc trong batch;
- account health xấu phải audit source/message/role thay vì chỉ đổi nick chạy tiếp.

## 6. Recommended Next Grill Order

Không nên tiếp tục tất cả nhánh cùng lúc. Thứ tự nên chốt:

1. `Zalo Account Readiness Inventory`: account nào role-ready, health state, profile version.
2. `Setup Queue Boundary`: setup nhóm nào cần queue, action nào chỉ operator direct.
3. `Unified Private Bot Implementation Mapping`: giữ role legacy hay đổi role mới.
4. `Content Quality Gate + Content Memory`: để tự động gen nội dung không lặp và không sai claim.
5. `Moderation Queue Boundary`: trước khi mở nhiều nhóm tương tác.
6. Cross-channel boost: chỉ mở lại sau khi group care ổn.

## 7. Current Verdict

Flow chiến lược đã đủ để vận hành P1 thủ công/có agent hỗ trợ:

```text
research -> blueprint -> setup -> source discovery -> invite -> care -> private bot handoff -> audit
```

Flow chưa đủ để tự động hóa sâu ở scale nếu chưa bổ sung:

```text
data model -> setup queue -> unified bot implementation mapping -> content memory -> moderation queue
```
