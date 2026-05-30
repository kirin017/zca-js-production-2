# Technical Docs - AI Media Factory & Content Flow System

## 1. Mục tiêu

Thiết kế hệ thống sản xuất nội dung tự động/bán tự động cho Community Commerce OS, bao gồm:

- Bài viết ngắn/dài cho Facebook, Zalo, website, group, email/chat.
- Ảnh sản phẩm, ảnh campaign, thumbnail, poster, story, album.
- Video ngắn cho TikTok, Facebook Reels, YouTube Shorts, Zalo, Shopee/TikTok Shop.
- Nội dung nhóm: bài kích hoạt thảo luận, minigame, challenge, mua chung, feedback, chăm sóc cộng đồng.
- Remake/recreate nội dung từ trend, transcript, video mẫu, feedback khách, insight sales/CSKH.
- Clone/tham khảo công thức nội dung của bên khác ở mức research/structure, không coi là copy nguyên bản.
- Reup/recut/remix các source có quyền hoặc được phép theo scope rõ.
- Xử lý source thật: khách hàng tự quay, leader/KOC quay, team tự quay, event/offline activation, livestream, ảnh sản phẩm thật, ảnh hậu trường.
- Phối hợp nhiều mode sản xuất: full người làm, người làm + AI hỗ trợ, AI làm phần lớn, full AI cho concept/test.
- Quản lý tuyến nội dung theo sản phẩm, chiến dịch, ngách, kênh, leader/KOC và nhóm khách hàng.

Hệ thống này không chỉ để tạo content nhanh hơn. Mục tiêu chính là biến insight thị trường và dữ liệu bán hàng thành một dây chuyền nội dung có kiểm soát, đo được chuyển đổi và tái sử dụng được.

Nguyên tắc bổ sung: **hybrid media sourcing & production**. Không chọn một kiểu duy nhất. Hệ thống phải phối hợp được 5 nguồn: clone/tham khảo bên ngoài, reup/remix có quyền, source tự làm, source người + AI, và full AI. Mỗi nguồn đi qua rights gate, brand/claim review và tracking khác nhau.

### Liên kết với các module khác

AI Media Factory không phải module chatbot. Nó tạo asset và brief để các kênh/agent sử dụng:

- [Customer Funnel](./technical-customer-funnel-lifecycle-automation.md) cung cấp insight về stage, pain point, conversion.
- [AI Chatbot & Agent](./technical-ai-chatbot-agent-omnichannel.md) dùng script/FAQ/content kit trong hội thoại.
- [Facebook Distribution](./technical-facebook-distribution-viral-growth.md), [TikTok Video Remake](./technical-tiktok-video-remake-distribution-system.md), [Zalo Growth](./technical-zalo-zca-js-community-growth.md) là nơi phân phối content.
- [Leader/KOC Attribution](./technical-leader-koc-attribution-commission.md) dùng content kit cho leader/KOC.

## 2. Vị trí trong Community Commerce OS

AI Media Factory là lớp nằm giữa dữ liệu kinh doanh và kênh phân phối.

```mermaid
flowchart LR
  subgraph Data["Nguồn dữ liệu"]
    CRM[CRM / khách hàng]
    Order[Đơn hàng / sản phẩm bán chạy]
    CSKH[Chat / feedback / ticket]
    Real[Ảnh video thật / event / UGC]
    External[Clone / reup / trend / đối thủ]
    Leader[Leader / KOC / UGC]
  end

  subgraph Factory["AI Media Factory"]
    Ingest[Asset Ingest]
    Insight[Insight Engine]
    Brief[Creative Brief]
    Script[Copy / Script Generator]
    Image[Image Editor / Generator]
    Video[Short Video Editor / Generator]
    Group[Group Content Builder]
    Review[Review & Rights Gate]
    Asset[Asset Library]
  end

  subgraph Channel["Kênh phân phối"]
    FB[Facebook Page / Group / Account]
    TikTok[TikTok / Reels / Shorts]
    Zalo[Zalo OA / Group / Bot]
    Web[Website / Landing]
    Shop[Shopee / TikTok Shop / Zalo Shop]
    Partner[Leader / KOC / Partner]
  end

  CRM --> Insight
  Order --> Insight
  CSKH --> Insight
  Real --> Ingest
  External --> Ingest
  Ingest --> Insight
  Ingest --> Asset
  Leader --> Insight
  Insight --> Brief
  Brief --> Script
  Brief --> Image
  Brief --> Video
  Brief --> Group
  Script --> Review
  Image --> Review
  Video --> Review
  Group --> Review
  Review --> Asset
  Asset --> FB
  Asset --> TikTok
  Asset --> Zalo
  Asset --> Web
  Asset --> Shop
  Asset --> Partner
```

## 3. Nguyên tắc vận hành

### 3.1. Content phải đi từ nhiều nguồn có kiểm soát

Nguồn dùng để tạo nội dung:

- Câu hỏi thật của khách trong Zalo/Facebook/chatbot.
- Feedback thật sau mua.
- Lý do khách chưa mua.
- Pain point theo nhóm: văn phòng, mẹ bận, người tập gym, người thức khuya, người muốn giảm thèm ngọt.
- Sản phẩm đang bán tốt hoặc tồn kho cần đẩy.
- Campaign đang chạy: hộp quà, challenge, mua chung, membership, referral.
- Ảnh/video thật từ team, khách hàng, event, leader/KOC, livestream, hậu trường sản xuất/giao hàng.
- Clone/tham khảo cấu trúc nội dung bên khác: hook, format, shot list, nhịp dựng, CTA.
- Reup/recut/remix source có quyền: partner, KOC, UGC có consent, stock/licensed, nội dung tự sở hữu.
- Full reup source tự sở hữu hoặc có quyền rõ: đăng lại gần như nguyên bản lên kênh khác, có tracking và kiểm quyền.
- Regen/dịch/adapt video nước ngoài như Douyin: transcript, dịch, rewrite, tạo voice/visual mới hoặc dựng lại theo format.
- Full AI hoặc AI-heavy cho concept, test hook, thumbnail, kênh vệ tinh, B-roll.

Không nên để AI tự nghĩ nội dung từ khoảng trống. AI nên nhận brief có context, sản phẩm, kênh, persona, mục tiêu, nguồn asset, quyền sử dụng và giới hạn claim.

### 3.2. Tách clone, reup, remake và publish

```mermaid
flowchart LR
  A[External source / trend / competitor / partner] --> B[Transcript / phân tích hook]
  B --> C{Rights gate}
  C -->|Clone structure| D[Học format / hook / shot list]
  C -->|Licensed reup| E[Reup / recut / remix]
  C -->|No clear rights| F[Remake bằng source tự làm hoặc AI]
  C -->|Blocked| X[Không dùng]
  D --> F
  E --> G[Draft asset]
  F --> G
  G --> H[Brand / claim / legal review]
  H --> I[Publish queue]
```

