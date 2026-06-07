# Zalo Group Workflows

Folder này chứa workflow vận hành và tech plan cho hệ thống nhóm Zalo:

- Lập nhóm mới từ danh sách đầu vào.
- Chuẩn hóa quyền, thành viên, cài đặt nhóm.
- Phân loại nhóm nguồn.
- Nối nhóm nguồn sang nhóm đích.
- Kéo/lọc thành viên theo batch.
- Chăm nhóm, sale/care, kiểm duyệt và follow-up.
- Thiết kế data model, registry, queue, MCP, bot và agent runner.

Các tài liệu trong folder này viết theo dạng reusable workflow, không phụ thuộc vào một file Excel, account hoặc dự án
cụ thể.

Brand context canonical cho toàn folder nằm ở [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md): Bếp Yêu Thương là hệ sinh
thái F&B healthy, dinh dưỡng chủ động và community commerce theo mô hình B2B2C, không phải chỉ là hệ săn sale, shop
healthy đơn lẻ hoặc hệ tuyển CTV.

## Đọc Trước

Không đọc folder này theo alphabet. Bắt đầu từ:

1. [`reader-guide-and-implementation-plan.md`](reader-guide-and-implementation-plan.md): hướng dẫn đọc cho người vận hành và tech, kèm roadmap triển khai.
2. [`implementation-status-matrix.md`](implementation-status-matrix.md): code hiện có gì, còn thiếu gì, issue nào chịu trách nhiệm.
3. [`operator-template-pack.md`](operator-template-pack.md): bộ template để vận hành điền record/log chuẩn.
4. [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md): concept BYT, B2B2C, membership, đại sứ, điểm/trạm chạm và guardrail.
5. [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md): SOP 7 ngày đầu cho team chạy thật.
6. [`end-to-end-zalo-operating-flow-audit.md`](end-to-end-zalo-operating-flow-audit.md): master flow và gap giữa docs với implementation.
7. [`CONTEXT.md`](CONTEXT.md): glossary và quyết định canonical.
8. [`COMPACTION-CONTEXT.md`](COMPACTION-CONTEXT.md): anchor để agent resume nhanh sau compaction.

## Track Vận Hành

Đọc khi cần lập nhóm, kéo người, chăm nhóm, sale/care, kiểm duyệt hoặc báo cáo:

| Tài liệu | Dùng để |
| --- | --- |
| [`zalo-community-comprehensive-research-distill.md`](zalo-community-comprehensive-research-distill.md) | Hiểu bức tranh Zalo/community commerce tổng thể |
| [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md) | Chốt concept BYT, slogan, B2B2C, membership, đại sứ, điểm/trạm chạm và brand guardrail |
| [`target-customer-research-and-segmentation.md`](target-customer-research-and-segmentation.md) | Nghiên cứu khách hàng mục tiêu, pain, trigger, objection, trust bar trước khi lập nhóm |
| [`leader-pos-profile-and-group-development-playbook.md`](leader-pos-profile-and-group-development-playbook.md) | Phát triển leader, điểm bán, profile, group riêng/co-managed, QR tracking và activation |
| [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) | Checklist 7 ngày đầu để team bắt đầu chạy đúng thứ tự |
| [`operator-template-pack.md`](operator-template-pack.md) | Template blueprint, account, source, mini event, invite, snapshot, customer, sale kit |
| [`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md) | Thiết kế cụm nhóm theo mục tiêu, tệp khách hàng và funnel |
| [`optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md) | Đặt tên, chấm điểm tên, gen group identity/avatar |
| [`zalo-account-readiness-and-profile-blueprint.md`](zalo-account-readiness-and-profile-blueprint.md) | Chuẩn bị nick, SIM/recovery, profile, trust warm-up |
| [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md) | Tạo/cài nhóm, role roster, settings, report hằng ngày/2 tuần |
| [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md) | Mở rộng nguồn nhóm, chấm điểm source, tạo Group Candidate DB |
| [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md) | Tạo lời mời có sender persona, tin nhắn, ảnh, link và metrics |
| [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md) | Chăm nhóm, onboarding, nhóm đóng/mở, bot kiểm duyệt |
| [`customer-state-and-level-model.md`](customer-state-and-level-model.md) | Theo dõi trạng thái khách, level, track CTV/referral/điểm bán |
| [`sale-kit-conversion-and-follow-up-playbook.md`](sale-kit-conversion-and-follow-up-playbook.md) | Gửi sale kit, theo dõi conversion và follow-up |
| [`quote-follow-up-playbook.md`](quote-follow-up-playbook.md) | Chăm sau báo giá theo state, không spam |

