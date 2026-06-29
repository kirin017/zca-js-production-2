#!/usr/bin/env python3
"""Create brand-brain Zalo posts and send them to joined target groups."""

from __future__ import annotations

import argparse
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
DEFAULT_JOIN_LOGS = [
    "outputs/zalo-growth-master-2026-06-07/target_join_2026_06_08.jsonl",
    "outputs/zalo-growth-master-2026-06-07/target_join_healthy_2026_06_08.jsonl",
]
DEFAULT_OUTPUT_DIR = "outputs/zalo-growth-master-2026-06-07"


POSTS_BY_TARGET_KEY: dict[str, str] = {
    "tg_3alcs5xdjgfpidywfddf": """Bếp gợi ý một cách lên thực đơn tuần này: đừng bắt đầu bằng “ăn thật hoàn hảo”, hãy bắt đầu bằng 2 bữa dễ giữ nhất.

Ví dụ: chọn trước bữa sáng và bữa xế. Khi hai thời điểm này gọn hơn, cả ngày thường dễ cân bằng hơn.

Tuần này bạn muốn Bếp gợi ý theo hướng nào?
1. Nhanh cho ngày bận
2. Nhẹ nhàng, dễ chuẩn bị
3. Cả nhà cùng dùng được""",
    "tg_ty4g7cjbudnmzq1vjcgw": """Khỏe và đẹp không nhất thiết bắt đầu từ việc thay đổi rất lớn.

Hôm nay mình chỉ cần chọn một điều nhỏ: uống thêm nước, ăn chậm hơn, thêm một bữa xế tử tế hơn, hoặc đi ngủ sớm hơn 15 phút.

Bếp tin những điều dễ duy trì mới là thứ đi cùng mình lâu nhất.

Hôm nay bạn chọn điều nhỏ nào để chăm mình?""",
    "tg_h71ap9gdakdvviislhoi": """Một mẹo nhỏ khi chọn đồ ăn/uống lành hơn: nhìn vào thành phần trước khi nhìn vào lời quảng cáo.

Mình không cần quá căng thẳng. Chỉ cần hỏi 3 câu:
1. Món này có phù hợp nhu cầu hôm nay không?
2. Thành phần có điều gì mình cần lưu ý không?
3. Mình có dễ duy trì lựa chọn này không?

Nếu có nhu cầu ăn uống đặc biệt, mình nên kiểm tra kỹ thành phần và tham khảo chuyên môn nhé.""",
    "tg_p11qlqvoomwnq4tspcd2": """Sữa hạt có thể là một lựa chọn uống sạch hơn cho ngày bận, nhưng điều quan trọng là dùng sao cho vừa với nhịp sống của mình.

Gợi ý nhẹ từ Bếp:
- Dùng vào bữa sáng khi cần một lựa chọn gọn.
- Dùng như bữa xế nếu chiều dễ thèm đồ ngọt.
- Kết hợp với một món ăn phù hợp thay vì bỏ bữa.

Bạn thường thích vị sữa hạt nào nhất?""",
    "tg_8p3nac9ybbgvwqo5pafd": """Nếu đang muốn quản lý cân nặng nhẹ nhàng hơn, mình không cần bắt đầu bằng việc ép bản thân quá mức.

Một bước dễ hơn là nhìn lại “bữa hay bị vội”: bữa sáng, bữa xế hoặc bữa tối muộn. Chỉ cần chọn một bữa để làm lành hơn trong tuần này.

Bếp gợi ý: bắt đầu từ bữa dễ thay đổi nhất, không phải bữa khó nhất.

Bạn muốn cải thiện bữa nào trước?""",
    "tg_v339kzcjctduj2t9ylw4": """Dưỡng nhan đôi khi bắt đầu từ những việc rất đời thường: ăn đủ hơn, uống sạch hơn, ngủ đều hơn và bớt khắt khe với chính mình.

Hôm nay Bếp mời cả nhà check-in một điều nhỏ:
- Một ly uống sạch hơn
- Một bữa xế nhẹ hơn
- Một tối nghỉ sớm hơn

Không cần hoàn hảo, chỉ cần tử tế hơn với bản thân một chút.

Bạn chọn điều nào hôm nay?""",
    "tg_rtb2mnkicjoabanoungk": """Một “giọt lành” hôm nay có thể rất nhỏ: chuẩn bị sẵn một lựa chọn uống sạch hơn, nhắn người thân ăn sáng, hoặc tự nhắc mình ăn chậm lại.

Bếp thích những thói quen nhỏ vì chúng không tạo áp lực, nhưng giúp mình quay lại chăm bản thân mỗi ngày.

Hôm nay bạn muốn gửi một “giọt lành” cho mình hay cho ai đó trong nhà?""",
    "tg_bfqmaxxakfrojbvz8qrz": """Buổi sáng không cần quá cầu kỳ để bắt đầu lành hơn.

Chỉ cần một nhịp nhỏ:
1. Uống nước.
2. Ăn một bữa sáng vừa sức.
3. Chuẩn bị sẵn một lựa chọn tốt hơn cho lúc bận.

Ban mai đẹp nhất là khi mình bắt đầu ngày mới nhẹ nhàng với bản thân.

Sáng nay bạn đã ăn gì rồi?""",
    "tg_jhmj8cea91bdcpdbg8zu": """Bình minh rực rỡ không phải lúc nào cũng là một ngày thật nhiều năng lượng.

Đôi khi chỉ là mình đã chọn chăm bản thân sớm hơn một chút: ăn sáng đúng hơn, uống sạch hơn, hoặc chuẩn bị trước một món lành cho ngày bận.

Bếp gợi ý: chọn một việc nhỏ có thể lặp lại trong 3 ngày tới.

Bạn muốn thử thói quen nhỏ nào?""",
    "tg_zk3xrznm4rox1rrhzhsx": """Với gia đình, một lựa chọn lành hơn nên bắt đầu từ sự rõ ràng và vừa sức.

Bếp gợi ý khi chọn món cho cả nhà:
- Xem thành phần trước.
- Chọn theo nhu cầu từng người.
- Nếu chọn cho trẻ nhỏ, mẹ bầu hoặc người có chế độ ăn đặc biệt, mình nên kiểm tra kỹ và tham khảo chuyên môn khi cần.

Hôm nay nhà mình muốn bắt đầu từ bữa sáng hay bữa xế?""",
}

