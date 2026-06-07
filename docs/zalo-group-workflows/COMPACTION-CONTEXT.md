# Zalo Group Workflows Compaction Context

File này là anchor để agent đọc sau compaction hoặc khi tiếp tục phiên làm việc về hệ thống nhóm Zalo. Mục tiêu là không
phải gọi lại toàn bộ ngữ cảnh từ đầu nhưng vẫn biết nguồn tài liệu, thứ tự đọc và các quyết định đang dùng.

## Scope

Chủ đề hiện tại: xây hệ thống Zalo group cho Bếp Yêu Thương theo hướng community commerce:

```text
market intelligence
-> target customer research
-> brand strategy
-> BYT brand concept alignment
-> group strategy
-> group identity/naming/avatar
-> mini event activation
-> account readiness/profile blueprint
-> invite conversion
-> owned group care
-> customer state/level
-> moderation
-> sales handoff
-> sale kit conversion/follow-up
-> quote follow-up
-> leader/pos development
-> content/image generation
-> cross-channel engagement loop
```

## Required Source Folders

Đọc các folder này trước khi lập plan, viết prompt, chỉnh docs hoặc triển khai agent job cho Zalo group:

| Folder | Vai trò |
| --- | --- |
| `docs/zalo-group-workflows/` | Workflow vận hành nhóm Zalo đã được distill trong repo: glossary, naming, invite, care, moderation, agent runner |
| `TỔNG QUAN BẾP YÊU THƯƠNG.docx` | Brand concept gốc: BYT là hệ F&B healthy, dinh dưỡng chủ động, cộng đồng B2B2C, membership, đại sứ, điểm/trạm chạm, liên minh thương hiệu |
| `docs/community-commerce-os/` | Bức tranh triển khai rộng hơn: Community Commerce OS, Zalo growth, media factory, chatbot, funnel, kanban, attribution |
| `/Users/jin/Downloads/39effc082daa0c6966ba00a6b70c7076f6f0b4d7851bf907211dcf8a618a1723-2026-05-27-18-22-33-3604a1d5f16e46d5b4ed033b45b7ef81/knowledge_map/bep_yeu_thuong/05_sales_funnel_zalo_community/` | Corpus gốc từ các đoạn chat Bếp Yêu Thương/Zalo/community; dùng để lấy pattern chi tiết, rules, welcome, nhóm challenge, affiliate, chương trình hội viên/điểm thưởng, đại lý |

## Read Order

### Fast Resume

Khi cần tiếp tục nhanh sau compaction:

1. [`docs/zalo-group-workflows/CONTEXT.md`](CONTEXT.md)
2. [`docs/zalo-group-workflows/COMPACTION-CONTEXT.md`](COMPACTION-CONTEXT.md)
3. [`docs/zalo-group-workflows/README.md`](README.md)
4. [`docs/zalo-group-workflows/reader-guide-and-implementation-plan.md`](reader-guide-and-implementation-plan.md)
5. [`docs/zalo-group-workflows/implementation-status-matrix.md`](implementation-status-matrix.md)
6. [`docs/zalo-group-workflows/operator-template-pack.md`](operator-template-pack.md)
7. [`docs/zalo-group-workflows/brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md)
8. [`docs/zalo-group-workflows/first-7-days-operating-sop.md`](first-7-days-operating-sop.md)
9. [`docs/zalo-group-workflows/end-to-end-zalo-operating-flow-audit.md`](end-to-end-zalo-operating-flow-audit.md)
10. [`docs/zalo-group-workflows/zalo-operating-data-model.md`](zalo-operating-data-model.md)
11. [`docs/zalo-group-workflows/zalo-operating-library-registry.md`](zalo-operating-library-registry.md)
12. [`docs/zalo-group-workflows/business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md)
13. File playbook liên quan trực tiếp đến yêu cầu hiện tại.

### Full Zalo Group Planning

Khi cần lập plan tổng thể:

