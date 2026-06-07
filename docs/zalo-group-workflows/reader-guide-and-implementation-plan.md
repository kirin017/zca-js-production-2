# Reader Guide And Implementation Plan

Tài liệu này là cửa vào cho người đọc. Không đọc folder này theo alphabet. Folder `docs/zalo-group-workflows/` có hai
luồng chính:

- **Vận hành**: người làm thị trường, setup nhóm, kéo người, chăm nhóm, sale/care, kiểm duyệt và báo cáo.
- **Tech**: người build data model, API, MCP, queue, bot, dashboard và agent runner.

Mục tiêu là để một người mới hiểu được nên đọc gì trước, output cần tạo là gì, và việc nào phụ thuộc việc nào.

## 1. Cách Đọc Nhanh

### Nếu chỉ có 30 phút

Đọc theo thứ tự:

1. [`README.md`](README.md) để biết folder có gì.
2. File này để biết đường đọc và kế hoạch triển khai.
3. [`implementation-status-matrix.md`](implementation-status-matrix.md) để biết code hiện có gì và issue nào build phần thiếu.
4. [`operator-template-pack.md`](operator-template-pack.md) để biết record/log nào cần điền.
5. [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) để biết tuần đầu chạy theo thứ tự nào.
6. [`end-to-end-zalo-operating-flow-audit.md`](end-to-end-zalo-operating-flow-audit.md) để hiểu spine tổng.
7. [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md) để hiểu setup nhóm thật.

Kết quả cần nắm:

- Zalo group không bắt đầu từ tạo nhóm, mà bắt đầu từ market/brand/group strategy.
- Brand concept canonical: Bếp Yêu Thương là hệ sinh thái F&B healthy, dinh dưỡng chủ động và cộng đồng B2B2C với
  slogan "Ăn lành - Uống sạch - Sống yêu thương"; không đọc hệ nhóm như chợ deal hoặc hệ tuyển CTV thuần túy.
- Mỗi nhóm cần blueprint, identity pack, role roster, settings profile, care plan và metrics.
- Tech không được gọi direct Zalo mutation hàng loạt; việc chạy thật phải qua queue, authorization và log.

### Nếu là người vận hành

Đọc các phần:

1. [`zalo-community-comprehensive-research-distill.md`](zalo-community-comprehensive-research-distill.md)
2. [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md)
3. [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md)
4. [`operator-template-pack.md`](operator-template-pack.md)
5. [`target-customer-research-and-segmentation.md`](target-customer-research-and-segmentation.md)
6. [`leader-pos-profile-and-group-development-playbook.md`](leader-pos-profile-and-group-development-playbook.md)
7. [`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md)
8. [`optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md)
9. [`zalo-account-readiness-and-profile-blueprint.md`](zalo-account-readiness-and-profile-blueprint.md)
10. [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md)
11. [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md)
12. [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md)
13. [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md)
14. [`sale-kit-conversion-and-follow-up-playbook.md`](sale-kit-conversion-and-follow-up-playbook.md)
15. [`quote-follow-up-playbook.md`](quote-follow-up-playbook.md)

Không cần đọc full [`zalo-operating-data-model.md`](zalo-operating-data-model.md) ngay từ đầu. Chỉ cần biết mỗi workflow phải để lại record/log nào cho
tech và agent dùng lại.

### Nếu là tech/agent implementer

Đọc các phần:

1. [`end-to-end-zalo-operating-flow-audit.md`](end-to-end-zalo-operating-flow-audit.md)
2. [`implementation-status-matrix.md`](implementation-status-matrix.md)
3. [`zalo-operating-data-model.md`](zalo-operating-data-model.md)
4. [`zalo-operating-library-registry.md`](zalo-operating-library-registry.md)
5. [`business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md)
6. [`zalo-account-readiness-and-profile-blueprint.md`](zalo-account-readiness-and-profile-blueprint.md)
7. [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md)
8. [`agent-runner-operating-model.md`](agent-runner-operating-model.md)
9. Các playbook liên quan trực tiếp đến issue đang làm.

Tech phải đối chiếu với code hiện có trước khi build. Repo đã có Phase 1 action queue, account/profile set, group
candidate, group member, message campaign, invite batch, customer stage, synced messages, agent jobs và MCP tools cơ bản.
Vì vậy phần lớn việc là **extend existing Phase 1**, không build lại từ đầu.

## 2. Bản Đồ Tài Liệu

| Nhóm tài liệu | Đọc khi nào | Output chính |
| --- | --- | --- |
| [`CONTEXT.md`](CONTEXT.md) | Khi cần thuật ngữ chuẩn hoặc compact context cho agent | Glossary và quyết định canonical |
| [`COMPACTION-CONTEXT.md`](COMPACTION-CONTEXT.md) | Khi agent bị compact hoặc cần resume nhanh | Read order, decisions, implementation surface |
| [`implementation-status-matrix.md`](implementation-status-matrix.md) | Khi dev/agent cần biết đã có gì trong code và còn thiếu gì | Status, gap, issue map, readiness |
| [`operator-template-pack.md`](operator-template-pack.md) | Khi vận hành cần tạo dữ liệu chuẩn để giao tech/agent | Blueprint, roster, account, audience, batch, snapshot, customer templates |
| [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) | Khi onboarding team hoặc mở cụm nhóm mới | SOP tuần đầu, roles, stop conditions, daily report |
| [`end-to-end-zalo-operating-flow-audit.md`](end-to-end-zalo-operating-flow-audit.md) | Khi cần hiểu toàn hệ | Operating spine, gap, boundary |
| [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Khi thiết kế storage/API/MCP | Record schema logic |
| [`zalo-operating-library-registry.md`](zalo-operating-library-registry.md) | Khi cần account/group/customer/data lookup | Library registry |
| [`business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md) | Khi bot/content/sale cần sản phẩm, giá, chính sách | Business inventory |
| [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md) | Khi cần giữ đúng concept BYT trước khi tạo nhóm/content/sale kit | Brand definition, B2B2C model, growth loops, membership anchors, guardrails |
| [`target-customer-research-and-segmentation.md`](target-customer-research-and-segmentation.md) | Khi quyết định đánh tệp khách nào trước khi lập nhóm | Segment hypothesis, pain, trigger, trust bar, brand fit |
| [`leader-pos-profile-and-group-development-playbook.md`](leader-pos-profile-and-group-development-playbook.md) | Khi phát triển leader/điểm bán/profile/group riêng | Leader/POS ladder, profile kit, group kit, activation plan |
| [`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md) | Khi quyết định tạo nhóm nào | Segment matrix, funnel map, launch priority |
| [`optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md) | Khi đặt tên và gen avatar nhóm | Naming score, identity pack |
| [`zalo-account-readiness-and-profile-blueprint.md`](zalo-account-readiness-and-profile-blueprint.md) | Khi chuẩn bị nick Zalo | Account role, SIM, QR recovery, warm-up |
| [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md) | Khi tạo/cài nhóm thật | Blueprint, setup state, role roster, reports |
| [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md) | Khi mở rộng nhóm nguồn | Group Candidate DB, scoring, buckets |
| [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md) | Khi kéo người vào nhóm | Invite pack, sender persona, message/image variants |
| [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md) | Khi chăm nhóm, mở nhóm, kiểm duyệt | Care rhythm, moderation ladder, onboarding |
| [`customer-state-and-level-model.md`](customer-state-and-level-model.md) | Khi bot/sale cần nhớ khách | Customer state, level, role path |
| [`sale-kit-conversion-and-follow-up-playbook.md`](sale-kit-conversion-and-follow-up-playbook.md) | Khi chuyển đổi mua/CTV/partner | Sale kit pack, eligibility, follow-up |
| [`quote-follow-up-playbook.md`](quote-follow-up-playbook.md) | Khi đã báo giá và khách im/đắn đo | Quote state, follow-up policy |
| [`agent-runner-operating-model.md`](agent-runner-operating-model.md) | Khi để agent chạy việc | Tool boundary, jobs, runner, audit |

## 3. Main Flow Chung

Đây là thứ tự không được đảo khi triển khai nghiêm túc:

```text
Market Intelligence
-> Target Customer Research
-> Brand Strategy
-> BYT Brand Concept Alignment
-> Group Strategy
-> Target Group Blueprint Library
-> Business Inventory + Operating Libraries
-> Group Identity Pack
-> Account Readiness
-> Group Setup
-> Source Group Discovery
-> Approved Invite Audience
-> Invite Conversion Pack
-> Invite-to-Care Handoff
-> Owned Group Care
-> Unified Private Care Bot
-> Sale Kit / Quote Follow-Up / CSKH / CTV
-> Leader/POS Development
-> Moderation
-> Group Operating Snapshot
-> Agent Runner + Audit Feedback
```

