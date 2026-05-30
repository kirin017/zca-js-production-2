# Metrics Phân Loại Nhóm Zalo Cho Kéo Người, Content Và Sale

## Mục Tiêu

Bộ metrics này dùng để chấm điểm nhóm nguồn trước khi quét thành viên hoặc kéo người vào 56 nhóm Zalo đích. Mục tiêu là ưu tiên nhóm có khả năng chuyển đổi cao, đúng tệp và ít rủi ro spam.

Ứng dụng chính:

- Chấm điểm nhóm nguồn.
- Phân tầng ưu tiên kéo người.
- Chọn chiến lược content theo nhóm.
- Ưu tiên sale, CTV, affiliate, điểm bán.
- Làm nền cho automation, CRM và action queue sau này.

## Core Score

### 1. Match Score

`MATCH_SCORE` đo mức độ phù hợp với hệ sinh thái Bếp Yêu Thương/community commerce.

| Khoảng điểm | Ý nghĩa | Hành động |
| --- | --- | --- |
| 80-100 | Rất phù hợp | Ưu tiên kéo người/lọc member trước |
| 60-79 | Có tiềm năng | Test batch nhỏ, nuôi content |
| 40-59 | Nuôi được | Lưu lại, chưa ưu tiên kéo |
| < 40 | Không ưu tiên | Loại hoặc lưu side pool |

Thành phần đề xuất:

| Tiêu chí | Điểm tối đa |
| --- | ---: |
| Liên quan healthy/tiêu dùng | 20 |
| Có hành vi mua | 20 |
| Có hành vi săn deal | 15 |
| Có khả năng kiếm tiền/CTV | 15 |
| Có khả năng referral | 15 |
| Có khả năng làm điểm bán | 15 |

## Intent Metrics

### 2. Buying Intent Score

`BUYING_INTENT_SCORE` đo khả năng mua hàng hoặc phản hồi offer.

| Level | Ý nghĩa | Điểm gợi ý |
| --- | --- | ---: |
| HOT | Có khả năng mua ngay | 20 |
| WARM | Đang quan tâm | 10 |
| COLD | Chỉ theo dõi | 3 |
| DEAD | Không phù hợp | 0 |

Keyword gợi ý:

- HOT: `giá`, `mua`, `review`, `dùng thử`, `còn không`, `ship`, `combo`, `liệu trình`.
- WARM: `ai dùng chưa`, `có tốt không`, `xin feedback`, `quan tâm`, `tìm hiểu`.
- COLD: `xem thử`, `đọc tham khảo`, `chỉ follow`.

Ghi chú: ở cấp độ tên nhóm, keyword intent thường yếu. Khi có dữ liệu bài viết/comment/member activity, metric này mới nên có trọng số cao.

### 3. Pain Level Score

`PAIN_LEVEL_SCORE` đo độ cấp thiết của nhu cầu.

| Pain | Điểm |
| --- | ---: |
| Rất cấp thiết | 25 |
| Có vấn đề rõ | 15 |
| Chỉ lifestyle | 5 |

Pain cao:

- `giảm cân`
- `mất ngủ`
- `táo bón`
- `stress`
- `sau sinh`
- `gan`
- `mỡ máu`
- `đau dạ dày`
- `detox`
- `ăn kiêng`

Ứng dụng:

- Pain cao -> nhóm `GR THƯƠNG HIỆU`, bài tư vấn, case, feedback.
- Pain trung bình -> nuôi content 3-7 ngày trước CTA.

## Value Metrics

### 4. Spending Power Score

`SPENDING_POWER_SCORE` đo khả năng chi trả.

| Dấu hiệu | Điểm |
| --- | ---: |
| Doanh nhân/chủ shop/chủ spa | 25 |
| Nhóm premium/VIP | 20 |
| Mua combo/liệu trình | 20 |
| Gia đình/nội trợ thường xuyên mua | 15 |
| Sinh viên/học sinh | 5 |

Ghi chú: metric này nên dùng thận trọng khi chỉ có tên nhóm. Không suy đoán quá mạnh nếu thiếu dữ liệu thật.

### 5. Referral Score

