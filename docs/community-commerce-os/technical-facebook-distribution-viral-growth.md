# Technical Docs - Facebook Distribution & Viral Growth System

## 1. Mục tiêu

Thiết kế hệ thống vận hành Facebook cho Community Commerce OS, bao gồm fanpage chính, fanpage vệ tinh, fanpage dự án, fanpage đối tác, group, account cá nhân, viral bài viết, viral video, reup/recreate content, quản lý chiến dịch, quản lý sản phẩm, quản lý ngách và hệ thống vệ tinh xung quanh.

Mục tiêu thực tế:

- Quản lý nhiều tài sản Facebook theo một source of truth: page, group, account, nội dung, chiến dịch, sản phẩm, ngách.
- Phân phối nội dung qua nhiều lớp: fanpage chính, fanpage vệ tinh, group sở hữu, group đối tác, account cá nhân, KOC/leader.
- Tạo content factory cho bài viết, ảnh, video ngắn, Reels, livestream, comment seeding hợp lệ, minigame, challenge, mua chung.
- Có pipeline nghiên cứu trend/video: crawl hoặc import link, trích audio, transcript hàng loạt bằng speech-to-text, phân tích hook/script/CTA, tạo lại nội dung theo brand.
- Dùng cả official tool và non-official tool, nhưng tất cả phải đi qua campaign queue, quota, audit log, review và risk tier.
- Gắn traffic Facebook về website, PayOS, CRM, Zalo, đơn hàng, Leader/KOC commission.

Không coi Facebook là một kênh đăng bài rời rạc. Hệ thống phải coi Facebook là một mạng phân phối gồm nhiều node, nhiều persona, nhiều ngách và nhiều mức độ rủi ro.

## 2. Nguyên tắc thiết kế

### 2.1. Có thể dùng non-official, nhưng không để non-official làm source of truth

Các tool như MaxCare, MaxCare Page, tool quét nhóm, tool quét tương tác, browser automation, crawler, scraper, downloader chỉ nên là lớp execution/import/export.

Source of truth nên nằm ở Community Commerce OS:

- Asset nào được dùng.
- Campaign nào được chạy.
- Nội dung nào được duyệt.
- Account/page/group nào được phép đăng.
- Đăng lúc nào.
- Có attribution nào.
- Có kết quả ra sao.
- Có rủi ro chính sách/bản quyền hay không.

```mermaid
flowchart LR
  OS[Community Commerce OS] --> Queue[Campaign / Content / Action Queue]
  Queue --> Official[Official Meta / Business Suite / Graph API Adapter]
  Queue --> NonOfficial[Non-official Tool Adapter]
  Queue --> Manual[Human Operator Console]
  NonOfficial --> MaxCare[MaxCare / Account Tool]
  NonOfficial --> MaxCarePage[MaxCare Page / Page Tool]
  NonOfficial --> Crawlers[Crawler / Group Scanner / Interaction Scanner]
  Official --> FBAssets[Facebook Assets]
  MaxCare --> FBAssets
  MaxCarePage --> FBAssets
  Crawlers --> Intelligence[Market / Group / Engagement Intelligence]
  FBAssets --> Metrics[Performance Metrics]
  Intelligence --> CRM[CRM / Audience Graph]
  Metrics --> Dashboard[Growth Dashboard]
  CRM --> OS
  Dashboard --> OS
```

### 2.2. Tự động hóa theo tầng rủi ro

| Tầng | Việc làm | Mức tự động hóa đề xuất |
| --- | --- | --- |
| Low risk | Lên lịch bài cho page sở hữu, tạo caption variant, gắn UTM, tổng hợp report | Tự động hoặc bán tự động |
| Medium risk | Đăng group đối tác, mời khách đã opt-in, reply comment, gửi inbox cho người đã tương tác | Queue + duyệt mẫu |
| High risk | Quét member, quét tương tác sâu, kết bạn hàng loạt, inbox hàng loạt, đăng bằng account cá nhân vệ tinh | Queue + quota + human approval |
| Blocked by policy | Giả mạo người dùng, fake engagement, spam, dùng nội dung không có quyền, clone page thương hiệu khác | Không đưa vào workflow chính thức |

### 2.3. Reup phải chuyển thành content rights workflow

Trong vận hành thực tế có thể cần reup, bắt trend, lấy video làm mẫu, transcript và generate lại. Nhưng hệ thống phải tách rõ:

- `research_only`: chỉ dùng để phân tích hook, format, trend, insight.
- `licensed_reuse`: có quyền dùng lại từ partner/KOC/UGC/licensed stock.
- `remix_with_permission`: có quyền remix, có ghi credit nếu cần.
- `trend_recreate`: học cấu trúc trend nhưng quay/dựng/script lại bằng asset của mình.
- `blocked`: video có watermark, bản quyền rõ, gương mặt người khác, claim sức khỏe nhạy cảm, testimonial không xác thực.

Mục tiêu không phải copy nguyên xi, mà là biến dữ liệu viral thành công thức nội dung của chính mình.