Quy tắc:

- Clone không có nghĩa copy nguyên bản. Clone ở đây là học cấu trúc: hook, format, nhịp dựng, shot list, caption pattern.
- Video người khác không có quyền: chỉ dùng để học hook, format, nhịp dựng, insight; remake bằng source tự làm hoặc AI-generated asset.
- Reup/recut/remix chỉ dùng khi có quyền: partner/KOC/UGC consent, stock/licensed, source tự sở hữu.
- Full reup không nên dùng cho source không rõ quyền. Nếu là video bên khác như Douyin chưa có quyền, route đúng là `clone_structure_only`, `translate_adapt`, `regen` hoặc `human_led_remake`.
- UGC khách hàng: cần consent trước khi dùng ảnh, tên, mặt, câu chuyện.
- Partner/KOC: quyền sử dụng phải ghi trong campaign.
- Sản phẩm healthy: claim sức khỏe phải có danh sách câu được nói và câu phải tránh.

### 3.3. Human review ở các điểm rủi ro

| Loại nội dung | Có thể tự động | Cần người duyệt |
| --- | --- | --- |
| Caption biến thể | Có | Khi có claim sức khỏe, giá, ưu đãi lớn |
| Ảnh nền/thumbnail | Có | Khi dùng mặt người, logo, testimonial |
| Video trend recreate | Bán tự động | Trước publish lên kênh chính |
| Bài group chăm sóc | Có theo template | Khi xử lý khiếu nại, case sức khỏe |
| Script sales/KOC | Bán tự động | Khi hứa hẹn kết quả, giảm cân, bệnh lý |
| Reup/recut video | Không tự động hoàn toàn | Cần rights gate |
| Ảnh/video khách gửi | Bán tự động | Cần consent nếu dùng công khai |
| Footage sự kiện/offline | Bán tự động | Khi có mặt người, logo công ty, địa điểm riêng |
| Ảnh/video team tự quay | Có thể bán tự động | Vẫn cần check brand/claim trước publish |

### 3.4. Ma trận nguồn và mode sản xuất

| Mode | Nguồn chính | Người làm gì | AI làm gì | Dùng khi nào | Rủi ro chính |
| --- | --- | --- | --- | --- | --- |
| Full manual | Team quay/chụp/dựng | Quay, chọn cảnh, dựng, duyệt, đăng | Gợi ý caption/tags nếu cần | Kênh chính, shop listing, trust content | Tốn thời gian, khó scale |
| Manual + AI assist | Source tự làm/event/UGC | Quay/chọn source/dịu claim | Transcript, subtitle, highlight, resize, caption | Event recap, testimonial, group proof | Consent, mặt người, claim |
| Human-led remake | Clone structure từ bên khác + source tự làm | Chọn format, quay lại, duyệt | Phân tích hook, shot list, script mới | Trend, kênh vệ tinh, campaign | Copy quá sát, brand lệch |
| Full reup owned/licensed | Source tự sở hữu hoặc có quyền rõ | Duyệt scope, đăng lại gần nguyên bản | Resize, caption, tracking, subtitle | Cross-post, kênh vệ tinh, partner content | Rights scope, duplicate content |
| Licensed reup/recut | Partner/KOC/UGC/stock có quyền | Duyệt quyền, chọn bản, đăng | Cắt variant, subtitle, caption, tracking | Partner content, UGC, KOC, livestream cutdown | Rights scope, nhạc, testimonial |
| Translate/adapt/regen | Douyin/TikTok nước ngoài/source tham khảo | Duyệt angle, rewrite, chọn visual mới | Transcript, dịch, rewrite, voice, scene regen | Kênh vệ tinh số lượng lớn | Quyền nguồn, copy quá sát, policy nền tảng |
| AI-heavy hybrid | Prompt + một phần source thật | Duyệt brief, chọn final | Sinh B-roll, background, thumbnail, scene | Thumbnail, concept, explainer, test hook | Visual sai sản phẩm |
| Full AI | Prompt/model-generated | Duyệt final và risk | Sinh ảnh/video/script gần như toàn bộ | Kênh vệ tinh, mockup, idea testing | Thiếu trust, sai thực tế |

Không có mode nào luôn đúng. Với mỗi campaign phải chọn mix theo mục tiêu:

- Kênh chính/shop/listing: ưu tiên source thật hoặc manual + AI assist.
- Kênh vệ tinh/test trend: có thể human-led remake, AI-heavy, full AI.
- Partner/KOC/UGC: licensed reup/recut nếu quyền rõ.
- Hàng trăm/ngàn kênh vệ tinh: dùng mix `full_reup_owned`, `translate_adapt_regen`, `human_led_remake`, `ai_heavy_hybrid`, `full_ai`; bắt buộc có queue, quota, dedupe, rights tag, tracking.
- Event/offline: manual + AI assist để tạo recap, album, short cutdown.

## 4. Kiến trúc kỹ thuật đề xuất

```mermaid
flowchart TB
  subgraph Input["Input Layer"]
    Links[Video / post / group links]
    Files[Ảnh / video / audio upload]
    RealFootage[Customer / event / team footage]
    CRMData[CRM / order / ticket]
    CampaignData[Campaign / product / offer]
  end

  subgraph Processing["Processing Layer"]
    Crawl[Crawler / Importer]
    AssetIntake[Asset intake / dedupe]
    Consent[Consent / source tagging]
    Whisper[Speech-to-text / Whisper]
    Vision[Image/video understanding]
    Highlight[Highlight detection]
    NLU[Insight extractor]
    Prompt[Prompt builder]
  end

  subgraph Generation["Generation Layer"]
    LLM[LLM copy/script]
    ImageModel[Image model / Open-Generative-AI]
    VideoModel[Video model / Open-Generative-AI]
    ManualEdit[Manual editor]
    SemiAutoEdit[Semi-auto edit / subtitle / resize]
    Edit[Final assembly]
  end

  subgraph Governance["Governance Layer"]
    Rights[Rights & consent gate]
    Brand[Brand voice checker]
    Claim[Health claim checker]
    Approval[Approval queue]
  end

  subgraph Output["Output Layer"]
    AssetDB[Asset library]
    Calendar[Content calendar]
    Scheduler[Distribution adapters]
    Report[Performance report]
  end

  Links --> Crawl
  Files --> Crawl
  RealFootage --> AssetIntake
  AssetIntake --> Consent
  Consent --> Whisper
  Consent --> Vision
  CRMData --> NLU
  CampaignData --> Prompt
  Crawl --> Whisper
  Crawl --> Vision
  Whisper --> NLU
  Vision --> NLU
  Vision --> Highlight
  Highlight --> SemiAutoEdit
  NLU --> Prompt
  Prompt --> LLM
  Prompt --> ImageModel
  Prompt --> VideoModel
  LLM --> SemiAutoEdit
  ImageModel --> SemiAutoEdit
  VideoModel --> SemiAutoEdit
  Consent --> ManualEdit
  ManualEdit --> Edit
  SemiAutoEdit --> Edit
  Edit --> Rights
  Rights --> Brand
  Brand --> Claim
  Claim --> Approval
  Approval --> AssetDB
  AssetDB --> Calendar
  Calendar --> Scheduler
  Scheduler --> Report
  Report --> NLU
```

