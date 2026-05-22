# Bot Zalo noi bo - Research Inbox

Tai lieu nay mo ta bot Zalo dung de doc link/tai lieu trong chat va luu vao Google Sheet cho team noi bo.

## Muc tieu

- Gom link/tai lieu tu Zalo ve mot Google Sheet chung.
- Ho tro nhieu loai nguon: bai viet, video, Facebook post, GitHub repo, Google Drive, PDF, anh.
- Tu gan metadata co ban de loc lai sau nay: bo phan, loai tai lieu, tag, nguoi gui, thread.
- Mac dinh luu im lang, khong nhan tin xac nhan vao nhom Zalo.

## Luong hoat dong

1. Bot lang nghe tin nhan moi qua Zalo listener trong `server/src/bot.ts`.
2. Khi tin nhan co URL, bot boc cac link bang regex.
3. Bot tao mot dong metadata cho moi link.
4. Bot goi Google Sheets API bang service account.
5. Neu tab `Research Inbox` chua ton tai, bot tu tao tab va ghi header.
6. Bot append link vao sheet.
7. Neu loi, bot chi ghi bot log, khong bao loi vao chat Zalo.

## Cach dung trong Zalo

Bot co the tu luu moi tin nhan co link khi `RESEARCH_BOT_ENABLED=true`.

Vi du:

```text
https://github.com/org/repo thu vien OCR hoa don #tech
```

Neu muon danh dau ro day la link can luu, dung mot trong cac prefix:

```text
/luu https://facebook.com/... case ads doi thu #marketing
/research https://drive.google.com/... bang gia nha cung cap #baogia
/save https://github.com/... repo mau cho backend #code
```

Mac dinh cac lenh tren van khong nhan tin xac nhan vao Zalo.

## Cot trong Google Sheet

Bot ghi vao sheet cac cot sau:

| Cot | Noi dung |
| --- | --- |
| Created At | Thoi diem bot nhan link |
| Account ID | Account bot dang chay |
| Thread Type | `group` hoac `user` |
| Thread ID | ID hoi thoai Zalo |
| Sender Name | Ten nguoi gui neu payload co |
| Sender ID | UID nguoi gui |
| Title | Dong mo ta gan link, hoac path/domain cua URL |
| URL | Link goc |
| Type | Loai tai lieu bot doan |
| Department | Bo phan bot doan |
| Tags | Bo phan, loai tai lieu, domain, hashtag |
| Status | Mac dinh `Inbox` |
| Priority | Mac dinh `Medium` |
| Summary | De trong cho nguoi doc dien sau |
| Source Text | Tin nhan goc da rut gon |

## Phan loai tu dong

### Type

- `GitHub Repo`: domain `github.com`
- `Facebook Post`: domain `facebook.com` hoac `fb.watch`
- `Video`: YouTube, TikTok
- `Google Drive`: Google Drive/Docs
- `Quote/Bao gia`: tin nhan co tu khoa bao gia/pricing/quote
- `PDF`: URL ket thuc bang `.pdf`
- `Image`: URL ket thuc bang `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`
- `Article`: mac dinh cho link web khac

### Department

Bot doan bo phan tu noi dung tin nhan va URL:

- `Kho van`: logistic, shipping, giao hang, van chuyen, warehouse
- `Bao gia`: bao gia, bang gia, pricing, supplier, nha cung cap
- `Marketing`: marketing, ads, quang cao, Facebook, TikTok, KOC, SEO
- `Code`: GitHub, repo, code, API, backend, frontend, bug
- `Tech`: system, infra, database, AI, automation, tool, MCP
- `Sales`: sales, ban hang, CRM, lead, deal
- `Van hanh`: operation, SOP, quy trinh
- `Tai chinh`: invoice, hoa don, payment, thanh toan
- `Khac`: neu khong match rule nao

## Cau hinh

Trong `server/.env`:

```env
RESEARCH_BOT_ENABLED=true
RESEARCH_SHEET_ID=<google-sheet-id>
RESEARCH_SHEET_NAME=Research Inbox
GOOGLE_SERVICE_ACCOUNT_PATH=/absolute/path/to/service-account.json
GOOGLE_SERVICE_ACCOUNT_JSON=
RESEARCH_COMMAND_PREFIXES=/luu,/lưu,/save,/research
RESEARCH_REPLY_ON_AUTO=false
RESEARCH_REPLY_ON_COMMAND=false
```

Dung mot trong hai cach:

- `GOOGLE_SERVICE_ACCOUNT_PATH`: duong dan toi file JSON service account.
- `GOOGLE_SERVICE_ACCOUNT_JSON`: noi dung JSON service account dang string.

## Setup Google Sheet

1. Tao Google Sheet moi, vi du `Research Inbox`.
2. Lay `RESEARCH_SHEET_ID` tu URL:

```text
https://docs.google.com/spreadsheets/d/<RESEARCH_SHEET_ID>/edit
```

3. Tao Google Cloud service account va tai file JSON key.
4. Mo file JSON, copy `client_email`.
5. Share Google Sheet cho `client_email` voi quyen Editor.
6. Set env trong `server/.env`.
7. Restart server/bot.

Bot se tu tao tab `Research Inbox` neu tab do chua co.

## Chay bot

Tu thu muc `server/`:

```bash
npm run start
```

Hoac khi phat trien:

```bash
npm run dev
```

Sau khi login account Zalo tren UI, bat bot cho account do tu Account Manager.

## Log va debug

- Khi luu thanh cong, bot ghi event `research_link_captured`.
- Khi Google Sheet loi, bot ghi event `research_link_capture_failed`.
- Bot khong gui loi vao Zalo trong che do mac dinh.

Neu muon bot nhan tin xac nhan khi dung lenh `/luu`, set:

```env
RESEARCH_REPLY_ON_COMMAND=true
```

Neu muon bot nhan tin khi auto-capture moi link, set:

```env
RESEARCH_REPLY_ON_AUTO=true
```

Khuyen nghi giu ca hai la `false` cho group noi bo de tranh spam.

## Gioi han hien tai

- Bot luu link va metadata, chua tu upload file Zalo attachment len Google Drive.
- Bot chua crawl noi dung web de tom tat.
- Bot chua chong trung lap URL trong sheet.
- Phan loai bo phan/type la rule-based, nen co the can sua tay trong sheet.

## File lien quan

- `server/src/bot.ts`: hook vao luong message va tao metadata research.
- `server/src/research-sheets.ts`: Google Sheets API client bang service account.
- `server/.env.example`: bien moi truong mau.
- `server/README.md`: mo ta ngan trong tai lieu server chung.
