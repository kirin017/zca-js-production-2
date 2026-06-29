#!/usr/bin/env python3
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import math
import re
import sqlite3
import sys
import unicodedata
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import date, datetime
from pathlib import Path
from typing import Any


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_STORE = ROOT / "server" / "data" / "store.sqlite"
DEFAULT_BASE_URL = "http://localhost:3324"
DEFAULT_OUT_DIR = ROOT / "outputs" / f"zalo-community-intelligence-{date.today().isoformat()}"

CATEGORY_HEALTH = "health"
CATEGORY_MOM_BABY = "mom_baby"
CATEGORY_OFFICE = "office"
CATEGORY_BUSINESS = "business"
CATEGORY_LOCAL = "local_community"
CATEGORY_OTHER = "other"

FUNNEL_DEAL = "deal"
FUNNEL_HEALTHY = "healthy"
FUNNEL_WEIGHT = "weight_loss"
FUNNEL_MEMBERSHIP = "membership"
FUNNEL_CTV = "ctv"
FUNNEL_LEADER = "leader"
FUNNEL_ALLIANCE = "alliance"
FUNNEL_POS = "point_sale"
FUNNEL_NOT_MAPPED = "not_mapped"


KEYWORDS: dict[str, list[str]] = {
    CATEGORY_HEALTH: [
        "giam can",
        "eat clean",
        "healthy",
        "detox",
        "yoga",
        "thien",
        "duong sinh",
        "tieu duong",
        "huyet ap",
        "sua hat",
        "an lanh",
        "song khoe",
        "dinh duong",
        "keto",
        "low carb",
        "giu dang",
        "eo thon",
        "fitness",
        "gym",
        "nhe bung",
        "dam san",
        "an gon",
        "ban mai",
        "got lanh",
        "thuc duong",
    ],
    CATEGORY_MOM_BABY: [
        "me bim",
        "me va be",
        "bau",
        "sau sinh",
        "nuoi con",
        "an dam",
        "sua me",
        "sua bot",
        "mam non",
        "phu huynh",
        "truong",
        "be",
        "con yeu",
        "kids",
        "baby",
    ],
    CATEGORY_OFFICE: [
        "van phong",
        "cong so",
        "hr",
        "nhan su",
        "ceo",
        "ke toan",
        "freelancer",
        "freelance",
        "doanh nhan",
        "office",
        "cong ty",
        "nhan vien",
    ],
    CATEGORY_BUSINESS: [
        "ban hang",
        "kinh doanh",
        "khoi nghiep",
        "marketing",
        "affiliate",
        "mmo",
        "ctv",
        "sale",
        "sales",
        "chu shop",
        "chu spa",
        "dai ly",
        "si le",
        "online",
        "kiem tien",
        "hoa hong",
        "dropship",
    ],
    CATEGORY_LOCAL: [
        "chung cu",
        "cu dan",
        "toa nha",
        "phuong",
        "quan",
        "khu do thi",
        "kdt",
        "resident",
        "noi khu",
        "lang",
        "xa",
        "ha noi",
        "sai gon",
        "hcm",
        "tp hcm",
        "long bien",
        "ha dong",
        "cau giay",
        "nam tu liem",
        "bac tu liem",
    ],
}

INTENT_KEYWORDS: dict[str, list[str]] = {
    "deal": [
        "deal",
        "gom don",
        "mua chung",
        "san sale",
        "sale",
        "gia goc",
        "gia si",
        "gia tot",
        "si le",
        "order",
        "combo",
        "voucher",
        "khuyen mai",
        "ship",
        "dat hang",
    ],
    "food": [
        "bep",
        "mon ngon",
        "do an",
        "an sang",
        "com",
        "bun",
        "salad",
        "sua hat",
        "thuc pham",
        "hai san",
        "hoa qua",
        "trai cay",
        "rau cu",
        "an sach",
        "uong sach",
        "dam san",
        "an gon",
        "healthy",
        "eat clean",
    ],
    "membership": ["membership", "member", "hoi vien", "the", "goi thang", "goi tuan", "thanh vien"],
    "weight_loss": ["giam can", "detox", "eo thon", "giu dang", "nhe bung", "mo bung", "keto", "low carb"],
    "pos": [
        "diem ban",
        "chu shop",
        "spa",
        "gym",
        "cafe",
        "quan ca phe",
        "phong tap",
        "nha hang",
        "tiem",
        "shop",
        "dai ly",
        "ky gui",
    ],
    "leader": ["leader", "admin", "cong dong", "hoi", "nhom", "clb", "cau lac bo", "truong nhom"],
    "spam_risk": [
        "crypto",
        "forex",
        "casino",
        "ca do",
        "tai xiu",
        "xxx",
        "18+",
        "cho vay",
        "tin dung den",
    ],
}