## 5. Luồng bài viết

### 5.1. Mục tiêu

Tạo bài viết cho:

- Fanpage chính.
- Fanpage vệ tinh.
- Group cộng đồng.
- Zalo group/OA.
- Website/blog/landing.
- Script cho leader/KOC đăng lại.
- Tin nhắn chăm sóc khách hàng.

### 5.2. Flow bài viết

```mermaid
sequenceDiagram
  participant I as Insight
  participant B as Brief
  participant C as Copy Agent
  participant R as Reviewer
  participant Q as Publish Queue
  participant M as Metrics

  I->>B: pain point, persona, product, campaign
  B->>C: brief + channel + CTA + claim rules
  C->>C: tạo 3-10 biến thể hook/caption
  C->>R: draft bài viết
  R->>Q: approve / request edit / reject
  Q->>M: publish và gắn tracking
  M->>I: trả performance về insight
```

### 5.3. Loại bài viết cần có

| Loại bài | Mục tiêu | Kênh phù hợp | CTA |
| --- | --- | --- | --- |
| Pain point post | Đánh trúng nhu cầu | Page vệ tinh, group | Comment/inbox nhận tư vấn |
| Education post | Xây niềm tin | Page chính, group, Zalo | Lưu bài, hỏi thêm |
| Product post | Chốt thử sản phẩm | Page chính, shop, Zalo | Mua combo/gói thử |
| Story post | Tăng brand trust | Page chính, website | Theo dõi/group |
| Feedback post | Social proof | Page chính, group | Đặt thử/challenge |
| Minigame post | Thu data | Group, page vệ tinh | Điền form/scan QR |
| Leader post | Kích hoạt mua chung | Group văn phòng, leader | Đặt theo mã leader |
| Retention post | Mua lại | Zalo group, member group | Reorder/membership |

### 5.4. Template brief cho bài viết

```yaml
content_type: post
campaign_id: HEALTHY_OFFICE_2026_05
product_focus: ginger_shot | detox | sua_hat | combo
persona: dan_van_phong_25_35
pain_point: met_moi_sau_gio_trua
channel: facebook_page_satellite | zalo_group | leader_group
objective: lead | order | group_engagement | repeat_purchase
tone: gan_gui | tu_te | thuc_te | vui
allowed_claims:
  - "giup bua sang gon hon"
  - "tao thoi quen uong deu"
blocked_claims:
  - "chua benh"
  - "giam can chac chan"
cta: comment_keyword | join_group | order_link | ref_code
tracking:
  campaign: HEALTHY_OFFICE_2026_05
  source: facebook_satellite
  leader_code: optional
```

## 6. Luồng xử lý source pool

Phần này là lớp quan trọng trước khi tạo bài/ảnh/video. Source pool không chỉ gồm source tự quay, mà gồm cả source bên ngoài để clone cấu trúc, source được phép reup/remix, source UGC/KOC, source event, source livestream và source AI-generated.

### 6.1. Các loại source

| Source | Ví dụ | Giá trị | Rủi ro cần kiểm |
| --- | --- | --- | --- |
| Clone/reference bên ngoài | Video đối thủ, trend, post viral, format nước ngoài | Học hook, format, shot list, nhịp dựng | Không copy nguyên bản, tránh vi phạm quyền |
| Douyin/TikTok nước ngoài | Video trend Trung/Quốc tế, review, lifestyle, F&B | Dịch insight, adapt trend, regen script/voice/visual | Quyền nguồn, watermark, nhạc, copy quá sát |
| Full reup owned/licensed | Video tự sở hữu, partner cấp quyền, KOC/UGC consent | Scale nhanh qua nhiều kênh vệ tinh | Duplicate content, rights scope, platform policy |
| Reup/recut có quyền | Partner, KOC, UGC consent, stock/licensed, source tự sở hữu | Nhanh, có social proof, dễ scale variant | Rights scope, nhạc, mặt người, claim |
| Team tự quay/chụp | Sản phẩm, đóng gói, giao hàng, bếp, hậu trường | Trust, shop listing, brand proof | Chất lượng hình, ánh sáng, claim trên màn hình |
| Event/offline activation | Hộp quà, game văn phòng, mini party, QR scan | Bằng chứng cộng đồng, leader proof | Mặt người, logo công ty, địa điểm riêng |
| Khách hàng quay/chụp | Feedback, unbox, dùng sản phẩm, check-in | UGC/social proof mạnh | Consent, thông tin cá nhân, testimonial nhạy cảm |
| Leader/KOC quay | Review, mua chung, kêu gọi nhóm | Sales enablement, referral | Quyền sử dụng, script sai claim |
| Livestream/video dài | Q&A, chốt đơn, demo sản phẩm | Nhiều short video cutdown | Quyền nhạc, câu nói chưa kiểm duyệt |
| Ảnh sản phẩm thật | SKU, combo, menu, shop image | Bắt buộc cho shop/website | Sai quy cách, ảnh gây hiểu nhầm |
| Full AI source | Ảnh/video/model output, AI B-roll, AI host/lip-sync | Test nhanh, làm concept, scale nội dung vệ tinh | Sai thực tế, thiếu trust, cần label nội bộ |

### 6.2. Flow ingest source pool

```mermaid
flowchart LR
  A[Upload / link / folder / chat attachment / crawler] --> B[Source intake]
  B --> C[Deduplicate / normalize filename]
  C --> D[Source tagging]
  D --> E{Rights / usage decision}
  E -->|Owned source| F[Ready for manual or AI assist]
  E -->|Licensed reup| G[Ready for recut/remix]
  E -->|Clone structure| H[Extract format only]
  E -->|Need consent| I[Create consent task]
  E -->|AI generated| J[Mark as AI source]
  E -->|Blocked| X[Do not use]
  F --> K[Transcript / vision tags / quality score]
  G --> K
  H --> L[Hook / script / shot list extraction]
  J --> K
  K --> M[Asset library]
  L --> N[Brief library]
```

### 6.3. Metadata bắt buộc