FORBIDDEN_PHRASES = [
    "giảm cân thần tốc",
    "đốt mỡ",
    "detox",
    "thải độc",
    "chữa bệnh",
    "hết bệnh",
    "ổn định đường huyết",
    "tăng miễn dịch",
    "tăng đề kháng",
    "cam kết hiệu quả",
]


def now_utc() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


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


def append_log(path: Path, event: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(event, ensure_ascii=False, default=str) + "\n")


def normalize_text(value: str | None) -> str:
    import unicodedata

    text = (value or "").lower()
    text = "".join(
        char for char in unicodedata.normalize("NFD", text)
        if unicodedata.category(char) != "Mn"
    )
    return text.replace("đ", "d")


def categorize_group(name: str) -> str:
    text = normalize_text(name)
    if any(keyword in text for keyword in ["suc khoe", "khoe", "thuc don", "sua hat", "duong nhan", "bep yeu thuong"]):
        return "health"
    if any(keyword in text for keyword in ["kiem", "me bim", "khoi nghiep", "dong tien", "aff", "ban hang"]):
        return "earning"
    if any(keyword in text for keyword in ["lien minh", "chu shop", "diem ban", "club tieu dung"]):
        return "alliance"
    return "deal"


def generic_post(name: str) -> str:
    category = categorize_group(name)
    if category == "earning":
        return """Bếp gửi cả nhà một nguyên tắc nhỏ khi giới thiệu sản phẩm healthy: đừng bắt đầu bằng chốt đơn, hãy bắt đầu bằng hỏi nhu cầu.

3 câu hỏi dễ dùng:
1. Người mua cần bữa sáng, bữa xế hay đồ uống?
2. Họ ưu tiên tiện, lành hơn hay tiết kiệm hơn?
3. Có nhu cầu ăn uống đặc biệt cần kiểm tra thành phần không?

Giới thiệu đúng nhu cầu sẽ bền hơn nói quá.

Ai muốn Bếp gửi mẫu nội dung giới thiệu an toàn thì thả “mẫu” nhé."""
    if category == "alliance":
        return """Bếp muốn nhóm này là nơi gom nhu cầu tiêu dùng tử tế hơn: sản phẩm rõ thông tin, dễ dùng và phù hợp đời sống hằng ngày.

Một cách bắt đầu nhẹ:
- Ai là người mua cho gia đình?
- Mọi người đang cần món ăn/uống nào dễ duy trì?
- Khu vực nào tiện nhận hàng hoặc kết nối điểm bán?

Bếp sẽ lắng nghe trước, rồi mới gợi ý cách phù hợp.

Mọi người đang quan tâm nhóm sản phẩm nào nhất?"""
    if category == "health":
        return """Một lựa chọn lành hơn không cần bắt đầu từ thay đổi quá lớn.

Hôm nay mình có thể chọn một việc nhỏ: chuẩn bị bữa sáng gọn hơn, uống sạch hơn, hoặc thêm một bữa xế tử tế hơn cho ngày bận.

Bếp ưu tiên những thói quen dễ duy trì, không tạo áp lực và phù hợp nhu cầu từng người.

Hôm nay bạn muốn bắt đầu từ bữa sáng, bữa xế hay đồ uống?"""
    return """Trước khi gom đơn, mình thử gom nhu cầu trước nhé.

Cả nhà thả giúp Bếp 1 món đang muốn mua chung trong tuần này:
- Đồ uống lành hơn
- Bữa sáng/bữa xế tiện hơn
- Món gia đình dễ dùng
- Sản phẩm tiêu dùng cần giá tốt

Bếp sẽ tổng hợp nhu cầu rồi mới gợi ý nội dung phù hợp, không spam và không gửi link lạ.

Tuần này mọi người muốn gom món gì nhất?"""