Quy tắc:

- Vận hành có thể chạy thủ công ở mỗi bước, nhưng vẫn phải ghi log/record để tech và bot dùng lại.
- Tech chỉ nên automate bước đã có dữ liệu, gate và owner rõ.
- Agent chỉ được chạy mutation qua queue/authorization; direct SDK/MCP mutation chỉ dùng cho thao tác operator có chủ đích.
- Nếu group/content/sale kit làm BYT bị lệch thành "săn sale", "healthy chung chung" hoặc "tuyển tuyến", phải quay lại
  [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md) trước khi chạy tiếp.

## 4. Kế Hoạch Triển Khai Cho Vận Hành

### Phase O1: Market, Brand, Segment

Mục tiêu: biết đánh ai, bằng lời hứa gì, và không tạo nhóm sai tệp.

Đọc:

- [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) ngày 1
- [`zalo-community-comprehensive-research-distill.md`](zalo-community-comprehensive-research-distill.md)
- [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md)
- [`target-customer-research-and-segmentation.md`](target-customer-research-and-segmentation.md)
- [`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md)
- [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Group Candidate

Output:

- Target Customer Research Pack cho 1-3 segment ưu tiên.
- Brand concept alignment: segment này phục vụ vòng lặp product trial, membership, referral, open point hay build team.
- Danh sách customer segment kèm score/tier.
- Pain point và buying trigger.
- Trust bar, objection, allowed promises và avoid claims.
- Competitor/source notes.
- Cụm nhóm nên chạy trước: DEAL, HEALTHY, PAIN, BUSINESS, B2B2C, COMMUNITY.
- Danh sách nhóm nguồn dạng Group Candidate, chưa kéo người ngay.

Done khi:

- Có segment priority rõ.
- Segment được chọn có evidence/source reachable và brand fit.
- Có lý do vì sao segment đó đúng với BYT: ăn lành, uống sạch, chăm sức khỏe chủ động, membership, đại sứ, điểm/trạm
  chạm hoặc liên minh B2B2C.
- Có nhóm nguồn được bucket priority/research/reject.
- Có lý do vì sao tệp này đáng kéo vào nhóm đích.

### Phase O2: Target Group Blueprint Và Identity

Mục tiêu: mỗi nhóm có lý do tồn tại và có hình ảnh đủ tin trước khi kéo người.

Đọc:

- [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) ngày 2
- [`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md)
- [`optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md)
- [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Target Group Blueprint

Output:

- Target Group Blueprint.
- Group name, avatar cue, mô tả, rules, welcome, pinned post.
- Group Settings Profile.
- Group Role Roster.
- Launch priority.

Done khi:

- Tên nhóm có Entry Track + Entry Promise.
- Avatar/description/rules khớp tên nhóm.
- Biết nhóm là closed broadcast hay interactive community.
- Biết nhóm cần owner, phó nhóm, engagement bot, moderation bot, unified private care bot nào.

### Phase O3: Account Readiness

Mục tiêu: không dùng nhầm nick và có thể recover khi logout.

Đọc:

- [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) ngày 3
- [`zalo-account-readiness-and-profile-blueprint.md`](zalo-account-readiness-and-profile-blueprint.md)
- [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md) phần sender profile/account separation.
- [`operator-template-pack.md`](operator-template-pack.md) phần Account Library và Business Inventory

Output:

- Account Library.
- Recovery Lookup Card.
- Account Profile Blueprint.
- Role assignment: guardian owner, human deputy, invite account, engagement bot, unified private care bot.

Done khi:

- Mỗi account có role rõ.
- Owner account không dùng kéo lạnh hoặc bot.
- Invite account có limit.
- Private care bot có profile phù hợp.
- Có điện thoại/SIM/recovery owner để quét QR lại.

### Phase O4: Group Setup

Mục tiêu: tạo/cài nhóm đúng blueprint và verify trước khi kéo người.

Đọc:

- [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) ngày 4
- [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md)
- [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Role Roster và Group Operating Snapshot

Output:

- Real Owned Group Record.
- Group Setup State.
- Role Coverage Status.
- Settings verification.
- Setup log.

Done khi:

- Group đã có tên/avatar/mô tả/rules.
- Admin/phó nhóm/bot đúng role roster.
- Settings đúng mode.
- Group được đánh `ready-for-invite` hoặc `paused/error`.

### Phase O5: Source Discovery Và Approved Audience

Mục tiêu: kéo đúng người, không kéo rác.

Đọc:

- [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) ngày 5
- [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md)
- [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md)
- [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md) phần lọc thành viên.
- [`operator-template-pack.md`](operator-template-pack.md) phần Approved Invite Audience và Mini Event Activation Plan

Output:

- Group Candidate DB.
- Source scoring.
- Mini Event Activation Plan nếu dùng workshop/pop-up/leader meetup để kéo nhóm.
- Approved Invite Audience.
- Exclude list: private/tiny/spam/wrong-fit/opt-out.

Done khi:

- Có source group hoặc mini event phù hợp target group.
- Có audience được duyệt.
- Large but weak-match groups được lưu riêng để nghiên cứu, không đẩy vào batch chính.

### Phase O6: Invite Conversion

Mục tiêu: tăng join rate bằng message + image + sender persona đúng track.

Đọc:

- [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) ngày 6
- [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md)
- [`optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Invite Conversion Pack và Invite Batch Log

Output:

- Invite Conversion Pack.
- Message variant.
- Image/attachment variant.
- Sender account.
- Batch log.

Done khi:

- Không gửi bare link.
- Tin nhắn có value cụ thể, low pressure, opt-out mềm.
- Không dùng claim ảo như thu nhập khủng, chữa bệnh, đầu tư, đa cấp.
- Có tracking theo source, sender, variant, target group.

### Phase O7: Onboarding, Care, Sale, CSKH

Mục tiêu: người vào nhóm có giá trị ngay và có đường chuyển đổi.

Đọc:

- [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) ngày 7
- [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md)
- [`customer-state-and-level-model.md`](customer-state-and-level-model.md)
- [`sale-kit-conversion-and-follow-up-playbook.md`](sale-kit-conversion-and-follow-up-playbook.md)
- [`quote-follow-up-playbook.md`](quote-follow-up-playbook.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Customer Care Profile, Sale Kit, Quote Follow-Up

Output:

- Invite-to-Care Handoff.
- Care Asset Library.
- Customer Care Profile.
- Care Interaction Log.
- Sale Kit Usage Log.
- Quote Follow-Up Record.

Done khi:

- Không spam welcome từng người trong nhóm.
- Có private care/gift khi phù hợp.
- Bot/sale biết người này đến từ đâu, ở nhóm nào, đã nhận gì, đang ở state nào.
- Sau báo giá có follow-up đúng state, không nhắn dai.

### Phase O8: Group Care, Moderation, Report

Mục tiêu: nhóm sống được lâu, không rác, biết nhóm nào scale/fix/pause.

Đọc:

- [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md)
- [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Content Care Program, Moderation Task, Group Operating Snapshot

Output:

- Owned Group Care Program.
- Content calendar 4 tuần.
- Moderation Task.
- Group Operating Snapshot.
- Daily/run report cho nhóm mới.
- Two-week review cho nhóm ổn định.

Done khi:

- Nhóm có content rhythm, campaign overlay và content memory.
- Nhóm mở có rules, moderation bot, human deputy và moderation ladder.
- Báo cáo có health status, next action và metric riêng theo nhóm.

## 5. Kế Hoạch Triển Khai Cho Tech

Tech triển khai theo issue đã publish từ PRD. Thứ tự dưới đây là roadmap kỹ thuật; mỗi phase phải có tests hoặc route/MCP
contract tương ứng.

### Phase T1: Operating Registry Foundation

Issue: `#20`

Mục tiêu:

- Extend Phase 1 store thành Zalo Operating Registry.
- Không phá dữ liệu Phase 1 hiện có.
- Có compact context endpoint/tool cho agent.

Inputs:

- [`implementation-status-matrix.md`](implementation-status-matrix.md)
- [`zalo-operating-data-model.md`](zalo-operating-data-model.md)
- [`zalo-operating-library-registry.md`](zalo-operating-library-registry.md)
- [`CONTEXT.md`](CONTEXT.md)

Outputs:

- Account/Group/Customer/Data registry records.
- Registry CRUD/list/search routes.
- Agent context route/MCP tool.

Done khi:

- Existing Phase 1 data vẫn load được.
- Có stable IDs, owner/source/status/timestamps.
- Agent query được context không cần đọc hết docs.

### Phase T2: Run Authorization

Issue: `#21`

Mục tiêu:

- Mở rộng action queue hiện có thành queue có authorization policy.
- Tách auto-approval, human approval, blocked.

Inputs:

- [`implementation-status-matrix.md`](implementation-status-matrix.md)
- [`zalo-operating-data-model.md`](zalo-operating-data-model.md) phần Run Authorization.
- [`agent-runner-operating-model.md`](agent-runner-operating-model.md)

Outputs:

- Authorization fields trên action.
- Policy evaluator.
- Dry-run/approve/block/run routes.
- MCP tool update.

Done khi:

- Mutating action không chạy nếu thiếu approval hợp lệ.
- Có reason/risk/policy/requester/approved_by.
- Tests cover allowed/blocked/approval-required/limit/duplicate/inactive account.

### Phase T3: Account, Business Inventory, Group Blueprint

Issues: `#22`, `#23`, `#24`

Mục tiêu:

- Account readiness.
- Business inventory.
- Target Group Blueprint -> Real Owned Group setup plan.

Inputs:

- [`implementation-status-matrix.md`](implementation-status-matrix.md)
- [`zalo-account-readiness-and-profile-blueprint.md`](zalo-account-readiness-and-profile-blueprint.md)
- [`business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md)
- [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md)
- [`optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md)

Outputs:

- Account readiness records and recovery lookup.
- Business inventory records with approval/version.
- Target Group Blueprint records.
- Owned group records.
- Setup action types/planner/verifier.

Done khi:

- Tech biết account nào được chạy action nào.
- Bot/content/sale phải retrieve approved inventory trước khi nói về sản phẩm/giá/chính sách.
- Group setup plan tạo queue actions thay vì direct mutate hàng loạt.

### Phase T4: Source, Audience, Invite

Issues: `#25`, `#26`, `#27`

Mục tiêu:

- Nâng group candidate scoring.
- Tạo Approved Invite Audience.
- Tạo Invite Batch V2 và Invite-to-Care Handoff.

Inputs:

- [`implementation-status-matrix.md`](implementation-status-matrix.md)
- [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md)
- [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md)
- [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md) phần onboarding.

Outputs:

- V2 source scoring.
- Candidate buckets.
- Approved invite audience.
- Invite conversion pack.
- Handoff records.

Done khi:

- Existing message/group invite routes dùng được approved audience.
- Sender persona mismatch bị chặn.
- Invite outcomes tạo được handoff cho private care.

### Phase T5: Customer, Private Bot, Sale Kit, Quote

Issues: `#28`, `#29`, `#30`

Mục tiêu:

- Customer Care Profile.
- Unified Private Care Bot mode.
- Sale Kit and Quote Follow-Up.

Inputs:

- [`implementation-status-matrix.md`](implementation-status-matrix.md)
- [`customer-state-and-level-model.md`](customer-state-and-level-model.md)
- [`sale-kit-conversion-and-follow-up-playbook.md`](sale-kit-conversion-and-follow-up-playbook.md)
- [`quote-follow-up-playbook.md`](quote-follow-up-playbook.md)
- [`business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md)

Outputs:

- Customer context pack.
- Memory items with source/confidence/sensitivity/expiry.
- Reply signal analysis.
- Private bot mode policy.
- Sale kit pack/usage log.
- Quote follow-up record.

Done khi:

- Bot không mất context khi khách vào nhiều nhóm hoặc lên CTV/referral/partner.
- Sensitive/complaint/refund/medical/income claim route sang human gate.
- Quote follow-up có max-touch và state-based policy.

### Phase T6: Content, Moderation, Snapshot

Issues: `#31`, `#32`, `#33`

Mục tiêu:

- Content care program.
- Moderation tasks.
- Group operating snapshot.

Inputs:

- [`implementation-status-matrix.md`](implementation-status-matrix.md)
- [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md)
- [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md)
- [`zalo-operating-data-model.md`](zalo-operating-data-model.md) phần Content Memory/Moderation/Snapshot.

Outputs:

- Content care program and campaign overlay.
- Content quality gate.
- Content memory.
- Moderation signal/task/ladder.
- Snapshot and flexible metrics.

Done khi:

- Content không lặp trong vài tuần.
- Nhóm mở có moderation workflow.
- Dashboard/report biết nhóm healthy/watch/needs-intervention/scale-ready.

### Phase T7: Agent Runner And Audit Loop

Issue: `#34`

Mục tiêu:

- Agent không chỉ gọi API rời; agent đọc context, lập run plan, enqueue, run approved queue và audit.

Inputs:

- [`implementation-status-matrix.md`](implementation-status-matrix.md)
- [`agent-runner-operating-model.md`](agent-runner-operating-model.md)
- Tất cả output phase T1-T6.

Outputs:

- MCP tools cấp operating.
- Run plan records.
- Agent job dependency.
- Audit feedback records.

Done khi:

- Codex/Claude/Kimi/browser bridge có thể nhận job rõ boundary.
- Agent-generated mutation luôn vào authorized queue.
- Audit feedback cập nhật source/message/content/customer/moderation/snapshot.

## 6. Handoff Giữa Vận Hành Và Tech

Vận hành nên dùng [`operator-template-pack.md`](operator-template-pack.md) để tạo các record dưới đây. Tech nên dùng
[`implementation-status-matrix.md`](implementation-status-matrix.md) để biết record nào đã có surface trong code và record nào còn phải build.

| Vận hành tạo | Tech cần để làm gì |
| --- | --- |
| Segment, pain, competitor notes | Build group blueprint, source scoring, content prompt |
| Brand concept alignment | Giữ group/content/bot đúng BYT: sản phẩm thật, membership, đại sứ, điểm/trạm chạm, liên minh |
| Target Group Blueprint | Generate setup plan, verify group, route invite/content |
| Group Identity Pack | Apply name/avatar/description/welcome |
| Account Role Roster | Gate role/action authorization |
| Business inventory | Prevent bot hallucinated price/policy/claim |
| Group Candidate DB | Score source and build approved audience |
| Approved Invite Audience | Queue invite/message batches |
| Invite Conversion Pack | Select sender/message/image/CTA |
| Care Asset Library | Private onboarding and group content |
| Customer Care Profile | Bot memory and next best action |
| Sale Kit Pack | Conversion and follow-up |
| Group Operating Snapshot | Decide scale/fix/pause |

Tech output trả lại cho vận hành:

- Dashboard trạng thái setup/invite/care/sale/moderation.
- Queue report: pending, approved, blocked, failed, success.
- Group health and next action.
- Customer follow-up tasks.
- Content gaps and repeated-angle warnings.
- Account health and QR recovery alerts.

## 7. Checklist Trước Khi Chạy Thật

### Vận hành

- [ ] Segment và target group có lý do rõ.
- [ ] Segment/group map được vào BYT growth loops: product trial, membership, referral, open point hoặc build team.
- [ ] Blueprint đã reviewed/setup-ready/invite-ready/care-ready đúng giai đoạn.
- [ ] Group identity đủ tên/avatar/description/rules/welcome.
- [ ] Account role roster đủ owner, phó nhóm, bot, invite account.
- [ ] Source group đã scored và filtered.
- [ ] Approved audience không chứa opt-out/wrong-fit/private/tiny/spam.
- [ ] Invite message có image, value, CTA và opt-out mềm.
- [ ] Care asset và sale kit đã approved.
- [ ] Có daily/run report hoặc two-week review cadence.

### Tech

- [ ] Action mutation đi qua queue.
- [ ] Run Authorization có policy/risk/reason.
- [ ] Account readiness gate chạy trước outbound/setup/moderation.
- [ ] Business inventory retrieval bắt buộc trước quote/claim/script.
- [ ] Customer context pack được load trước private bot reply.
- [ ] Bot sensitive case route sang human confirmation.
- [ ] Content quality gate pass trước post.
- [ ] Moderation action có task/log.
- [ ] Snapshot/report ghi health status và next action.

## 8. Cách Dùng Khi Giao Việc Cho Agent

Prompt ngắn cho agent nên có đủ:

```text
Read docs/zalo-group-workflows/reader-guide-and-implementation-plan.md first.
Use the operating spine order.
If implementing code, treat current Phase 1 as existing foundation and extend it.
Do not call direct mutating Zalo tools for batch work; use queue + Run Authorization.
Return changed files, validation, and remaining gaps.
```

Nếu giao việc vận hành:

```text
Focus on the operator track. Produce the required operating records/logs, not only recommendations.
Use the phase checklist and state which phase is complete, blocked, or needs tech support.
```

Nếu giao việc tech:

```text
Focus on the tech track. Map the requested work to the published issue/phase, reuse existing Phase 1 surfaces, and add tests for gates/state transitions.
```