| Field | Ý nghĩa |
| --- | --- |
| `asset_id` | Mã asset |
| `source_type` | `clone_reference`, `douyin_reference`, `licensed_reup`, `owned_reup`, `team_shoot`, `customer_ugc`, `leader_koc`, `event`, `livestream`, `product_photo`, `ai_generated` |
| `source_owner` | Ai gửi/quay/cung cấp |
| `campaign_id` | Chiến dịch liên quan |
| `product_ids` | SKU/combo xuất hiện |
| `people_visible` | Có mặt người không |
| `location_visible` | Có địa điểm/logo công ty không |
| `rights_status` | `owned`, `licensed_reup`, `ugc_consented`, `need_consent`, `clone_structure_only`, `translate_adapt_only`, `ai_generated`, `blocked` |
| `usage_scope` | Kênh được phép dùng: internal, group, page, ads, shop, partner |
| `production_mode` | `full_manual`, `manual_ai_assist`, `full_reup_owned`, `human_led_remake`, `licensed_recut`, `translate_adapt_regen`, `ai_heavy_hybrid`, `full_ai` |
| `quality_score` | Chất lượng hình/âm thanh |
| `transcript` | Transcript nếu là video/audio |
| `content_tags` | Pain point, hook, product, scene, emotion |

### 6.4. Clone/reference workflow

Clone/reference là học cấu trúc nội dung, không phải lấy nguyên asset để đăng.

```mermaid
flowchart LR
  A[External video/post] --> B[Transcript / frame analysis]
  B --> C[Extract hook / format / shot list / CTA]
  C --> D[Rewrite script with brand context]
  D --> E{Production mode}
  E -->|Human-led remake| F[Team/leader quay lại]
  E -->|AI-heavy hybrid| G[AI B-roll / thumbnail / scene]
  E -->|Full AI| H[Generate concept video/image]
  F --> I[Review]
  G --> I
  H --> I
  I --> J[Publish queue]
```

Output cần lưu:

- Hook pattern.
- Script structure.
- Shot list.
- Visual style note.
- CTA pattern.
- Risk note: giống bản gốc bao nhiêu, có cần đổi thêm không.

### 6.5. Reup/recut/remix workflow

Reup/recut/remix chỉ đi tiếp khi có quyền hoặc nằm trong source tự sở hữu.

```mermaid
flowchart LR
  A[Licensed / owned source] --> B[Check rights scope]
  B --> C{Scope OK?}
  C -->|Có| D[Recut / crop / subtitle / caption]
  C -->|Không| E[Request permission / block]
  D --> F[Create variants]
  F --> G[Brand / claim / music review]
  G --> H[Publish queue]
```

Các scope phải kiểm:

- Được đăng ở kênh nào.
- Có được chạy ads không.
- Có được cắt/dựng/remix không.
- Có được dùng mặt/tên/giọng không.
- Có giới hạn thời gian không.
- Có cần credit không.

### 6.6. Full reup workflow

Full reup là đăng lại gần như nguyên bản lên một hoặc nhiều kênh. Chỉ nên dùng khi source thuộc một trong các nhóm:

- Video/ảnh do team tự sản xuất.
- Video/ảnh từ leader/KOC/partner có quyền reup rõ.
- UGC khách hàng có consent rõ.
- Stock/licensed media cho phép repost/cross-post theo điều khoản.

```mermaid
flowchart LR
  A[Owned / licensed source] --> B[Check reuse scope]
  B --> C{Full reup allowed?}
  C -->|Có| D[Create channel variants]
  C -->|Không| E[Route to recut / adapt / remake]
  D --> F[Caption / CTA / tracking]
  F --> G[Duplicate / quota check]
  G --> H[Publish queue]
```

Full reup cần kiểm:

- Kênh nào được phép đăng.
- Có cần credit không.
- Có được dùng cho page vệ tinh không.
- Có được chạy ads không.
- Có giới hạn thời gian không.
- Có trùng quá nhiều giữa các kênh vệ tinh không.

### 6.7. Douyin / foreign video translate-adapt-regen workflow

Với video Douyin hoặc video nước ngoài không có quyền reup rõ, không đưa vào full reup. Route đúng là translate/adapt/regen:

```mermaid
flowchart TB
  A[Douyin / foreign source] --> B[Download/import for research]
  B --> C[Remove from publishable assets]
  C --> D[Transcript + OCR + scene notes]
  D --> E[Translate to Vietnamese]
  E --> F[Extract hook / format / claims / CTA]
  F --> G[Rewrite for local brand and product]
  G --> H{Production mode}
  H -->|Human-led remake| I[Team/leader quay lại]
  H -->|AI-heavy regen| J[AI voice / B-roll / scene regen]
  H -->|Full AI| K[Generate new concept]
  I --> L[Brand + claim + similarity review]
  J --> L
  K --> L
  L --> M[Satellite publish queue]
```

Output cần lưu:

- Transcript gốc.
- Bản dịch tiếng Việt.
- Hook/format/shot list.
- Script đã rewrite.
- Similarity risk note.
- New asset generated/remade.
- Channel target: main, satellite, leader, partner.

Không dùng:

- Watermark/logo/gương mặt/giọng nói của source không có quyền.
- Nhạc không rõ quyền nếu đăng lại nguyên.
- Claim sức khỏe từ source nước ngoài nếu chưa duyệt theo chính sách brand.

### 6.8. Satellite channel matrix cho hàng trăm/ngàn kênh

Khi scale số lượng lớn kênh vệ tinh, cần coi mỗi kênh là một node trong distribution graph, không đăng đại trà cùng một asset.

| Channel type | Source mode phù hợp | Mục tiêu | Rule |
| --- | --- | --- | --- |
| Kênh chính | Manual, manual + AI assist, owned full reup | Trust, brand, conversion | Duyệt chặt nhất |
| Kênh vệ tinh ngách | Human-led remake, translate-adapt-regen, AI-heavy, full AI | Test hook/persona | Không copy nguyên bản |
| Kênh reup owned | Full reup owned/licensed, recut | Scale asset tự sở hữu | Dedupe caption/thumbnail |
| Kênh trend test | Clone structure, AI-heavy, full AI | Test trend nhanh | Low brand risk only |
| Kênh leader/KOC | Licensed recut, UGC, manual + AI assist | Referral, mua chung | Gắn ref/leader code |
| Kênh đối tác | Partner licensed reup/recut | Co-brand, trust | Theo hợp đồng |
| Kênh unbranded/black-page | Translate-adapt-regen, AI-heavy, full AI, source mix rủi ro cao | Test mass trend/ngách/hook, tạo traffic gián tiếp | Tách khỏi brand chính, tracking riêng |

Batch publish cần có:

- `channel_id`, `channel_type`, `niche`, `persona`.
- `source_id`, `production_mode`, `rights_status`.
- Quota/ngày/kênh.
- Dedupe hash cho video/caption/thumbnail.
- Tracking UTM/ref/campaign.
- Tỷ lệ nội dung: trust, trend, sales, community, education.
- Kill switch nếu kênh bị cảnh báo hoặc engagement xấu.