CANONICAL_CLUSTER_TO_FUNNEL = {
    "GR SAN SALE": FUNNEL_DEAL,
    "GR KIEM TIEN": FUNNEL_CTV,
    "GR AN LANH - SONG KHOE": FUNNEL_HEALTHY,
    "GR LIEN MINH / DIEM BAN / CHU SHOP": FUNNEL_POS,
}

INTERNAL_GROUP_PATTERNS = ["cdtet"]


@dataclass
class GroupProfile:
    group_id: str
    group_name: str
    group_link: str
    member_count: int
    scanned_members: int
    unique_members: int
    gender_male: int
    gender_female: int
    gender_unknown: int
    overlap_members: int
    primary_category: str
    secondary_categories: list[str]
    intent_tags: list[str]
    persona: str
    health_score: int
    business_score: int
    influence_score: int
    conversion_probability: int
    referral_probability: int
    point_sale_potential: int
    byt_priority: int
    recommended_funnel: str
    reason: str
    risk_notes: str
    confidence_score: int


def now_iso() -> str:
    return datetime.now().replace(microsecond=0).isoformat()


def read_json(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def read_store_data(path: Path) -> dict[str, Any]:
    if path.suffix.lower() != ".sqlite":
        return read_json(path)

    if not path.exists():
        raise FileNotFoundError(f"SQLite store not found: {path}")

    with sqlite3.connect(path) as connection:
        rows = connection.execute(
            "SELECT collection, value_json FROM store_collections ORDER BY collection",
        ).fetchall()

    if not rows:
        raise RuntimeError(f"SQLite store has no store_collections rows: {path}")

    return {str(collection): json.loads(value_json) for collection, value_json in rows}


def write_json(path: Path, value: Any) -> None:
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def write_csv(path: Path, rows: list[dict[str, Any]], fieldnames: list[str]) -> None:
    with path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        for row in rows:
            writer.writerow({key: row.get(key, "") for key in fieldnames})


def sanitize_gender_result(result: dict[str, Any]) -> dict[str, Any]:
    sanitized = {key: value for key, value in result.items() if key not in {"failed", "uids"}}
    failures = result.get("failed")
    if isinstance(failures, list):
        error_counts: Counter[str] = Counter()
        failed_uid_count = 0
        for item in failures:
            if not isinstance(item, dict):
                continue
            error_counts[str(item.get("error") or "unknown_error")] += 1
            uids = item.get("uids")
            if isinstance(uids, list):
                failed_uid_count += len(uids)
        sanitized["failed_batches"] = len(failures)
        sanitized["failed_uid_count"] = failed_uid_count
        sanitized["failed_error_counts"] = dict(error_counts)
    return sanitized


def strip_accents(value: str) -> str:
    value = value.replace("\u0111", "d").replace("\u0110", "D")
    normalized = unicodedata.normalize("NFD", value)
    return "".join(ch for ch in normalized if unicodedata.category(ch) != "Mn")


def normalize_text(value: Any) -> str:
    text = "" if value is None else str(value)
    text = strip_accents(text).lower()
    text = re.sub(r"[^a-z0-9+\s/-]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def keyword_matches(text: str, keyword: str) -> bool:
    if len(keyword) <= 3 and re.fullmatch(r"[a-z0-9]+", keyword):
        return re.search(rf"\b{re.escape(keyword)}\b", text) is not None
    return keyword in text


def text_score(text: str, keywords: list[str], weight: int = 14, cap: int = 100) -> int:
    hits = sum(1 for keyword in keywords if keyword_matches(text, keyword))
    return min(cap, hits * weight)


def hit_keywords(text: str, keywords: list[str]) -> list[str]:
    return [keyword for keyword in keywords if keyword_matches(text, keyword)]


def is_internal_group_text(*values: Any) -> bool:
    text = normalize_text(" ".join(str(value or "") for value in values))
    return any(pattern in text for pattern in INTERNAL_GROUP_PATTERNS)


def clamp_score(value: float) -> int:
    return max(0, min(100, int(round(value))))


def scaled_count(value: int, pivot: int, cap: int = 100) -> int:
    if value <= 0:
        return 0
    return clamp_score(math.log1p(value) / math.log1p(pivot) * cap)


def safe_int(value: Any, default: int = 0) -> int:
    try:
        if value is None or value == "":
            return default
        return int(float(value))
    except (TypeError, ValueError):
        return default


def stable_member_key(uid: str, salt: str) -> str:
    return hashlib.sha256(f"{salt}:{uid}".encode("utf-8")).hexdigest()[:16]


def request_json(method: str, url: str, body: dict[str, Any] | None = None, timeout: int = 300) -> tuple[int, Any]:
    data = None
    headers: dict[str, str] = {}
    if body is not None:
        data = json.dumps(body, ensure_ascii=False).encode("utf-8")
        headers["content-type"] = "application/json; charset=utf-8"
    request = urllib.request.Request(url, data=data, headers=headers, method=method)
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


def select_active_account(base_url: str, preferred: str | None) -> str:
    if preferred:
        return preferred
    status, payload = request_json("GET", f"{base_url}/accounts", timeout=30)
    if status >= 300 or not isinstance(payload, dict) or not payload.get("ok"):
        raise RuntimeError(f"Cannot read accounts from ZCA: {status} {payload}")
    for account in payload.get("data", []):
        if account.get("active") and account.get("accountId"):
            return str(account["accountId"])
    raise RuntimeError("No active ZCA account found for gender enrichment")


def enrich_gender(
    *,
    base_url: str,
    store_path: Path,
    account_id: str | None,
    limit: int,
    batch_size: int,
    dry_run: bool,
) -> dict[str, Any]:
    data = read_store_data(store_path)
    members = data.get("groupMembers", [])
    unknown_uids: list[str] = []
    seen: set[str] = set()
    for member in members:
        uid = str(member.get("zalo_uid") or "").strip()
        if not uid or uid in seen:
            continue
        seen.add(uid)
        if member.get("gender") not in ("male", "female"):
            unknown_uids.append(uid)

    selected = unknown_uids[:limit] if limit > 0 else unknown_uids
    if not selected:
        return {
            "mode": "skipped",
            "reason": "no_unknown_gender_uids",
            "unknown_before": 0,
            "selected": 0,
        }

    selected_account = select_active_account(base_url, account_id)
    body = {
        "account_id": selected_account,
        "uids": selected,
        "limit": len(selected),
        "batch_size": batch_size,
        "dry_run": dry_run,
    }
    status, payload = request_json("POST", f"{base_url}/phase1/group-members/enrich-gender", body, timeout=600)
    if status >= 300 or not isinstance(payload, dict) or not payload.get("ok"):
        raise RuntimeError(f"Gender enrichment failed: {status} {payload}")
    return payload.get("data", {})


def build_group_index(data: dict[str, Any], *, include_internal: bool) -> dict[str, dict[str, Any]]:
    groups: dict[str, dict[str, Any]] = {}
    for candidate in data.get("groupCandidates", []):
        group_id = str(candidate.get("group_id") or candidate.get("group_link") or "").strip()
        if not group_id:
            continue
        if not include_internal and is_internal_group_text(candidate.get("name"), candidate.get("group_link")):
            continue
        groups[group_id] = {
            "group_id": group_id,
            "group_link": candidate.get("group_link", ""),
            "group_name": candidate.get("name") or candidate.get("group_link") or group_id,
            "member_count": safe_int(candidate.get("member_count")),
            "candidate": candidate,
            "source": {},
        }

    for source in data.get("inviteSourceGroups", []):
        group_id = str(source.get("source_group_id") or "").strip()
        if not group_id:
            continue
        if not include_internal and is_internal_group_text(
            source.get("source_group_name"),
            source.get("source_link"),
            source.get("classification"),
        ):
            groups.pop(group_id, None)
            continue
        existing = groups.setdefault(
            group_id,
            {
                "group_id": group_id,
                "group_link": source.get("source_link", ""),
                "group_name": source.get("source_group_name") or group_id,
                "member_count": safe_int(source.get("member_count")),
                "candidate": {},
                "source": {},
            },
        )
        existing["source"] = source
        existing["group_name"] = source.get("source_group_name") or existing.get("group_name") or group_id
        existing["group_link"] = source.get("source_link") or existing.get("group_link") or ""
        existing["member_count"] = safe_int(source.get("member_count"), existing.get("member_count", 0))
    return groups


def category_scores(text: str) -> dict[str, int]:
    return {category: text_score(text, words) for category, words in KEYWORDS.items()}


def choose_primary_category(scores: dict[str, int], intent_scores: dict[str, int]) -> tuple[str, list[str]]:
    ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)
    primary = ranked[0][0] if ranked and ranked[0][1] > 0 else CATEGORY_OTHER
    secondary = [category for category, score in ranked[1:] if score >= 20]
    if primary == CATEGORY_OTHER and intent_scores.get("deal", 0) > 0:
        secondary.append("deal_consumption")
    return primary, secondary[:3]


def canonical_cluster(source: dict[str, Any]) -> str:
    return normalize_text(source.get("canonical_cluster", "")).upper()


def has_direct_byt_fit(primary: str, category_score_map: dict[str, int], intent_scores: dict[str, int]) -> bool:
    if primary in {CATEGORY_HEALTH, CATEGORY_MOM_BABY}:
        return True
    if intent_scores["food"] >= 14 or intent_scores["weight_loss"] >= 14:
        return True
    if intent_scores["deal"] >= 14 and (intent_scores["food"] >= 14 or primary in {CATEGORY_LOCAL, CATEGORY_OFFICE}):
        return True
    if intent_scores["membership"] >= 14 and primary in {CATEGORY_HEALTH, CATEGORY_MOM_BABY, CATEGORY_OFFICE}:
        return True
    if intent_scores["pos"] >= 24 and (
        intent_scores["food"] >= 14 or category_score_map[CATEGORY_LOCAL] >= 14 or primary == CATEGORY_HEALTH
    ):
        return True
    return False


def funnel_from_signals(
    primary: str,
    category_score_map: dict[str, int],
    intent_scores: dict[str, int],
    source: dict[str, Any],
    influence_score: int,
) -> str:
    direct_byt_fit = has_direct_byt_fit(primary, category_score_map, intent_scores)
    source_funnel = CANONICAL_CLUSTER_TO_FUNNEL.get(canonical_cluster(source))
    if source_funnel and direct_byt_fit:
        return source_funnel
    if source_funnel and not direct_byt_fit:
        return FUNNEL_NOT_MAPPED
    if intent_scores["pos"] >= 24 and direct_byt_fit:
        return FUNNEL_POS
    if (primary == CATEGORY_BUSINESS or category_score_map[CATEGORY_BUSINESS] >= 28) and intent_scores["food"] >= 14:
        return FUNNEL_CTV
    if primary == CATEGORY_LOCAL and influence_score >= 55 and (intent_scores["food"] >= 14 or intent_scores["deal"] >= 14):
        return FUNNEL_LEADER
    if intent_scores["weight_loss"] >= 14:
        return FUNNEL_WEIGHT
    if intent_scores["membership"] >= 14 and direct_byt_fit:
        return FUNNEL_MEMBERSHIP
    if primary == CATEGORY_HEALTH:
        return FUNNEL_HEALTHY
    if intent_scores["deal"] >= 14 and direct_byt_fit:
        return FUNNEL_DEAL
    if primary == CATEGORY_MOM_BABY:
        return FUNNEL_MEMBERSHIP
    if primary == CATEGORY_OFFICE and (intent_scores["food"] >= 14 or intent_scores["deal"] >= 14):
        return FUNNEL_MEMBERSHIP
    return FUNNEL_DEAL if intent_scores["food"] >= 14 else FUNNEL_NOT_MAPPED


def persona_summary(primary: str, intent_tags: list[str], female_share: float | None) -> str:
    gender_hint = ""
    if female_share is not None:
        if female_share >= 0.65:
            gender_hint = "female-skewed "
        elif female_share <= 0.35:
            gender_hint = "male-skewed "
        else:
            gender_hint = "mixed-gender "

    if primary == CATEGORY_HEALTH:
        return f"{gender_hint}health/healthy-lifestyle audience interested in routines, food, weight or wellness."
    if primary == CATEGORY_MOM_BABY:
        return f"{gender_hint}family and parent audience, likely focused on convenience, child care and repeat needs."
    if primary == CATEGORY_OFFICE:
        return f"{gender_hint}office/professional audience, suitable for breakfast, group buy and membership routines."
    if primary == CATEGORY_BUSINESS:
        return f"{gender_hint}seller/business audience, suitable for CTV, affiliate, sale kit or partner offers."
    if primary == CATEGORY_LOCAL:
        return f"{gender_hint}local community audience, suitable for group buy, local leader and pickup-point tests."
    if "deal" in intent_tags or "food" in intent_tags:
        return f"{gender_hint}food/deal audience with trial-purchase potential."
    return f"{gender_hint}low-signal audience; keep for watchlist unless network overlap is strong."


def reason_for_funnel(funnel: str, primary: str, tags: list[str]) -> str:
    tag_text = ", ".join(tags[:4]) if tags else "low explicit intent"
    if funnel == FUNNEL_DEAL:
        return f"Deal/trial path fits current signals: {tag_text}."
    if funnel == FUNNEL_HEALTHY:
        return f"Healthy nurture path fits health and food signals: {tag_text}."
    if funnel == FUNNEL_WEIGHT:
        return f"Weight-loss/challenge path fits pain-driven wellness signals: {tag_text}; use safe claims."
    if funnel == FUNNEL_MEMBERSHIP:
        return f"Membership path fits repeat-routine audience: {primary}, {tag_text}."
    if funnel == FUNNEL_CTV:
        return f"CTV path fits business/seller signals: {tag_text}; avoid income promises."
    if funnel == FUNNEL_LEADER:
        return f"Leader path fits local/community influence signals: {tag_text}."
    if funnel == FUNNEL_POS:
        return f"Point-sale path fits shop/local/B2B2C signals: {tag_text}."
    if funnel == FUNNEL_ALLIANCE:
        return f"Alliance path fits partner/business signals: {tag_text}."
    if funnel == FUNNEL_NOT_MAPPED:
        return f"Not mapped: source lacks direct BYT food, healthy, family, local deal or point-sale signal ({tag_text})."
    return f"Fallback funnel from category {primary}: {tag_text}."


def build_group_profiles(data: dict[str, Any], *, include_internal: bool) -> tuple[list[GroupProfile], dict[str, GroupProfile]]:
    group_index = build_group_index(data, include_internal=include_internal)
    members_by_group: dict[str, list[dict[str, Any]]] = defaultdict(list)
    uid_groups: dict[str, set[str]] = defaultdict(set)

    for member in data.get("groupMembers", []):
        group_id = str(member.get("group_id") or "").strip()
        uid = str(member.get("zalo_uid") or "").strip()
        if not group_id or not uid:
            continue
        if group_id not in group_index:
            continue
        members_by_group[group_id].append(member)
        uid_groups[uid].add(group_id)

    profiles: list[GroupProfile] = []
    for group_id, group in group_index.items():
        group_name = str(group.get("group_name") or group_id)
        source = group.get("source") or {}
        candidate = group.get("candidate") or {}
        category_text = normalize_text(
            " ".join(
                str(value or "")
                for value in [
                    group_name,
                    group.get("group_link"),
                    source.get("classification"),
                    source.get("priority"),
                    candidate.get("recommended_action"),
                    " ".join(candidate.get("keywords", []) if isinstance(candidate.get("keywords"), list) else []),
                    " ".join(source.get("matched_keywords", []) if isinstance(source.get("matched_keywords"), list) else []),
                ]
            )
        )
        cat_scores = category_scores(category_text)
        intent_scores = {name: text_score(category_text, words) for name, words in INTENT_KEYWORDS.items()}
        primary, secondary = choose_primary_category(cat_scores, intent_scores)
        intent_tags = [name for name, score in intent_scores.items() if score >= 14 and name != "spam_risk"]

        members = members_by_group.get(group_id, [])
        unique_uids = {str(member.get("zalo_uid")) for member in members if member.get("zalo_uid")}
        gender_counts = Counter(member.get("gender") or "unknown" for member in members)
        known_gender = gender_counts["male"] + gender_counts["female"]
        female_share = gender_counts["female"] / known_gender if known_gender else None
        overlap_members = sum(1 for uid in unique_uids if len(uid_groups.get(uid, set())) > 1)

        member_count = safe_int(group.get("member_count")) or len(unique_uids)
        scanned_members = len(members)
        source_conversion = safe_int(source.get("conversion_score"))
        spam_risk = intent_scores["spam_risk"]

        health_score = clamp_score(cat_scores[CATEGORY_HEALTH] * 0.70 + intent_scores["food"] * 0.20 + intent_scores["weight_loss"] * 0.25 - spam_risk * 0.40)
        business_score = clamp_score(cat_scores[CATEGORY_BUSINESS] * 0.75 + intent_scores["pos"] * 0.25 + intent_scores["leader"] * 0.15 - spam_risk * 0.30)
        influence_score = clamp_score(
            scaled_count(member_count, 1200) * 0.25
            + scaled_count(overlap_members, 80) * 0.35
            + cat_scores[CATEGORY_LOCAL] * 0.20
            + intent_scores["leader"] * 0.20
        )
        conversion_probability = clamp_score(
            health_score * 0.32
            + intent_scores["deal"] * 0.18
            + intent_scores["food"] * 0.16
            + cat_scores[CATEGORY_MOM_BABY] * 0.10
            + cat_scores[CATEGORY_OFFICE] * 0.10
            + source_conversion * 0.10
            - spam_risk * 0.35
        )
        referral_probability = clamp_score(
            influence_score * 0.35
            + cat_scores[CATEGORY_MOM_BABY] * 0.18
            + cat_scores[CATEGORY_LOCAL] * 0.20
            + cat_scores[CATEGORY_OFFICE] * 0.10
            + scaled_count(overlap_members, 60) * 0.17
            - spam_risk * 0.25
        )
        point_sale_potential = clamp_score(
            business_score * 0.25
            + cat_scores[CATEGORY_LOCAL] * 0.20
            + intent_scores["pos"] * 0.35
            + influence_score * 0.20
            - spam_risk * 0.20
        )
        byt_priority = clamp_score(
            conversion_probability * 0.30
            + health_score * 0.25
            + referral_probability * 0.20
            + influence_score * 0.15
            + business_score * 0.10
        )
        funnel = funnel_from_signals(primary, cat_scores, intent_scores, source, influence_score)
        if funnel == FUNNEL_NOT_MAPPED:
            conversion_probability = min(conversion_probability, 5)
            referral_probability = min(referral_probability, 10)
            point_sale_potential = min(point_sale_potential, 5)
            byt_priority = min(byt_priority, 5)
        confidence = clamp_score(
            min(70, sum(1 for score in cat_scores.values() if score > 0) * 14 + len(intent_tags) * 8)
            + (15 if source else 0)
            + (15 if scanned_members else 0)
        )
        risk_notes = []
        if spam_risk:
            risk_notes.append("spam_or_sensitive_commercial_keywords")
        if intent_scores["weight_loss"]:
            risk_notes.append("health_claim_review_required")
        if business_score >= 50:
            risk_notes.append("income_claim_review_required")

        profile = GroupProfile(
            group_id=group_id,
            group_name=group_name,
            group_link=str(group.get("group_link") or ""),
            member_count=member_count,
            scanned_members=scanned_members,
            unique_members=len(unique_uids),
            gender_male=gender_counts["male"],
            gender_female=gender_counts["female"],
            gender_unknown=scanned_members - gender_counts["male"] - gender_counts["female"],
            overlap_members=overlap_members,
            primary_category=primary,
            secondary_categories=secondary,
            intent_tags=intent_tags,
            persona=persona_summary(primary, intent_tags, female_share),
            health_score=health_score,
            business_score=business_score,
            influence_score=influence_score,
            conversion_probability=conversion_probability,
            referral_probability=referral_probability,
            point_sale_potential=point_sale_potential,
            byt_priority=byt_priority,
            recommended_funnel=funnel,
            reason=reason_for_funnel(funnel, primary, intent_tags),
            risk_notes="|".join(risk_notes),
            confidence_score=confidence,
        )
        profiles.append(profile)

    profiles.sort(key=lambda item: (item.byt_priority, item.confidence_score, item.member_count), reverse=True)
    return profiles, {profile.group_id: profile for profile in profiles}


def group_profile_to_row(profile: GroupProfile) -> dict[str, Any]:
    return {
        "group_id": profile.group_id,
        "group_name": profile.group_name,
        "group_link": profile.group_link,
        "category": profile.primary_category,
        "secondary_categories": "|".join(profile.secondary_categories),
        "persona": profile.persona,
        "member_count": profile.member_count,
        "scanned_members": profile.scanned_members,
        "unique_members": profile.unique_members,
        "gender_male": profile.gender_male,
        "gender_female": profile.gender_female,
        "gender_unknown": profile.gender_unknown,
        "overlap_members": profile.overlap_members,
        "intent_tags": "|".join(profile.intent_tags),
        "health_score": profile.health_score,
        "business_score": profile.business_score,
        "influence_score": profile.influence_score,
        "conversion_probability": profile.conversion_probability,
        "referral_probability": profile.referral_probability,
        "point_sale_potential": profile.point_sale_potential,
        "byt_priority": profile.byt_priority,
        "recommended_funnel": profile.recommended_funnel,
        "reason": profile.reason,
        "risk_notes": profile.risk_notes,
        "confidence_score": profile.confidence_score,
    }


def build_member_rows(
    data: dict[str, Any],
    group_profiles: dict[str, GroupProfile],
    *,
    hash_salt: str,
    include_raw_member_fields: bool,
) -> list[dict[str, Any]]:
    uid_to_members: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for member in data.get("groupMembers", []):
        uid = str(member.get("zalo_uid") or "").strip()
        if uid:
            uid_to_members[uid].append(member)

    rows: list[dict[str, Any]] = []
    for uid, memberships in uid_to_members.items():
        group_ids = {
            str(member.get("group_id"))
            for member in memberships
            if member.get("group_id") and str(member.get("group_id")) in group_profiles
        }
        if not group_ids:
            continue
        categories = Counter()
        funnels = Counter()
        tags = Counter()
        score_sum = 0
        group_names: list[str] = []
        for group_id in group_ids:
            profile = group_profiles.get(group_id)
            if not profile:
                continue
            categories[profile.primary_category] += 1
            funnels[profile.recommended_funnel] += 1
            for tag in profile.intent_tags:
                tags[tag] += 1
            score_sum += profile.byt_priority
            group_names.append(profile.group_name)

        diversity = len([category for category in categories if category != CATEGORY_OTHER])
        group_count = len(group_ids)
        network_score = clamp_score(
            scaled_count(group_count, 8) * 0.35
            + diversity * 12
            + categories[CATEGORY_LOCAL] * 10
            + categories[CATEGORY_BUSINESS] * 9
            + categories[CATEGORY_HEALTH] * 6
            + (score_sum / max(1, group_count)) * 0.25
        )

        if group_count >= 5 and diversity >= 3:
            role = "micro_kol_or_cross_cluster_connector"
            journey = "review-first: invite to value resource, then leader/CTV fit check"
        elif categories[CATEGORY_LOCAL] >= 2 and group_count >= 3:
            role = "local_community_connector"
            journey = "local group-buy pilot -> leader journey -> pickup/point-sale check"
        elif funnels[FUNNEL_CTV] >= 2:
            role = "ctv_or_business_candidate"
            journey = "send CTV starter kit after opt-in; no income promise"
        elif categories[CATEGORY_HEALTH] >= 2 or funnels[FUNNEL_HEALTHY] >= 2:
            role = "healthy_interest_connector"
            journey = "healthy checklist/menu -> challenge -> membership"
        elif tags["deal"] >= 2 or funnels[FUNNEL_DEAL] >= 2:
            role = "deal_spreader"
            journey = "deal opt-in -> group-buy -> membership upsell after trial"
        elif funnels[FUNNEL_NOT_MAPPED] >= group_count:
            role = "watchlist_not_mapped"
            journey = "do not invite until a direct BYT food/healthy/deal signal appears"
        else:
            role = "audience_member"
            journey = "silent nurture or low-touch value offer only"

        gender = next((member.get("gender") for member in memberships if member.get("gender") in ("male", "female")), "unknown")
        salutation = "anh" if gender == "male" else "chi" if gender == "female" else "ban"
        main_interests = [item for item, _ in categories.most_common(4)]
        if not main_interests:
            main_interests = [CATEGORY_OTHER]

        row: dict[str, Any] = {
            "member_key": stable_member_key(uid, hash_salt),
            "number_of_groups": group_count,
            "main_interests": "|".join(main_interests),
            "top_funnels": "|".join(item for item, _ in funnels.most_common(3)),
            "gender_code": gender,
            "salutation": salutation,
            "network_role_score": network_score,
            "potential_role": role,
            "recommended_journey": journey,
            "do_not_contact_reason": "",
            "sample_group_names": " | ".join(group_names[:5]),
        }
        if include_raw_member_fields:
            names = [str(member.get("name") or "").strip() for member in memberships if member.get("name")]
            row["zalo_uid"] = uid
            row["member_name"] = names[0] if names else ""
        rows.append(row)

    rows.sort(key=lambda item: (safe_int(item["network_role_score"]), safe_int(item["number_of_groups"])), reverse=True)
    return rows


def top_rows(rows: list[dict[str, Any]], predicate, limit: int = 20) -> list[dict[str, Any]]:
    return [row for row in rows if predicate(row)][:limit]


def write_dashboard_markdown(out_dir: Path, summary: dict[str, Any], dashboard: dict[str, list[dict[str, Any]]]) -> None:
    lines = [
        "# Zalo Community Intelligence Report",
        "",
        f"Generated at: {summary['generated_at']}",
        "",
        "## Summary",
        "",
        f"- Groups scored: {summary['groups_scored']}",
        f"- Members scored: {summary['members_scored']}",
        f"- Unique scanned members: {summary['unique_members']}",
        f"- Gender known: {summary['gender_known']} / {summary['member_rows']}",
        f"- Gender enrichment: {summary.get('gender_enrichment', {}).get('mode', 'not_run')}",
        "",
        "## Files",
        "",
        "- `group_intelligence.csv`",
        "- `member_intelligence.csv`",
        "- `dashboard_insight.json`",
        "- `summary.json`",
        "",
    ]

    for section, rows in dashboard.items():
        lines.extend([f"## {section}", ""])
        for index, row in enumerate(rows[:20], start=1):
            label = row.get("group_name") or row.get("member_key")
            score = row.get("byt_priority") or row.get("network_role_score")
            funnel = row.get("recommended_funnel") or row.get("potential_role")
            lines.append(f"{index}. {label} - score {score} - {funnel}")
        lines.append("")

    (out_dir / "dashboard.md").write_text("\n".join(lines), encoding="utf-8")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Build BYT Zalo group/member intelligence from Phase 1 store data.")
    parser.add_argument("--store", default=str(DEFAULT_STORE), help="Path to server/data/store.sqlite; legacy JSON is still accepted")
    parser.add_argument("--out-dir", default=str(DEFAULT_OUT_DIR), help="Output directory")
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL, help="ZCA server base URL")
    parser.add_argument("--enrich-gender", action="store_true", help="Call ZCA read-only gender enrichment before scoring")
    parser.add_argument("--gender-dry-run", action="store_true", help="Preview gender enrichment selection without fetching profiles")
    parser.add_argument("--account-id", help="ZCA account id to use for gender enrichment")
    parser.add_argument("--gender-limit", type=int, default=0, help="Max unknown-gender UIDs to enrich; 0 means all")
    parser.add_argument("--gender-batch-size", type=int, default=50, help="getUserInfo batch size")
    parser.add_argument("--hash-salt", default="byt-zalo-community-intelligence", help="Salt for member_key hashing")
    parser.add_argument("--include-internal-groups", action="store_true", help="Include internal/CDTET groups in outputs")
    parser.add_argument(
        "--include-raw-member-fields",
        action="store_true",
        help="Include raw zalo_uid and member_name in member_intelligence.csv. Default is pseudonymized.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    store_path = Path(args.store)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    gender_result: dict[str, Any] = {"mode": "not_run"}
    if args.enrich_gender:
        gender_result = enrich_gender(
            base_url=args.base_url.rstrip("/"),
            store_path=store_path,
            account_id=args.account_id,
            limit=args.gender_limit,
            batch_size=args.gender_batch_size,
            dry_run=args.gender_dry_run,
        )

    data = read_store_data(store_path)
    group_profiles, profile_by_id = build_group_profiles(data, include_internal=args.include_internal_groups)
    group_rows = [group_profile_to_row(profile) for profile in group_profiles]
    member_rows = build_member_rows(
        data,
        profile_by_id,
        hash_salt=args.hash_salt,
        include_raw_member_fields=args.include_raw_member_fields,
    )

    group_fields = [
        "group_id",
        "group_name",
        "group_link",
        "category",
        "secondary_categories",
        "persona",
        "member_count",
        "scanned_members",
        "unique_members",
        "gender_male",
        "gender_female",
        "gender_unknown",
        "overlap_members",
        "intent_tags",
        "health_score",
        "business_score",
        "influence_score",
        "conversion_probability",
        "referral_probability",
        "point_sale_potential",
        "byt_priority",
        "recommended_funnel",
        "reason",
        "risk_notes",
        "confidence_score",
    ]
    member_fields = [
        "member_key",
        "number_of_groups",
        "main_interests",
        "top_funnels",
        "gender_code",
        "salutation",
        "network_role_score",
        "potential_role",
        "recommended_journey",
        "do_not_contact_reason",
        "sample_group_names",
    ]
    if args.include_raw_member_fields:
        member_fields = ["zalo_uid", "member_name", *member_fields]

    write_csv(out_dir / "group_intelligence.csv", group_rows, group_fields)
    write_csv(out_dir / "member_intelligence.csv", member_rows, member_fields)

    dashboard = {
        "top_20_groups": top_rows(group_rows, lambda row: True),
        "top_20_health_groups": top_rows(group_rows, lambda row: row["category"] == CATEGORY_HEALTH or safe_int(row["health_score"]) >= 55),
        "top_20_mom_baby_groups": top_rows(group_rows, lambda row: row["category"] == CATEGORY_MOM_BABY),
        "top_20_business_groups": top_rows(group_rows, lambda row: row["category"] == CATEGORY_BUSINESS or safe_int(row["business_score"]) >= 55),
        "top_20_local_groups": top_rows(group_rows, lambda row: row["category"] == CATEGORY_LOCAL),
        "top_20_leader_candidates": member_rows[:20],
    }
    write_json(out_dir / "dashboard_insight.json", dashboard)

    gender_counts = Counter(row.get("gender_code") or "unknown" for row in member_rows)
    sanitized_gender_result = sanitize_gender_result(gender_result)
    summary = {
        "generated_at": now_iso(),
        "store_path": str(store_path),
        "output_dir": str(out_dir),
        "groups_scored": len(group_rows),
        "members_scored": len(member_rows),
        "member_rows": len(data.get("groupMembers", [])),
        "unique_members": len({member.get("zalo_uid") for member in data.get("groupMembers", []) if member.get("zalo_uid")}),
        "gender_known": gender_counts["male"] + gender_counts["female"],
        "gender_counts": dict(gender_counts),
        "top_group": group_rows[0] if group_rows else None,
        "top_member": member_rows[0] if member_rows else None,
        "gender_enrichment": sanitized_gender_result,
        "privacy_default": "member_intelligence.csv uses member_key hash by default; raw UID/name only when --include-raw-member-fields is used.",
    }
    write_json(out_dir / "summary.json", summary)
    write_dashboard_markdown(out_dir, summary, dashboard)

    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