## 3. Asset network trên Facebook

### 3.1. Fanpage chính

Vai trò:

- Là kênh thương hiệu chính thức.
- Chạy ads, remarketing, livestream, social proof.
- Đăng nội dung đã kiểm duyệt kỹ.
- Dẫn traffic về website, PayOS checkout, Zalo group, form, challenge.

Ví dụ với Bếp Yêu Thương/healthy:

- `Bếp Yêu Thương`
- `Bếp Yêu Thương Healthy`
- `Bếp Yêu Thương - Detox & Sữa Hạt`

Nội dung phù hợp:

- Brand story.
- Sản phẩm chính thức.
- Feedback khách hàng có quyền sử dụng.
- Livestream bán hàng.
- Challenge/membership.
- CSR/thiện nguyện.

### 3.2. Fanpage vệ tinh theo ngách

Vai trò:

- Research nhu cầu từng ngách.
- Nuôi audience theo chủ đề.
- Test hook/content/offer.
- Đẩy traffic về landing page, group, hoặc fanpage chính.
- Hỗ trợ viral bằng nhiều góc nội dung.

Các cụm page vệ tinh đề xuất:

| Cụm ngách | Page vệ tinh mẫu | Mục tiêu |
| --- | --- | --- |
| Healthy office | Ăn Sạch Văn Phòng, Detox Giờ Trưa | Kéo leader văn phòng, mua chung |
| Mẹ và gia đình | Bữa Sáng Lành Cho Con, Mẹ Bận Vẫn Healthy | Sữa hạt, yến mạch, smoothie |
| Làm đẹp | Đẹp Da Từ Bữa Sáng, Giảm Thèm Ngọt | Detox, collagen angle, smoothie |
| Gym/yoga/wellness | Nạp Sạch Trước Tập, Healthy Challenge | Gói challenge, subscription |
| Local community | Ăn Sạch Quận 7, Healthy Sài Gòn | Giao hàng khu vực, offline activation |
| Công sở stress | Dân Văn Phòng Nhẹ Bụng | Ginger shot, detox, combo tuần |
| CSR/community | Bếp Tử Tế, Việc Làm Yêu Thương | Brand trust, thiện nguyện |

Rule vận hành:

- Page vệ tinh có thể đăng content trend/recreate nhiều hơn page chính.
- Page vệ tinh không nên nói claim sức khỏe quá mạnh.
- Mỗi page vệ tinh phải có persona, ngách, content pillar và link attribution riêng.
- Page nào bắt đầu có traction thì nâng cấp thành kênh chiến dịch hoặc kênh đối tác.

### 3.3. Fanpage dự án

Vai trò:

- Đại diện cho một campaign hoặc product line.
- Dễ chạy thử nghiệm mà không ảnh hưởng page chính.

Ví dụ:

- `Detox 7 Ngày Nhẹ Bụng`
- `Ginger Shot Mỗi Sáng`
- `Sữa Hạt Văn Phòng`
- `Hộp Quà Bí Mật Healthy`
- `Bếp Yêu Thương Challenge`

Fanpage dự án phù hợp cho:

- Challenge ngắn hạn.
- Landing campaign.
- Ads test.
- Community onboarding.
- Livestream series.

### 3.4. Fanpage đối tác

Vai trò:

- Page của spa, gym, cafe, coworking, trường học, công ty, KOC, cộng đồng địa phương.
- Chạy đồng thương hiệu.
- Đo đơn hàng/lead theo attribution của đối tác.

Luồng hợp tác:

```mermaid
sequenceDiagram
  participant Brand as Bếp Yêu Thương
  participant Partner as Page đối tác
  participant OS as Community Commerce OS
  participant Web as Website / PayOS
  participant CRM as CRM

  Brand->>OS: Tạo campaign partner
  OS->>Partner: Cấp link / QR / mã referral
  Partner->>Partner: Đăng bài / livestream / story
  Partner->>Web: Dẫn traffic có ref + campaign
  Web->>CRM: Tạo lead/order attribution
  Web->>OS: Payment / order status
  OS->>Partner: Báo cáo lead, đơn, hoa hồng
```

### 3.5. Group sở hữu

Vai trò:

- Nơi chăm sóc cộng đồng và bán lặp lại.
- Dùng cho challenge, mua chung, feedback, membership.

Nhóm đề xuất:

- `Bếp Yêu Thương - Khách Thân Thiết`
- `Detox 7 Ngày Nhẹ Bụng`
- `Healthy Office - Mua Chung Văn Phòng`
- `Sữa Hạt & Bữa Sáng Lành`

Nội dung:

- Welcome post.
- Poll nhu cầu.
- Check-in challenge.
- Mini game.
- Feedback.
- Flash sale/mua chung.
- FAQ và hướng dẫn dùng sản phẩm.

### 3.6. Group đối tác và group public

Vai trò:

- Nguồn research.
- Nguồn partner/admin/leader.
- Nguồn seed campaign nếu có quyền đăng.

Không nên xem group public là nơi spam bài. Quy trình đúng:

```mermaid
flowchart TD
  A[Group candidate list] --> B[Scan metadata / classify niche]
  B --> C[Score group]
  C --> D{Có quyền đăng hoặc liên hệ admin?}
  D -- Có --> E[Partner outreach / content proposal]
  D -- Chưa --> F[Research-only watchlist]
  E --> G[Approved campaign post]
  G --> H[Track lead/order/ref]
  F --> I[Extract insight / trend / FAQ]
```

### 3.7. Account cá nhân

Các loại account:

- Founder account: xây trust, câu chuyện, networking.
- Seller/CS account: tư vấn, reply, inbox khách có tương tác.
- KOC/leader account: kéo mua chung/challenge.
- Satellite profile: phân phối content theo ngách.
- Partner/admin account: đại diện cộng đồng đối tác.

Rule:

- Account cá nhân nên có persona rõ.
- Không dùng account cá nhân để fake review hoặc giả mạo khách.
- Action rủi ro như kết bạn, nhắn tin, đăng group phải qua queue/quota.
- Tài sản account phải có owner, mục đích, niche, health score.

## 4. Tool stack Facebook

### 4.1. Official layer

Nguồn chính thống nên dùng khi có thể:

- Meta Business Suite.
- Meta Ads Manager.
- Meta Pixel/Conversions API.
- Graph API cho page publishing, insights, comments, webhooks nếu đủ quyền.
- Messenger API/Page inbox nếu tài khoản/page được cấp quyền.

Phù hợp cho:

- Fanpage chính.
- Fanpage dự án chính thức.
- Ads/remarketing.
- Comment/inbox page chính.
- Báo cáo hiệu quả.

### 4.2. Non-official layer

Các tool được đưa vào như execution adapters:

| Tool/nhóm tool | Vai trò trong hệ thống | Cách nối vào OS |
| --- | --- | --- |
| MaxCare | Quản lý nhiều Facebook account, nuôi account, post bài, tương tác, tìm bạn/nhóm/page, chạy kịch bản | Import/export CSV, action queue, operator console |
| MaxCare Page | Quản lý nhiều fanpage, tạo/đổi thông tin page, đăng bài, page interaction, group-related actions | Page asset registry, page content queue |
| Tool quét group | Tìm danh sách group theo keyword/ngách, lấy metadata, member count, activity estimate | Group Candidate DB |
| Tool quét tương tác | Lấy comment/reaction/share/post engagement từ page/group/post | Engagement Lead DB |
| Crawler video | Lưu link/video metadata/audio cho research/trend/transcript | Content Intelligence DB |
| Browser automation | Thực thi thao tác không có API chính thức | Job queue + human monitoring |

Theo thông tin sản phẩm MinSoftware, MaxCare được mô tả là phần mềm nuôi/quản lý nhiều tài khoản Facebook, hỗ trợ đăng bài lên hội nhóm/trang cá nhân/fanpage, tương tác theo kịch bản, tìm bạn bè/nhóm/fanpage và quản lý hàng nghìn tài khoản. MaxCare Page được mô tả là phần mềm quản lý nhiều fanpage, hỗ trợ tạo/đổi thông tin page, thao tác liên quan group, seeding/page interaction và quản lý setting page. Các tính năng này nên được đóng gói thành adapter vận hành, không để chạy tự do ngoài campaign.

### 4.3. Risk control cho non-official tool

Mỗi job non-official cần có:

- `risk_tier`: low, medium, high, blocked.
- `asset_id`: account/page/group nào chạy.
- `campaign_id`: thuộc campaign nào.
- `content_id`: dùng nội dung nào.
- `target_scope`: ai/nhóm/page nào bị tác động.
- `daily_quota`.
- `review_status`.
- `operator_id`.
- `result_log`.
- `error_log`.
- `rollback_or_pause_reason`.

## 5. Data model

```mermaid
erDiagram
  FACEBOOK_ASSET ||--o{ FACEBOOK_ACTION_JOB : executes
  FACEBOOK_CAMPAIGN ||--o{ FACEBOOK_CONTENT : contains
  FACEBOOK_CAMPAIGN ||--o{ FACEBOOK_ACTION_JOB : schedules
  FACEBOOK_CONTENT ||--o{ FACEBOOK_POST_INSTANCE : publishes
  FACEBOOK_GROUP_CANDIDATE ||--o{ FACEBOOK_GROUP_SCAN : scanned_by
  FACEBOOK_POST_INSTANCE ||--o{ FACEBOOK_ENGAGEMENT : receives
  FACEBOOK_ENGAGEMENT ||--o{ CRM_CONTACT : maps_to
  FACEBOOK_VIDEO_SOURCE ||--o{ VIDEO_TRANSCRIPT : transcribed_as
  VIDEO_TRANSCRIPT ||--o{ CONTENT_IDEA : generates
  CRM_CONTACT ||--o{ ORDER : places
  LEADER ||--o{ FACEBOOK_CAMPAIGN : promotes

  FACEBOOK_ASSET {
    string id
    string type
    string name
    string url
    string niche
    string owner
    string auth_method
    string risk_profile
    string health_status
  }

  FACEBOOK_CAMPAIGN {
    string id
    string name
    string product_id
    string niche
    string objective
    string ref_code
    string status
  }

  FACEBOOK_CONTENT {
    string id
    string campaign_id
    string format
    string hook
    string script
    string rights_status
    string claim_risk
    string approval_status
  }

  FACEBOOK_ACTION_JOB {
    string id
    string campaign_id
    string asset_id
    string action_type
    string target
    string risk_tier
    string status
  }
```