def post_for_group(target_key: str, group_name: str) -> str:
    return POSTS_BY_TARGET_KEY.get(target_key) or generic_post(group_name)


def joined_groups(paths: list[Path]) -> list[dict[str, Any]]:
    groups: list[dict[str, Any]] = []
    seen: set[str] = set()
    for path in paths:
        if not path.exists():
            continue
        for line in path.read_text(encoding="utf-8").splitlines():
            if not line.strip():
                continue
            event = json.loads(line)
            if event.get("event") != "join_result":
                continue
            result = event.get("result") if isinstance(event.get("result"), dict) else {}
            if result.get("ok") is not True:
                continue
            link = str(event.get("target_group_link") or "")
            if not link or link in seen:
                continue
            seen.add(link)
            groups.append(event)
    return groups


def validate_post(text: str) -> None:
    lowered = text.lower()
    for phrase in FORBIDDEN_PHRASES:
        if phrase in lowered:
            raise ValueError(f"Post contains forbidden phrase: {phrase}")


def resolve_group_info(base_url: str, account_id: str, link: str) -> dict[str, Any]:
    status, payload = request_json(
        "POST",
        f"/api/{account_id}/getGroupLinkInfo",
        {"args": [{"link": link, "memberPage": 1}]},
        base_url=base_url,
        timeout=60,
    )
    if status != 200 or payload.get("ok") is not True:
        raise RuntimeError(json.dumps(payload, ensure_ascii=False))
    data = payload.get("data")
    if not isinstance(data, dict):
        raise RuntimeError("getGroupLinkInfo returned invalid data")
    return data


def can_member_send(account_id: str, info: dict[str, Any]) -> tuple[bool, str | None]:
    setting = info.get("setting") if isinstance(info.get("setting"), dict) else {}
    admin_ids = {str(item) for item in info.get("adminIds", []) if item}
    if setting.get("lockSendMsg") == 1 and account_id not in admin_ids:
        return False, "lockSendMsg=1 and account is not admin"
    return True, None