1. [`docs/zalo-group-workflows/CONTEXT.md`](CONTEXT.md)
2. [`docs/zalo-group-workflows/reader-guide-and-implementation-plan.md`](reader-guide-and-implementation-plan.md)
3. [`docs/zalo-group-workflows/operator-template-pack.md`](operator-template-pack.md)
4. [`docs/zalo-group-workflows/first-7-days-operating-sop.md`](first-7-days-operating-sop.md)
5. [`docs/zalo-group-workflows/end-to-end-zalo-operating-flow-audit.md`](end-to-end-zalo-operating-flow-audit.md)
6. [`docs/zalo-group-workflows/zalo-operating-data-model.md`](zalo-operating-data-model.md)
7. [`docs/zalo-group-workflows/zalo-operating-library-registry.md`](zalo-operating-library-registry.md)
8. [`docs/zalo-group-workflows/business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md)
9. [`docs/zalo-group-workflows/brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md)
10. [`docs/zalo-group-workflows/zalo-community-comprehensive-research-distill.md`](zalo-community-comprehensive-research-distill.md)
11. [`docs/zalo-group-workflows/target-customer-research-and-segmentation.md`](target-customer-research-and-segmentation.md)
12. [`docs/zalo-group-workflows/leader-pos-profile-and-group-development-playbook.md`](leader-pos-profile-and-group-development-playbook.md)
13. [`docs/zalo-group-workflows/group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md)
14. [`docs/zalo-group-workflows/optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md)
15. [`docs/zalo-group-workflows/zalo-account-readiness-and-profile-blueprint.md`](zalo-account-readiness-and-profile-blueprint.md)
16. [`docs/zalo-group-workflows/invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md)
17. [`docs/zalo-group-workflows/owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md)
18. [`docs/zalo-group-workflows/customer-state-and-level-model.md`](customer-state-and-level-model.md)
19. [`docs/zalo-group-workflows/sale-kit-conversion-and-follow-up-playbook.md`](sale-kit-conversion-and-follow-up-playbook.md)
20. [`docs/zalo-group-workflows/quote-follow-up-playbook.md`](quote-follow-up-playbook.md)
21. [`docs/zalo-group-workflows/agent-runner-operating-model.md`](agent-runner-operating-model.md)

### Implementation Planning

Khi cần biến plan thành hệ thống agent/API/MCP:

1. [`CONTEXT-MAP.md`](../../CONTEXT-MAP.md)
2. [`src/CONTEXT.md`](../../src/CONTEXT.md)
3. [`server/CONTEXT.md`](../../server/CONTEXT.md)
4. [`mcp/CONTEXT.md`](../../mcp/CONTEXT.md)
5. [`docs/community-commerce-os/technical-zalo-zca-js-community-growth.md`](../community-commerce-os/technical-zalo-zca-js-community-growth.md)
6. [`docs/community-commerce-os/technical-ai-chatbot-agent-omnichannel.md`](../community-commerce-os/technical-ai-chatbot-agent-omnichannel.md)
7. [`docs/community-commerce-os/technical-ai-media-factory-content-flows.md`](../community-commerce-os/technical-ai-media-factory-content-flows.md)
8. [`docs/community-commerce-os/people-kanban-zalo-operating-model.md`](../community-commerce-os/people-kanban-zalo-operating-model.md)
9. [`docs/zalo-group-workflows/reader-guide-and-implementation-plan.md`](reader-guide-and-implementation-plan.md)
10. [`docs/zalo-group-workflows/implementation-status-matrix.md`](implementation-status-matrix.md)
11. [`docs/zalo-group-workflows/zalo-operating-data-model.md`](zalo-operating-data-model.md)
12. [`docs/zalo-group-workflows/zalo-operating-library-registry.md`](zalo-operating-library-registry.md)
13. [`docs/zalo-group-workflows/business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md)
14. [`docs/zalo-group-workflows/agent-runner-operating-model.md`](agent-runner-operating-model.md)

### Source Pattern Lookup

Khi cần rules/tên nhóm/welcome/campaign cụ thể từ corpus gốc, ưu tiên tìm trong:

```text
/Users/jin/Downloads/39effc082daa0c6966ba00a6b70c7076f6f0b4d7851bf907211dcf8a618a1723-2026-05-27-18-22-33-3604a1d5f16e46d5b4ed033b45b7ef81/knowledge_map/bep_yeu_thuong/05_sales_funnel_zalo_community/2026-05-24-hành-trình-khách-hàng-zalo.md
/Users/jin/Downloads/39effc082daa0c6966ba00a6b70c7076f6f0b4d7851bf907211dcf8a618a1723-2026-05-27-18-22-33-3604a1d5f16e46d5b4ed033b45b7ef81/knowledge_map/bep_yeu_thuong/05_sales_funnel_zalo_community/2026-05-13-chiến-lược-bán-hàng-bếp-yêu-thương.md
/Users/jin/Downloads/39effc082daa0c6966ba00a6b70c7076f6f0b4d7851bf907211dcf8a618a1723-2026-05-27-18-22-33-3604a1d5f16e46d5b4ed033b45b7ef81/knowledge_map/bep_yeu_thuong/05_sales_funnel_zalo_community/2026-05-23-auto-ma-trận-nội-dung-chuyển-đổi.md
/Users/jin/Downloads/39effc082daa0c6966ba00a6b70c7076f6f0b4d7851bf907211dcf8a618a1723-2026-05-27-18-22-33-3604a1d5f16e46d5b4ed033b45b7ef81/knowledge_map/bep_yeu_thuong/05_sales_funnel_zalo_community/2026-05-23-zalo-lọc-nhóm-2.md
```

Use `rg` trong folder gốc để tìm pattern, không đọc toàn bộ corpus nếu không cần.

## Current Decisions

Các quyết định đang chốt:

| Decision | Current rule |
| --- | --- |
| BYT brand concept | Theo `TỔNG QUAN BẾP YÊU THƯƠNG.docx`, BYT là hệ F&B healthy, dinh dưỡng chủ động, đào tạo/hỗ trợ sức khỏe và community commerce B2B2C với slogan `Ăn lành - Uống sạch - Sống yêu thương`; mọi group/content/bot phải map về sản phẩm thật, membership, đại sứ, điểm/trạm chạm, leader/team hoặc liên minh thương hiệu, không thu hẹp thành săn sale/healthy/CTV đơn tuyến |
| BYT growth loops | Zalo group phải phục vụ ít nhất một loop: product trial, membership, referral/ambassador, open point, build team; Target Group Blueprint cần ghi loop chính và metric tương ứng |
| Membership cards | Các thẻ Giọt Lành Yêu Thương, Ban Mai Thức Giấc, Bình Minh Rực Rỡ, Mặt Trời Bé Con là brand anchors từ DOCX nhưng giá/quyền lợi chỉ được bot/sale dùng khi đã approved trong Business Inventory |
| Brand alliance and point of experience | `Trạm chạm` và `Liên Minh Thương Hiệu` là nhánh B2B2C chính: phải có QR/source tracking, policy, data rights, dispute handling và partner responsibility; không coi là điểm bán sỉ đơn giản |
| Zalo operating | `Zalo Operating` là lớp vận hành kiểm soát bên trong `Zalo Community OS`, không phải tên mới cho toàn bộ strategy và không thay thế playbook riêng; dùng để nối spine, data model, role, queue, care, bot mode, metrics và audit |
| Zalo operating data model | Initial logical schema đã được lưu ở [`zalo-operating-data-model.md`](zalo-operating-data-model.md); dùng lại term canonical, không tạo alias snapshot mới mà dùng `Group Operating Snapshot` |
| Zalo operating libraries | Dùng `Zalo Operating Library Registry` gồm Account Library, Group Library, Customer Library và Data Library để tra cứu account/group/customer/data; không vận hành bằng Excel rời hoặc tên nick/group rời |
| Business inventory | Dùng `Business Inventory Registry` cho sản phẩm/SKU, offer/giá, policy/guardrail, chương trình, đối tác/leader, asset/quyền dùng và fulfillment; bot/sale/content không tự bịa giá/chính sách/claim/quyền lợi |
| Target customer research | Dùng `Target Customer Research Pack` trước Group Strategy để chốt segment, pain/trigger, trust bar, objection, brand fit, source reachability, allowed promises và avoid claims; không coi demographic label hoặc Excel group list là đủ |
| Beachhead audience | Chốt `tcr_office_busy_team_202606` là S-tier beachhead vì có Warm Leader Audience 100+ leader cùng profile và quen sẵn; xử lý như Partner/Leader Library hoặc Approved Invite Audience, không paste raw list vào docs/prompt |
| Mini event activation | Dùng event nhỏ/workshop/pop-up/leader meetup như trust bridge: giới thiệu chương trình, cho trải nghiệm, kéo QR nhóm, tạo sale/CTV/partner signal; phải có `Event Activation Record`, opt-in/consent, tracked link và post-event follow-up |
| Leader/POS development | Dùng `Leader/POS Development Plan` để nâng leader/điểm bán theo ladder: qualification, profile kit, group model, QR/referral tracking, content kit, sale kit, event activation, metrics và scale/pause rule |
| Run authorization | Queue hóa không đồng nghĩa người duyệt từng action; runner được chạy khi action có `auto_approved_by_policy` hoặc `human_approved`; dữ liệu chuẩn + policy pass thì agent có thể tự chạy trong boundary |
| Policy auto-approval | Dùng cho action lặp lại, đủ dữ liệu, đúng blueprint/audience/role roster/account role/limit/opt-out/version; không dùng cho owner transfer, role ngoài roster, segment/pain/claim mới, high-volume invite, refund/payment, delete/remove/block nhạy cảm |
| Group setup | Chỉ là bước execute sau Target Customer Research, Brand Strategy Layer và Group Strategy |
| Target group blueprint | Mỗi nhóm nên có `Target Group Blueprint` trước khi tạo/chỉnh; Excel là input, blueprint là nguồn quyết định để setup và tái tạo nhanh |
| Blueprint library | Lưu `Target Group Blueprint Library` để khi nhóm đầy hoặc thêm target mới có thể gen thêm nhóm mà không phải planning lại thủ công trên ChatGPT web |
| Expansion logic | `Group Expansion Logic` có 3 pattern mặc định: `clone_same_segment`, `split_by_segment`, `split_by_region_or_source` |
| Blueprint readiness | Dùng `Blueprint Readiness State`: draft, reviewed, setup-ready, invite-ready, care-ready, paused |
| Blueprint approval | Dùng `Blueprint Approval Policy`: clone/region trong `Approved Expansion Boundary` có thể auto-check hoặc LLM-as-judge; ngách/segment/pain/claim mới cần người duyệt |
| Group setup state | Tách `Group Setup State` khỏi blueprint: not-created, created, identity-applied, members-seeded, roles-assigned, settings-applied, welcome-sent, verified, ready-for-invite, paused/error |
| Group membership state | Dùng `Group Membership State` cho trạng thái thành viên group: member count, new/left members, retention, seed/admin members, missing members, segment fit; không gọi trần là membership |
| Live group state | Nhóm đang chạy thật cần `Live Group Operating State` và `Group Operating Snapshot`: Group Membership State, segment fit, engagement, conversion, care, moderation, role coverage, settings |
| Review cadence | `Group Operating Review Cadence`: nhóm mới/đang kéo báo cáo hằng ngày hoặc từng lượt chạy; nhóm vận hành ổn định review mỗi 2 tuần |
| New group report | Daily/run report tối thiểu: `group_id`, `blueprint_id`, `setup_state`, `health_status`, `member_count`, `new_members`, `left_members`, `missing_required_members`, `settings_ok`, `roles_ok`, `invite_batch_done`, `errors`, `next_action` |
| Stable group report | Review 2 tuần có core cố định và `Group-Specific Operating Metrics` linh hoạt theo loại nhóm: chốt sale, CTV mới, referral, điểm bán, review, check-in, UGC, gom đơn... |
| Group health | Dùng `Group Health Status`: healthy, watch, needs-intervention, paused, scale-ready để quyết định care/fix/scale/split |
| Settings profile | Dùng versioned `Group Settings Profile` theo mode; profile gồm flags Zalo, owner, admin, phó nhóm, bot accounts, privacy defaults, welcome/rules và verification checks |
| Settings profile version | Dùng `Group Settings Profile Version`; live snapshot cần lưu `applied_profile_version` để audit drift khi profile đổi; P1 không làm Settings Migration Plan/auto-apply hàng loạt |
| Role roster | Dùng `Group Role Roster` và `Role Coverage Status` để audit danh sách bot/quản trị viên/nick admin/nick phó nhóm có đủ và đúng quyền không |
| Naming | Tên nhóm theo `Entry Track + Entry Promise`, không brand-first với khách lạnh |
| Group identity | Mỗi nhóm cần `Group Identity Pack`: tên, avatar, description, welcome, visual cue |
| Avatar | Có `Avatar Text Cue` 1-4 từ, không nhồi full tên nhóm |
| Group identity threshold | Campaign chính nên đạt `Group Identity Score >= 85`; 75-84 chỉ test nhỏ |
| Invite | Dùng `Invite Conversion Pack`, không gửi bare link |
| Invite scope | P1 không tạo thêm `Invite Campaign Blueprint`; mở rộng/triển khai bằng `Invite Conversion Pack` để tránh trùng khái niệm |
| Invite audience | `Invite Conversion Pack` nhận đầu vào là `Approved Invite Audience` từ bước quét/lọc nguồn hoặc các nhóm account đã tham gia; invite không tự tạo tệp thô |
| Trust | Không phủ định kiểu "không lừa đảo/không đa cấp"; dùng Trust Bridge bằng giá trị cụ thể và áp lực thấp |
| Account readiness | Trước khi dùng account phải có `Zalo Account Readiness`: SIM/recovery, Account Profile Blueprint, role fit, trust warm-up, Account Health State, limits và logging |
| Primary mobile session | Mỗi account vận hành phải giữ session gốc trên điện thoại; điện thoại là recovery anchor và nguồn quét QR cho desktop/API/agent |
| Desktop QR recovery | Nếu desktop/API/agent logout thì pause queue account, notify recovery owner/device operator, quét QR từ đúng điện thoại, verify role/group access rồi mới resume |
| Recovery lookup | Muốn đăng nhập lại phải tìm qua `Recovery Lookup Card`: failed job/group roster/sender account -> Account Library -> primary mobile device + recovery owner + active groups + scope |
| Account profile blueprint | Profile account là versioned blueprint theo role/Entry Track; không đổi tên/avatar/bio ad hoc trong batch, không dùng persona gây hiểu nhầm |
| Account health | Nếu account có negative/report/session/profile drift/role misuse thì chuyển watch/paused; không chỉ đổi account chạy tiếp mà phải audit source/message/role |
| Account roles | Tách owner, human deputy, group engagement bot, unified private care bot, invite account; private care/sale/CSKH có thể cùng một user-facing bot nếu mode/log/policy tách rõ |
| Owner | `Guardian Owner Account` giữ tài sản, không nối bot/AI và không kéo lạnh |
| Unified private bot | P1 ưu tiên `Unified Private Care Bot Account` cho inbox 1-1 care/sale/CSKH/CTV/partner để user quen thuộc và không phải lặp context; dùng `Private Care Bot Mode` nội bộ |
| Unified bot implementation mapping | Code Phase 1 hiện vẫn có role `group_care`, `inbox_sale`, `cskh`; P1 có thể giữ role legacy nhưng phải map vào `Unified Private Care Bot Account` bằng mode/task/context, không để user phải lặp context |
| Private bot mode policy | Dùng `Private Care Bot Mode Policy` trước mỗi reply để chọn `onboarding_care`, `nurture`, `sales`, `cskh`, `ctv_partner` hoặc `opt_out`; transition phải có trigger/confidence/log, case nhạy cảm hoặc khiếu nại căng cần human review |
| Private bot automation boundary | P1 bot được chào, hỏi nhu cầu, gửi quà/asset/FAQ đã duyệt, báo giá theo bảng, tạo draft order/task và follow-up nhẹ; thanh toán, hoàn tiền, đổi trả ngoại lệ, khiếu nại căng, health claim nhạy cảm, ưu đãi ngoài khung, partner lớn phải qua `Human Confirmation Gate` |
| Private bot context | Unified Private Care Bot phải nhận `Private Bot Context Pack` trước khi trả lời: source/shared groups/Entry Track/requested gift-offer/recent history/intent/care state/sales-CTV-CSKH history/consent-opt-out |
| Sales handoff | Group Engagement Bot gọi/member route sang Unified Private Care Bot bằng `Bot Handoff Mention`; Sales Care Bot riêng chỉ là scale-up/specialized option |
| Wrong inbox | Nếu member nhắn nhầm engagement bot, dùng `Inbox Fallback Handoff` và tạo `Sales Handoff Task` |
| Customer care profile | Unified Private Care Bot phải dùng và cập nhật `Customer Care Profile` cấp cá nhân toàn hệ, không theo riêng từng group: source, shared groups, Entry Track, lifecycle, gifts/assets, replies/clicks/claims, intent/tags, opt-out, sales/CTV/CSKH history; hỗ trợ buyer lên CTV/referral/leader/điểm bán |
| Customer operating state | Trạng thái khách hàng phải đa chiều: entry track, purchase, quote, follow-up, support, CTV, referral, partner/điểm bán, risk và next action; không ép vào một lifecycle/status duy nhất |
| Customer operating level | Dùng `Customer Operating Level` L0-L5/LX để ưu tiên vận hành nội bộ, không phải membership/loyalty; support/risk active có thể override level bằng `care_priority=urgent` |
| Customer identity | `Customer Care Profile` có `Customer Identity Record`: Zalo UID, tên hiển thị, tên gọi ưu tiên, avatar/profile ref, giới tính nếu biết, contact nếu được phép, source/confidence/updated_at |
| Customer memory | Unified Private Care Bot dùng `Customer Memory` bền vững từ profile + log; lưu dạng `Customer Memory Item` có source, timestamp, confidence, sensitivity, expiry/review và quyền được dùng trong reply |
| Reply signal analysis | Bot có thể phân tích cách khách trả lời bằng `Reply Signal Analysis`: intent, sentiment, emotion cues, tone, objection, urgency, purchase readiness, trust/risk, confidence và evidence; đây là inference, không phải sự thật tuyệt đối |
| Entry tracks per person | Một người có thể có nhiều Entry Track nhưng profile phải có `Primary Entry Track` và `Secondary Entry Track` để bot chọn hướng chăm chính |
| Care interaction log | Mọi care gift, private bot mode, handoff interaction ghi vào `Care Interaction Log`; không dựa vào chat memory |
| Owned group care | `Owned Group Care Program = Always-On Care Rhythm + Campaign Overlay` |
| Content quality | Gen nội dung/ảnh phải qua `Content Quality Gate` |
| Anti-repeat | Dùng `Content Memory`, `Content Arc`, `Campaign Add-On` |
| New member onboarding | Không chào/tag từng member mới theo mặc định; dùng `Silent Group Onboarding`, `Private Onboarding Drip` khi có quyền/ngữ cảnh, và `Public Welcome Batch` chỉ khi batch/chương trình có giá trị |
| Invite-to-care | Sau khi join từ invite, dùng `Invite-to-Care Handoff` để giữ source/campaign/Entry Track/intent context và nối sang group care, Unified Private Care Bot mode care/sales/CTV/CSKH nếu phù hợp |
| One-to-one gift | Dùng `One-to-One Value Gift` qua bot/inbox khi có quyền/ngữ cảnh, nhưng chỉ gửi giá trị nhỏ phù hợp, không spam |
| Gift eligibility/state | Quà 1-1 phải qua `Care Gift Eligibility Gate`, chọn riêng theo người dùng/context; sau gửi theo dõi `Care Gift State` để chăm tiếp |
| Care assets | Dùng `Care Asset Library` cho bài/ảnh/video/FAQ/menu/checklist/coupon/sale kit đã duyệt; bot chọn `Next Best Care Asset` thay vì đẩy nhiều content một lúc |
| Sale kit | Dùng `Sale Kit Pack` như bộ chuyển đổi versioned, không phải folder caption/ảnh rời; mỗi kit gắn Entry Track, Lifecycle Stage, trigger signal, asset IDs, CTA, guardrail và follow-up sequence |
| Sale kit eligibility | Trước khi gửi kit phải qua `Sale Kit Eligibility Gate`: permission, Entry Track, Lifecycle Stage, trigger, consent/opt-out, risk, version, frequency và sender fit |
| Sale kit follow-up | Follow-up theo state, không spam theo lịch cứng; tối đa 3 touch mặc định nếu không có phản hồi, dừng khi opt-out/complaint/support case/order done |
| Sale kit logging | Mỗi lần gửi kit/follow-up ghi `Sale Kit Usage Log`, đồng thời update `Customer Care Profile`, `Care Interaction Log`, `next_best_action` và task nếu có intent |
| Quote follow-up | Sau khi báo giá/combo/chính sách approved, chuyển sang `Quote Follow-Up`; theo dõi `Quote Follow-Up State` như seen-no-reply, delivered-no-reply, no-signal-no-reply, price-objection, not-now, order-intent, support-pause, opt-out |
| Quote limits | Mặc định tối đa 2 follow-up sau một quote nếu không có trigger mới; không auto-discount, không kết luận seen là từ chối, dừng khi opt-out/complaint/support/angry |
| Review | Dùng rolling 4-week care cycle: daily check, weekly tune, 4-week review, next 4-week arc |
| Format ladder | MVP là caption + image; angle thắng có thể nâng format, nhưng cross-channel chạy như `Cross-Channel Engagement Loop`, không phải chỉ repurpose một chiều từ Zalo sang video |
| Cross-channel | Dùng `Channel Boost Link` có tracking để nối Zalo, TikTok, Facebook, Shopee, YouTube, website và CRM; mỗi link phải có `Voluntary Engagement Task`, giá trị rõ, CTA tự nguyện và attribution; boost chỉ là `Occasional Boost Slot`, không phải nhịp đăng chính |
| Boost structure | Tách `Destination Asset` và `Boost Post`: asset đích phải đáng kéo attention, bài dẫn link phải có trust/value/CTA đúng ngữ cảnh |
| Boost gate | Trước khi share phải qua `Boost Eligibility Gate`: asset value, link health, Entry Promise fit, member value, CTA legit, persona fit, group safety, tracking, expiry, frequency |
| Boost publisher | Mặc định `Group Engagement Bot Account` đăng theo `Group Host Persona`; link sale/review/affiliate/CTV/leader cần Human Deputy, Unified Private Care Bot hoặc host/leader đáng tin |
| Closed/open groups | Tách `Closed Broadcast Group` và `Interactive Community Group`, không dùng chung metrics |
| Open community | Chỉ mở khi có rules, moderation bot, human deputy, handoff, metrics |
| Moderation | Dùng `Community Moderation Bot`, `Community Safety Signal`, `Moderation Ladder`; action nặng cần human/policy |

## Current Implementation Surface

Những API/khả năng repo đã có liên quan trực tiếp:

| Capability | Existing surface |
| --- | --- |
| Update group settings | `src/apis/updateGroupSettings.ts` |
| Upgrade group to community | `src/apis/upgradeGroupToCommunity.ts` |
| Read group history | `src/apis/getGroupChatHistory.ts` |
| Delete group message | `src/apis/deleteMessage.ts` |
| Remove member | `src/apis/removeUserFromGroup.ts` |
| Block group member | `src/apis/addGroupBlockedMember.ts` |
| Get blocked members | `src/apis/getGroupBlockedMember.ts` |
| Post/send message | `src/apis/sendMessage.ts`, `sendLink`, `uploadAttachment`, `sendVideo` |
| Phase 1 action queue | `server/src/routes/zalo-phase1.ts`, currently includes `post_group` but not moderation-specific action types; future queue actions should store Run Authorization state |
| Group setup queue gap | SDK có create/update settings/role/owner primitives, nhưng Phase 1 queue chưa có setup action types như `create_group`, `apply_group_identity`, `update_group_settings`, `add_group_role`, `transfer_group_owner`, `verify_group_setup` |
| Agent jobs | `server/src/store.ts`, `mcp/src/index.ts`, job types include `generate_content`, `build_queue`, `audit_campaign` |
| Cross-channel tracking | Chưa thấy pipeline/link tracker riêng cho `Channel Boost Link`; cần thiết kế thêm campaign/source/destination/CTA/expiry/metric attribution |

Implementation caveat:

- The public SDK/MCP exposes delete/remove/block primitives, but group moderation should still go through queue/log and
  Run Authorization; non-obvious or sensitive cases need human approval.
- If implementing moderation jobs, add explicit queue/action/task concepts instead of letting a bot directly mutate group
  state without audit.

## Active Next Branches

The next unresolved design branches:

1. Define Zalo Operating + Business Inventory storage boundary: docs/CSV/JSON/SQLite or persisted Account/Group/Customer/Data/Product/Policy/Offer/Program/Partner records.
2. Define setup queue boundary and whether to add setup action types for group creation/settings/roles/owner transfer.
3. Define Unified Private Bot implementation mapping: keep legacy `group_care` / `inbox_sale` / `cskh` roles with mode
   aliases, or introduce a new `private_care` account role.
4. Define exact `Content Quality Gate` score formula for captions and images.
5. Define `Content Memory` duplicate detector details and whether content memory starts as report/export or persisted store.
6. Define Quote Follow-Up storage boundary: minimal state in Care Interaction Log/Sales Handoff Task or separate `Quote Follow-Up Record`.
7. Define Sale Kit storage boundary: start as docs/JSON/CSV records or persist `Sale Kit Pack` / `Sale Kit Usage Log` in Phase 1 store before private bot scale.
8. Define whether `Interactive Community Group` opens by fixed `Open Window` or full-day after trust threshold.
9. Define moderation queue boundary and whether to extend Phase 1 action types with `delete_group_message`,
   `remove_group_member`, `block_group_member`, `lock_group_messages`.
10. Cross-channel/boost branch is paused. Already resolved: `Channel Boost Link`, `Voluntary Engagement Task`,
   `Occasional Boost Slot`, `Boost Publisher Role`, `Destination Asset`, `Boost Post`, and `Boost Eligibility Gate`.
   Do not continue into boost metrics until the user reopens this branch.

## Safety Defaults

- No direct mass invite/add/message without queue, Run Authorization, limits and logs.
- No group source/member extraction beyond the approved purpose.
- No health claims that imply diagnosis, treatment, guaranteed weight loss, or replacement for medical care.
- No income claims like "thu nhập khủng", "không làm vẫn có tiền", or misleading recruitment framing.
- For member-generated content, obtain consent before reusing screenshots, photos, names, or private health details.
- No forced or fake engagement across TikTok/Facebook/Shopee/YouTube; cross-channel links must be value-based,
  voluntary, tracked, and aligned with platform/community rules.