`REFERRAL_SCORE` đo khả năng lan truyền hoặc kéo thêm khách.

| Dấu hiệu | Điểm |
| --- | ---: |
| Admin nhóm | 25 |
| Có cộng đồng riêng | 25 |
| Chủ shop | 20 |
| Spa/phòng gym | 20 |
| Hay tag người khác | 15 |

Ứng dụng:

- Referral cao -> ưu tiên nhóm `GR KIẾM TIỀN`, `LIÊN MINH ĐIỂM BÁN`, `LIÊN MINH CHỦ SHOP`.
- Nếu là spa/gym/điểm bán -> ưu tiên chiến lược B2B2C, không chỉ kéo member lẻ.

### 6. Business Interest Score

`BUSINESS_INTEREST_SCORE` đo khả năng làm CTV, affiliate, đại lý hoặc điểm bán.

| Dấu hiệu | Điểm |
| --- | ---: |
| Muốn kiếm thêm | 15 |
| Hỏi CTV | 20 |
| Hỏi hoa hồng | 20 |
| Có khách sẵn | 25 |
| Có điểm bán | 25 |

Keyword nhóm:

- `kiếm tiền`
- `affiliate`
- `aff`
- `CTV`
- `chủ shop`
- `nguồn hàng`
- `điểm bán`
- `kinh doanh`
- `bán hàng`
- `mẹ bỉm kiếm thêm`
- `sale tự do`

## Group Quality Metrics

### 7. Group Quality Score

`GROUP_QUALITY_SCORE` đo chất lượng nhóm nguồn. Khi chỉ có tên nhóm và member count, score này chỉ là ước lượng thấp. Khi có dữ liệu quét group, chấm đầy đủ hơn.

Nhóm tốt:

| Metric | Điểm |
| --- | ---: |
| Tương tác thật | 20 |
| Có thảo luận | 20 |
| Thành viên thật | 20 |
| Ít spam | 20 |
| Chủ đề rõ | 20 |

Nhóm xấu:

- Spam link.
- Nick ảo.
- Không tương tác.
- Chợ đăng bài loạn.
- Không có admin/quy định rõ.
- Chủ đề quá rộng.

## Priority Tier

### 8. Final Tier

| Tier | Ý nghĩa | Hành động |
| --- | --- | --- |
| S | Chốt sales ngay | Quét/lọc member trước, kéo batch nhỏ, có CTA rõ |
| A | Nuôi ngắn | Kéo có chọn lọc, content 1-3 ngày rồi CTA |
| B | Nuôi dài | Lưu pipeline, dùng content giáo dục |
| C | Branding | Dùng cho nhận diện/thử nghiệm, chưa kéo mạnh |
| D | Bỏ | Không ưu tiên |

Rule gợi ý:

- `S`: final score >= 85 và spam risk thấp.
- `A`: final score 70-84.
- `B`: final score 55-69.
- `C`: final score 40-54 hoặc đúng tệp nhưng chưa có intent.
- `D`: final score < 40 hoặc spam risk cao.

## Group Cluster

### 9. Phân Cụm Nhóm

| Cluster | Ví dụ | Target đích |
| --- | --- | --- |
| DEAL | săn sale, mua chung, voucher, Shopee | `GR SĂN SALE` |
| HEALTHY | healthy, eat clean, dinh dưỡng, sữa hạt | `GR THƯƠNG HIỆU` |
| PAIN | giảm cân, mất ngủ, sau sinh, mỡ máu | `GR THƯƠNG HIỆU` |
| BUSINESS | chủ shop, CTV, affiliate, bán hàng | `GR KIẾM TIỀN` |
| COMMUNITY | mẹ bỉm, cư dân, nội trợ, gia đình | `GR SĂN SALE` hoặc `GR THƯƠNG HIỆU` |
| PREMIUM | doanh nhân, spa, chủ phòng tập, chủ shop lớn | `GR KIẾM TIỀN` / điểm bán |
| REFERRAL | admin, leader, cộng đồng riêng | B2B2C, điểm bán, affiliate |

## Operation Metrics

### 10. Metrics Vận Hành Kéo Người