### 6.9. Unbranded / black-page network

Nhóm này là mạng page/kênh không gắn trực tiếp với brand chính, dùng để test trend/ngách/hook ở volume cao trước khi chọn nội dung thắng đưa về hệ chính hoặc funnel trung gian.

Mục tiêu:

- Test nhanh nhiều trend, góc nội dung, ngách khách hàng.
- Chạy nhiều biến thể caption/thumbnail/video trên hàng trăm hoặc hàng ngàn kênh.
- Tạo traffic gián tiếp về landing trung gian, group vệ tinh, form, inbox hoặc mã campaign.
- Tách rủi ro vận hành khỏi brand/page chính.

```mermaid
flowchart LR
  A[High-volume source pool] --> B[Rewrite / regen / variant engine]
  B --> C[Unbranded channel matrix]
  C --> D[Batch publish queue]
  D --> E[Engagement / lead signal]
  E --> F[Landing trung gian / group vệ tinh / form]
  F --> G[CRM with campaign source]
  E --> H[Winner content]
  H --> I[Remake sạch hơn cho kênh chính]
```

Thiết kế vận hành:

| Layer | Nội dung |
| --- | --- |
| Identity | Không dùng tên/visual brand chính ở page vệ tinh rủi ro cao |
| Routing | Không kéo thẳng về website chính nếu chưa test; ưu tiên landing/group/form trung gian |
| Tracking | Mỗi page/kênh có `channel_id`, `cluster_id`, `campaign_id`, `source_mix` |
| Content mix | Trend, meme, lifestyle, education nhẹ, AI-heavy, translate-adapt-regen |
| Isolation | Tách tài khoản, page cluster, lịch đăng, pixel/tracking nếu cần |
| Promotion | Chỉ nội dung thắng mới được remake lại sạch hơn cho kênh chính |
| Kill switch | Dừng theo cụm nếu bị warning, report, engagement xấu hoặc spam signal |

Data cần có cho mỗi kênh:

| Field | Ý nghĩa |
| --- | --- |
| `channel_id` | Mã kênh/page/account |
| `cluster_id` | Cụm ngách hoặc cụm thử nghiệm |
| `brand_visibility` | `official`, `soft_branded`, `unbranded`, `black_page` |
| `risk_tier` | `low`, `medium`, `high`, `burner` |
| `niche` | Ngách nội dung |
| `persona` | Persona nhắm tới |
| `source_mix` | Tỷ lệ full AI, regen, reup owned, manual, UGC |
| `daily_quota` | Số bài/video/ngày |
| `routing_target` | Landing, group, form, inbox, shop |
| `status` | active, watch, paused, killed |

### 6.10. Consent flow cho UGC/khách hàng

```mermaid
sequenceDiagram
  participant C as Khách/Leader
  participant O as Operator
  participant A as Asset Library
  participant T as Task System

  C->>O: gửi ảnh/video/feedback
  O->>A: upload asset + source info
  A->>A: đánh dấu need_consent nếu có mặt/tên/câu chuyện
  A->>T: tạo task xin quyền sử dụng
  O->>C: xin consent theo template
  C->>O: đồng ý / giới hạn / từ chối
  O->>A: cập nhật consent_status + usage_scope
```

Consent nên ghi rõ:

- Được dùng ở kênh nào: group nội bộ, fanpage, TikTok, website, ads, shop.
- Có được dùng mặt/tên/thông tin cá nhân không.
- Có được cắt/dựng lại không.
- Có được dùng cho partner/leader không.
- Có thời hạn hoặc điều kiện gỡ không.

### 6.11. Semi-auto edit từ source thật hoặc source có quyền

```mermaid
flowchart TB
  A[Raw photo/video] --> B[AI transcript / vision tags]
  B --> C[Detect highlights]
  C --> D{Output type}
  D -->|Short video| E[Cắt 15s/30s/60s]
  D -->|Post album| F[Chọn 5-10 ảnh]
  D -->|Thumbnail| G[Chọn frame + text hook]
  D -->|Group proof| H[Feedback card / recap]
  E --> I[Subtitle + CTA + tracking]
  F --> I
  G --> I
  H --> I
  I --> J[Human review]
  J --> K[Publish queue]
```

AI hỗ trợ:

- Transcript video dài/livestream.
- Gợi ý highlight theo hook/cảm xúc/sản phẩm.
- Tạo subtitle.
- Gợi ý caption/CTA.
- Tạo nhiều format: 9:16, 1:1, 4:5, story.
- Gợi ý thumbnail.
- Che/mask thông tin nhạy cảm nếu cần.

Người thật vẫn cần:

- Chọn asset final cho kênh chính.
- Duyệt mặt người/consent.
- Duyệt claim sức khỏe.
- Kiểm tra giá/sản phẩm/CTA.
- Duyệt nội dung dùng cho ads/shop.

### 6.12. Quy trình xử lý source event

Event/offline activation cần một pipeline riêng vì thường có nhiều ảnh/video lộn xộn.

```mermaid
flowchart LR
  A[Event folder] --> B[Import toàn bộ]
  B --> C[Group theo thời gian / camera / người gửi]
  C --> D[AI phân cảnh: quà, game, group, feedback, sản phẩm]
  D --> E[Chọn hero moments]
  E --> F[Recap video]
  E --> G[Album page/group]
  E --> H[Leader proof]
  E --> I[Internal report]
  F --> J[Rights/face/logo review]
  G --> J
  H --> J
  I --> K[Campaign report]
  J --> L[Publish queue]
```

Output sau mỗi event nên có:

- 1 recap video 30-60s.
- 3-5 short video cutdown.
- 1 album ảnh page/group.
- 3-5 feedback cards nếu có consent.
- 1 internal report: số người tham gia, QR scan, lead, đơn, leader signal.
- 1 asset pack cho leader/partner nếu được phép.

### 6.13. Quy trình xử lý source khách hàng/UGC

```mermaid
flowchart LR
  A[Khách gửi feedback ảnh/video] --> B[CSKH lưu asset]
  B --> C{Feedback type}
  C -->|Tốt| D[Xin consent UGC]
  C -->|Bình thường| E[Dùng làm insight]
  C -->|Xấu| F[Tạo ticket CSKH]
  D --> G{Đồng ý?}
  G -->|Có| H[Tạo UGC card/video]
  G -->|Không| I[Chỉ lưu internal]
  H --> J[Review claim/privacy]
  J --> K[Publish / content kit]
```

UGC không nên bị biến thành quảng cáo quá đà. Dùng tốt nhất cho:

- Social proof nhẹ.
- Feedback group.
- Story khách thật.
- Retention/member community.
- Leader/KOC kit nếu có quyền.

### 6.14. Quy trình xử lý source team tự quay

Team tự quay là nguồn nên chuẩn hóa theo shot list để AI/editor dễ xử lý.

