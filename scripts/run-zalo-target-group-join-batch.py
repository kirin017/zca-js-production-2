#!/usr/bin/env python3
"""Join active Zalo accounts into created target groups with guarded pacing."""

from __future__ import annotations

import argparse
import csv
import json
import random
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


DEFAULT_BASE_URL = "http://localhost:3324"
DEFAULT_TARGET_CSV = "outputs/zalo-growth-master-2026-06-07/target_groups.csv"
DEFAULT_OUTPUT_DIR = "outputs/zalo-growth-master-2026-06-07"
DEFAULT_ACCOUNT_ORDER = [
    "618357667163361711",
    "631709983093667119",
    "624966376155500335",
    "638758290572055343",
    "640447144222989359",
    "619188721814833327",
]
ACTIVE_ACTION_STATUSES = {"queued", "approved", "running", "success"}
JOIN_DAILY_FALLBACK = 10
HEALTH_KEYWORDS = {
    "suc khoe",
    "khoe",
    "healthy",
    "health",
    "an lanh",
    "song khoe",
    "giam can",
    "thuc don",
    "dinh duong",
    "sua hat",
    "duong nhan",
    "eat clean",
    "fitness",
    "keto",
    "diet",
    "wellness",
    "bep yeu thuong",
}
HEALTH_EXCLUDE_KEYWORDS = {
    "aff",
    "ban hang",
    "chu shop",
    "deal",
    "diem ban",
    "dong tien",
    "gia hoi",
    "gom",
    "khoi nghiep",
    "kiem them",
    "mua buon",
    "sale",
    "si",
}


def now_utc() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def today_prefix() -> str:
    return datetime.now(timezone.utc).date().isoformat()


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
        raise RuntimeError(f"Cannot reach server: {error}") from error


def truthy(value: str | None) -> bool:
    return str(value or "").strip().lower() in {"1", "true", "yes", "y", "ready"}


def normalize_text(value: str | None) -> str:
    import unicodedata

    text = (value or "").lower()
    text = "".join(
        char for char in unicodedata.normalize("NFD", text)
        if unicodedata.category(char) != "Mn"
    )
    return text.replace("đ", "d")


def is_health_target(row: dict[str, str]) -> bool:
    text = normalize_text(" ".join([
        row.get("target_key", ""),
        row.get("target_group_name", ""),
        row.get("target_cluster", ""),
    ]))
    if any(keyword in text for keyword in HEALTH_EXCLUDE_KEYWORDS):
        return False
    return any(keyword in text for keyword in HEALTH_KEYWORDS)


def load_target_rows(path: Path, focus: str) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        rows = list(csv.DictReader(handle))

    targets: list[dict[str, str]] = []
    seen_links: set[str] = set()
    for row in rows:
        link = (row.get("target_group_link") or "").strip()
        name = (row.get("target_group_name") or "").strip()
        key = (row.get("target_key") or "").strip()
        if not link or link in seen_links:
            continue
        if not truthy(row.get("is_primary_target")):
            continue
        if not truthy(row.get("permission_ready")) or not truthy(row.get("setting_ready")):
            continue
        if not truthy(row.get("link_enabled")):
            continue
        lowered = f"{key} {name} {link}".lower()
        if "cdtet" in lowered or key.startswith("tg_test"):
            continue
        if focus == "healthy" and not is_health_target(row):
            continue
        seen_links.add(link)
        targets.append(row)
    return targets


def active_accounts(base_url: str, requested_order: list[str]) -> list[dict[str, Any]]:
    status, payload = request_json("GET", "/accounts", base_url=base_url)
    if status != 200 or payload.get("ok") is not True:
        raise RuntimeError(f"Cannot load accounts: {payload}")
    accounts = [item for item in payload.get("data", []) if item.get("active") is not False]
    by_id = {str(item.get("accountId")): item for item in accounts}
    ordered = [by_id[account_id] for account_id in requested_order if account_id in by_id]
    ordered.extend(item for item in accounts if str(item.get("accountId")) not in requested_order)
    return ordered


def phase1_accounts(base_url: str) -> dict[str, dict[str, Any]]:
    status, payload = request_json("GET", "/phase1/accounts", base_url=base_url)
    if status != 200 or payload.get("ok") is not True:
        return {}
    return {str(item.get("account_id")): item for item in payload.get("data", [])}


