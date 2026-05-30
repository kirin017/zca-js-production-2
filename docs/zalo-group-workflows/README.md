# Zalo Group Workflows

Folder này chứa các workflow chung cho vận hành nhóm Zalo:

- Lập nhóm mới từ danh sách đầu vào.
- Chuẩn hóa quyền, thành viên, cài đặt nhóm.
- Phân loại nhóm nguồn.
- Nối nhóm nguồn sang nhóm đích.
- Kéo/lọc thành viên theo batch.
- Theo dõi metrics, log và rủi ro.

Các tài liệu trong folder này viết theo dạng reusable workflow, không phụ thuộc vào một file Excel, account hoặc dự án cụ thể.

## Tài Liệu

- `general-group-setup-and-connection-workflow.md`: workflow chung để lập nhóm, nối nhóm và kéo thành viên đúng tệp.
- `end-to-end-zalo-operating-flow-audit.md`: bản rà soát master flow nối các playbook thành một operating spine và chỉ ra gap giữa docs với implementation.
- `zalo-operating-data-model.md`: logical schema cho blueprint, audience, snapshot, customer profile, care log, sale kit, content memory và moderation task.
- `zalo-operating-library-registry.md`: lớp thư viện tra cứu account, group, customer và data để tìm lại session, recovery, owner, role, khách hàng và log vận hành.
- `business-inventory-and-kb-registry.md`: kho business inventory cho sản phẩm, SKU, offer, chính sách, chương trình, đối tác/leader, asset/quyền dùng và vận hành fulfillment.
- `group-architecture-by-goal-and-customer-segment.md`: plan thiết kế hệ thống nhóm theo mục tiêu kinh doanh, tệp khách hàng và funnel chuyển đổi.
- `source-group-discovery-playbook.md`: playbook mở rộng tầm tìm nhóm nguồn, xếp hạng chất lượng nguồn và tạo Group Candidate DB trước khi join/kéo người.
- `agent-runner-operating-model.md`: mô hình để Codex CLI, Claude Code và các LLM agent chạy discovery, scoring, content, queue và runner có guardrail.
- `zalo-account-readiness-and-profile-blueprint.md`: playbook chuẩn bị SIM/Zalo account, primary mobile session, QR login recovery, profile blueprint, trust warm-up, account health và readiness gate theo role.
- `optimized-zalo-group-naming-strategy.md`: chiến lược đặt tên nhóm tối ưu, naming bank theo cluster và bộ 15 nhóm lõi nên tạo trước.
- `invite-conversion-pack-playbook.md`: playbook thiết kế và đo gói lời mời gồm profile gửi, tin nhắn, ảnh, tên nhóm, link, opt-out và metrics.
- `owned-group-care-and-moderation-playbook.md`: playbook chăm nhóm mình sở hữu, tách nhóm đóng/nhóm mở, bot kiểm duyệt, moderation ladder và metrics riêng.
- `customer-state-and-level-model.md`: model trạng thái khách hàng đa chiều theo entry track, mua hàng, CTV/referral/điểm bán, follow-up, support và level vận hành nội bộ.
- `sale-kit-conversion-and-follow-up-playbook.md`: playbook sale kit để tăng chuyển đổi, gắn kit vào funnel, bot follow-up, CTV/partner activation và đo hiệu quả theo kit/version.
- `quote-follow-up-playbook.md`: playbook riêng cho sau báo giá, gồm state seen/no-reply, phản đối giá, not-now, order intent, giới hạn follow-up và metrics quote.
- `COMPACTION-CONTEXT.md`: anchor ngữ cảnh để đọc lại nhanh sau compaction, gồm folder nguồn, thứ tự đọc và quyết định đang chốt.
- `zalo-community-comprehensive-research-distill.md`: bản nghiên cứu tổng hợp toàn diện từ knowledge map Zalo/community của Bếp Yêu Thương.
