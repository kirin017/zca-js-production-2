# Technical Docs - TikTok Video Remake & Distribution System

## 1. Mục tiêu

Thiết kế hệ thống làm video TikTok cho Community Commerce OS, bao gồm kênh chính, kênh vệ tinh, kênh dự án, đối tác, leader/KOC và khách hàng/UGC.

Mục tiêu thực tế:

- Quản lý toàn bộ vòng đời video: research trend, crawl/import nguồn, transcript, phân tích hook, generate script, sản xuất/remake, duyệt, đăng, đo hiệu quả.
- Cho phép vận hành cả official và non-official tool, nhưng tất cả đi qua content queue, rights gate, approval và attribution.
- Kiểm soát tuyến nội dung theo brand, sản phẩm, ngách, claim sức khỏe, quyền nội dung và kênh đăng.
- Tối ưu cho viral bài video ngắn, remake trend, reup nội dung có quyền, UGC khách hàng, leader/KOC sales và hệ thống kênh vệ tinh.
- Gắn TikTok về website, PayOS, Zalo group, CRM, đơn hàng, Leader/KOC commission.

Không coi TikTok là nơi đăng video rời rạc. TikTok phải là một video operating system: lấy tín hiệu thị trường, tạo nội dung, phân phối, đo chuyển đổi và feed ngược lại cho sản phẩm/campaign.

## 2. Nguyên tắc thiết kế

### 2.1. Reup/remake phải đi qua rights gate

Trong thực tế có thể có reup, remake, bắt trend và crawl video. Nhưng hệ thống phải phân biệt:

| Loại nguồn | Có được đăng lại không? | Cách dùng đúng |
| --- | --- | --- |
| Video do team tự quay | Có | Recut, repost, cross-post, làm nhiều variant |
| Video partner/KOC có hợp đồng | Có trong phạm vi quyền | Reup/remix theo scope đã lưu |
| UGC khách hàng có consent | Có | Dùng theo consent, tránh claim quá đà |
| Trend format/âm thanh | Có thể recreate | Quay/dựng lại bằng asset của mình |
| Video đối thủ/người khác không có quyền | Không đăng lại nguyên bản | Chỉ research hook, structure, insight |
| Video có watermark/logo/gương mặt rõ chưa xin quyền | Không | Block hoặc xin quyền |
| Nội dung có claim sức khỏe mạnh | Chưa đăng tự động | Human review bắt buộc |

Mục tiêu là học công thức viral và tạo lại bằng tài sản của mình, không copy nguyên xi.

### 2.2. Non-official tool là execution adapter, không là source of truth

Các crawler, downloader, scheduler, tool quản lý nhiều account, tool scan comment, tool scan video trend, tool đăng video hàng loạt chỉ là adapter.

Source of truth nằm ở Community Commerce OS:

- Video nào được dùng.
- Quyền nội dung là gì.
- Script nào được duyệt.
- Kênh nào được đăng.
- Caption/CTA/ref code nào.
- Ai chịu trách nhiệm.
- Kết quả đo ra sao.

```mermaid
flowchart LR
  OS[Community Commerce OS] --> Queue[Video / Content / Distribution Queue]
  Queue --> Official[TikTok Official APIs / Business Tools]
  Queue --> NonOfficial[Non-official Tool Adapters]
  Queue --> Manual[Human Operator]
  NonOfficial --> Crawler[Trend Crawler / Video Downloader]
  NonOfficial --> Scheduler[Multi-account Scheduler]
  NonOfficial --> Scanner[Comment / Engagement Scanner]
  Crawler --> Intelligence[Video Intelligence DB]
  Official --> TikTok[TikTok Channels]
  Scheduler --> TikTok
  Scanner --> Leads[Engagement Leads]
  TikTok --> Metrics[Performance Metrics]
  Metrics --> Dashboard[Growth Dashboard]
  Leads --> CRM[CRM / Zalo / Sales Queue]
  Intelligence --> OS
  Dashboard --> OS
```

### 2.3. Kênh khác nhau, mức kiểm soát khác nhau