### 5.1. `facebook_assets`

| Field | Ý nghĩa |
| --- | --- |
| `asset_id` | ID nội bộ |
| `asset_type` | `main_page`, `satellite_page`, `project_page`, `partner_page`, `owned_group`, `partner_group`, `public_group`, `personal_account` |
| `name` | Tên page/group/account |
| `url` | Link Facebook |
| `niche` | Ngách chính |
| `persona` | Persona nếu là account/page vệ tinh |
| `owner_team` | Ai phụ trách |
| `tool_adapter` | Official API, MaxCare, MaxCare Page, manual, crawler |
| `auth_status` | connected, manual, pending, disabled |
| `health_status` | healthy, warning, restricted, disabled |
| `risk_profile` | low, medium, high |
| `notes` | Ghi chú |

### 5.2. `facebook_group_candidates`

| Field | Ý nghĩa |
| --- | --- |
| `group_id_or_url` | Link/ID group |
| `group_name` | Tên nhóm |
| `source` | Tool quét, import CSV, partner, manual |
| `member_count_estimate` | Ước lượng thành viên |
| `activity_score` | Điểm hoạt động |
| `niche` | Ngách |
| `region` | Khu vực nếu có |
| `admin_contact_status` | chưa có, đã liên hệ, đã đồng ý, từ chối |
| `posting_permission` | unknown, member_only, admin_approved, partner |
| `campaign_fit_score` | Điểm phù hợp |
| `status` | research, contact_admin, approved, rejected, blocked |

### 5.3. `facebook_engagements`

| Field | Ý nghĩa |
| --- | --- |
| `engagement_id` | ID nội bộ |
| `platform_user_id` | UID nếu có |
| `profile_url` | Link profile |
| `name` | Tên hiển thị |
| `source_asset_id` | Page/group/post phát sinh |
| `post_url` | Bài viết |
| `engagement_type` | reaction, comment, share, message |
| `comment_text` | Nội dung comment nếu có |
| `intent_label` | hỏi giá, xin link, quan tâm, phản đối, feedback |
| `crm_contact_id` | Contact match được |
| `next_action` | reply, inbox, invite_group, ignore |
| `consent_status` | unknown, engaged, opt_in, opt_out |

### 5.4. `video_sources`

| Field | Ý nghĩa |
| --- | --- |
| `video_source_id` | ID nội bộ |
| `source_url` | Link video |
| `source_platform` | Facebook, TikTok, Instagram, YouTube |
| `source_owner` | Chủ nguồn nếu biết |
| `rights_status` | research_only, licensed_reuse, remix_with_permission, trend_recreate, blocked |
| `niche` | Ngách |
| `hook` | Hook ban đầu |
| `duration_sec` | Độ dài |
| `metrics_snapshot` | View/like/comment/share nếu có |
| `download_status` | not_needed, queued, downloaded, failed |
| `transcript_status` | pending, done, failed |

## 6. Viral content factory

### 6.1. Content pillar theo sản phẩm/ngách

```mermaid
flowchart TD
  Product[Sản phẩm] --> Niche[Ngách]
  Niche --> Pain[Pain point]
  Pain --> Hook[Hook]
  Hook --> Format[Format]
  Format --> Variant[Caption / Script / Video Variant]
  Variant --> Channel[Page / Group / Account]
  Channel --> Tracking[UTM / Ref / Campaign]
  Tracking --> Metrics[Performance]
  Metrics --> Learning[Learning Loop]
  Learning --> Hook
```

Ví dụ cho `ginger shot`:

| Ngách | Pain point | Hook |
| --- | --- | --- |
| Văn phòng | Uể oải buổi sáng | 7 ngày đổi ly cà phê đầu tiên bằng ginger shot |
| Mẹ bỉm | Bận, ăn uống thất thường | 30 giây chuẩn bị một shot ấm bụng |
| Gym/yoga | Cần routine trước tập | Shot nhỏ trước buổi tập sáng |
| Làm đẹp | Thèm ngọt, da xấu do ăn vặt | Thử thách giảm thèm ngọt 7 ngày |

### 6.2. Viral bài viết

Format nên có:

- Story founder.
- Feedback thật.
- Before/after routine, tránh claim y tế quá đà.
- Checklist.
- Poll.
- Drama nhẹ/contrarian angle.
- Mini game.
- Mua chung văn phòng.
- Challenge check-in.
- Case study leader.
- Behind the scenes sản xuất.

Flow tạo bài:

```mermaid
sequenceDiagram
  participant M as Marketing
  participant AI as AI Content Assistant
  participant R as Reviewer
  participant Q as Distribution Queue
  participant FB as Facebook Assets
  participant D as Dashboard

  M->>AI: Chọn sản phẩm + ngách + campaign
  AI->>AI: Sinh 10 hook + 5 format + caption variant
  AI->>R: Đề xuất nội dung
  R->>Q: Duyệt bản được dùng
  Q->>FB: Đăng theo lịch / tool adapter
  FB->>D: Thu metrics
  D->>AI: Feed learning cho vòng sau
```

### 6.3. Viral video/Reels

Format nên có:

- Hook 1-3 giây đầu.
- Routine sáng.
- ASMR pha chế/đóng chai.
- Reaction uống thử.
- Office challenge.
- POV dân văn phòng.
- KOC nhỏ review.
- Livestream cutdown.
- Trend âm thanh.
- Story thiện nguyện/sản xuất.

Mỗi video nên lưu:

- `hook_text`
- `visual_pattern`
- `audio_type`
- `script`
- `cta`
- `product`
- `niche`
- `rights_status`
- `published_assets`
- `metrics_24h`, `metrics_72h`, `metrics_7d`

## 7. Crawl video, transcript hàng loạt và generate lại

### 7.1. Mục tiêu pipeline

Pipeline này không nhằm copy nguyên nội dung. Mục tiêu là:

- Tìm công thức viral.
- Lấy transcript để phân tích hook, pacing, objection, CTA.
- Phân loại video theo ngách/sản phẩm/pain point.
- Tạo script mới cho brand của mình.
- Tạo lại bằng footage, voice, sản phẩm, người thật hoặc asset có quyền.

### 7.2. Flow kỹ thuật

```mermaid
flowchart LR
  A[Video URL / CSV import] --> B[Metadata crawler]
  B --> C{Rights gate}
  C -- research_only --> D[Audio extract]
  C -- licensed / permission --> D
  C -- blocked --> X[Do not reuse]
  D --> E[Speech-to-text transcription]
  E --> F[Transcript cleanup]
  F --> G[Hook / Script / CTA extraction]
  G --> H[Generate new script variants]
  H --> I[Human review]
  I --> J[Produce new video]
  J --> K[Publish queue]
  K --> L[Performance tracking]
```

Speech-to-text engine:

- OpenAI Transcription API có thể dùng `whisper-1`, `gpt-4o-mini-transcribe`, `gpt-4o-transcribe`, hoặc model diarization nếu cần speaker labels.
- Với workload hàng loạt, nên tách job theo batch, lưu transcript và không gọi lại nếu file/hash đã xử lý.
- File lớn cần chunking hoặc preprocessing.

### 7.3. Output sau transcript

AI nên trích:

| Output | Mục đích |
| --- | --- |
| `hook` | Câu mở đầu tạo chú ý |
| `promise` | Lời hứa nội dung |
| `pain_point` | Nỗi đau khách hàng |
| `structure` | Cấu trúc video |
| `proof` | Bằng chứng/social proof |
| `cta` | Kêu gọi hành động |
| `content_angle` | Góc nội dung |
| `product_mapping` | Sản phẩm có thể gắn |
| `risk_flags` | Bản quyền, claim sức khỏe, misleading |

### 7.4. Generate lại thành nội dung của mình

Ví dụ prompt nội bộ:

```text
Input:
- Transcript video viral
- Product: ginger shot
- Niche: dân văn phòng
- Brand tone: tử tế, gần gũi, không claim y tế
- CTA: vào group challenge 7 ngày

Task:
- Không copy câu chữ gốc.
- Giữ công thức hook/pacing nếu phù hợp.
- Viết 5 script mới, mỗi script 30-45 giây.
- Mỗi script phải có hook, scene list, thoại, caption overlay, CTA.
- Gắn risk flag nếu có claim sức khỏe cần duyệt.
```

### 7.5. Reup/recreate rule

| Trường hợp | Hành động |
| --- | --- |
| Video của mình | Được cutdown/repost đa page nếu không trùng lặp quá dày |
| Video partner/KOC có quyền | Được reup theo scope hợp đồng |
| UGC khách hàng có consent | Được dùng theo consent đã lưu |
| Trend âm thanh/format | Recreate bằng footage/script mới |
| Video người khác không có quyền | Chỉ research/transcript nội bộ, không đăng lại nguyên bản |
| Video có logo/watermark/nhân vật rõ | Block hoặc xin quyền |
| Nội dung claim sức khỏe mạnh | Human review trước khi đăng |

## 8. Group discovery, group scan và engagement scan

### 8.1. Quét danh sách nhóm

Nguồn:

- Tool quét group theo keyword.
- Import CSV từ team.
- Group được leader/KOC gửi.
- Group phát hiện qua account cá nhân.
- Group đối tác.
- Manual research.

Keyword theo ngách:

- `ăn sạch`, `eat clean`, `detox`, `sữa hạt`, `smoothie`
- `dân văn phòng`, `mua chung`, `ship đồ ăn`, `ăn trưa văn phòng`
- `mẹ và bé`, `bỉm sữa`, `chăm con`, `bữa sáng`
- `gym`, `yoga`, `pilates`, `wellness`
- `cư dân`, `chung cư`, `quận`, `khu đô thị`

Flow:

```mermaid
flowchart LR
  A[Keyword list] --> B[Group scanner tool]
  B --> C[Raw group list]
  C --> D[Dedupe + normalize]
  D --> E[Classify niche / region]
  E --> F[Score]
  F --> G[Group Candidate DB]
  G --> H[Admin outreach / research / campaign]
```

### 8.2. Quét nhóm

Mức quét:

| Mức | Dữ liệu | Khi dùng |
| --- | --- | --- |
| Metadata | Tên nhóm, link, member count, mô tả, activity estimate | Research và scoring |
| Post scan | Bài mới, chủ đề, tần suất, comment count | Hiểu insight/trend |
| Interaction scan | Người comment/react/share, nội dung comment | Lead intent, nhưng cần risk control |
| Member scan | Member list/profile | Chỉ khi có quyền hoặc có cơ sở vận hành hợp lệ |

### 8.3. Quét tương tác

Nguồn tương tác:

- Bài trên fanpage chính.
- Bài trên fanpage vệ tinh.
- Bài group sở hữu.
- Bài group đối tác.
- Livestream.
- Reels.
- Bài của leader/KOC.

Output:

```mermaid
flowchart TD
  A[Post / Reel / Livestream] --> B[Scan comments / reactions / shares]
  B --> C[Classify intent]
  C --> D{Intent}
  D -- hỏi giá/xin link --> E[Reply + inbox queue]
  D -- feedback --> F[CSKH ticket / testimonial review]
  D -- phản đối --> G[Objection library]
  D -- tag bạn bè --> H[Referral signal]
  E --> I[CRM contact]
  F --> I
  H --> I
```

Không nên auto inbox toàn bộ người react. Nên ưu tiên:

- Người comment có intent rõ.
- Người nhắn tin trước.
- Người đã opt-in.
- Người đã là khách hàng.
- Người được leader giới thiệu.

## 9. Campaign management

### 9.1. Campaign object

Mỗi campaign Facebook cần có:

- `campaign_id`
- `campaign_name`
- `objective`: awareness, lead, group_join, order, challenge, membership, partner
- `product_id`
- `niche`
- `offer`
- `landing_url`
- `ref_code`
- `utm_campaign`
- `content_batch`
- `distribution_assets`
- `budget`
- `start_date`, `end_date`
- `success_kpi`

### 9.2. Campaign theo sản phẩm

Ví dụ:

| Product | Campaign |
| --- | --- |
| Ginger shot | 7 ngày đổi cà phê sáng |
| Detox juice | Nhẹ bụng sau 3 ngày ăn văn phòng |
| Sữa hạt | Bữa sáng lành cho mẹ bận |
| Yến mạch ủ | Meal prep 5 phút |
| Smoothie | Bữa phụ giảm thèm ngọt |

### 9.3. Campaign theo ngách

| Ngách | Campaign |
| --- | --- |
| Văn phòng | Mua chung theo team |
| Chung cư | Ship theo cụm cư dân |
| Gym/yoga | Routine trước/sau tập |
| Mẹ bỉm | Bữa sáng nhanh |
| Spa/beauty | Healthy đẹp da |
| CSR | Mua là trao việc làm |

### 9.4. Campaign theo asset

Một campaign có thể phân phối như sau:

```mermaid
flowchart TD
  C[Campaign: Detox 7 ngày] --> P1[Fanpage chính]
  C --> P2[Fanpage vệ tinh Healthy Office]
  C --> P3[Fanpage dự án Detox 7 Ngày]
  C --> G1[Group sở hữu]
  C --> G2[Group đối tác]
  C --> A1[Founder account]
  C --> A2[Leader/KOC accounts]
  P1 --> L[Landing page + PayOS]
  P2 --> L
  P3 --> L
  G1 --> Z[Zalo group / CRM]
  G2 --> L
  A1 --> L
  A2 --> L
```

## 10. Distribution queue

### 10.1. Action types

| Action | Mô tả | Adapter |
| --- | --- | --- |
| `publish_page_post` | Đăng bài page | Official/MaxCare Page/manual |
| `publish_reel` | Đăng video/Reels | Official/MaxCare Page/manual |
| `publish_group_post` | Đăng group | Manual/MaxCare |
| `profile_post` | Đăng account cá nhân | MaxCare/manual |
| `comment_reply` | Reply comment | Official/tool/manual |
| `inbox_followup` | Inbox người có tương tác | Official/tool/manual |
| `scan_group_list` | Quét danh sách nhóm | Group scanner |
| `scan_group_posts` | Quét bài nhóm | Group scanner |
| `scan_interactions` | Quét tương tác bài | Interaction scanner |
| `transcribe_video` | Transcript video | OpenAI transcription job |
| `generate_content_variant` | Sinh content variant | AI |