def create_approve_run_post(
    base_url: str,
    campaign_id: str,
    account_id: str,
    group_id: str,
    message: str,
    target: dict[str, Any],
) -> dict[str, Any]:
    create_body = {
        "type": "post_group",
        "account_id": account_id,
        "target_type": "group",
        "target_id": group_id,
        "campaign_id": campaign_id,
        "payload": {
            "message": message,
            "source": "brand-brain",
            "target_key": target.get("target_key"),
            "target_group_name": target.get("target_group_name"),
            "target_group_link": target.get("target_group_link"),
        },
    }
    status, payload = request_json("POST", "/phase1/action-queue", create_body, base_url=base_url)
    if status != 200 or payload.get("ok") is not True:
        return {"ok": False, "stage": "create", "status": status, "payload": payload}
    action = payload.get("data") if isinstance(payload.get("data"), dict) else {}
    action_id = action.get("action_id")

    status, payload = request_json("POST", f"/phase1/action-queue/{action_id}/approve", {}, base_url=base_url)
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


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", default=DEFAULT_BASE_URL)
    parser.add_argument("--join-log", action="append", dest="join_logs")
    parser.add_argument("--output-dir", default=DEFAULT_OUTPUT_DIR)
    parser.add_argument("--campaign-id", default=f"all_joined_group_post_{datetime.now().strftime('%Y_%m_%d')}")
    parser.add_argument("--delay", type=float, default=45.0)
    parser.add_argument("--jitter", type=float, default=15.0)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    join_logs = [Path(item) for item in (args.join_logs or DEFAULT_JOIN_LOGS)]
    groups = joined_groups(join_logs)
    log_path = Path(args.output_dir) / f"{args.campaign_id}.jsonl"
    summary = {
        "event": "plan",
        "created_at": now_utc(),
        "campaign_id": args.campaign_id,
        "groups": len(groups),
        "join_logs": [str(item) for item in join_logs],
        "dry_run": args.dry_run,
    }
    append_log(log_path, summary)
    print(json.dumps(summary, ensure_ascii=False))

    successes = 0
    skipped = 0
    failures = 0
    for index, group in enumerate(groups, start=1):
        account_id = str(group.get("account_id") or "")
        target_key = str(group.get("target_key") or "")
        target_group_name = str(group.get("target_group_name") or "")
        link = str(group.get("target_group_link") or "")
        message = post_for_group(target_key, target_group_name)
        validate_post(message)

        event_base = {
            "index": index,
            "total": len(groups),
            "account_id": account_id,
            "target_key": target_key,
            "target_group_name": group.get("target_group_name"),
            "target_group_link": link,
        }
        try:
            info = resolve_group_info(args.base_url, account_id, link)
            group_id = str(info.get("groupId") or "")
            allowed, skip_reason = can_member_send(account_id, info)
            planned = {
                **event_base,
                "event": "post_plan",
                "created_at": now_utc(),
                "group_id": group_id,
                "group_setting": info.get("setting"),
                "message": message,
            }
            append_log(log_path, planned)
            print(json.dumps(planned, ensure_ascii=False))

            if not group_id:
                skipped += 1
                skip_event = {**event_base, "event": "post_skipped", "created_at": now_utc(), "reason": "missing_group_id"}
                append_log(log_path, skip_event)
                print(json.dumps(skip_event, ensure_ascii=False))
                continue
            if not allowed:
                skipped += 1
                skip_event = {**event_base, "event": "post_skipped", "created_at": now_utc(), "group_id": group_id, "reason": skip_reason}
                append_log(log_path, skip_event)
                print(json.dumps(skip_event, ensure_ascii=False))
                continue
            if args.dry_run:
                continue

            result = create_approve_run_post(args.base_url, args.campaign_id, account_id, group_id, message, group)
            result_event = {
                **event_base,
                "event": "post_result",
                "created_at": now_utc(),
                "group_id": group_id,
                "result": result,
            }
            append_log(log_path, result_event)
            print(json.dumps(result_event, ensure_ascii=False))
            if result["ok"]:
                successes += 1
            else:
                failures += 1
        except Exception as error:
            failures += 1
            fail_event = {**event_base, "event": "post_failed", "created_at": now_utc(), "error": str(error)}
            append_log(log_path, fail_event)
            print(json.dumps(fail_event, ensure_ascii=False))

        if not args.dry_run and index < len(groups):
            time.sleep(max(0.0, args.delay + random.uniform(0, args.jitter)))

    done = {
        "event": "done",
        "created_at": now_utc(),
        "campaign_id": args.campaign_id,
        "groups": len(groups),
        "successes": successes,
        "skipped": skipped,
        "failures": failures,
        "log_path": str(log_path),
    }
    append_log(log_path, done)
    print(json.dumps(done, ensure_ascii=False))
    return 0 if failures == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