| Kênh | Vai trò | Mức duyệt |
| --- | --- | --- |
| Kênh chính | Brand trust, sản phẩm chính thức, livestream, social proof | Duyệt chặt nhất |
| Kênh vệ tinh | Test hook, trend, ngách, top-of-funnel | Duyệt claim và quyền nội dung |
| Kênh dự án | Campaign/challenge/product line | Duyệt theo campaign |
| Kênh đối tác | Đồng thương hiệu, phân phối qua partner | Duyệt theo hợp đồng |
| Leader/KOC | Review, bán hàng, kéo challenge/mua chung | Template + allowed claims |
| Khách hàng/UGC | Social proof thật | Consent + privacy + claim review |

## 3. Các loại kênh TikTok

### 3.1. Kênh chính

Ví dụ:

- `Bếp Yêu Thương`
- `Bếp Yêu Thương Healthy`

Vai trò:

- Xây niềm tin thương hiệu.
- Đăng nội dung sản phẩm chính thức.
- Chạy livestream, series thương hiệu, câu chuyện cộng đồng.
- Dẫn về website, Zalo group, PayOS checkout.

Nội dung phù hợp:

- Brand story.
- Quy trình sản xuất.
- Giới thiệu sản phẩm.
- Feedback có quyền sử dụng.
- Livestream cutdown.
- Challenge chính thức.
- Câu chuyện tạo việc làm/thiện nguyện.

Không nên:

- Reup video người khác không có quyền.
- Dùng claim sức khỏe quá mạnh.
- Đăng trend lệch brand hoặc dễ gây tranh cãi.

### 3.2. Kênh vệ tinh theo ngách

Vai trò:

- Test ngách và hook nhanh hơn kênh chính.
- Tạo top-of-funnel.
- Nuôi audience theo pain point.
- Đẩy khách về landing, Zalo group, challenge hoặc page chính.

Gợi ý kênh vệ tinh:

| Cụm kênh | Persona | Mục tiêu |
| --- | --- | --- |
| Healthy Office | Dân văn phòng ăn sạch | Mua chung, challenge văn phòng |
| Detox Routine | Routine nhẹ bụng 7 ngày | Detox/ginger shot |
| Bữa Sáng Lành | Bận nhưng vẫn ăn sáng tốt | Sữa hạt, yến mạch, smoothie |
| Giảm Thèm Ngọt | Routine thay snack | Smoothie, yến mạch, combo |
| Eat Clean Local | Local delivery | Cụm chung cư/quận |
| Bếp Tử Tế | CSR/community | Trust và brand story |

Rule:

- Kênh vệ tinh có thể test trend/remake nhiều hơn.
- Không dùng claim chữa bệnh, giảm cân chắc chắn, detox y tế.
- Mỗi kênh có `niche`, `persona`, `CTA`, `tracking code`.
- Kênh nào thắng thì chuyển thành asset chiến dịch.

### 3.3. Kênh dự án/campaign

Ví dụ:

- `Detox 7 Ngày`
- `Ginger Shot Mỗi Sáng`
- `Healthy Office Challenge`
- `Sữa Hạt Văn Phòng`

Phù hợp cho:

- Challenge ngắn hạn.
- Product launch.
- Livestream series.
- Hashtag challenge nhỏ.
- UGC collection.

### 3.4. Kênh đối tác

Đối tác:

- Spa.
- Gym/yoga/pilates.
- Cafe/coworking.
- Công ty/văn phòng.
- KOC nhỏ.
- Cộng đồng địa phương.

Luồng:

```mermaid
sequenceDiagram
  participant Brand as Bếp Yêu Thương
  participant Partner as Đối tác/KOC
  participant OS as Community Commerce OS
  participant Web as Website / PayOS
  participant CRM as CRM

  Brand->>OS: Tạo partner campaign
  OS->>Partner: Cấp brief + script + tracking link + voucher
  Partner->>Partner: Quay/đăng video theo brief
  Partner->>Web: Traffic qua ref/campaign/content id
  Web->>CRM: Tạo lead/order attribution
  Web->>OS: Payment/order status
  OS->>Partner: Báo cáo doanh thu/hoa hồng
```

### 3.5. Leader/KOC accounts

Vai trò:

- Review thật.
- Bán hàng qua niềm tin cá nhân.
- Kéo mua chung, challenge, membership.
- Livestream/cắt clip ngắn.

Leader/KOC cần có:

- `creator_id`
- `ref_code`
- `allowed_product_claims`
- `content_templates`
- `commission_rule`
- `performance_dashboard`
- `content_approval_status`

### 3.6. Khách hàng/UGC

UGC là social proof mạnh nhất nhưng phải kiểm soát consent.

Nguồn UGC:

- Khách quay feedback.
- Khách check-in challenge.
- Khách gửi ảnh/video sau mua.
- Comment/inbox có phản hồi tốt.
- Video từ leader nội bộ.

Luồng consent:

```mermaid
flowchart LR
  A[Customer UGC] --> B[Consent request]
  B --> C{Được phép dùng?}
  C -- Có --> D[UGC library]
  C -- Không --> X[Private only]
  D --> E[Claim/privacy review]
  E --> F[Cutdown/remake/repost]
  F --> G[Distribution queue]
```

## 4. Tuyến nội dung

### 4.1. Content lane master

| Lane | Mục tiêu | Kênh phù hợp |
| --- | --- | --- |
| Brand trust | Xây niềm tin, câu chuyện thương hiệu | Kênh chính, CSR, founder |
| Product education | Giải thích sản phẩm/cách dùng | Kênh chính, kênh dự án |
| Daily routine | Gắn sản phẩm vào thói quen | Kênh vệ tinh, KOC, khách hàng |
| Trend remake | Bắt format/âm thanh đang lên | Kênh vệ tinh, kênh dự án |
| Challenge | Kéo cộng đồng check-in | Kênh chính, dự án, leader |
| UGC/testimonial | Social proof | Kênh chính, KOC, khách hàng |
| Objection handling | Trả lời ngại mua, giá, vị, hiệu quả | Kênh chính, seller/KOC |
| Behind the scenes | Sản xuất, đóng gói, con người | Kênh chính, CSR |
| Offer/mua chung | Chuyển đổi đơn hàng | Kênh dự án, leader, đối tác |
| Livestream cutdown | Tái sử dụng live | Kênh chính, leader |

### 4.2. Content controls

Mỗi content phải có:

- `lane`
- `product_id`
- `niche`
- `target_customer`
- `hook`
- `script`
- `scene_list`
- `cta`
- `claim_risk`
- `rights_status`
- `channel_eligibility`
- `approval_status`

Ví dụ `claim_risk`:

| Risk | Ví dụ | Rule |
| --- | --- | --- |
| Low | "uống như routine buổi sáng" | Có thể dùng |
| Medium | "giúp bạn giảm thèm ngọt" | Cần duyệt wording |
| High | "giảm cân nhanh", "detox gan", "trị bệnh" | Không dùng nếu chưa có căn cứ/pháp lý |

## 5. Video intelligence pipeline

### 5.1. Nguồn lấy ý tưởng/video

Nguồn official:

- TikTok Creative Center / trend discovery.
- TikTok Business/Ads insights.
- TikTok Shop/Creator/Affiliate data nếu triển khai.
- Comment/engagement từ kênh sở hữu.

Nguồn non-official:

- CSV link video trend.
- Crawler theo keyword/hashtag/account.
- Downloader để phục vụ transcript nội bộ khi có cơ sở sử dụng.
- Tool scan comment/engagement.
- Video do leader/KOC/khách hàng gửi.

Keyword/hashtag seed:

```text
detox, ginger shot, healthy routine, eat clean, meal prep,
office lunch, dan van phong, sua hat, smoothie, yen mach,
giam them ngot, dep da, tap gym, yoga, wellness
```

### 5.2. Flow tổng thể

```mermaid
flowchart LR
  A[Video URL / Trend / UGC import] --> B[Metadata crawler]
  B --> C[Rights gate]
  C -- blocked --> X[Do not use]
  C -- research_only --> D[Audio / transcript job]
  C -- owned/licensed/consented --> D
  D --> E[Speech-to-text]
  E --> F[Hook / scene / CTA extraction]
  F --> G[Content lane mapping]
  G --> H[Generate remake scripts]
  H --> I[Human review]
  I --> J[Production / editing]
  J --> K[Distribution queue]
  K --> L[TikTok channels]
  L --> M[Metrics + comments]
  M --> N[Learning loop]
  N --> G
```

### 5.3. Transcript hàng loạt

Speech-to-text:

- Có thể dùng OpenAI transcription models như `whisper-1`, `gpt-4o-mini-transcribe`, `gpt-4o-transcribe`.
- Mỗi video/audio cần lưu hash để tránh transcript lại.
- Batch job nên có retry, rate limit, cost tracking.
- Transcript chỉ là dữ liệu research/sản xuất nội bộ nếu chưa có quyền đăng lại video.

Output chuẩn sau transcript:

| Field | Ý nghĩa |
| --- | --- |
| `opening_hook` | 1-3 giây đầu |
| `pain_point` | Nỗi đau được đánh vào |
| `promise` | Lời hứa nội dung |
| `scene_count` | Số cảnh |
| `pacing` | Nhanh/chậm/cắt dày |
| `proof_type` | feedback, before-after, routine, expert, social proof |
| `cta` | Follow, comment, mua, vào group, lấy mã |
| `risk_flags` | bản quyền, claim sức khỏe, misleading, privacy |

## 6. Remake/reup workflow

### 6.1. State machine

```mermaid
stateDiagram-v2
  [*] --> Sourced
  Sourced --> RightsReview
  RightsReview --> ResearchOnly
  RightsReview --> LicensedReuse
  RightsReview --> UGCConsented
  RightsReview --> TrendRecreate
  RightsReview --> Blocked
  ResearchOnly --> ScriptExtracted
  LicensedReuse --> Recut
  UGCConsented --> Recut
  TrendRecreate --> NewScript
  ScriptExtracted --> NewScript
  NewScript --> HumanReview
  Recut --> HumanReview
  HumanReview --> Approved
  HumanReview --> Rejected
  Approved --> Scheduled
  Scheduled --> Published
  Published --> Measured
```

### 6.2. Reup được phép

Được reup/cross-post khi:

- Video là của brand/team tự sản xuất.
- Video của partner/KOC có quyền dùng lại.
- UGC có consent.
- Livestream cutdown từ live của mình.
- Video đã mua/license rõ ràng.

Mỗi lần reup vẫn nên thay:

- Caption.
- Opening text overlay.
- CTA.
- Hashtag set.
- Kênh đăng.
- Thời điểm đăng.

### 6.3. Remake lại

Remake là hướng nên ưu tiên hơn reup.

Remake có thể giữ:

- Format.
- Nhịp dựng.
- Loại hook.
- Scene structure.
- CTA pattern.

Remake phải thay:

- Câu chữ.
- Nhân vật/footage.
- Sản phẩm.
- Voice/voiceover.
- Visual asset.
- Proof/testimonial.

Prompt nội bộ:

```text
Input:
- Transcript/video analysis
- Product: ginger shot
- Niche: dân văn phòng
- Content lane: daily routine
- Channel: satellite TikTok - Healthy Office
- Brand tone: gần gũi, thật, không claim y tế
- CTA: comment "SHOT" để nhận combo văn phòng

Task:
- Không copy câu chữ gốc.
- Giữ logic hook/pacing nếu hợp.
- Viết 5 script mới 20-35 giây.
- Mỗi script gồm hook, scene list, thoại, text overlay, caption, CTA.
- Gắn risk flags nếu có claim sức khỏe hoặc cần quyền nội dung.
```

## 7. Data model

```mermaid
erDiagram
  TIKTOK_CHANNEL ||--o{ TIKTOK_DISTRIBUTION_JOB : publishes
  TIKTOK_CAMPAIGN ||--o{ TIKTOK_CONTENT_ASSET : contains
  TIKTOK_VIDEO_SOURCE ||--o{ VIDEO_TRANSCRIPT : transcribed_as
  VIDEO_TRANSCRIPT ||--o{ CONTENT_IDEA : generates
  CONTENT_IDEA ||--o{ TIKTOK_CONTENT_ASSET : becomes
  TIKTOK_CONTENT_ASSET ||--o{ TIKTOK_DISTRIBUTION_JOB : scheduled_as
  TIKTOK_DISTRIBUTION_JOB ||--o{ TIKTOK_PERFORMANCE_SNAPSHOT : measured_by
  TIKTOK_DISTRIBUTION_JOB ||--o{ TIKTOK_COMMENT_INTENT : receives
  TIKTOK_COMMENT_INTENT ||--o{ CRM_CONTACT : maps_to
  LEADER ||--o{ TIKTOK_CAMPAIGN : promotes

  TIKTOK_CHANNEL {
    string id
    string type
    string handle
    string niche
    string owner
    string risk_profile
    string health_status
  }

  TIKTOK_VIDEO_SOURCE {
    string id
    string source_url
    string source_platform
    string source_owner
    string rights_status
    string niche
    string hook
    string transcript_status
  }

  TIKTOK_CONTENT_ASSET {
    string id
    string campaign_id
    string lane
    string product_id
    string script
    string media_path
    string approval_status
    string claim_risk
  }

  TIKTOK_DISTRIBUTION_JOB {
    string id
    string channel_id
    string content_asset_id
    string scheduled_at
    string adapter
    string status
  }
```

