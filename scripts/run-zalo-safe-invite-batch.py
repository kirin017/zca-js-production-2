#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
import json
import math
import random
import sys
import time
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
MASTER_DIR = ROOT / "outputs" / "zalo-growth-master-2026-06-07"
TARGET_GROUPS_CSV = MASTER_DIR / "target_groups.csv"
MAPPING_CSV = MASTER_DIR / "mapping.csv"
BASE_URL = "http://localhost:3324"


@dataclass
class AccountPlan:
    account_id: str
    display_name: str
    proxy_key: str
    scanned_sources: list[dict[str, Any]] = field(default_factory=list)
    actions: list[dict[str, Any]] = field(default_factory=list)
    sent: int = 0
    failed: int = 0
    skipped: int = 0
    stopped_reason: str | None = None


def now_ts() -> str:
    return time.strftime("%Y-%m-%dT%H:%M:%S%z")


def request_json(method: str, path: str, body: dict[str, Any] | None = None, timeout: int = 240) -> tuple[int, Any]:
    data = None
    headers: dict[str, str] = {}
    if body is not None:
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers["Content-Type"] = "application/json; charset=utf-8"

    request = urllib.request.Request(f"{BASE_URL}{path}", data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            raw = response.read().decode("utf-8")
            return response.status, json.loads(raw) if raw else None
    except urllib.error.HTTPError as error:
        raw = error.read().decode("utf-8", errors="replace")
        try:
            payload = json.loads(raw)
        except Exception:
            payload = raw
        return error.code, payload


def log_event(log_file: Path, event: dict[str, Any]) -> None:
    event = {"ts": now_ts(), **event}
    line = json.dumps(event, ensure_ascii=False)
    print(line, flush=True)
    with log_file.open("a", encoding="utf-8") as handle:
        handle.write(line + "\n")


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def account_proxy_key(account: dict[str, Any]) -> str:
    proxy = str(account.get("proxyUrl") or "").strip()
    return proxy or f"direct:{account.get('accountId')}"


def load_active_accounts(account_ids: list[str]) -> list[dict[str, Any]]:
    status, payload = request_json("GET", "/accounts", timeout=30)
    if status >= 300 or not isinstance(payload, dict) or not payload.get("ok"):
        raise RuntimeError(f"Cannot load accounts: {status} {payload}")

    accounts = [item for item in payload["data"] if item.get("active")]
    if account_ids:
        requested = set(account_ids)
        accounts = [account for account in accounts if str(account.get("accountId")) in requested]
    return accounts


def target_import_row(row: dict[str, str]) -> dict[str, Any]:
    return {
        "target_group_id": row["target_key"],
        "target_group_name": row["target_group_name"],
        "target_link": row["target_group_link"],
        "owner_account": row.get("owner_account") or "Tan Long",
        "is_permission_ready": True,
        "is_setting_ready": True,
        "is_description_ready": True,
        "is_link_enabled": True,
        "is_avatar_ready": True,
        "is_content_ready": True,
        "is_pull_content_ready": True,
        "traffic_status": "ready",
    }


def import_targets(target_by_key: dict[str, dict[str, str]], target_keys: set[str], log_file: Path) -> None:
    rows = [target_import_row(target_by_key[key]) for key in sorted(target_keys) if key in target_by_key]
    if not rows:
        raise RuntimeError("No target rows selected for import")
    status, payload = request_json("POST", "/phase1/invite-target-groups/import", {"rows": rows}, timeout=120)
    log_event(log_file, {
        "event": "import_targets",
        "status": status,
        "ok": isinstance(payload, dict) and payload.get("ok"),
        "imported": payload.get("data", {}).get("imported") if isinstance(payload, dict) else None,
        "ready": payload.get("data", {}).get("ready") if isinstance(payload, dict) else None,
    })
    if status >= 300 or not isinstance(payload, dict) or not payload.get("ok"):
        raise RuntimeError(f"Import targets failed: {status} {payload}")


def source_import_row(actual_group_id: str, mapping: dict[str, str], account_id: str) -> dict[str, Any]:
    return {
        "source_group_id": actual_group_id,
        "source_group_name": mapping["source_group_name"],
        "source_link": mapping["source_group_link"],
        "source_account": account_id,
        "accounts": [account_id],
        "classification": mapping.get("source_classification"),
        "priority": mapping.get("source_priority"),
        "recommended_target_group": mapping.get("recommended_target_group"),
        "matched_target_group_id": mapping.get("matched_target_key"),
        "member_count": int(mapping.get("source_member_count") or 0),
        "access_status": "ready_review_scanned_by_source_account",
        "status": "active",
    }


def import_source(actual_group_id: str, mapping: dict[str, str], account_id: str, log_file: Path) -> bool:
    row = source_import_row(actual_group_id, mapping, account_id)
    status, payload = request_json("POST", "/phase1/invite-source-groups/import", {"rows": [row]}, timeout=120)
    ok = status < 300 and isinstance(payload, dict) and payload.get("ok")
    log_event(log_file, {
        "event": "import_source",
        "status": status,
        "ok": ok,
        "account_id": account_id,
        "source_group_id": actual_group_id,
        "target_key": mapping.get("matched_target_key"),
    })
    return bool(ok)


def mapping_priority(row: dict[str, str]) -> tuple[int, int]:
    priority_rank = {"High": 0, "Medium": 1, "Side pool": 2}.get(row.get("source_priority", ""), 9)
    member_count = int(row.get("source_member_count") or 0)
    return priority_rank, -member_count


def eligible_mappings() -> list[dict[str, str]]:
    rows = []
    for row in read_csv(MAPPING_CSV):
        if row.get("mapping_action") != "READY_REVIEW":
            continue
        if not row.get("source_group_link"):
            continue
        if not row.get("matched_target_key") or not row.get("matched_target_group_link"):
            continue
        name = f"{row.get('source_group_name', '')} {row.get('matched_target_group_name', '')}".lower()
        if "cdtet" in name:
            continue
        rows.append(row)
    return sorted(rows, key=mapping_priority)


def source_key(row: dict[str, str]) -> str:
    return row.get("source_group_id") or row.get("source_group_link") or row.get("source_group_name") or ""


def load_attempted_source_keys(log_paths: list[str]) -> set[str]:
    keys: set[str] = set()
    for raw_path in log_paths:
        if not raw_path:
            continue
        path = Path(raw_path)
        if not path.is_absolute():
            path = ROOT / path
        if not path.exists():
            continue
        with path.open("r", encoding="utf-8") as handle:
            for line in handle:
                try:
                    event = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if event.get("event") != "scan_source":
                    continue
                source_id = str(event.get("source_group_id") or "")
                source_link = str(event.get("source_link") or "")
                source_name = str(event.get("source_group_name") or "")
                if source_id:
                    keys.add(source_id)
                if source_link:
                    keys.add(source_link)
                if source_name:
                    keys.add(source_name)
    return keys


def pick_next_mapping(
    mappings: list[dict[str, str]],
    used_source_keys: set[str],
    account_target_keys: set[str],
    allow_repeat_target: bool,
) -> dict[str, str] | None:
    for row in mappings:
        if source_key(row) in used_source_keys:
            continue
        if not allow_repeat_target and row.get("matched_target_key") in account_target_keys:
            continue
        return row
    return None


def scan_source(account: AccountPlan, mapping: dict[str, str], args: argparse.Namespace, log_file: Path) -> dict[str, Any] | None:
    body = {
        "account_id": account.account_id,
        "campaign_id": args.campaign_prefix,
        "links": [mapping["source_group_link"]],
        "max_members": args.max_members_per_source,
        "join_group": False,
    }
    status, payload = request_json("POST", "/phase1/group-candidates/convert-members", body, timeout=300)
    data = payload.get("data") if isinstance(payload, dict) else None
    scan_actions = data.get("scanned", []) if isinstance(data, dict) else []
    selected = None
    for action in scan_actions:
        result = action.get("result") or {}
        if result.get("group_id"):
            selected = {
                "actual_group_id": str(result["group_id"]),
                "scanned": int(result.get("scanned") or 0),
                "total_candidates": int(result.get("total_candidates") or 0),
                "action_status": action.get("status"),
                "reason": action.get("reason"),
            }
            break

    log_event(log_file, {
        "event": "scan_source",
        "account_id": account.account_id,
        "display_name": account.display_name,
        "status": status,
        "ok": isinstance(payload, dict) and payload.get("ok"),
        "source_group_id": mapping.get("source_group_id"),
        "source_group_name": mapping.get("source_group_name"),
        "source_link": mapping.get("source_group_link"),
        "target_key": mapping.get("matched_target_key"),
        "scan": selected,
    })

    if status >= 300 or not isinstance(payload, dict) or not payload.get("ok"):
        return None
    if not selected or selected["scanned"] <= 0:
        return None
    return selected


def dry_run_count(account: AccountPlan, campaign_id: str, per_source_limit: int) -> int:
    source_ids = [item["actual_group_id"] for item in account.scanned_sources]
    target_ids = sorted({item["target_key"] for item in account.scanned_sources})
    if not source_ids or not target_ids:
        return 0
    status, payload = request_json(
        "POST",
        "/phase1/invite-candidates/generate",
        {
            "campaign_id": campaign_id,
            "source_group_ids": source_ids,
            "target_group_ids": target_ids,
            "per_source_limit": per_source_limit,
            "account_ids": [account.account_id],
            "dry_run": True,
        },
        timeout=120,
    )
    if status >= 300 or not isinstance(payload, dict) or not payload.get("ok"):
        return 0
    return int(payload.get("data", {}).get("generated") or 0)


def prepare_account_plan(
    account: AccountPlan,
    mappings: list[dict[str, str]],
    used_source_keys: set[str],
    target_by_key: dict[str, dict[str, str]],
    args: argparse.Namespace,
    log_file: Path,
) -> None:
    account_target_keys: set[str] = set()
    attempts = 0
    campaign_id = f"{args.campaign_prefix}_{account.account_id[-4:]}"
    while attempts < args.max_scan_attempts and len(account.scanned_sources) < args.sources_per_account:
        allow_repeat_target = attempts >= math.ceil(args.max_scan_attempts * 0.7)
        mapping = pick_next_mapping(mappings, used_source_keys, account_target_keys, allow_repeat_target)
        if not mapping:
            break
        used_source_keys.add(source_key(mapping))
        attempts += 1

        target_key = mapping.get("matched_target_key")
        if target_key not in target_by_key:
            log_event(log_file, {
                "event": "skip_mapping_missing_target",
                "account_id": account.account_id,
                "source_group_id": mapping.get("source_group_id"),
                "target_key": target_key,
            })
            continue

        scan = scan_source(account, mapping, args, log_file)
        if not scan:
            time.sleep(args.scan_delay_seconds)
            continue

        actual_group_id = scan["actual_group_id"]
        if not import_source(actual_group_id, mapping, account.account_id, log_file):
            time.sleep(args.scan_delay_seconds)
            continue

        account_target_keys.add(target_key)
        account.scanned_sources.append({
            "source_group_id": mapping["source_group_id"],
            "actual_group_id": actual_group_id,
            "source_group_name": mapping.get("source_group_name"),
            "target_key": target_key,
            "target_group_name": mapping.get("matched_target_group_name"),
            "scanned": scan["scanned"],
        })
        generated = dry_run_count(account, campaign_id, args.per_source_limit)
        log_event(log_file, {
            "event": "account_dry_run_progress",
            "account_id": account.account_id,
            "display_name": account.display_name,
            "campaign_id": campaign_id,
            "scanned_sources": len(account.scanned_sources),
            "generated": generated,
        })
        time.sleep(args.scan_delay_seconds)


def generate_approve_enqueue(account: AccountPlan, args: argparse.Namespace, log_file: Path) -> None:
    if not account.scanned_sources:
        account.stopped_reason = "no_scanned_sources"
        return

    campaign_id = f"{args.campaign_prefix}_{account.account_id[-4:]}"
    source_ids = [item["actual_group_id"] for item in account.scanned_sources]
    target_ids = sorted({item["target_key"] for item in account.scanned_sources})
    generate_body = {
        "campaign_id": campaign_id,
        "source_group_ids": source_ids,
        "target_group_ids": target_ids,
        "per_source_limit": args.per_source_limit,
        "account_ids": [account.account_id],
        "dry_run": False,
    }
    status, payload = request_json("POST", "/phase1/invite-candidates/generate", generate_body, timeout=120)
    data = payload.get("data", {}) if isinstance(payload, dict) else {}
    candidates = data.get("candidates", [])[: args.per_account_limit]
    ok = status < 300 and isinstance(payload, dict) and payload.get("ok")
    log_event(log_file, {
        "event": "generate_candidates",
        "account_id": account.account_id,
        "display_name": account.display_name,
        "campaign_id": campaign_id,
        "status": status,
        "ok": ok,
        "generated": data.get("generated"),
        "selected": len(candidates),
        "skipped": data.get("skipped"),
    })
    if not ok or not candidates:
        account.stopped_reason = "no_candidates_generated"
        return

    approved = 0
    for candidate in candidates:
        status, approval = request_json(
            "POST",
            f"/phase1/invite-candidates/{candidate['candidate_id']}/approve",
            {"sending_account_id": account.account_id, "override_risk": False},
            timeout=120,
        )
        approval_ok = status < 300 and isinstance(approval, dict) and approval.get("ok")
        log_event(log_file, {
            "event": "approve_candidate",
            "account_id": account.account_id,
            "candidate_id": candidate.get("candidate_id"),
            "recipient_id": candidate.get("recipient_id"),
            "target_group_name": candidate.get("target_group_name"),
            "status": status,
            "ok": approval_ok,
            "error": approval.get("error") if isinstance(approval, dict) else approval,
        })
        if approval_ok:
            approved += 1

    if not approved:
        account.stopped_reason = "no_candidates_approved"
        return

    status, enqueue = request_json(
        "POST",
        "/phase1/invite-candidates/enqueue-approved",
        {
            "campaign_id": campaign_id,
            "account_id": account.account_id,
            "limit": min(args.per_account_limit, approved),
            "delay_ms": args.account_delay_seconds * 1000,
            "jitter_ms": args.account_jitter_seconds * 1000,
            "run": False,
        },
        timeout=120,
    )
    enqueue_ok = status < 300 and isinstance(enqueue, dict) and enqueue.get("ok")
    data = enqueue.get("data", {}) if isinstance(enqueue, dict) else {}
    account.actions = data.get("actions", []) if enqueue_ok else []
    log_event(log_file, {
        "event": "enqueue_actions",
        "account_id": account.account_id,
        "display_name": account.display_name,
        "campaign_id": campaign_id,
        "status": status,
        "ok": enqueue_ok,
        "requested": data.get("requested"),
        "enqueued": data.get("enqueued"),
        "skipped": data.get("skipped"),
    })
    if not account.actions:
        account.stopped_reason = "no_actions_enqueued"


def is_quota_or_rate_error(reason: str | None) -> bool:
    if not reason:
        return False
    lowered = reason.lower()
    return any(token in lowered for token in ["quota", "rate", "limit", "vượt quá", "request cho phép", "daily"])


def skip_action_candidate(action: dict[str, Any], reason: str, log_file: Path) -> None:
    candidate_id = (action.get("payload") or {}).get("invite_candidate_id")
    if not candidate_id:
        return
    status, payload = request_json(
        "POST",
        f"/phase1/invite-candidates/{candidate_id}/skip",
        {"reason": reason, "operator": "safe_batch_script"},
        timeout=60,
    )
    log_event(log_file, {
        "event": "skip_remaining_candidate",
        "candidate_id": candidate_id,
        "action_id": action.get("action_id"),
        "status": status,
        "ok": isinstance(payload, dict) and payload.get("ok"),
        "reason": reason,
    })


def send_scheduled(accounts: list[AccountPlan], args: argparse.Namespace, log_file: Path) -> None:
    pending = {account.account_id: list(account.actions) for account in accounts if account.actions}
    account_by_id = {account.account_id: account for account in accounts}
    last_account_send = {account.account_id: 0.0 for account in accounts}
    last_proxy_send = {account.proxy_key: 0.0 for account in accounts}
    last_global_send = 0.0
    consecutive_failures = {account.account_id: 0 for account in accounts}

    while any(pending.values()):
        now = time.time()
        runnable: AccountPlan | None = None
        for account in sorted(accounts, key=lambda item: last_account_send[item.account_id]):
            if not pending.get(account.account_id):
                continue
            if account.stopped_reason:
                continue
            if now - last_global_send < args.global_delay_seconds:
                continue
            if now - last_account_send[account.account_id] < args.account_delay_seconds:
                continue
            if now - last_proxy_send[account.proxy_key] < args.proxy_delay_seconds:
                continue
            runnable = account
            break

        if not runnable:
            sleep_for = max(1.0, min(10.0, args.global_delay_seconds))
            time.sleep(sleep_for)
            continue

        action = pending[runnable.account_id].pop(0)
        status, payload = request_json(
            "POST",
            "/phase1/action-queue/run-next",
            {"action_id": action["action_id"]},
            timeout=180,
        )
        data = payload.get("data") if isinstance(payload, dict) else None
        action_status = data.get("status") if isinstance(data, dict) else None
        reason = data.get("reason") if isinstance(data, dict) else None
        now_after = time.time()
        last_account_send[runnable.account_id] = now_after
        last_proxy_send[runnable.proxy_key] = now_after
        last_global_send = now_after

        if action_status == "success":
            runnable.sent += 1
            consecutive_failures[runnable.account_id] = 0
        elif action_status == "skipped":
            runnable.skipped += 1
        elif action_status in {"failed", "blocked"}:
            runnable.failed += 1
            consecutive_failures[runnable.account_id] += 1
        else:
            runnable.failed += 1
            consecutive_failures[runnable.account_id] += 1

        log_event(log_file, {
            "event": "run_action",
            "account_id": runnable.account_id,
            "display_name": runnable.display_name,
            "action_id": action.get("action_id"),
            "candidate_id": (action.get("payload") or {}).get("invite_candidate_id"),
            "target_id": action.get("target_id"),
            "http_status": status,
            "ok": isinstance(payload, dict) and payload.get("ok"),
            "action_status": action_status,
            "reason": reason,
            "sent": runnable.sent,
            "failed": runnable.failed,
            "skipped": runnable.skipped,
            "remaining_for_account": len(pending.get(runnable.account_id, [])),
        })

        if is_quota_or_rate_error(reason):
            runnable.stopped_reason = f"quota_or_rate_error: {reason}"
        elif consecutive_failures[runnable.account_id] >= args.max_consecutive_failures:
            runnable.stopped_reason = f"consecutive_failures: {consecutive_failures[runnable.account_id]}"

        if runnable.stopped_reason:
            remaining = pending.get(runnable.account_id, [])
            for remaining_action in remaining:
                skip_action_candidate(remaining_action, runnable.stopped_reason, log_file)
                runnable.skipped += 1
            pending[runnable.account_id] = []

        sleep_jitter = random.uniform(0, args.global_jitter_seconds)
        if sleep_jitter > 0:
            time.sleep(sleep_jitter)

    for account in accounts:
        log_event(log_file, {
            "event": "account_summary",
            "account_id": account.account_id,
            "display_name": account.display_name,
            "scanned_sources": len(account.scanned_sources),
            "enqueued_actions": len(account.actions),
            "sent": account.sent,
            "failed": account.failed,
            "skipped": account.skipped,
            "stopped_reason": account.stopped_reason,
        })


def load_existing_approved_actions(accounts: list[AccountPlan], campaign_prefix: str, log_file: Path) -> None:
    account_ids = {account.account_id for account in accounts}
    status, payload = request_json("GET", "/phase1/action-queue", timeout=60)
    if status >= 300 or not isinstance(payload, dict) or not payload.get("ok"):
        raise RuntimeError(f"Cannot load action queue: {status} {payload}")

    actions = [
        action for action in payload.get("data", [])
        if action.get("type") == "send_message"
        and action.get("status") == "approved"
        and str(action.get("campaign_id") or "").startswith(campaign_prefix)
        and action.get("account_id") in account_ids
    ]
    actions.sort(key=lambda item: str(item.get("created_at") or ""))
    account_by_id = {account.account_id: account for account in accounts}
    for action in actions:
        account_by_id[action["account_id"]].actions.append(action)

    log_event(log_file, {
        "event": "load_existing_approved_actions",
        "campaign_prefix": campaign_prefix,
        "total": len(actions),
        "by_account": {
            account.account_id: len(account.actions)
            for account in accounts
            if account.actions
        },
    })


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run a source-account-safe Zalo invite batch.")
    parser.add_argument("--campaign-prefix", default="safe_invite_2026_06_08")
    parser.add_argument("--account-ids", default="", help="Comma-separated account IDs. Defaults to all active accounts.")
    parser.add_argument("--per-account-limit", type=int, default=15)
    parser.add_argument("--sources-per-account", type=int, default=5)
    parser.add_argument("--per-source-limit", type=int, default=3)
    parser.add_argument("--max-scan-attempts", type=int, default=10)
    parser.add_argument("--max-members-per-source", type=int, default=25)
    parser.add_argument("--scan-delay-seconds", type=float, default=3.0)
    parser.add_argument("--account-delay-seconds", type=float, default=90.0)
    parser.add_argument("--account-jitter-seconds", type=float, default=25.0)
    parser.add_argument("--proxy-delay-seconds", type=float, default=35.0)
    parser.add_argument("--global-delay-seconds", type=float, default=12.0)
    parser.add_argument("--global-jitter-seconds", type=float, default=3.0)
    parser.add_argument("--max-consecutive-failures", type=int, default=2)
    parser.add_argument("--prepare-only", action="store_true", help="Scan/import/generate/enqueue but do not send.")
    parser.add_argument("--send-existing-approved", action="store_true", help="Send currently approved send_message actions for the campaign prefix.")
    parser.add_argument("--dry-plan", action="store_true", help="Only print selected account and pool sizes.")
    parser.add_argument("--skip-attempted-log", default="", help="Comma-separated JSONL logs whose scan_source rows should be skipped.")
    parser.add_argument("--log-file", default="")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    account_ids = [item.strip() for item in args.account_ids.split(",") if item.strip()]
    log_file = Path(args.log_file) if args.log_file else MASTER_DIR / f"{args.campaign_prefix}.jsonl"
    log_file.parent.mkdir(parents=True, exist_ok=True)
    if log_file.exists() and not args.dry_plan:
        log_file.unlink()

    accounts_raw = load_active_accounts(account_ids)
    accounts = [
        AccountPlan(
            account_id=str(account["accountId"]),
            display_name=str(account.get("displayName") or account["accountId"]),
            proxy_key=account_proxy_key(account),
        )
        for account in accounts_raw
    ]
    target_by_key = {row["target_key"]: row for row in read_csv(TARGET_GROUPS_CSV) if row.get("target_key")}
    mappings = eligible_mappings()
    skip_log_paths = [item.strip() for item in args.skip_attempted_log.split(",") if item.strip()]
    attempted_source_keys = load_attempted_source_keys(skip_log_paths)
    if attempted_source_keys:
        mappings = [row for row in mappings if source_key(row) not in attempted_source_keys]

    if args.dry_plan:
        print(json.dumps({
            "active_accounts": [{"account_id": item.account_id, "display_name": item.display_name, "proxy_key": item.proxy_key} for item in accounts],
            "eligible_mappings": len(mappings),
            "target_groups": len(target_by_key),
            "per_account_limit": args.per_account_limit,
            "sources_per_account": args.sources_per_account,
            "per_source_limit": args.per_source_limit,
        }, ensure_ascii=False, indent=2))
        return 0

    if not accounts:
        raise RuntimeError("No active accounts available")
    if not mappings:
        raise RuntimeError("No eligible READY_REVIEW mappings available")

    if args.send_existing_approved:
        log_event(log_file, {
            "event": "send_existing_start",
            "campaign_prefix": args.campaign_prefix,
            "accounts": [{"account_id": item.account_id, "display_name": item.display_name, "proxy_key": item.proxy_key} for item in accounts],
        })
        load_existing_approved_actions(accounts, args.campaign_prefix, log_file)
        send_scheduled(accounts, args, log_file)
        status, stats = request_json("GET", "/phase1/action-queue/stats", timeout=30)
        log_event(log_file, {
            "event": "batch_done",
            "status": status,
            "stats": stats.get("data") if isinstance(stats, dict) else stats,
        })
        return 0

    log_event(log_file, {
        "event": "batch_start",
        "campaign_prefix": args.campaign_prefix,
        "accounts": [{"account_id": item.account_id, "display_name": item.display_name, "proxy_key": item.proxy_key} for item in accounts],
        "eligible_mappings": len(mappings),
        "per_account_limit": args.per_account_limit,
        "sources_per_account": args.sources_per_account,
        "per_source_limit": args.per_source_limit,
    })

    used_source_keys: set[str] = set()
    selected_target_keys = {row["matched_target_key"] for row in mappings[: min(len(mappings), 120)] if row.get("matched_target_key")}
    import_targets(target_by_key, selected_target_keys, log_file)

    for account in accounts:
        prepare_account_plan(account, mappings, used_source_keys, target_by_key, args, log_file)

    for account in accounts:
        generate_approve_enqueue(account, args, log_file)

    if not args.prepare_only:
        send_scheduled(accounts, args, log_file)

    status, stats = request_json("GET", "/phase1/action-queue/stats", timeout=30)
    log_event(log_file, {
        "event": "batch_done",
        "status": status,
        "stats": stats.get("data") if isinstance(stats, dict) else stats,
    })
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except KeyboardInterrupt:
        raise
    except Exception as error:
        print(json.dumps({"event": "fatal", "error": str(error)}, ensure_ascii=False), file=sys.stderr)
        raise SystemExit(1)
