# First 7 Days Operating SOP

SOP này dành cho team bắt đầu vận hành hệ thống nhóm Zalo từ đầu hoặc mở một cụm nhóm mới. Mục tiêu của 7 ngày đầu là
không scale vội, mà tạo nền đúng: đúng tệp, đúng nhóm, đúng account, đúng content, đúng log.

## 1. Roles

| Role | Trách nhiệm |
| --- | --- |
| Operator lead | Chốt segment, blueprint, target group, source, batch size, report |
| Account owner | Giữ SIM/điện thoại/recovery, đảm bảo QR login và account health |
| Group setup operator | Tạo/cài nhóm, role roster, settings, verify |
| Content/care operator | Chuẩn bị welcome, pinned post, care asset, content 7 ngày |
| Sale/care operator | Theo dõi private care, quote, sale kit, CSKH, CTV signal |
| Moderation operator | Theo dõi nhóm mở, xử lý spam/rule violation |
| Tech/agent operator | Import data, queue action, kiểm tra dashboard, xử lý lỗi |

Một người có thể giữ nhiều role ở giai đoạn nhỏ, nhưng record vẫn phải ghi rõ role nào chịu trách nhiệm.

## 2. Stop Conditions

Dừng batch hoặc pause group nếu gặp một trong các tín hiệu:

- Account bị limited/reported/logout không recover được.
- Invite/message bị quota hoặc lỗi lặp lại.
- Nhiều người opt-out/khó chịu.
- Source group sai tệp hoặc spam quá cao.
- Group settings/role roster sai.
- Content/care chưa sẵn sàng nhưng vẫn đang kéo người vào.
- Bot trả lời ngoài policy, bịa giá/chính sách/claim.
- Nhóm mở có spam/conflict nhưng chưa có moderation coverage.

## Day 1: Market, Segment, Source Universe

Mục tiêu: biết kéo ai và kéo từ đâu.

Đọc:

- [`reader-guide-and-implementation-plan.md`](reader-guide-and-implementation-plan.md)
- [`zalo-community-comprehensive-research-distill.md`](zalo-community-comprehensive-research-distill.md)
- [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md)
- [`target-customer-research-and-segmentation.md`](target-customer-research-and-segmentation.md)
- [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md)

Việc cần làm:

1. Chọn 1-3 segment ưu tiên cho tuần đầu.
2. Điền Target Customer Research Pack cho từng segment: pain, trigger, buying signal, objection, trust bar, brand role và
   BYT growth loop.
3. Chấm segment priority score và quyết định create/test/research/reject.
4. Gom danh sách nguồn: competitor funnel, public web/social, owned account graph, leader/KOC/admin submission, mini event,
   offline QR, public directory.
5. Tạo Group Candidate DB sơ bộ.
6. Loại ngay nhóm private/tiny/spam/không liên quan.
7. Tách nhóm nhiều member nhưng chưa đúng tệp vào bucket `large_weak_match`.

Output bắt buộc:

- `Target Customer Research Pack Template` cho 1-3 segment ưu tiên.
- `Group Candidate Template` đã điền tối thiểu 20-50 nguồn hoặc theo phạm vi thực tế.
- `Mini Event Activation Plan Template` nếu tuần đầu có workshop/pop-up/leader meetup để kéo nhóm và sale.
- Brand concept alignment note: segment/nhóm này phục vụ product trial, membership, referral, open point, build team hay
  brand alliance.
- Segment priority list.
- Source bucket: priority / research / reject.

Done khi:

- Segment có Entry Promise, source reachable, brand fit, BYT growth loop và avoid claims.
- Operator lead chọn được source nào inspect/scan trước.
- Không có nguồn nào được kéo người ngay khi chưa score.

## Day 2: Target Group Blueprint And Identity

Mục tiêu: group đích có lý do tồn tại, tên hấp dẫn và hình ảnh đủ tin.

Đọc:

- [`group-architecture-by-goal-and-customer-segment.md`](group-architecture-by-goal-and-customer-segment.md)
- [`optimized-zalo-group-naming-strategy.md`](optimized-zalo-group-naming-strategy.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Target Group Blueprint.

Việc cần làm:

1. Chọn 3-10 target group lõi cho tuần đầu, không mở quá nhiều nếu chưa có care capacity.
2. Điền Target Group Blueprint cho từng nhóm.
3. Chấm tên nhóm bằng clarity, conversion, trust, segment fit, content fit.
4. Chốt avatar text cue 1-4 từ và visual direction.
5. Chốt mô tả nhóm, rules, welcome/pinned post.
6. Chọn group mode: closed broadcast hay interactive community.

Output bắt buộc:

- Target Group Blueprint.
- Group Identity Pack.
- Launch priority.

Done khi:

- Mỗi nhóm có entry track + entry promise rõ.
- Mỗi nhóm map được vào BYT growth loop: product trial, membership, referral, open point, build team hoặc brand alliance.
- Không brand-first với khách lạnh nếu brand chưa phải lý do chính để tham gia.
- Avatar/description/rules khớp group name.

## Day 3: Account Readiness And Business Inventory

Mục tiêu: có account dùng đúng role và có kho thông tin approved cho bot/sale/content.

Đọc:

- [`zalo-account-readiness-and-profile-blueprint.md`](zalo-account-readiness-and-profile-blueprint.md)
- [`business-inventory-and-kb-registry.md`](business-inventory-and-kb-registry.md)
- [`brand-concept-and-business-model-alignment.md`](brand-concept-and-business-model-alignment.md) phần Product And Membership Anchors.
- [`operator-template-pack.md`](operator-template-pack.md) phần Account Library và Business Inventory.

Việc cần làm:

1. Lập Account Library cho các nick đang dùng.
2. Ghi Recovery Lookup Card: SIM, phone, primary mobile session, recovery owner.
3. Tách role: guardian owner, human deputy, invite account, engagement bot, unified private care bot.
4. Kiểm tra profile account có hợp segment không.
5. Lập business inventory tối thiểu: sản phẩm, offer, policy, campaign, script/FAQ, asset được dùng.
6. Đánh dấu item nào approved/draft/blocked.

Output bắt buộc:

- Account Library.
- Group Role Roster draft.
- Business Inventory Item list.

Done khi:

- Biết account nào được tạo nhóm, account nào invite, account nào care/sale.
- Có thể recover account khi logout.
- Bot/sale không phải tự bịa giá/chính sách.

## Day 4: Group Setup And Verification

Mục tiêu: tạo/cài nhóm thật đúng blueprint trước khi kéo người.

Đọc:

- [`general-group-setup-and-connection-workflow.md`](general-group-setup-and-connection-workflow.md)
- [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Role Roster và Snapshot.

Việc cần làm:

1. Tạo nhóm theo launch priority.
2. Apply name, avatar, mô tả, rules, welcome/pinned post.
3. Add required members: owner/deputy/bot/human operators.
4. Apply settings profile.
5. Verify role roster and settings.
6. Tạo Group Operating Snapshot đầu tiên.

Output bắt buộc:

- Real Owned Group Record.
- Group Setup Log.
- First Group Operating Snapshot.

Done khi:

- Group setup state đạt `verified` hoặc `ready_for_invite`.
- Nhóm nào lỗi phải có `paused/error` và next action.
- Không invite vào nhóm chưa có owner/role/settings đúng.

## Day 5: Source Scoring And Approved Invite Audience

Mục tiêu: biến source thành audience được duyệt, không kéo rác.

Đọc:

- [`source-group-discovery-playbook.md`](source-group-discovery-playbook.md)
- [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Group Candidate và Approved Invite Audience.

Việc cần làm:

1. Inspect/scan nhóm nguồn ưu tiên.
2. Chấm metrics: match, buying, pain, spending, referral, business, quality, spam risk.
3. Lọc member theo include/exclude.
4. Tạo Approved Invite Audience theo target group.
5. Ghi opt-out/do-not-contact nếu có.

Output bắt buộc:

- Source scoring report.
- Approved Invite Audience.
- Exclude list.

Done khi:

- Audience có reason included.
- Không đưa private/tiny/spam/wrong-fit vào batch.
- Large weak-match giữ làm research.

## Day 6: Invite Pilot And Private Care Handoff

Mục tiêu: chạy batch nhỏ để kiểm tra join rate, phản ứng và handoff.

Đọc:

- [`invite-conversion-pack-playbook.md`](invite-conversion-pack-playbook.md)
- [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md) phần onboarding.
- [`operator-template-pack.md`](operator-template-pack.md) phần Invite Conversion Pack và Invite Batch Log.

Việc cần làm:

1. Tạo Invite Conversion Pack theo từng track.
2. Chọn sender account đúng persona.
3. Chuẩn bị message + image + link + opt-out line.
4. Chạy pilot batch nhỏ.
5. Ghi outcome: sent, joined, failed, opt-out, no response.
6. Tạo Invite-to-Care Handoff cho người join/reply.
7. Nếu có private care/gift thì gửi theo eligibility, không spam.

Output bắt buộc:

- Invite Batch Log.
- Invite-to-Care Handoff records.
- First response/care notes.

Done khi:

- Có số liệu join/reply/opt-out/fail.
- Có ít nhất một handoff path hoạt động: group -> private care bot/sale/care.
- Batch tiếp theo được điều chỉnh theo lỗi thật.

## Day 7: Review, Care Rhythm, Scale Decision

Mục tiêu: quyết định scale, fix, pause hoặc đổi source/message/group.

Đọc:

- [`owned-group-care-and-moderation-playbook.md`](owned-group-care-and-moderation-playbook.md)
- [`sale-kit-conversion-and-follow-up-playbook.md`](sale-kit-conversion-and-follow-up-playbook.md)
- [`quote-follow-up-playbook.md`](quote-follow-up-playbook.md)
- [`operator-template-pack.md`](operator-template-pack.md) phần Snapshot, Customer Care Profile, Sale Kit, Quote.

Việc cần làm:

1. Tổng hợp Group Operating Snapshot cho từng nhóm.
2. Review invite metrics: acceptance/join/reply/opt-out/fail/quota.
3. Review care metrics: new member touched, private care replies, sale handoff, quote, buyer/CTV signal.
4. Review content readiness cho 7-14 ngày tiếp theo.
5. Review moderation risks nếu nhóm mở.
6. Quyết định từng nhóm: scale / watch / fix / pause.
7. Tạo plan tuần 2.

Output bắt buộc:

- Weekly operating review.
- Group health status.
- Next action per group.
- Updated source/message/content/account risk notes.

Done khi:

- Không scale nhóm `watch` hoặc `needs_intervention` nếu chưa có fix.
- Nhóm scale-ready có source, account, content và care capacity rõ.
- Tuần 2 có target và guardrails cụ thể.

## Daily Operating Rhythm

Mỗi ngày trong 7 ngày đầu:

| Time | Check |
| --- | --- |
| Đầu ngày | Account health, QR/session, queue errors, group settings drift |
| Trước batch | Source/audience/opt-out, sender persona, message/image, rate limits |
| Sau batch | Invite results, failed/quota/opt-out, handoff records |
| Cuối ngày | Group snapshot, customer follow-up, content gaps, next action |

## Minimum Daily Report

```text
Date:
Operator:
Groups touched:
Source groups used:
Invite batches:
Members added/joined:
Opt-outs:
Failures/quota:
Private care handoffs:
Sales/CTV/partner signals:
Content posted:
Moderation incidents:
Account health:
Next actions:
Blocked items:
```

## Scale Rules After Day 7

Scale only when:

- Group setup and role roster are stable.
- Account health is active/watch-safe.
- Invite opt-out/negative signal is low.
- Group retention and care response are acceptable.
- Content rhythm is ready for at least 7 more days.
- Private care/sale capacity is not overloaded.
- Snapshot health is `healthy` or `scale_ready`.

Pause or fix when:

- Source quality is low.
- Message feels scammy or over-promising.
- Account gets risk flags.
- Group has no care/content.
- Bot lacks business inventory or customer context.
- Open group has moderation gaps.