### 7.1. `tiktok_channels`

| Field | Ý nghĩa |
| --- | --- |
| `channel_id` | ID nội bộ |
| `handle` | TikTok handle |
| `channel_type` | main, satellite, project, partner, leader, customer |
| `niche` | Ngách |
| `persona` | Persona nếu có |
| `owner` | Team/person phụ trách |
| `adapter` | official, scheduler, manual, partner_submit |
| `health_status` | healthy, warning, restricted, disabled |
| `risk_profile` | low, medium, high |
| `tracking_code` | Mã attribution mặc định |

### 7.2. `tiktok_video_sources`

| Field | Ý nghĩa |
| --- | --- |
| `source_id` | ID nguồn |
| `source_url` | Link video |
| `source_platform` | TikTok, Facebook, Instagram, YouTube |
| `source_owner` | Chủ sở hữu nếu biết |
| `source_type` | trend, competitor, ugc, partner, owned, ad |
| `rights_status` | research_only, owned, licensed, ugc_consented, trend_recreate, blocked |
| `niche` | Ngách |
| `product_mapping` | Sản phẩm có thể gắn |
| `metrics_snapshot` | View/like/comment/share |
| `download_status` | pending, done, failed, not_allowed |
| `transcript_status` | pending, done, failed |

### 7.3. `tiktok_content_assets`

| Field | Ý nghĩa |
| --- | --- |
| `content_id` | ID nội dung |
| `campaign_id` | Campaign |
| `lane` | Tuyến nội dung |
| `product_id` | Sản phẩm |
| `script` | Script |
| `scene_list` | Danh sách cảnh |
| `caption` | Caption |
| `hashtags` | Hashtag |
| `cta` | CTA |
| `rights_status` | Quyền nội dung |
| `claim_risk` | Rủi ro claim |
| `approval_status` | Draft/review/approved/rejected |

## 8. Distribution queue

### 8.1. Job types

| Job | Mô tả | Adapter |
| --- | --- | --- |
| `import_video_sources` | Import link video trend/UGC | CSV/crawler/manual |
| `transcribe_video_batch` | Transcript hàng loạt | OpenAI transcription |
| `generate_remake_scripts` | Sinh script remake | AI |
| `produce_video` | Tạo task quay/dựng | Task manager |
| `publish_tiktok_video` | Đăng video | Official/scheduler/manual |
| `scan_video_comments` | Quét comment | Official/tool/manual |
| `classify_comment_intent` | Phân loại intent | AI |
| `reply_comment_queue` | Reply/comment/inbox | Manual/tool |
| `creator_brief_send` | Gửi brief cho KOC/leader | CRM/portal |

### 8.2. Queue state

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> RightsReview
  RightsReview --> NeedsContentReview
  NeedsContentReview --> Approved
  NeedsContentReview --> Rejected
  Approved --> ReadyToProduce
  ReadyToProduce --> Produced
  Produced --> Scheduled
  Scheduled --> Published
  Published --> Measured
  Published --> NeedsFollowup
```

## 9. Comment, lead và CRM

TikTok comment là nguồn lead tốt nếu phân loại đúng.

Intent cần nhận diện:

- Hỏi giá.
- Xin link mua.
- Xin địa chỉ.
- Hỏi thành phần.
- Hỏi ship.
- Hỏi combo.
- Hỏi challenge.
- Phản đối/objection.
- Feedback tốt.
- Feedback xấu.
- Tag bạn bè.
- Muốn làm đại lý/leader.

Flow:

```mermaid
flowchart TD
  A[TikTok video] --> B[Comments / DMs / Bio link clicks]
  B --> C[Intent classifier]
  C --> D{Intent}
  D -- hỏi mua/xin link --> E[Reply + landing link/ref]
  D -- muốn tư vấn --> F[Zalo/CRM handoff]
  D -- feedback --> G[CSKH / UGC consent]
  D -- leader signal --> H[Leader pipeline]
  E --> I[CRM contact]
  F --> I
  G --> I
  H --> J[Leader/KOC system]
  I --> K[Order / PayOS]