Shot list tối thiểu:

| Nhóm cảnh | Shot cần có |
| --- | --- |
| Product | Close-up chai/hộp/combo, rót/uống, bao bì, tem nhãn |
| Process | Chuẩn bị nguyên liệu, đóng gói, kiểm tra đơn |
| People | Founder/team/host/leader nói ngắn 1-2 câu |
| Delivery | Giao quà, set quà, nhận hàng |
| Community | Group/event/check-in/challenge |
| Proof | Feedback, số đơn, văn phòng/nhóm đã tham gia |

Quy tắc quay để dùng được đa kênh:

- Quay dọc 9:16 làm mặc định cho short video.
- Có 3-5 giây cảnh tĩnh cho thumbnail.
- Không quay lộ thông tin khách nếu chưa che.
- Nói câu ngắn, dễ cắt.
- Quay thêm B-roll sản phẩm không có người để tái sử dụng.

## 7. Luồng ảnh

### 7.1. Mục tiêu

Tạo và quản lý ảnh cho:

- Ảnh sản phẩm.
- Poster campaign.
- Thumbnail video.
- Album feedback.
- Story/Reels cover.
- Ảnh group minigame/challenge.
- Ảnh cho Shopee/TikTok Shop/Zalo Shop.

### 7.2. Flow ảnh

```mermaid
flowchart LR
  A[Creative brief] --> B[Chọn asset gốc]
  B --> C{Loại ảnh}
  C -->|Ảnh sản phẩm thật| D[Retouch / background / layout]
  C -->|Ảnh concept| E[Generate image]
  C -->|Thumbnail| F[Generate hook visual]
  C -->|Poster| G[Template + text + SKU]
  D --> H[Brand check]
  E --> H
  F --> H
  G --> H
  H --> I[Export nhiều size]
  I --> J[Asset library]
  J --> K[Publish queue]
```

### 7.3. Quy chuẩn ảnh

| Nhóm ảnh | Rule |
| --- | --- |
| Sản phẩm thật | Không dùng ảnh AI thay thế hoàn toàn nếu cần khách inspect sản phẩm |
| Poster/challenge | Có thể dùng AI background, nhưng sản phẩm/giá/CTA phải rõ |
| Thumbnail video | Ưu tiên rõ mặt/cảm xúc/sản phẩm/hook, không chữ quá nhiều |
| Feedback khách | Cần che thông tin nhạy cảm nếu chưa có consent |
| Shop listing | Dùng ảnh thật, đúng quy cách, tránh gây hiểu nhầm |
| Kênh vệ tinh | Có thể test nhiều style hơn nhưng vẫn phải giữ claim an toàn |

### 7.4. Size output cần sinh

| Kênh | Size đề xuất |
| --- | --- |
| Facebook feed | 1080x1080, 1080x1350 |
| Facebook story/Reels cover | 1080x1920 |
| TikTok cover | 1080x1920 |
| Zalo post | 1080x1080 |
| Shopee/TikTok Shop main image | 1:1, nền rõ, sản phẩm trung tâm |
| Website banner | 1920x800 hoặc theo layout |
| Group minigame | 1080x1350 |

## 8. Luồng video ngắn

### 8.1. Mục tiêu

Sản xuất video ngắn cho:

- TikTok chính/vệ tinh.
- Facebook Reels.
- YouTube Shorts.
- Zalo video/post.
- Shop video.
- Leader/KOC script.
- Livestream cutdown.

### 8.2. Flow video ngắn

```mermaid
flowchart TB
  A[Input: trend / feedback / sản phẩm / campaign] --> B[Transcript nếu có video mẫu]
  B --> C[Hook analysis]
  C --> D[Script 15s / 30s / 60s]
  D --> E{Production mode}
  E -->|Quay thật| F[Shot list cho team/KOC]
  E -->|AI video| G[Image/video generation]
  E -->|Remake| H[Recreate bằng asset của mình]
  E -->|Cutdown| I[Cắt từ livestream/video dài]
  F --> J[Edit + subtitle + CTA]
  G --> J
  H --> J
  I --> J
  J --> K[Rights / brand / claim review]
  K --> L[Publish variants]
  L --> M[Measure retention / CTR / lead / order]
```

### 8.3. Các format video nên chuẩn hóa

| Format | Độ dài | Dùng cho | Ghi chú |
| --- | --- | --- | --- |
| Hook pain point | 10-20s | Kênh vệ tinh, ads test | Mở đầu bằng tình huống thật |
| Routine | 20-45s | Healthy, detox, sữa hạt | Dễ kéo challenge |
| Before/after habit | 20-45s | Retention, member | Tránh claim kết quả y tế |
| UGC review | 15-45s | Page chính, shop | Cần consent |
| Founder/brand story | 30-90s | Page chính, website | Tăng trust |
| Factory/process | 15-60s | Trust, product | Cho thấy quy trình thật |
| Leader mua chung | 15-30s | Văn phòng/group | Gắn mã leader |
| Livestream cutdown | 15-60s | Reels/TikTok/Shorts | Cắt đoạn có câu hỏi/chốt đơn |
| Trend recreate | 8-20s | Kênh vệ tinh | Không dùng lại nguyên video không có quyền |

### 8.4. Template brief cho video

```yaml
content_type: short_video
format: routine | ugc_review | trend_recreate | leader_sales | product_demo
duration: 30
platforms:
  - tiktok
  - facebook_reels
  - zalo
persona: dan_van_phong
hook: "3 gio chieu hay them ngot thi thu doi bua phu nhu nay"
product_focus: smoothie_combo
visual_assets:
  - product_photo
  - office_scene
  - customer_feedback
script_structure:
  - hook_0_3s
  - problem_3_8s
  - product_context_8_18s
  - social_proof_18_25s
  - cta_25_30s
cta: "comment 'COMBO' de nhan menu hom nay"
tracking:
  campaign: OFFICE_SNACK_2026_05
  ref_code: optional
review_required:
  - health_claim
  - ugc_consent
  - music_rights
```

## 9. Luồng nội dung nhóm

### 9.1. Mục tiêu

Group không chỉ để đăng bán. Group là nơi:

- Nuôi thói quen.
- Tạo cảm giác cộng đồng.
- Kích hoạt challenge.
- Thu feedback.
- Tạo mua chung.
- Phát hiện leader tiềm năng.
- Chăm sóc khách cũ.

### 9.2. Flow nội dung nhóm

```mermaid
flowchart LR
  A[Group persona] --> B[Weekly group plan]
  B --> C[Daily content slot]
  C --> D{Slot type}
  D -->|Check-in| E[Nhắc routine / challenge]
  D -->|Question| F[Hỏi pain point / thói quen]
  D -->|Game| G[Minigame / quà / poll]
  D -->|Proof| H[Feedback / UGC / story]
  D -->|Offer| I[Mua chung / combo / voucher]
  D -->|Care| J[FAQ / cách dùng / reorder]
  E --> K[Engagement scan]
  F --> K
  G --> K
  H --> K
  I --> K
  J --> K
  K --> L[CRM tags / leader signal / sales task]
```