def load_action_queue(base_url: str) -> list[dict[str, Any]]:
    status, payload = request_json("GET", "/phase1/action-queue", base_url=base_url)
    if status != 200 or payload.get("ok") is not True:
        raise RuntimeError(f"Cannot load action queue: {payload}")
    return list(payload.get("data", []))


def action_time(action: dict[str, Any]) -> str:
    return str(action.get("executed_at") or action.get("started_at") or action.get("updated_at") or action.get("created_at") or "")


def existing_join_keys(actions: list[dict[str, Any]]) -> set[tuple[str, str]]:
    keys: set[tuple[str, str]] = set()
    for action in actions:
        if action.get("type") != "join_group" or action.get("status") not in ACTIVE_ACTION_STATUSES:
            continue
        account_id = str(action.get("account_id") or "")
        target_id = str(action.get("target_id") or "")
        if account_id and target_id:
            keys.add((account_id, target_id))
    return keys


def existing_join_targets(actions: list[dict[str, Any]]) -> set[str]:
    targets: set[str] = set()
    for action in actions:
        if action.get("type") != "join_group" or action.get("status") not in ACTIVE_ACTION_STATUSES:
            continue
        target_id = str(action.get("target_id") or "")
        if target_id:
            targets.add(target_id)
    return targets


def joined_today_by_account(actions: list[dict[str, Any]]) -> dict[str, int]:
    today = today_prefix()
    counts: dict[str, int] = {}
    for action in actions:
        if action.get("type") != "join_group":
            continue
        if action.get("status") not in {"success", "running"}:
            continue
        if not action_time(action).startswith(today):
            continue
        account_id = str(action.get("account_id") or "")
        counts[account_id] = counts.get(account_id, 0) + 1
    return counts


def daily_limit(account_id: str, phase1_by_id: dict[str, dict[str, Any]]) -> int:
    account = phase1_by_id.get(account_id) or {}
    limits = account.get("daily_limits") if isinstance(account.get("daily_limits"), dict) else {}
    value = limits.get("join_group", JOIN_DAILY_FALLBACK)
    try:
        return max(0, int(value))
    except (TypeError, ValueError):
        return JOIN_DAILY_FALLBACK


def build_assignments(
    targets: list[dict[str, str]],
    accounts: list[dict[str, Any]],
    phase1_by_id: dict[str, dict[str, Any]],
    actions: list[dict[str, Any]],
    max_per_account: int | None,
    skip_target_if_any_account: bool,
) -> list[dict[str, Any]]:
    existing = existing_join_keys(actions)
    existing_targets = existing_join_targets(actions)
    joined_today = joined_today_by_account(actions)
    remaining: dict[str, int] = {}
    assigned_counts: dict[str, int] = {}
    for account in accounts:
        account_id = str(account.get("accountId"))
        limit = daily_limit(account_id, phase1_by_id)
        if max_per_account is not None:
            limit = min(limit, max_per_account)
        remaining[account_id] = max(0, limit - joined_today.get(account_id, 0))
        assigned_counts[account_id] = 0

    assignments: list[dict[str, Any]] = []
    account_index = 0
    account_ids = [str(account.get("accountId")) for account in accounts]
    for target in targets:
        link = str(target.get("target_group_link") or "").strip()
        if skip_target_if_any_account and link in existing_targets:
            continue
        selected: str | None = None
        for offset in range(len(account_ids)):
            candidate = account_ids[(account_index + offset) % len(account_ids)]
            if remaining.get(candidate, 0) <= 0:
                continue
            if (candidate, link) in existing:
                continue
            selected = candidate
            account_index = (account_index + offset + 1) % len(account_ids)
            break
        if not selected:
            continue
        remaining[selected] -= 1
        assigned_counts[selected] += 1
        assignments.append({"account_id": selected, "target": target})

    return assignments


def append_log(path: Path, event: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(event, ensure_ascii=False, default=str) + "\n")