### 10.2. Queue state

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> NeedsReview
  NeedsReview --> Approved
  NeedsReview --> Rejected
  Approved --> Scheduled
  Scheduled --> Running
  Running --> Completed
  Running --> Failed
  Running --> Paused
  Failed --> RetryQueued
  Paused --> NeedsReview
  Completed --> Reported
```

## 11. Attribution và tracking

Mọi asset nên có tracking convention:

```text
https://bepyeuthuong.vn/products/ginger-shot
  ?ref=LEADER01
  &campaign=FB_DETOX_7D_MAY
  &source=facebook
  &medium=satellite_page
  &asset=PAGE_HEALTHY_OFFICE_01
  &content=VID_HOOK_023
```

Tracking cần gắn:

- Page/group/account nào tạo lead.
- Content nào tạo lead.
- Campaign nào.
- Leader/KOC nào.
- Sản phẩm nào.
- Khách đã đi tiếp sang website/Zalo/PayOS chưa.

```mermaid
flowchart LR
  FB[Facebook Post/Reel/Comment] --> Link[Tracked Link / QR / Inbox Form]
  Link --> Web[Website / Landing / Checkout]
  Link --> Zalo[Zalo Group / Bot]
  Web --> PayOS[PayOS Payment]
  Web --> CRM[CRM Contact]
  Zalo --> CRM
  PayOS --> Order[Order]
  Order --> Commission[Leader/KOC Commission]
  CRM --> Retention[CSKH / Membership]
```

## 12. Hệ thống vệ tinh xung quanh

Facebook không chạy một mình. Nó phải hỗ trợ:

- Website bán hàng.
- PayOS checkout.
- Zalo group/Zalo bot.
- Leader/KOC portal.
- Affiliate tracking.
- Content library.
- Product/SKU knowledge base.
- CSKH/ticket.
- Dashboard doanh thu và conversion.

Luồng phối hợp:

```mermaid
flowchart TD
  FBOS[Facebook Distribution OS] --> Content[Content Library]
  FBOS --> CRM[CRM]
  FBOS --> Web[Website / Storefront]
  FBOS --> Zalo[Zalo Community System]
  FBOS --> Leader[Leader/KOC System]
  Web --> PayOS[PayOS]
  PayOS --> Orders[Orders]
  Orders --> Commission[Commission Ledger]
  CRM --> CSKH[CSKH / Retention]
  Content --> AI[AI Research / Generator]
  AI --> FBOS