### 9.3. Lịch nội dung nhóm mẫu

| Ngày | Mục tiêu | Nội dung |
| --- | --- | --- |
| Thứ 2 | Khởi động tuần | Poll thói quen ăn sáng/uống nước |
| Thứ 3 | Education | Cách dùng sản phẩm đúng routine |
| Thứ 4 | Engagement | Minigame nhỏ, hỏi feedback, chọn vị |
| Thứ 5 | Social proof | Feedback khách/leader/văn phòng |
| Thứ 6 | Offer nhẹ | Mua chung cuối tuần, combo văn phòng |
| Thứ 7 | Community | Câu chuyện Bếp Yêu Thương/behind the scenes |
| Chủ nhật | Retention | Nhắc đặt trước tuần mới, membership |

### 9.4. Slot nội dung nhóm

| Slot | Mục tiêu | Data cần thu |
| --- | --- | --- |
| Check-in challenge | Giữ thói quen | Ai check-in, ngày mấy, cảm nhận |
| Poll nhu cầu | Phân loại khách | Pain point, sản phẩm quan tâm |
| Hỏi đáp | Giảm rào cản mua | Câu hỏi lặp lại, objection |
| Feedback | Tạo social proof | Sản phẩm, cảm nhận, consent |
| Mua chung | Chốt nhóm | Leader, số người, SKU, deadline |
| Referral | Kéo khách mới | Người giới thiệu, bạn được mời |
| Leader signal | Tìm người kéo nhóm | Ai hay tương tác, ai rủ người khác |

### 9.5. Quy tắc nhóm

- Tỷ lệ nội dung nên là 60% chăm sóc/giá trị, 25% tương tác/game, 15% bán hàng trực tiếp.
- Mỗi group nên có persona rõ: văn phòng, mẹ bận, challenge, khách cũ, leader, local.
- Mỗi bài group cần có `group_id`, `campaign_id`, `objective`, `owner`, `next_action`.
- Bot/automation chỉ nên nhắc routine, tổng hợp phản hồi, gắn tag, tạo task follow-up.
- Khi khách hỏi sâu về sức khỏe, khiếu nại, hoàn tiền, đổi trả: chuyển người thật.

## 10. Tuyến nội dung tổng thể

### 10.1. Content pillar

| Pillar | Vai trò | Ví dụ |
| --- | --- | --- |
| Product utility | Nói rõ sản phẩm dùng khi nào | Bữa sáng gọn, snack chiều, combo văn phòng |
| Habit/routine | Tạo lý do dùng lặp lại | 7 ngày nhẹ bụng, tuần làm việc tỉnh táo |
| Social proof | Xây niềm tin | Feedback, văn phòng đã thử, leader review |
| Community/CSR | Tạo khác biệt thương hiệu | Bếp Yêu Thương, tạo việc làm, trao yêu thương |
| Education | Giảm hiểu sai | Cách bảo quản, cách dùng, thành phần |
| Offer/game | Kích hoạt hành động | Hộp quà bí mật, mua chung, minigame |
| Behind the scenes | Tăng trust | Sản xuất, đóng gói, giao quà, event |

### 10.2. Ma trận nội dung theo funnel

```mermaid
flowchart TB
  A[Awareness] --> B[Interest]
  B --> C[Trust]
  C --> D[Trial]
  D --> E[Repeat]
  E --> F[Membership]
  F --> G[Referral / Leader]

  A1[Trend / pain point / story] --> A
  B1[Education / routine / comparison] --> B
  C1[Feedback / process / CSR] --> C
  D1[Mini offer / sample / combo thử] --> D
  E1[Check-in / reorder / cách dùng] --> E
  F1[Challenge / credit / quyền lợi] --> F
  G1[Leader kit / referral post / mua chung] --> G
```

| Funnel | Nội dung chính | Kênh |
| --- | --- | --- |
| Awareness | Trend, pain point, video ngắn, bài viral | TikTok, Reels, page vệ tinh |
| Interest | Education, routine, carousel, group poll | Facebook, Zalo, group |
| Trust | Feedback, process, founder story, CSR | Page chính, website, group |
| Trial | Combo thử, hộp quà, minigame, QR event | Offline, Zalo, Facebook |
| Repeat | Cách dùng, nhắc mua lại, check-in | Zalo group, bot, member group |
| Membership | Challenge, credit, ưu đãi member | Zalo, website, group |
| Referral/Leader | Mua chung, mã leader, content kit | Leader group, KOC, partner |

## 11. Data model đề xuất

### `content_briefs`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã brief |
| `campaign_id` | Chiến dịch liên quan |
| `product_ids` | SKU liên quan |
| `persona` | Nhóm khách hàng |
| `pain_point` | Pain point chính |
| `content_type` | `post`, `image`, `short_video`, `group_post` |
| `objective` | `awareness`, `lead`, `order`, `retention`, `leader_activation` |
| `channel_targets` | Kênh dự kiến |
| `allowed_claims` | Claim được phép |
| `blocked_claims` | Claim bị cấm |
| `source_insights` | Link/câu hỏi/feedback/trend đầu vào |
| `status` | `draft`, `generating`, `reviewing`, `approved`, `published`, `archived` |

### `content_assets`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã asset |
| `brief_id` | Brief gốc |
| `asset_type` | `copy`, `image`, `video`, `audio`, `subtitle`, `thumbnail` |
| `file_url` | Link file |
| `source_type` | `clone_reference`, `douyin_reference`, `licensed_reup`, `owned_reup`, `team_shoot`, `customer_ugc`, `leader_koc`, `event`, `livestream`, `product_photo`, `ai_generated` |
| `source_owner` | Người/team/khách/leader cung cấp asset |
| `usage_scope` | `internal`, `group`, `page`, `ads`, `shop`, `partner` |
| `production_mode` | `full_manual`, `manual_ai_assist`, `full_reup_owned`, `human_led_remake`, `licensed_recut`, `translate_adapt_regen`, `ai_heavy_hybrid`, `full_ai` |
| `people_visible` | Có mặt người không |
| `location_visible` | Có địa điểm/logo công ty không |
| `quality_score` | Điểm chất lượng hình/âm thanh |
| `transcript` | Transcript nếu là video/audio |
| `content_tags` | Hook, pain point, sản phẩm, scene, emotion |
| `prompt` | Prompt đã dùng |
| `model_provider` | Open-Generative-AI, Muapi, OpenAI, local, manual |
| `rights_status` | `owned`, `licensed_reup`, `ugc_consented`, `need_consent`, `clone_structure_only`, `translate_adapt_only`, `ai_generated`, `blocked` |
| `review_status` | `pending`, `approved`, `rejected` |
| `variant_group` | Nhóm A/B test |