def run_assignment(base_url: str, campaign_id: str, assignment: dict[str, Any]) -> dict[str, Any]:
    account_id = assignment["account_id"]
    target = assignment["target"]
    link = str(target.get("target_group_link") or "").strip()
    create_body = {
        "type": "join_group",
        "account_id": account_id,
        "target_type": "group_link",
        "target_id": link,
        "campaign_id": campaign_id,
        "payload": {
            "group_link": link,
            "target_group_id": target.get("target_key"),
            "target_group_name": target.get("target_group_name"),
            "target_cluster": target.get("target_cluster"),
            "source": "target_groups_csv",
        },
    }
    status, payload = request_json("POST", "/phase1/action-queue", create_body, base_url=base_url)
    if status != 200 or payload.get("ok") is not True:
        return {"ok": False, "stage": "create", "status": status, "payload": payload}
    action = payload.get("data") or {}
    action_id = action.get("action_id")

    status, payload = request_json("POST", f"/phase1/action-queue/{action_id}/approve", {}, base_url=base_url)
    if status != 200 or payload.get("ok") is not True:
        return {"ok": False, "stage": "approve", "status": status, "action_id": action_id, "payload": payload}

    status, payload = request_json("POST", "/phase1/action-queue/run-next", {"action_id": action_id}, base_url=base_url)
    data = payload.get("data") if isinstance(payload, dict) else None
    return {
        "ok": status == 200 and payload.get("ok") is True and isinstance(data, dict) and data.get("status") == "success",
        "stage": "run",
        "status": status,
        "action_id": action_id,
        "payload": payload,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL)
    parser.add_argument("--target-csv", default=DEFAULT_TARGET_CSV)
    parser.add_argument("--output-dir", default=DEFAULT_OUTPUT_DIR)
    parser.add_argument("--campaign-id", default=f"target_join_{datetime.now().strftime('%Y_%m_%d')}")
    parser.add_argument("--delay", type=float, default=18.0)
    parser.add_argument("--jitter", type=float, default=6.0)
    parser.add_argument("--max-per-account", type=int)
    parser.add_argument("--focus", choices=["all", "healthy"], default="all")
    parser.add_argument("--skip-target-if-any-account", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    target_path = Path(args.target_csv)
    output_dir = Path(args.output_dir)
    log_path = output_dir / f"{args.campaign_id}.jsonl"

    targets = load_target_rows(target_path, args.focus)
    accounts = active_accounts(args.base_url, DEFAULT_ACCOUNT_ORDER)
    phase1_by_id = phase1_accounts(args.base_url)
    actions = load_action_queue(args.base_url)
    assignments = build_assignments(
        targets,
        accounts,
        phase1_by_id,
        actions,
        args.max_per_account,
        args.skip_target_if_any_account,
    )

    summary = {
        "event": "plan",
        "created_at": now_utc(),
        "campaign_id": args.campaign_id,
        "targets": len(targets),
        "focus": args.focus,
        "accounts": [account.get("accountId") for account in accounts],
        "assignments": len(assignments),
        "skip_target_if_any_account": args.skip_target_if_any_account,
        "dry_run": args.dry_run,
    }
    append_log(log_path, summary)
    print(json.dumps(summary, ensure_ascii=False))

    if args.dry_run:
        by_account: dict[str, int] = {}
        for assignment in assignments:
            by_account[assignment["account_id"]] = by_account.get(assignment["account_id"], 0) + 1
        print(json.dumps({"event": "dry_run_by_account", "by_account": by_account}, ensure_ascii=False))
        return 0

    successes = 0
    failures = 0
    for index, assignment in enumerate(assignments, start=1):
        target = assignment["target"]
        event = {
            "event": "join_start",
            "created_at": now_utc(),
            "index": index,
            "total": len(assignments),
            "account_id": assignment["account_id"],
            "target_key": target.get("target_key"),
            "target_group_name": target.get("target_group_name"),
            "target_group_link": target.get("target_group_link"),
        }
        append_log(log_path, event)
        print(json.dumps(event, ensure_ascii=False))

        result = run_assignment(args.base_url, args.campaign_id, assignment)
        result_event = {
            "event": "join_result",
            "created_at": now_utc(),
            "index": index,
            "total": len(assignments),
            "account_id": assignment["account_id"],
            "target_key": target.get("target_key"),
            "target_group_name": target.get("target_group_name"),
            "target_group_link": target.get("target_group_link"),
            "result": result,
        }
        append_log(log_path, result_event)
        print(json.dumps(result_event, ensure_ascii=False))
        if result["ok"]:
            successes += 1
        else:
            failures += 1

        if index < len(assignments):
            sleep_seconds = max(0.0, args.delay + random.uniform(0, args.jitter))
            time.sleep(sleep_seconds)

    done = {
        "event": "done",
        "created_at": now_utc(),
        "campaign_id": args.campaign_id,
        "assignments": len(assignments),
        "successes": successes,
        "failures": failures,
        "log_path": str(log_path),
    }
    append_log(log_path, done)
    print(json.dumps(done, ensure_ascii=False))
    return 0 if failures == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