```

## 13. Dashboard

### 13.1. Dashboard asset

Theo dõi:

- Page/account/group nào còn hoạt động tốt.
- Page nào tăng follower/engagement.
- Account nào bị warning/restriction.
- Group nào có activity tốt.
- Asset nào tạo lead/order.

### 13.2. Dashboard content

Theo dõi:

- Hook thắng.
- Format thắng.
- Video retention proxy.
- Comment intent.
- Share rate.
- Click rate.
- Lead rate.
- Order rate.

### 13.3. Dashboard campaign

Theo dõi:

- Reach.
- Engagement.
- Comment/inbox.
- Lead.
- Group join.
- Website session.
- Checkout.
- Paid order.
- Revenue.
- Commission.
- Gross profit.

## 14. Guardrails

### 14.1. Platform and account guardrails

Meta/Facebook có chính sách chống spam, fake/impostor profiles và automated scraping không được phép. Meta cũng công khai rằng dùng automation để lấy dữ liệu Facebook khi chưa có quyền là vi phạm điều khoản của họ. Vì vậy hệ thống cần coi các hoạt động non-official là high-risk execution, không phải default workflow.

Guardrails:

- Không giả mạo người thật.
- Không fake engagement bằng account vệ tinh để lừa khách.
- Không inbox hàng loạt không có ngữ cảnh.
- Không đăng một nội dung y hệt quá nhiều page/group.
- Không quét member/profile ngoài phạm vi có quyền vận hành.
- Không lưu dữ liệu nhạy cảm nếu không có mục đích kinh doanh rõ.
- Có opt-out và blacklist.
- Có daily quota, cooldown, health score.
- Có kill switch theo asset/tool/campaign.

### 14.2. Content and copyright guardrails

- Không reup nguyên video không có quyền.
- Không dùng hình ảnh/gương mặt/testimonial của khách nếu chưa có consent.
- Không dùng claim sức khỏe như cam kết chữa bệnh/giảm cân chắc chắn.
- Không dùng transcript của người khác để copy câu chữ nguyên bản.
- Video research phải có `rights_status`.
- Nội dung high-risk phải qua human review.

## 15. Roadmap triển khai

### Phase 1 - Asset inventory và data schema

Mục tiêu:

- Lập danh sách fanpage chính, fanpage vệ tinh, fanpage dự án, fanpage đối tác, group, account cá nhân.
- Gắn owner, ngách, mục tiêu, tool adapter, health status.
- Tạo bảng group candidates và content library.

Deliverables:

- `facebook_assets`
- `facebook_group_candidates`
- `facebook_campaigns`
- `facebook_content`
- `facebook_action_jobs`

### Phase 2 - Tool adapter MVP

Mục tiêu:

- Không cần API hoàn chỉnh ngay.
- Bắt đầu bằng CSV/import/export và operator console.
- MaxCare/MaxCare Page/tool quét nhóm đọc job từ OS và trả result về OS.

Deliverables:

- Template CSV job cho MaxCare.
- Template CSV page post cho MaxCare Page.
- Import result từ tool quét group.
- Import result từ tool quét tương tác.

### Phase 3 - Content factory và video transcript pipeline

Mục tiêu:

- Import danh sách video/post trend.
- Transcript hàng loạt.
- Tạo content idea/script variant.
- Duyệt và đưa vào distribution queue.

Deliverables:

- `video_sources`
- `video_transcripts`
- `content_ideas`
- AI prompt pack cho viral post/video.

### Phase 4 - Campaign distribution

Mục tiêu:

- Chạy campaign đầu tiên cho 1-2 sản phẩm.
- Phân phối qua page chính, 3-5 page vệ tinh, 1-2 group sở hữu, 5-10 account/leader.
- Gắn UTM/ref/content id.

Deliverables:

- Campaign dashboard.
- Content performance report.
- Lead/order attribution.

### Phase 5 - Group và interaction intelligence

Mục tiêu:

- Quét danh sách group theo ngách.
- Chấm điểm group.
- Quét tương tác từ bài/page/group đã có quyền.
- Đưa lead intent vào CRM.

Deliverables:

- Top 100 group candidates.
- Engagement lead DB.
- Reply/inbox queue.

### Phase 6 - Scale satellite network

Mục tiêu:

- Mở rộng fanpage vệ tinh theo ngách.
- Chuẩn hóa page/account playbook.
- Tạo dashboard health score.
- Tự động hóa report và learning loop.

Deliverables:

- 20-50 asset vệ tinh đầu tiên.
- Weekly growth report.
- Playbook mở rộng sang dự án/doanh nghiệp khác.

## 16. MVP đề xuất cho 30 ngày

Tuần 1:

- Inventory toàn bộ asset Facebook.
- Import danh sách group/page/account hiện có.
- Tạo schema và dashboard Google Sheet/Airtable/Lark.
- Chọn 2 sản phẩm: ginger shot và detox.

Tuần 2:

- Tạo 30 content post + 20 video script.
- Import 100-300 video trend để transcript và phân tích.
- Dựng 10 video đầu tiên bằng asset của mình.
- Setup tracking link/ref/UTM.

Tuần 3:

- Chạy campaign trên page chính, 3 page vệ tinh, 2 group sở hữu, 5 account cá nhân/leader.
- Quét comment/tương tác của bài đã đăng.
- Đưa lead intent vào CRM/Zalo follow-up.

Tuần 4:

- Chọn hook thắng.
- Scale lên 10-20 page/account/group phù hợp.
- Liên hệ 20 admin/group/partner page.
- Báo cáo doanh thu/lead/order theo asset và content.

## 17. API/tool cần bổ sung

```text
facebook_import_assets
facebook_import_group_candidates
facebook_score_group_candidates
facebook_import_engagement_scan
facebook_create_campaign
facebook_create_content_batch
facebook_create_distribution_jobs
facebook_export_maxcare_jobs
facebook_export_maxcare_page_jobs
facebook_import_tool_results
facebook_import_video_sources
facebook_transcribe_video_batch
facebook_generate_content_variants
facebook_resolve_engagement_to_crm
facebook_campaign_report
facebook_asset_health_report
```

## 18. Câu hỏi cần chốt tiếp

- Hiện có bao nhiêu fanpage chính/phụ/dự án/đối tác?
- Có bao nhiêu account cá nhân có thể dùng cho vận hành?
- Tool quét group/quét tương tác xuất được CSV field nào?
- MaxCare/MaxCare Page có hỗ trợ import job CSV hay phải thao tác qua UI?
- Danh sách group Facebook hiện có chưa, hay mới có tool tìm?
- Video muốn transcript chủ yếu từ Facebook Reels hay đa nền tảng?
- Có team dựng video hay muốn generate script trước rồi dựng thủ công?
- Content nào được phép reup vì có quyền, content nào chỉ research?
- Page vệ tinh có dùng brand Bếp Yêu Thương hay dùng persona/ngách riêng?

## 19. Nguồn tham khảo đã kiểm tra

- MinSoftware - MaxCare: https://minsoftware.vn/phan-mem-nuoi-nick-facebook-tai-khoan-maxcare/
- MinSoftware - MaxCare Page: https://minsoftware.vn/en/mass-facebook-fanpage-management-software/
- Meta - How We Combat Scraping: https://about.fb.com/news/2021/04/how-we-combat-scraping/
- Facebook Help - spam/harassing messages: https://www.facebook.com/help/152457281489359
- OpenAI Speech to Text / Transcription API: https://platform.openai.com/docs/guides/speech-to-text