```

Không nên auto inbox tất cả người tương tác. Ưu tiên:

- Người comment có intent rõ.
- Người nhắn tin trước.
- Người vào link bio/form.
- Người đã là khách.
- Người tham gia challenge.

## 10. Attribution

Mỗi video cần gắn tracking:

```text
https://bepyeuthuong.vn/products/ginger-shot
  ?ref=KOC001
  &campaign=TT_GINGER_OFFICE_MAY
  &source=tiktok
  &medium=satellite_channel
  &channel=TT_HEALTHY_OFFICE_01
  &content=VID_000123
```

Luồng:

```mermaid
flowchart LR
  TT[TikTok Video / Live / Bio Link] --> Link[Tracked Link / Coupon / QR]
  Link --> Web[Website / Landing]
  Link --> Zalo[Zalo Group / Bot]
  Web --> PayOS[PayOS]
  PayOS --> Order[Order]
  Zalo --> CRM[CRM]
  Web --> CRM
  Order --> Commission[Leader/KOC Commission]
  CRM --> Retention[CSKH / Membership]
```

## 11. Kịch bản vận hành theo kênh

### 11.1. Kênh chính

Tần suất:

- 1-3 video/ngày.
- 1 livestream/tuần khi đủ nhân sự.
- 2-3 cutdown từ livestream/tuần.

Nội dung:

- Brand story.
- Quy trình sản xuất.
- Sản phẩm.
- Feedback có consent.
- Challenge chính thức.
- Livestream cutdown.

### 11.2. Kênh vệ tinh

Tần suất:

- 3-5 video/ngày/kênh nếu có đủ content.
- Test nhiều hook, caption, format.

Nội dung:

- Trend remake.
- Pain point ngách.
- Routine.
- Meme nhẹ phù hợp brand.
- Hook test.
- Dẫn về challenge/group/landing.

### 11.3. Đối tác

Tần suất:

- Theo campaign.
- 1-3 video/partner/tuần trong giai đoạn chạy.

Nội dung:

- Partner review.
- Đồng thương hiệu.
- Offer riêng.
- Combo theo tệp khách của partner.

### 11.4. Leader/KOC

Tần suất:

- 3-7 video/tuần/người với leader active.

Nội dung:

- Review thật.
- Cách dùng.
- Mua chung.
- Challenge cá nhân.
- Livestream nhỏ.
- Reply comment bằng video.

### 11.5. Khách hàng

Tần suất:

- Không ép lịch, khuyến khích theo challenge.

Nội dung:

- Check-in ngày 1-7.
- Mở hộp.
- Reaction.
- Routine.
- Feedback.

Khuyến khích:

- Voucher.
- Điểm membership.
- Quà tặng.
- Leader candidate nếu UGC tốt.

## 12. KPI

### 12.1. Video metrics

- 2h views.
- 24h views.
- 72h views.
- Completion rate proxy.
- Average watch time nếu có.
- Like rate.
- Comment rate.
- Share rate.
- Save rate.
- Follower conversion.

### 12.2. Commerce metrics

- Link click.
- Zalo group join.
- Lead.
- Checkout.
- Paid order.
- Revenue.
- Gross profit.
- Commission.
- Repeat purchase.

### 12.3. Content learning metrics

- Hook win rate.
- Lane win rate.
- Niche win rate.
- Channel win rate.
- Creator win rate.
- Product-video fit.
- Claim/risk incident rate.

## 13. Guardrails

### 13.1. Platform/account guardrails

TikTok có chính sách về spam, fake engagement, misleading behavior, intellectual property và unoriginal content. Vì vậy hệ thống cần có guardrails:

- Không fake engagement.
- Không mạo danh người khác.
- Không đăng lại nội dung không có quyền.
- Không dùng công cụ automation để spam hoặc né giới hạn nền tảng.
- Không đưa nội dung bị block vào distribution queue.
- Có `health_status` cho từng kênh/account.
- Có daily quota và cooldown.
- Có kill switch theo channel/campaign/tool.

### 13.2. Health/wellness claim guardrails

Với sản phẩm healthy:

- Tránh claim chữa bệnh.
- Tránh hứa giảm cân chắc chắn.
- Tránh "detox gan/thận" nếu không có cơ sở pháp lý.
- Tránh before-after gây hiểu nhầm.
- Các claim về sức khỏe phải qua reviewer.

### 13.3. AI/remake guardrails

- AI không được copy transcript gốc thành script mới gần như y nguyên.
- AI phải gắn risk flag khi có claim sức khỏe, testimonial, trẻ em, gương mặt người lạ, bản quyền nhạc/hình.
- Nội dung realistic synthetic/AI avatar nếu có cần được đánh dấu theo rule nền tảng khi cần.

## 14. Roadmap

### Phase 1 - Channel inventory và content lanes

Deliverables:

- Danh sách kênh chính/vệ tinh/dự án/đối tác/leader/khách hàng.
- Content lane master.
- Product-claim matrix.
- Tracking convention.

### Phase 2 - Video source library

Deliverables:

- Import CSV video trend.
- `tiktok_video_sources`.
- Rights gate.
- Transcript batch.
- Hook/scene/CTA extraction.

### Phase 3 - Remake production engine

Deliverables:

- Script generator.
- Shoot list generator.
- Editing checklist.
- Review flow.
- Content calendar.

### Phase 4 - Distribution và tracking

Deliverables:

- Distribution queue.
- Kênh chính + 3-5 kênh vệ tinh.
- 5-10 leader/KOC.
- UTM/ref/content id.
- Comment/lead capture.

### Phase 5 - Scale kênh vệ tinh/leader/UGC

Deliverables:

- 20-50 kênh/creator/leader active.
- Weekly winner report.
- UGC permission workflow.
- Leader commission dashboard.

## 15. MVP 30 ngày

Tuần 1:

- Chốt 5 content lanes.
- Chọn 2 sản phẩm: ginger shot, detox.
- Inventory kênh TikTok hiện có.
- Import 200 video trend đầu tiên.
- Tạo schema `video_sources`, `content_assets`, `distribution_jobs`.

Tuần 2:

- Transcript 100 video mẫu.
- Rút 50 hook.
- Generate 100 script remake.
- Quay/dựng 20 video đầu tiên.
- Setup tracking link/coupon/ref.

Tuần 3:

- Đăng trên kênh chính + 3 kênh vệ tinh.
- Kích hoạt 5 leader/KOC.
- Scan comment, phân loại intent.
- Đẩy lead sang CRM/Zalo.

Tuần 4:

- Chọn hook/lane thắng.
- Scale sản xuất 3-5 video/ngày.
- Tạo brief đối tác/UGC.
- Báo cáo doanh thu/lead/order theo video/kênh/creator.

## 16. API/tool cần bổ sung

```text
tiktok_import_channels
tiktok_import_video_sources
tiktok_rights_review_queue
tiktok_transcribe_video_batch
tiktok_extract_hook_scene_cta
tiktok_generate_remake_scripts
tiktok_create_content_assets
tiktok_create_distribution_jobs
tiktok_export_scheduler_jobs
tiktok_import_publish_results
tiktok_scan_comments
tiktok_classify_comment_intent
tiktok_resolve_comment_to_crm
tiktok_creator_brief_manager
tiktok_ugc_permission_manager
tiktok_campaign_report
tiktok_channel_health_report
```

## 17. Câu hỏi cần chốt tiếp

- Hiện có bao nhiêu kênh TikTok chính/vệ tinh/leader?
- Đã có tool crawler/downloader/scheduler TikTok cụ thể chưa?
- Tool hiện có xuất được field nào: video URL, views, caption, comments, owner, publish date?
- Có team quay/dựng không, hay trước mắt chỉ cần script/remake plan?
- Muốn ưu tiên sản phẩm nào trước: detox, ginger shot, sữa hạt, smoothie, yến mạch?
- Có muốn dùng TikTok Shop/Affiliate không hay chỉ kéo về website + PayOS + Zalo?
- UGC khách hàng hiện đã có consent chưa?
- Kênh vệ tinh sẽ dùng brand lộ rõ hay persona/ngách riêng?

## 18. Nguồn tham khảo đã kiểm tra

- TikTok Developers - Content Posting API: https://developers.tiktok.com/doc/content-posting-api-reference-upload-video
- TikTok Developers - Content Posting API overview: https://developers.tiktok.com/doc/content-posting-api-get-started
- TikTok Community Guidelines: https://www.tiktok.com/community-guidelines
- TikTok Help Center - Intellectual property: https://support.tiktok.com/en/safety-hc/account-and-user-safety/copyright
- TikTok Creative Center: https://ads.tiktok.com/business/creativecenter
- OpenAI Speech to Text / Transcription API: https://platform.openai.com/docs/guides/speech-to-text