| Metric | Mục tiêu |
| --- | --- |
| Invite Acceptance Rate | > 40% |
| Group Retention 7d | > 60% |
| Active Member Rate | > 30% |
| Message Seen Rate | > 70% |
| Conversion to Buyer | > 5-15% |
| Conversion to CTV | > 3-10% |

Giai đoạn đầu nên đo theo batch:

- `source_group`
- `target_group`
- `account`
- `members_invited`
- `members_joined`
- `members_left_7d`
- `active_members_7d`
- `buyers`
- `ctv_leads`
- `notes`

## Risk Metrics

### 11. Spam Risk Score

`SPAM_RISK_SCORE` đo nguy cơ làm bẩn nhóm hoặc bị hạn chế thao tác.

| Dấu hiệu | Rủi ro |
| --- | --- |
| Add quá nhanh | Cao |
| Add sai tệp | Cao |
| Add hàng loạt | Cao |
| Không có content nuôi | Cao |
| Tỷ lệ out cao | Cao |
| Nguồn group toàn spam link | Cao |
| Nhóm private nhỏ, không rõ chủ đề | Trung bình/cao |

Gợi ý điểm trừ:

| Risk | Điểm trừ |
| --- | ---: |
| Nhóm dưới 100 member | -30 |
| Không có link public và không có group_id dùng được | -20 |
| Keyword lệch tệp rõ: BĐS, forex, vàng, trading, IELTS, lớp học | -25 |
| Chủ đề quá rộng/không rõ | -10 |
| Nhóm đông nhưng không sát tệp | -15 |

## Final Score

### 12. Công Thức Gợi Ý

```text
FINAL_SCORE =
MATCH_SCORE
+ BUYING_INTENT_SCORE
+ PAIN_LEVEL_SCORE
+ SPENDING_POWER_SCORE
+ REFERRAL_SCORE
+ BUSINESS_INTEREST_SCORE
+ GROUP_QUALITY_SCORE
- SPAM_RISK_SCORE
```

Để dùng ở cấp độ phân loại theo tên nhóm, nên dùng phiên bản rút gọn:

```text
PRE_SCAN_SCORE =
MATCH_SCORE
+ PAIN_LEVEL_SCORE
+ BUSINESS_INTEREST_SCORE
+ REFERRAL_PROXY_SCORE
- OFF_TARGET_RISK
- LOW_MEMBER_RISK
- PRIVATE_RISK
```

Sau khi có dữ liệu quét group/member, nâng cấp thành:

```text
FINAL_SCORE =
PRE_SCAN_SCORE
+ BUYING_INTENT_SCORE
+ GROUP_QUALITY_SCORE
+ REAL_INTERACTION_SCORE
+ ACCEPTANCE_RATE_SCORE
- SPAM_RISK_SCORE
```

## Output Chuẩn Cho Excel/Automation

Các cột nên có trong file phân loại:

- `group_name`
- `member_count`
- `source_file`
- `source_link`
- `access_status`
- `cluster`
- `target_cluster`
- `recommended_target_group`
- `match_score`
- `buying_intent_score`
- `pain_level_score`
- `spending_power_score`
- `referral_score`
- `business_interest_score`
- `group_quality_score`
- `spam_risk_score`
- `final_score`
- `tier`
- `priority_action`
- `matched_keywords`
- `risk_keywords`
- `review_notes`

## Quyết Định Vận Hành

| Tier | Hành động |
| --- | --- |
| S | Chạy trước, quét member và kéo batch nhỏ ngay |
| A | Review nhanh rồi chạy |
| B | Nuôi content hoặc lưu pipeline |
| C | Chỉ dùng branding, chưa kéo người |
| D | Loại khỏi batch |

## 5 Metrics Quan Trọng Nhất

Nếu cần build nhanh funnel/workflow/CRM, dùng 5 metrics này trước:

1. `MATCH_SCORE`
2. `BUYING_INTENT_SCORE`
3. `PAIN_LEVEL_SCORE`
4. `BUSINESS_INTEREST_SCORE`
5. `SPAM_RISK_SCORE`

Các metric còn lại bổ sung khi có dữ liệu thật từ group/member activity.
