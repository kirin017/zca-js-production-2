#!/usr/bin/env python3
"""Send text-only Zalo posts to LMTD groups from the posting Google Sheet.

The script is intentionally conservative:
- reads the public CSV export of the workbook overview tab
- resolves every candidate link with the sender account before posting
- requires the live group name to match the Sheet group name
- requires the sender to have post permission
- respects the app's default post_group daily limit
- skips groups already posted today by link unless explicitly overridden
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import random
import re
import sys
import time
import unicodedata
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen


DEFAULT_BASE_URL = "http://localhost:3324"
DEFAULT_SHEET_URL = "https://docs.google.com/spreadsheets/d/1yyGp3G2qy5IQZly3UxPpgsXixn3VXsbgkb8vrnYMx3s/edit?gid=0#gid=0"
DEFAULT_GID = "0"
DEFAULT_HEADER_ROW = 2
DEFAULT_LIMIT = 3
DEFAULT_DAILY_POST_LIMIT = 3
DEFAULT_OUTPUT_ROOT = "outputs"
DEFAULT_GROUP_FILTER = "LIEN MINH TIEU DUNG THONG MINH"

FORBIDDEN_MESSAGE_PATTERNS = [
    re.compile(r"\b(cmt|comment)\b", re.IGNORECASE),
    re.compile(r"gi[aả]m c[âa]n th[aầ]n t[oố]c", re.IGNORECASE),
    re.compile(r"ch[uữ]a b[eệ]nh", re.IGNORECASE),
    re.compile(r"h[eế]t b[eệ]nh", re.IGNORECASE),
    re.compile(r"cam k[eế]t hi[eệ]u qu[aả]", re.IGNORECASE),
]

MOJIBAKE_MARKERS = ("\ufffd", "áº", "á»", "â", "Ä‘", "Æ°", "Ãª", "Ã¢", "Ã´")


@dataclass(frozen=True)
class SheetGroup:
    row_number: int
    fixed_name: str
    area: str
    group_name: str
    link: str


@dataclass
class AccountState:
    account_id: str
    display_name: str
    remaining_posts: int


@dataclass
class PlannedPost:
    group: SheetGroup
    account: AccountState
    group_id: str
    live_name: str
    message: str
    lock_send_msg: int
    account_is_admin: bool


def now_utc() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def today_prefix() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


def now_stamp() -> str:
    return datetime.now().strftime("%Y-%m-%d_%H-%M-%S")


def normalize_text(value: str | None) -> str:
    text = value or ""
    text = "".join(
        char for char in unicodedata.normalize("NFD", text)
        if unicodedata.category(char) != "Mn"
    )
    return (
        text.replace("đ", "d")
        .replace("Đ", "D")
        .upper()
        .replace("&", " ")
    )


def normalize_key(value: str | None) -> str:
    return re.sub(r"[^A-Z0-9]+", " ", normalize_text(value)).strip()


def request_json(
    method: str,
    path: str,
    body: dict[str, Any] | None = None,
    *,
    base_url: str,
    timeout: int = 120,
) -> tuple[int, dict[str, Any]]:
    data = None if body is None else json.dumps(body, ensure_ascii=False).encode("utf-8")
    request = Request(
        f"{base_url.rstrip('/')}{path}",
        data=data,
        method=method,
        headers={"Content-Type": "application/json; charset=utf-8"},
    )
    try:
        with urlopen(request, timeout=timeout) as response:
            raw = response.read().decode("utf-8")
            return response.status, json.loads(raw) if raw else {}
    except HTTPError as error:
        raw = error.read().decode("utf-8", errors="replace")
        try:
            payload = json.loads(raw) if raw else {}
        except json.JSONDecodeError:
            payload = {"ok": False, "error": raw}
        return error.code, payload
    except URLError as error:
        raise RuntimeError(f"Cannot reach app server at {base_url}: {error}") from error


def append_log(path: Path, event: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps({"created_at": now_utc(), **event}, ensure_ascii=False, default=str) + "\n")


def google_sheet_csv_url(input_url: str, gid: str | None) -> str:
    parsed = urlparse(input_url.strip())
    spreadsheet_id = ""
    resolved_gid = gid

    if parsed.scheme and parsed.netloc:
        match = re.search(r"/spreadsheets/d/([^/]+)", parsed.path)
        spreadsheet_id = match.group(1) if match else ""
        if not resolved_gid:
            query_match = re.search(r"(?:^|[?&])gid=(\d+)", parsed.query)
            hash_match = re.search(r"gid=(\d+)", parsed.fragment)
            resolved_gid = query_match.group(1) if query_match else hash_match.group(1) if hash_match else None
    else:
        spreadsheet_id = input_url.strip()

    if not spreadsheet_id:
        raise ValueError("Cannot parse Google Sheets spreadsheet id")

    params = {"format": "csv"}
    if resolved_gid:
        params["gid"] = resolved_gid
    return f"https://docs.google.com/spreadsheets/d/{spreadsheet_id}/export?{urlencode(params)}"


def fetch_csv_rows(sheet_url: str, gid: str | None, timeout: int = 30) -> list[list[str]]:
    export_url = google_sheet_csv_url(sheet_url, gid)
    request = Request(export_url, headers={"user-agent": "zca-js-lmtd-post-script/1.0"})
    with urlopen(request, timeout=timeout) as response:
        text = response.read().decode("utf-8-sig")
    if re.match(r"^\s*<", text):
        raise RuntimeError("Google Sheet did not return CSV. Make sure the workbook can export CSV.")
    return list(csv.reader(io.StringIO(text)))


def row_value(record: dict[str, str], *keys: str) -> str:
    normalized = {normalize_key(key): value for key, value in record.items()}
    for key in keys:
        direct = record.get(key)
        if direct is not None:
            return direct.strip()
        value = normalized.get(normalize_key(key))
        if value is not None:
            return value.strip()
    return ""


def read_sheet_groups(sheet_url: str, gid: str | None, header_row: int, group_filter: str) -> list[SheetGroup]:
    rows = fetch_csv_rows(sheet_url, gid)
    if header_row < 1 or header_row > len(rows):
        raise ValueError(f"header_row {header_row} is outside returned CSV rows")

    headers = [cell.strip() or f"column_{index + 1}" for index, cell in enumerate(rows[header_row - 1])]
    groups: list[SheetGroup] = []
    filter_key = normalize_key(group_filter)

    for row_index, values in enumerate(rows[header_row:], start=header_row + 1):
        record = {header: (values[index].strip() if index < len(values) else "") for index, header in enumerate(headers)}
        group_name = row_value(record, "TÊN NHÓM ZALO final", "Nhóm Zalo final", "Nhom Zalo final")
        fixed_name = row_value(record, "TÊN CỐ ĐỊNH", "Ten co dinh")
        area = row_value(record, "KHU VỰC CỤ THỂ", "Khu vực cụ thể", "Khu vuc cu the")
        link = row_value(record, "LINK NHÓM ZALO", "Link nhóm Zalo", "source_link")
        if not group_name or not link:
            continue
        searchable = normalize_key(f"{fixed_name} {group_name}")
        if filter_key and filter_key not in searchable:
            continue
        groups.append(SheetGroup(row_index, fixed_name, area or infer_area(group_name), group_name, link))

    return groups


def infer_area(group_name: str) -> str:
    parts = [part.strip() for part in group_name.split(" - ") if part.strip()]
    return parts[-1] if parts else group_name.strip()


def list_active_accounts(base_url: str, requested_accounts: list[str]) -> list[AccountState]:
    status, payload = request_json("GET", "/accounts", None, base_url=base_url, timeout=30)
    if status != 200 or payload.get("ok") is not True:
        raise RuntimeError(f"/accounts failed: {json.dumps(payload, ensure_ascii=False)}")

    requested = set(requested_accounts)
    accounts = []
    for item in payload.get("data", []):
        if not isinstance(item, dict) or item.get("active") is not True:
            continue
        account_id = str(item.get("accountId") or item.get("account_id") or "")
        if not account_id:
            continue
        if requested and account_id not in requested:
            continue
        accounts.append(AccountState(account_id, str(item.get("displayName") or account_id), 0))

    if requested:
        missing = requested.difference({account.account_id for account in accounts})
        if missing:
            raise RuntimeError(f"Requested accounts are not active: {', '.join(sorted(missing))}")
    if not accounts:
        raise RuntimeError("No active sender accounts found")
    return accounts


def load_action_queue(base_url: str) -> list[dict[str, Any]]:
    status, payload = request_json("GET", "/phase1/action-queue", None, base_url=base_url, timeout=60)
    if status != 200 or payload.get("ok") is not True:
        raise RuntimeError(f"/phase1/action-queue failed: {json.dumps(payload, ensure_ascii=False)}")
    data = payload.get("data")
    return data if isinstance(data, list) else []


def assign_remaining_quota(accounts: list[AccountState], queue: list[dict[str, Any]], daily_limit: int) -> None:
    today = today_prefix()
    for account in accounts:
        used = 0
        for action in queue:
            if action.get("account_id") != account.account_id or action.get("type") != "post_group":
                continue
            status = action.get("status")
            executed_at = str(action.get("executed_at") or "")
            started_at = str(action.get("started_at") or action.get("updated_at") or "")
            if status == "success" and executed_at.startswith(today):
                used += 1
            elif status == "running" and started_at.startswith(today):
                used += 1
        account.remaining_posts = max(0, daily_limit - used)


def posted_links_today(queue: list[dict[str, Any]]) -> set[str]:
    today = today_prefix()
    links: set[str] = set()
    for action in queue:
        if action.get("type") != "post_group" or action.get("status") != "success":
            continue
        executed_at = str(action.get("executed_at") or "")
        if not executed_at.startswith(today):
            continue
        payload = action.get("payload") if isinstance(action.get("payload"), dict) else {}
        link = str(payload.get("target_group_link") or "").strip().lower()
        if link:
            links.add(link)
    return links


def validate_message(message: str) -> None:
    if any(marker in message for marker in MOJIBAKE_MARKERS):
        raise ValueError("Message contains mojibake markers")
    for pattern in FORBIDDEN_MESSAGE_PATTERNS:
        if pattern.search(message):
            raise ValueError(f"Message blocked by pattern: {pattern.pattern}")


def render_message(template: str, group: SheetGroup, deadline: str) -> str:
    message = template.format(
        area=group.area,
        group_name=group.group_name,
        fixed_name=group.fixed_name,
        deadline=deadline,
    )
    validate_message(message)
    return message


def default_message_template() -> str:
    return (
        "🌙 Tối nay Bếp gom phản hồi nhẹ ở khu {area}.\n\n"
        "Sữa hạt Giọt Lành ngày mai Bếp muốn chuẩn bị sát nhu cầu hơn: "
        "vị dễ uống, gọn cho bữa sáng hoặc bữa xế, giao theo khu cho tiện.\n\n"
        "Cả nhà đang muốn Bếp ưu tiên vị nào?\n"
        "1. Hạnh nhân\n"
        "2. Yến mạch\n"
        "3. Mè đen\n\n"
        "Bếp tổng hợp trước {deadline} để lên lượt giao sáng mai."
    )


def resolve_group(base_url: str, account_id: str, group: SheetGroup) -> dict[str, Any]:
    status, payload = request_json(
        "POST",
        f"/api/{account_id}/getGroupLinkInfo",
        {"args": [{"link": group.link, "memberPage": 1}]},
        base_url=base_url,
        timeout=60,
    )
    if status != 200 or payload.get("ok") is not True:
        raise RuntimeError(json.dumps(payload, ensure_ascii=False))
    data = payload.get("data")
    if not isinstance(data, dict):
        raise RuntimeError("getGroupLinkInfo returned invalid data")
    return data


def account_can_send(account_id: str, info: dict[str, Any]) -> tuple[bool, str, int, bool]:
    setting = info.get("setting") if isinstance(info.get("setting"), dict) else {}
    lock_send_msg = int(setting.get("lockSendMsg") or 0)
    admin_ids = {str(item) for item in info.get("adminIds", []) if item}
    account_is_admin = account_id in admin_ids
    if lock_send_msg == 1 and not account_is_admin:
        return False, "lockSendMsg=1 and account is not admin", lock_send_msg, account_is_admin
    return True, "", lock_send_msg, account_is_admin


def plan_posts(
    *,
    base_url: str,
    groups: list[SheetGroup],
    accounts: list[AccountState],
    limit: int,
    message_template: str,
    deadline: str,
    already_posted_links: set[str],
    include_posted_today: bool,
    log_path: Path,
) -> tuple[list[PlannedPost], list[dict[str, Any]]]:
    planned: list[PlannedPost] = []
    skipped: list[dict[str, Any]] = []

    for group in groups:
        if len(planned) >= limit:
            break
        if not include_posted_today and group.link.strip().lower() in already_posted_links:
            event = {"event": "candidate_skipped", "reason": "already_posted_today", "row": group.row_number, "group_name": group.group_name, "link": group.link}
            skipped.append(event)
            append_log(log_path, event)
            continue

        message = render_message(message_template, group, deadline)
        row_planned = False
        row_reasons: list[str] = []

        for account in accounts:
            if account.remaining_posts <= 0:
                row_reasons.append(f"{account.account_id}: no remaining quota")
                continue
            try:
                info = resolve_group(base_url, account.account_id, group)
            except Exception as error:
                row_reasons.append(f"{account.account_id}: resolve failed: {error}")
                continue

            live_name = str(info.get("name") or "")
            group_id = str(info.get("groupId") or "")
            name_matches = normalize_key(live_name) == normalize_key(group.group_name)
            can_send, reason, lock_send_msg, account_is_admin = account_can_send(account.account_id, info)
            resolved_event = {
                "event": "candidate_resolved",
                "row": group.row_number,
                "area": group.area,
                "group_name": group.group_name,
                "account_id": account.account_id,
                "account_label": account.display_name,
                "group_id": group_id,
                "live_name": live_name,
                "name_matches": name_matches,
                "lockSendMsg": lock_send_msg,
                "account_is_admin": account_is_admin,
                "can_send": can_send,
            }
            append_log(log_path, resolved_event)

            if not name_matches:
                row_reasons.append(f"{account.account_id}: live name mismatch ({live_name})")
                continue
            if not group_id:
                row_reasons.append(f"{account.account_id}: missing group id")
                continue
            if not can_send:
                row_reasons.append(f"{account.account_id}: {reason}")
                continue

            planned.append(PlannedPost(group, account, group_id, live_name, message, lock_send_msg, account_is_admin))
            account.remaining_posts -= 1
            row_planned = True
            append_log(log_path, {"event": "candidate_selected", "row": group.row_number, "area": group.area, "group_name": group.group_name, "account_id": account.account_id, "group_id": group_id})
            break

        if not row_planned:
            event = {"event": "candidate_skipped", "reason": "; ".join(row_reasons) or "no sendable account", "row": group.row_number, "group_name": group.group_name, "link": group.link}
            skipped.append(event)
            append_log(log_path, event)

    return planned, skipped


def create_approve_run_post(base_url: str, campaign_id: str, post: PlannedPost) -> dict[str, Any]:
    create_body = {
        "type": "post_group",
        "account_id": post.account.account_id,
        "target_type": "group",
        "target_id": post.group_id,
        "campaign_id": campaign_id,
        "payload": {
            "message": post.message,
            "source": "lmtd_sheet_script",
            "mode": "text_only_no_image",
            "source_sheet": "01_TỔNG QUAN GR ZALO",
            "source_sheet_row": post.group.row_number,
            "target_group_name": post.group.group_name,
            "target_group_link": post.group.link,
            "target_area": post.group.area,
        },
    }
    status, payload = request_json("POST", "/phase1/action-queue", create_body, base_url=base_url, timeout=60)
    if status != 200 or payload.get("ok") is not True:
        return {"ok": False, "stage": "create", "status": status, "payload": payload}

    action = payload.get("data") if isinstance(payload.get("data"), dict) else {}
    action_id = str(action.get("action_id") or "")
    if not action_id:
        return {"ok": False, "stage": "create", "status": status, "payload": payload, "error": "missing action_id"}

    status, payload = request_json("POST", f"/phase1/action-queue/{action_id}/approve", {}, base_url=base_url, timeout=60)
    if status != 200 or payload.get("ok") is not True:
        return {"ok": False, "stage": "approve", "status": status, "action_id": action_id, "payload": payload}

    status, payload = request_json(
        "POST",
        "/phase1/action-queue/run-next",
        {"action_id": action_id},
        base_url=base_url,
        timeout=120,
    )
    data = payload.get("data") if isinstance(payload, dict) else None
    return {
        "ok": status == 200 and payload.get("ok") is True and isinstance(data, dict) and data.get("status") == "success",
        "stage": "run",
        "status": status,
        "action_id": action_id,
        "payload": payload,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL)
    parser.add_argument("--sheet-url", default=DEFAULT_SHEET_URL)
    parser.add_argument("--gid", default=DEFAULT_GID)
    parser.add_argument("--header-row", type=int, default=DEFAULT_HEADER_ROW)
    parser.add_argument("--group-filter", default=DEFAULT_GROUP_FILTER, help="Normalized text filter for fixed/final group name. Empty means all groups.")
    parser.add_argument("--limit", type=int, default=DEFAULT_LIMIT)
    parser.add_argument("--account-id", action="append", default=[], help="Limit senders to one or more account IDs. Defaults to all active accounts.")
    parser.add_argument("--campaign-id", default=f"lmtd_sheet_post_{datetime.now().strftime('%Y_%m_%d_%H%M')}")
    parser.add_argument("--deadline", default="21:30")
    parser.add_argument("--daily-post-limit", type=int, default=DEFAULT_DAILY_POST_LIMIT)
    parser.add_argument("--message-template-file", help="UTF-8 text file using {area}, {group_name}, {fixed_name}, {deadline}.")
    parser.add_argument("--output-dir", default="")
    parser.add_argument("--delay", type=float, default=2.0)
    parser.add_argument("--jitter", type=float, default=1.0)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--include-posted-today", action="store_true", help="Allow posting to groups that already have a successful post today.")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    if args.limit < 1:
        raise ValueError("--limit must be at least 1")

    output_dir = Path(args.output_dir) if args.output_dir else Path(DEFAULT_OUTPUT_ROOT) / f"zalo-posts-{datetime.now().strftime('%Y-%m-%d')}"
    log_path = output_dir / f"{args.campaign_id}-{now_stamp()}.jsonl"

    message_template = (
        Path(args.message_template_file).read_text(encoding="utf-8")
        if args.message_template_file
        else default_message_template()
    )

    start_event = {
        "event": "start",
        "campaign_id": args.campaign_id,
        "base_url": args.base_url,
        "sheet_url": args.sheet_url,
        "gid": args.gid,
        "group_filter": args.group_filter,
        "limit": args.limit,
        "dry_run": args.dry_run,
        "mode": "text_only_no_image",
    }
    append_log(log_path, start_event)
    print(json.dumps(start_event, ensure_ascii=False))

    groups = read_sheet_groups(args.sheet_url, args.gid, args.header_row, args.group_filter)
    accounts = list_active_accounts(args.base_url, args.account_id)
    queue = load_action_queue(args.base_url)
    assign_remaining_quota(accounts, queue, args.daily_post_limit)
    already_posted = posted_links_today(queue)

    inventory_event = {
        "event": "inventory",
        "candidate_groups": len(groups),
        "active_accounts": [
            {"account_id": account.account_id, "display_name": account.display_name, "remaining_posts": account.remaining_posts}
            for account in accounts
        ],
        "already_posted_links_today": len(already_posted),
    }
    append_log(log_path, inventory_event)
    print(json.dumps(inventory_event, ensure_ascii=False))

    planned, skipped = plan_posts(
        base_url=args.base_url,
        groups=groups,
        accounts=accounts,
        limit=args.limit,
        message_template=message_template,
        deadline=args.deadline,
        already_posted_links=already_posted,
        include_posted_today=args.include_posted_today,
        log_path=log_path,
    )

    plan_event = {
        "event": "plan",
        "planned": len(planned),
        "skipped": len(skipped),
        "posts": [
            {
                "row": post.group.row_number,
                "area": post.group.area,
                "group_name": post.group.group_name,
                "account_id": post.account.account_id,
                "account_label": post.account.display_name,
                "group_id": post.group_id,
                "lockSendMsg": post.lock_send_msg,
                "account_is_admin": post.account_is_admin,
                "message": post.message,
            }
            for post in planned
        ],
    }
    append_log(log_path, plan_event)
    print(json.dumps(plan_event, ensure_ascii=False))

    successes = 0
    failures = 0
    if not args.dry_run:
        for index, post in enumerate(planned, start=1):
            result = create_approve_run_post(args.base_url, args.campaign_id, post)
            result_event = {
                "event": "post_result",
                "index": index,
                "total": len(planned),
                "row": post.group.row_number,
                "area": post.group.area,
                "group_name": post.group.group_name,
                "account_id": post.account.account_id,
                "group_id": post.group_id,
                "result": result,
            }
            append_log(log_path, result_event)
            print(json.dumps(result_event, ensure_ascii=False))
            if result.get("ok") is True:
                successes += 1
            else:
                failures += 1
            if index < len(planned):
                time.sleep(max(0.0, args.delay + random.uniform(0, args.jitter)))

    done = {
        "event": "done",
        "campaign_id": args.campaign_id,
        "planned": len(planned),
        "successes": successes,
        "failures": failures,
        "skipped": len(skipped),
        "dry_run": args.dry_run,
        "log_path": str(log_path),
    }
    append_log(log_path, done)
    print(json.dumps(done, ensure_ascii=False))

    if args.dry_run:
        return 0
    if not planned:
        return 3
    if failures:
        return 2
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as error:
        print(json.dumps({"event": "fatal", "error": str(error)}, ensure_ascii=False), file=sys.stderr)
        sys.exit(1)