### `content_publications`

| Field | Ý nghĩa |
| --- | --- |
| `id` | Mã publish |
| `asset_id` | Asset đã đăng |
| `channel_id` | Page/group/account/shop/kênh |
| `scheduled_at` | Lịch đăng |
| `published_at` | Thời điểm đăng |
| `caption` | Caption cuối |
| `tracking_url` | URL gắn UTM/ref |
| `leader_code` | Nếu đăng qua leader/KOC |
| `status` | `queued`, `published`, `failed`, `removed` |

### `content_metrics`

| Field | Ý nghĩa |
| --- | --- |
| `publication_id` | Bài/video đã đăng |
| `impressions` | Lượt hiển thị |
| `views` | Lượt xem |
| `watch_time` | Thời lượng xem |
| `likes/comments/shares/saves` | Tương tác |
| `clicks` | Click |
| `leads` | Lead sinh ra |
| `orders` | Đơn hàng |
| `revenue` | Doanh thu |
| `cost` | Chi phí sản xuất/phân phối |

## 12. AI/Open-Generative-AI trong hệ thống

Open-Generative-AI có thể dùng như studio/gateway cho ảnh và video:

- Text-to-image: concept, thumbnail, poster, background.
- Image-to-image: biến thể từ ảnh sản phẩm/scene.
- Text-to-video: video concept ngắn.
- Image-to-video: animate ảnh sản phẩm/concept.
- Lip sync: host/KOC ảo, nhân vật tư vấn, video giải thích.

Vị trí phù hợp:

```mermaid
flowchart LR
  Brief[Creative brief] --> Prompt[Prompt builder]
  Prompt --> OGA[Open-Generative-AI / model gateway]
  OGA --> Draft[Draft image/video]
  Draft --> Edit[Edit/subtitle/brand layout]
  Edit --> Review[Human review]
  Review --> Asset[Asset library]
```

Không nên để Open-Generative-AI làm:

- Source of truth cho campaign.
- Nơi duyệt claim sức khỏe.
- Nơi lưu data khách hàng.
- Hệ thống publish chính.
- Hệ thống attribution/commission.

Nó nên là một engine sản xuất media, được điều phối bởi Community Commerce OS.

## 13. Quy trình triển khai theo giai đoạn

### Giai đoạn 1 - Manual + template

Mục tiêu:

- Chuẩn hóa brief.
- Chuẩn hóa tuyến nội dung.
- Tạo template cho post, ảnh, video, group.
- Lưu asset vào một thư mục/source of truth.

Việc làm:

- Tạo 20 brief mẫu.
- Tạo 50 caption/post mẫu.
- Tạo 20 thumbnail/poster mẫu.
- Tạo 10 script video ngắn.
- Tạo lịch group 4 tuần.

### Giai đoạn 2 - AI assistant bán tự động

Mục tiêu:

- AI tạo draft, người duyệt.
- Tự sinh biến thể hook/caption/script.
- Tự transcript video trend.
- Tự phân loại insight.

Việc làm:

- Prompt builder theo YAML brief.
- Dùng Whisper/API speech-to-text để transcript video.
- Dùng Open-Generative-AI hoặc model gateway để sinh ảnh/video draft.
- Tạo approval queue.

### Giai đoạn 3 - Content operating system

Mục tiêu:

- Mỗi campaign có content calendar, asset, publish queue, metrics.
- Mỗi content có tracking về lead/order.
- Mỗi leader/KOC có content kit riêng.

Việc làm:

- Data model `content_briefs`, `content_assets`, `content_publications`, `content_metrics`.
- Kết nối Facebook/TikTok/Zalo/shop adapters.
- Dashboard theo campaign, channel, content pillar, SKU.

### Giai đoạn 4 - Optimization loop

Mục tiêu:

- AI đề xuất nội dung tiếp theo dựa trên performance.
- Tự phát hiện hook thắng, kênh thắng, persona thắng.
- Tự đề xuất remake nội dung thắng cho kênh khác.

Việc làm:

- Scoring content.
- Variant testing.
- Content reuse map.
- Budget/quota control cho video generation.

## 14. KPI

| Nhóm KPI | Chỉ số |
| --- | --- |
| Sản xuất | Số brief/tuần, số asset/tuần, thời gian từ brief đến publish |
| Chất lượng | Tỷ lệ draft được duyệt, tỷ lệ phải sửa claim, tỷ lệ asset dùng lại |
| Distribution | Số kênh đăng, số bài/video theo kênh, tỷ lệ publish đúng lịch |
| Engagement | View, watch time, comment, share, save, inbox |
| Conversion | Lead, group join, scan QR, đơn hàng, doanh thu, ref/leader order |
| Community | Check-in, poll response, feedback, UGC consent, leader signal |
| Risk | Content bị reject, bị report, sai claim, thiếu quyền, lỗi publish |

## 15. Checklist vận hành hằng ngày

- Gom câu hỏi/feedback mới từ Zalo, Facebook, website, shop.
- Chọn 3-5 insight có khả năng tạo nội dung.
- Sinh brief cho post/ảnh/video/group.
- Tạo draft bằng AI hoặc giao team quay/dựng.
- Kiểm tra claim, quyền nội dung, CTA, tracking.
- Đưa vào publish queue theo kênh.
- Cuối ngày ghi lại bài/video thắng và lý do.

## 16. Checklist trước khi publish

- Nội dung có đúng persona và campaign không?
- Có gắn CTA rõ không?
- Có tracking URL/ref/campaign code không?
- Có dùng ảnh/video/giọng/mặt người cần consent không?
- Có claim sức khỏe nhạy cảm không?
- Có giá/ưu đãi/sản phẩm đúng hiện tại không?
- Có phù hợp kênh chính hay chỉ nên dùng ở kênh vệ tinh?
- Có task follow-up nếu phát sinh lead/comment/inbox không?

## 17. Kết luận

AI Media Factory nên là dây chuyền sản xuất nội dung có kiểm soát, không phải công cụ tạo ảnh/video rời rạc.

Luồng đúng:

```mermaid
flowchart LR
  A[Insight thật] --> B[Brief rõ]
  B --> C[AI tạo draft]
  C --> D[Người duyệt rủi ro]
  D --> E[Đăng đa kênh]
  E --> F[Đo lead/order]
  F --> G[Tái sử dụng nội dung thắng]
  G --> A
```

Nếu triển khai đúng, hệ thống này sẽ giúp Bếp Yêu Thương/healthy line có một nhà máy nội dung cho bài viết, ảnh, video ngắn và group, đồng thời vẫn giữ được brand, claim an toàn, attribution và mục tiêu doanh thu.