## Track Tech

Đọc khi cần build API/store/MCP/bot/dashboard/agent:

| Tài liệu | Dùng để |
| --- | --- |
| [`zalo-operating-data-model.md`](zalo-operating-data-model.md) | Logical schema cho blueprint, audience, snapshot, customer, sale kit, content memory, moderation |
| [`implementation-status-matrix.md`](implementation-status-matrix.md) | Đối chiếu docs với code hiện có, gap, issue và thứ tự implement |
| [`zalo-operating-library-registry.md`](zalo-operating-library-registry.md) | Account/Group/Customer/Data Library và lookup recovery/context/log |
| [`business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md) | Product/SKU, offer/pricing, policy, campaign, partner, asset, fulfillment |
| [`agent-runner-operating-model.md`](agent-runner-operating-model.md) | Cách agent chạy discovery, scoring, content, queue, runner và audit |
| [`end-to-end-zalo-operating-flow-audit.md`](end-to-end-zalo-operating-flow-audit.md) | Implementation reality check và gap cần resolve |
| [`COMPACTION-CONTEXT.md`](COMPACTION-CONTEXT.md) | Current implementation surface và quyết định đang chốt |

Tech cần nhớ: repo đã có Phase 1 action queue, account/profile set, group candidates, group members, message campaign,
group invite batch, customer stage, synced messages, agent jobs và MCP tools cơ bản. Triển khai mới nên **extend Phase
1**, không build lại từ đầu.

## Roadmap Ngắn

Roadmap đầy đủ nằm trong [`reader-guide-and-implementation-plan.md`](reader-guide-and-implementation-plan.md). Tóm tắt:

1. Vận hành chuẩn hóa market, BYT brand concept, B2B2C model và segment.
2. Vận hành tạo Target Group Blueprint, identity, account readiness và setup group.
3. Vận hành tạo Group Candidate DB, Approved Invite Audience và Invite Conversion Pack.
4. Tech build registry foundation và Run Authorization.
5. Tech build account readiness, business inventory, group blueprint/setup queue.
6. Tech build source/audience/invite/onboarding.
7. Tech build customer profile, unified private bot, sale kit và quote follow-up.
8. Tech build content care, moderation, snapshot, MCP operating tools và audit loop.

## Team Onboarding

Khi đưa người mới vào team:

1. Cho đọc [`reader-guide-and-implementation-plan.md`](reader-guide-and-implementation-plan.md).
2. Nếu làm vận hành, cho đọc [`first-7-days-operating-sop.md`](first-7-days-operating-sop.md) và dùng [`operator-template-pack.md`](operator-template-pack.md).
3. Nếu làm tech, cho đọc [`implementation-status-matrix.md`](implementation-status-matrix.md) rồi chọn issue `#20-#34`.
4. Nếu làm agent job, cho đọc [`COMPACTION-CONTEXT.md`](COMPACTION-CONTEXT.md) và [`agent-runner-operating-model.md`](agent-runner-operating-model.md).

## Safety Rule

Mọi action có thể làm thay đổi Zalo thật ở quy mô batch phải đi qua:

```text
Operating record -> queue -> Run Authorization -> execution -> log/report
```

Không để agent gọi direct Zalo mutation hàng loạt chỉ vì SDK/MCP có sẵn primitive.
