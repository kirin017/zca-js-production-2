from __future__ import annotations

import argparse
import csv
import json
import re
import unicodedata
import zipfile
from collections import Counter
from datetime import datetime, timezone
from html import escape
from pathlib import Path, PurePosixPath
from xml.etree import ElementTree as ET


NS_MAIN = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
NS_REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
NS_PACKAGE_REL = "http://schemas.openxmlformats.org/package/2006/relationships"
INTERNAL_GROUP_MARKERS = {"cdtet"}


def normalize_name(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value or "")
    ascii_value = "".join(ch for ch in normalized if not unicodedata.combining(ch))
    ascii_value = ascii_value.lower()
    ascii_value = re.sub(r"[^a-z0-9]+", " ", ascii_value)
    return re.sub(r"\s+", " ", ascii_value).strip()


def slug(value: str) -> str:
    base = normalize_name(value).replace(" ", "_")
    return re.sub(r"_+", "_", base).strip("_") or "item"


def extract_group_code(link: str) -> str:
    match = re.search(r"zalo\.me/g/([^/?#\s]+)", link or "")
    return match.group(1) if match else ""


def is_internal_group_value(value: str) -> bool:
    normalized = normalize_name(value)
    return any(marker in normalized.split() or marker in normalized for marker in INTERNAL_GROUP_MARKERS)


def is_internal_group_record(record: dict[str, str], fields: list[str]) -> bool:
    return any(is_internal_group_value(record.get(field, "")) for field in fields)


def drop_internal_group_records(
    rows: list[dict[str, str]], fields: list[str]
) -> tuple[list[dict[str, str]], int]:
    kept: list[dict[str, str]] = []
    removed = 0
    for row in rows:
        if is_internal_group_record(row, fields):
            removed += 1
            continue
        kept.append(row)
    return kept, removed


def target_cluster_from_stt(stt: str, name: str) -> str:
    try:
        index = int(float(stt))
    except ValueError:
        index = 0
    if 1 <= index <= 19:
        return "GR SAN SALE"
    if 20 <= index <= 45:
        return "GR KIEM TIEN"
    if index >= 46:
        return "GR THUONG HIEU"
    normalized = normalize_name(name)
    if any(token in normalized for token in ["bep", "khoe", "suc khoe", "sua hat", "giam can", "duong nhan"]):
        return "GR THUONG HIEU"
    if any(token in normalized for token in ["aff", "kiem", "kinh doanh", "ctv", "chu shop", "dong tien"]):
        return "GR KIEM TIEN"
    return "GR SAN SALE"


def resolve_workbook_target(target: str) -> str:
    clean = target.lstrip("/")
    if clean.startswith("xl/"):
        return clean
    resolved = PurePosixPath("xl") / PurePosixPath(clean)
    return str(resolved)


def col_to_index(cell_ref: str) -> int:
    letters = re.match(r"([A-Z]+)", cell_ref).group(1)
    value = 0
    for char in letters:
        value = value * 26 + ord(char) - 64
    return value - 1


def index_to_col(index: int) -> str:
    index += 1
    letters = ""
    while index:
        index, remainder = divmod(index - 1, 26)
        letters = chr(65 + remainder) + letters
    return letters


def read_xlsx(path: Path) -> dict[str, list[list[str]]]:
    ns = {"a": NS_MAIN, "r": NS_REL, "p": NS_PACKAGE_REL}
    with zipfile.ZipFile(path) as archive:
        shared_strings: list[str] = []
        if "xl/sharedStrings.xml" in archive.namelist():
            shared_root = ET.fromstring(archive.read("xl/sharedStrings.xml"))
            for item in shared_root.findall("a:si", ns):
                texts = [text.text or "" for text in item.iter(f"{{{NS_MAIN}}}t")]
                shared_strings.append("".join(texts))

        workbook_root = ET.fromstring(archive.read("xl/workbook.xml"))
        rel_root = ET.fromstring(archive.read("xl/_rels/workbook.xml.rels"))
        relationships = {rel.attrib["Id"]: rel.attrib["Target"] for rel in rel_root}

        def value_from_cell(cell: ET.Element) -> str:
            cell_type = cell.attrib.get("t")
            if cell_type == "inlineStr":
                return "".join(text.text or "" for text in cell.iter(f"{{{NS_MAIN}}}t"))
            value = cell.find("a:v", ns)
            if value is None:
                return ""
            raw = value.text or ""
            if cell_type == "s":
                try:
                    return shared_strings[int(raw)]
                except (ValueError, IndexError):
                    return raw
            if cell_type == "b":
                return "TRUE" if raw == "1" else "FALSE"
            return raw

        sheets: dict[str, list[list[str]]] = {}
        for sheet in workbook_root.findall("a:sheets/a:sheet", ns):
            name = sheet.attrib["name"]
            rel_id = sheet.attrib[f"{{{NS_REL}}}id"]
            sheet_path = resolve_workbook_target(relationships[rel_id])
            sheet_root = ET.fromstring(archive.read(sheet_path))
            rows: list[list[str]] = []
            for row in sheet_root.findall("a:sheetData/a:row", ns):
                values: list[str] = []
                for cell in row.findall("a:c", ns):
                    ref = cell.attrib.get("r", "A1")
                    index = col_to_index(ref)
                    while len(values) < index:
                        values.append("")
                    values.append(value_from_cell(cell))
                while values and values[-1] == "":
                    values.pop()
                rows.append(values)
            sheets[name] = rows
        return sheets


def rows_to_dicts(rows: list[list[str]]) -> list[dict[str, str]]:
    if not rows:
        return []
    headers = [str(value).strip() for value in rows[0]]
    records: list[dict[str, str]] = []
    for row in rows[1:]:
        record = {}
        for index, header in enumerate(headers):
            if not header:
                continue
            record[header] = row[index].strip() if index < len(row) else ""
        if any(record.values()):
            records.append(record)
    return records


def read_csv_dicts(path: Path) -> list[dict[str, str]]:
    if not path.exists():
        return []
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def write_csv(path: Path, rows: list[dict[str, str]], fieldnames: list[str]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8-sig", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def parse_primary_targets(target_workbook: Path) -> tuple[list[dict[str, str]], list[dict[str, str]], list[dict[str, str]]]:
    sheets = read_xlsx(target_workbook)
    targets: list[dict[str, str]] = []
    references: list[dict[str, str]] = []
    templates: list[dict[str, str]] = []

    long_rows = sheets.get("Long lập") or sheets.get("Long lap") or []
    header_index = next(
        (
            index
            for index, row in enumerate(long_rows)
            if "Tên nhóm" in row and "Link nhóm" in row
        ),
        -1,
    )
    if header_index >= 0:
        headers = [value.strip() for value in long_rows[header_index]]
        for row_number, row in enumerate(long_rows[header_index + 1 :], start=header_index + 2):
            row_map = {header: row[index].strip() if index < len(row) else "" for index, header in enumerate(headers)}
            link = row_map.get("Link nhóm", "")
            name = row_map.get("Tên nhóm", "")
            if not link.startswith("https://zalo.me/g/") or not name:
                continue
            code = extract_group_code(link)
            stt = row_map.get("STT", "")
            targets.append(
                {
                    "target_key": f"tg_{code or slug(name)}",
                    "target_group_name": name,
                    "target_group_link": link,
                    "target_group_code": code,
                    "target_cluster": target_cluster_from_stt(stt, name),
                    "owner_account": row_map.get("Nick cầm trưởng nhóm", ""),
                    "permission_ready": row_map.get("Phân quyền", ""),
                    "setting_ready": row_map.get("Setting nhóm", ""),
                    "description_ready": row_map.get("Mô tả nhóm", ""),
                    "link_enabled": row_map.get("Bật link nhóm", ""),
                    "nurture_content_ready": row_map.get("Content nuôi nhóm", ""),
                    "invite_content_ready": row_map.get("Content kéo nhóm", ""),
                    "growth_status": row_map.get("Trạng thái kéo nhóm", ""),
                    "source_sheet": "Long lập",
                    "source_row": str(row_number),
                    "is_primary_target": "TRUE",
                }
            )

    for sheet_name, rows in sheets.items():
        if sheet_name == "Long lập":
            continue
        for row_number, row in enumerate(rows, start=1):
            link_values = [value for value in row if isinstance(value, str) and value.startswith("https://zalo.me/g/")]
            if link_values:
                name = ""
                for value in row:
                    if value and not value.startswith("https://zalo.me/g/") and not value.isdigit():
                        name = value
                        break
                references.append(
                    {
                        "reference_sheet": sheet_name,
                        "source_row": str(row_number),
                        "group_name": name,
                        "group_link": link_values[0],
                        "group_code": extract_group_code(link_values[0]),
                        "note": "reference_only_not_primary",
                    }
                )
            elif len(row) >= 5 and row[0] and row[1] and row[2] and sheet_name.startswith("GR "):
                templates.append(
                    {
                        "template_sheet": sheet_name,
                        "group_name": row[0],
                        "message_setting": row[1],
                        "description": row[2] if len(row) > 2 else "",
                        "rules": row[3] if len(row) > 3 else "",
                        "welcome_message": row[4] if len(row) > 4 else "",
                    }
                )
    return targets, references, templates


def parse_source_groups(source_workbook: Path, scan_dir: Path) -> tuple[list[dict[str, str]], list[dict[str, str]], list[dict[str, str]]]:
    sheets = read_xlsx(source_workbook)
    all_deduped = rows_to_dicts(sheets.get("All_Deduped", []))

    scan_counts = {row.get("group_id", ""): row.get("members", "") for row in read_csv_dicts(scan_dir / "group-member-counts.csv")}
    scan_actions = read_csv_dicts(scan_dir / "scan-actions-summary.csv")
    latest_action_by_group: dict[str, dict[str, str]] = {}
    for action in scan_actions:
        group_id = action.get("group_id") or action.get("target_id") or ""
        if group_id:
            latest_action_by_group[group_id] = action

    source_groups: list[dict[str, str]] = []
    for record in all_deduped:
        group_id = record.get("group_id", "")
        link = record.get("link", "")
        name = record.get("name", "")
        key = group_id or extract_group_code(link) or slug(name)
        latest_action = latest_action_by_group.get(group_id, {})
        scanned_member_count = scan_counts.get(group_id, "")
        source_groups.append(
            {
                "source_key": f"src_{key}",
                "source_group_id": group_id,
                "source_group_name": name,
                "source_group_link": link,
                "classification": record.get("classification", ""),
                "priority": record.get("priority", ""),
                "target_cluster": record.get("target_cluster", ""),
                "recommended_target_group": record.get("recommended_target_group", ""),
                "conversion_score": record.get("conversion_score", ""),
                "member_count": record.get("member_count", ""),
                "access_status": record.get("access_status", ""),
                "accounts": record.get("accounts", ""),
                "source_records": record.get("source_records", ""),
                "source_files": record.get("source_files", ""),
                "scan_action_status": latest_action.get("status", ""),
                "scan_action_reason": latest_action.get("reason", ""),
                "scanned_member_count": scanned_member_count,
                "can_scan": "TRUE" if group_id or link else "FALSE",
            }
        )

    scan_members = read_csv_dicts(scan_dir / "phase1-group-members-after-scan.csv")
    scan_targets_raw = []
    scan_targets_path = scan_dir / "scan-targets.json"
    if scan_targets_path.exists():
        scan_targets_raw = json.loads(scan_targets_path.read_text(encoding="utf-8"))
    scan_targets = [
        {
            "kind": str(item.get("kind", "")),
            "identifier": str(item.get("identifier", "")),
            "link": str(item.get("link", "")),
            "group_id": str(item.get("group_id", "")),
        }
        for item in scan_targets_raw
        if isinstance(item, dict)
    ]
    return source_groups, scan_members, scan_targets


def build_mapping(
    source_groups: list[dict[str, str]], targets: list[dict[str, str]]
) -> list[dict[str, str]]:
    targets_by_name = {normalize_name(target["target_group_name"]): target for target in targets}
    mappings: list[dict[str, str]] = []
    for source in source_groups:
        target = targets_by_name.get(normalize_name(source.get("recommended_target_group", "")))
        priority = source.get("priority", "")
        if priority == "Exclude":
            action = "DO_NOT_INVITE"
        elif target and source.get("can_scan") == "TRUE":
            action = "READY_REVIEW"
        elif target:
            action = "NEED_SOURCE_LINK_OR_GROUP_ID"
        else:
            action = "NEED_TARGET_MAPPING"
        mappings.append(
            {
                "mapping_key": f"map_{source['source_key']}",
                "source_key": source["source_key"],
                "source_group_id": source.get("source_group_id", ""),
                "source_group_name": source.get("source_group_name", ""),
                "source_group_link": source.get("source_group_link", ""),
                "source_priority": priority,
                "source_classification": source.get("classification", ""),
                "source_member_count": source.get("member_count", ""),
                "source_scanned_member_count": source.get("scanned_member_count", ""),
                "recommended_target_group": source.get("recommended_target_group", ""),
                "matched_target_key": target.get("target_key", "") if target else "",
                "matched_target_group_name": target.get("target_group_name", "") if target else "",
                "matched_target_group_link": target.get("target_group_link", "") if target else "",
                "target_cluster": target.get("target_cluster", source.get("target_cluster", "")) if target else source.get("target_cluster", ""),
                "mapping_action": action,
                "default_daily_limit_per_account": "20",
                "notes": "",
            }
        )
    return mappings


def build_enriched_members(
    scan_members: list[dict[str, str]],
    source_groups: list[dict[str, str]],
    mappings: list[dict[str, str]],
) -> tuple[list[dict[str, str]], list[dict[str, str]]]:
    source_by_group = {source.get("source_group_id", ""): source for source in source_groups if source.get("source_group_id")}
    mapping_by_group = {mapping.get("source_group_id", ""): mapping for mapping in mappings if mapping.get("source_group_id")}
    enriched: list[dict[str, str]] = []
    queue: list[dict[str, str]] = []
    seen_queue: set[tuple[str, str]] = set()
    for member in scan_members:
        group_id = member.get("group_id", "")
        source = source_by_group.get(group_id, {})
        mapping = mapping_by_group.get(group_id, {})
        row = {
            "source_group_id": group_id,
            "source_group_name": source.get("source_group_name", ""),
            "zalo_uid": member.get("zalo_uid", ""),
            "member_name": member.get("name", ""),
            "stage": member.get("stage", ""),
            "tags": member.get("tags", ""),
            "recommended_target_group": mapping.get("matched_target_group_name", ""),
            "target_group_link": mapping.get("matched_target_group_link", ""),
            "mapping_action": mapping.get("mapping_action", ""),
            "created_at": member.get("created_at", ""),
            "updated_at": member.get("updated_at", ""),
        }
        enriched.append(row)
        queue_key = (row["zalo_uid"], row["target_group_link"])
        if (
            row["zalo_uid"]
            and row["target_group_link"]
            and row["mapping_action"] == "READY_REVIEW"
            and queue_key not in seen_queue
        ):
            seen_queue.add(queue_key)
            queue.append(
                {
                    "queue_status": "PENDING_REVIEW",
                    "source_group_id": row["source_group_id"],
                    "source_group_name": row["source_group_name"],
                    "zalo_uid": row["zalo_uid"],
                    "member_name": row["member_name"],
                    "target_group_name": row["recommended_target_group"],
                    "target_group_link": row["target_group_link"],
                    "batch_date": "",
                    "assigned_account_id": "",
                    "send_result": "",
                    "notes": "",
                }
            )
    return enriched, queue


def build_dashboard(
    targets: list[dict[str, str]],
    source_groups: list[dict[str, str]],
    mappings: list[dict[str, str]],
    members: list[dict[str, str]],
    queue: list[dict[str, str]],
    target_workbook: Path,
    source_workbook: Path,
    internal_source_groups_removed: int,
    internal_output_records_removed: int,
) -> list[dict[str, str]]:
    priority_counts = Counter(source.get("priority", "") for source in source_groups)
    action_counts = Counter(mapping.get("mapping_action", "") for mapping in mappings)
    duplicate_target_names = sum(1 for _, count in Counter(normalize_name(target["target_group_name"]) for target in targets).items() if count > 1)
    return [
        {"metric": "generated_at_utc", "value": datetime.now(timezone.utc).isoformat(), "note": ""},
        {"metric": "target_workbook", "value": str(target_workbook), "note": "Google Sheet export snapshot"},
        {"metric": "source_workbook", "value": str(source_workbook), "note": "Classified source groups"},
        {"metric": "primary_target_groups", "value": str(len(targets)), "note": "Read from Long lap tab"},
        {"metric": "duplicate_target_names", "value": str(duplicate_target_names), "note": "Within primary targets"},
        {
            "metric": "internal_source_groups_removed",
            "value": str(internal_source_groups_removed),
            "note": "Internal source groups excluded from export",
        },
        {
            "metric": "internal_output_records_removed",
            "value": str(internal_output_records_removed),
            "note": "All internal-group output records removed from master bundle",
        },
        {"metric": "source_groups_total", "value": str(len(source_groups)), "note": "All_Deduped rows"},
        {"metric": "source_priority_high", "value": str(priority_counts.get("High", 0)), "note": ""},
        {"metric": "source_priority_medium", "value": str(priority_counts.get("Medium", 0)), "note": ""},
        {"metric": "source_priority_side_pool", "value": str(priority_counts.get("Side pool", 0)), "note": ""},
        {"metric": "source_priority_exclude", "value": str(priority_counts.get("Exclude", 0)), "note": ""},
        {"metric": "mappings_ready_review", "value": str(action_counts.get("READY_REVIEW", 0)), "note": ""},
        {"metric": "mappings_need_target", "value": str(action_counts.get("NEED_TARGET_MAPPING", 0)), "note": ""},
        {"metric": "scanned_member_rows", "value": str(len(members)), "note": ""},
        {"metric": "invite_queue_pending_review", "value": str(len(queue)), "note": "Generated from scanned members; review before sending"},
    ]


def xml_cell(value: str, row_index: int, col_index: int, style: int = 0) -> str:
    ref = f"{index_to_col(col_index)}{row_index}"
    style_attr = f' s="{style}"' if style else ""
    value = "" if value is None else str(value)
    if value == "":
        return f'<c r="{ref}"{style_attr}/>'
    return f'<c r="{ref}" t="inlineStr"{style_attr}><is><t xml:space="preserve">{escape(value)}</t></is></c>'


def sheet_xml(rows: list[list[str]]) -> str:
    max_cols = max((len(row) for row in rows), default=1)
    max_rows = max(len(rows), 1)
    col_defs = []
    for index in range(max_cols):
        longest = max((len(str(row[index])) for row in rows if index < len(row)), default=8)
        width = min(max(longest + 2, 10), 48)
        col_defs.append(f'<col min="{index + 1}" max="{index + 1}" width="{width}" customWidth="1"/>')
    row_xml = []
    for row_index, row in enumerate(rows, start=1):
        cells = []
        for col_index in range(max_cols):
            value = row[col_index] if col_index < len(row) else ""
            cells.append(xml_cell(value, row_index, col_index, 1 if row_index == 1 else 0))
        row_xml.append(f'<row r="{row_index}">{"".join(cells)}</row>')
    last_ref = f"{index_to_col(max_cols - 1)}{max_rows}"
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<worksheet xmlns="{NS_MAIN}" xmlns:r="{NS_REL}">'
        '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'
        f'<cols>{"".join(col_defs)}</cols>'
        f'<sheetData>{"".join(row_xml)}</sheetData>'
        f'<autoFilter ref="A1:{last_ref}"/>'
        '</worksheet>'
    )


def create_xlsx(path: Path, sheets: list[tuple[str, list[dict[str, str]], list[str]]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    sheet_rows: list[tuple[str, list[list[str]]]] = []
    for name, rows, headers in sheets:
        matrix = [headers]
        matrix.extend([[row.get(header, "") for header in headers] for row in rows])
        sheet_rows.append((name[:31], matrix))

    workbook_sheets = []
    workbook_rels = []
    content_overrides = []
    for index, (name, _) in enumerate(sheet_rows, start=1):
        workbook_sheets.append(f'<sheet name="{escape(name)}" sheetId="{index}" r:id="rId{index}"/>')
        workbook_rels.append(
            f'<Relationship Id="rId{index}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet{index}.xml"/>'
        )
        content_overrides.append(
            f'<Override PartName="/xl/worksheets/sheet{index}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
        )
    workbook_rels.append(
        f'<Relationship Id="rId{len(sheet_rows) + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
    )

    content_types = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
        '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
        '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'
        f'{"".join(content_overrides)}'
        '</Types>'
    )
    root_rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<Relationships xmlns="{NS_PACKAGE_REL}">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
        '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>'
        '</Relationships>'
    )
    workbook_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<workbook xmlns="{NS_MAIN}" xmlns:r="{NS_REL}"><sheets>{"".join(workbook_sheets)}</sheets></workbook>'
    )
    workbook_rels_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<Relationships xmlns="{NS_PACKAGE_REL}">{"".join(workbook_rels)}</Relationships>'
    )
    styles_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<styleSheet xmlns="{NS_MAIN}">'
        '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts>'
        '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F4E78"/><bgColor indexed="64"/></patternFill></fill></fills>'
        '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'
        '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
        '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>'
        '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>'
        '</styleSheet>'
    )
    now = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    core_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" '
        'xmlns:dcterms="http://purl.org/dc/terms/" '
        'xmlns:dcmitype="http://purl.org/dc/dcmitype/" '
        'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
        '<dc:creator>Codex</dc:creator><cp:lastModifiedBy>Codex</cp:lastModifiedBy>'
        f'<dcterms:created xsi:type="dcterms:W3CDTF">{now}</dcterms:created>'
        f'<dcterms:modified xsi:type="dcterms:W3CDTF">{now}</dcterms:modified>'
        '</cp:coreProperties>'
    )
    app_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" '
        'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">'
        '<Application>Codex</Application></Properties>'
    )

    with zipfile.ZipFile(path, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("[Content_Types].xml", content_types)
        archive.writestr("_rels/.rels", root_rels)
        archive.writestr("docProps/core.xml", core_xml)
        archive.writestr("docProps/app.xml", app_xml)
        archive.writestr("xl/workbook.xml", workbook_xml)
        archive.writestr("xl/_rels/workbook.xml.rels", workbook_rels_xml)
        archive.writestr("xl/styles.xml", styles_xml)
        for index, (_, rows) in enumerate(sheet_rows, start=1):
            archive.writestr(f"xl/worksheets/sheet{index}.xml", sheet_xml(rows))


def main() -> None:
    parser = argparse.ArgumentParser(description="Build Zalo growth master workbook and CSV bundle.")
    parser.add_argument("--target-workbook", default="outputs/zalo-growth-master-2026-06-07/target-groups-google-sheet.xlsx")
    parser.add_argument("--source-workbook", default="outputs/zalo-source-groups-classified-2026-05-28.xlsx")
    parser.add_argument("--scan-dir", default="outputs/scan-xlsx-groups-2026-06-05")
    parser.add_argument("--output-dir", default="outputs/zalo-growth-master-2026-06-07")
    args = parser.parse_args()

    target_workbook = Path(args.target_workbook)
    source_workbook = Path(args.source_workbook)
    scan_dir = Path(args.scan_dir)
    output_dir = Path(args.output_dir)

    if not target_workbook.exists():
        raise SystemExit(f"Missing target workbook: {target_workbook}")
    if not source_workbook.exists():
        raise SystemExit(f"Missing source workbook: {source_workbook}")

    output_dir.mkdir(parents=True, exist_ok=True)

    targets, references, templates = parse_primary_targets(target_workbook)
    source_groups, scan_members, scan_targets = parse_source_groups(source_workbook, scan_dir)
    internal_source_group_ids = {
        source.get("source_group_id", "")
        for source in source_groups
        if is_internal_group_record(source, ["source_group_name", "source_group_link"])
    }
    internal_source_group_ids.discard("")

    targets, removed_targets = drop_internal_group_records(
        targets, ["target_group_name", "target_group_link", "target_group_code"]
    )
    references, removed_references = drop_internal_group_records(
        references, ["group_name", "group_link", "group_code"]
    )
    templates, removed_templates = drop_internal_group_records(templates, ["group_name"])
    source_groups, removed_sources = drop_internal_group_records(
        source_groups, ["source_group_name", "source_group_link", "source_group_id"]
    )
    scan_members_before = len(scan_members)
    scan_members = [member for member in scan_members if member.get("group_id", "") not in internal_source_group_ids]
    removed_scan_members = scan_members_before - len(scan_members)
    scan_targets_before = len(scan_targets)
    scan_targets = [target for target in scan_targets if target.get("group_id", "") not in internal_source_group_ids]
    removed_scan_targets = scan_targets_before - len(scan_targets)
    internal_output_records_removed = (
        removed_targets
        + removed_references
        + removed_templates
        + removed_sources
        + removed_scan_members
        + removed_scan_targets
    )

    mappings = build_mapping(source_groups, targets)
    enriched_members, invite_queue = build_enriched_members(scan_members, source_groups, mappings)
    dashboard = build_dashboard(
        targets,
        source_groups,
        mappings,
        enriched_members,
        invite_queue,
        target_workbook,
        source_workbook,
        removed_sources,
        internal_output_records_removed,
    )

    fields = {
        "dashboard.csv": ["metric", "value", "note"],
        "target_groups.csv": [
            "target_key",
            "target_group_name",
            "target_group_link",
            "target_group_code",
            "target_cluster",
            "owner_account",
            "permission_ready",
            "setting_ready",
            "description_ready",
            "link_enabled",
            "nurture_content_ready",
            "invite_content_ready",
            "growth_status",
            "source_sheet",
            "source_row",
            "is_primary_target",
        ],
        "target_reference_groups.csv": ["reference_sheet", "source_row", "group_name", "group_link", "group_code", "note"],
        "target_content_templates.csv": ["template_sheet", "group_name", "message_setting", "description", "rules", "welcome_message"],
        "source_groups.csv": [
            "source_key",
            "source_group_id",
            "source_group_name",
            "source_group_link",
            "classification",
            "priority",
            "target_cluster",
            "recommended_target_group",
            "conversion_score",
            "member_count",
            "access_status",
            "accounts",
            "source_records",
            "source_files",
            "scan_action_status",
            "scan_action_reason",
            "scanned_member_count",
            "can_scan",
        ],
        "mapping.csv": [
            "mapping_key",
            "source_key",
            "source_group_id",
            "source_group_name",
            "source_group_link",
            "source_priority",
            "source_classification",
            "source_member_count",
            "source_scanned_member_count",
            "recommended_target_group",
            "matched_target_key",
            "matched_target_group_name",
            "matched_target_group_link",
            "target_cluster",
            "mapping_action",
            "default_daily_limit_per_account",
            "notes",
        ],
        "scan_members.csv": [
            "source_group_id",
            "source_group_name",
            "zalo_uid",
            "member_name",
            "stage",
            "tags",
            "recommended_target_group",
            "target_group_link",
            "mapping_action",
            "created_at",
            "updated_at",
        ],
        "invite_queue_template.csv": [
            "queue_status",
            "source_group_id",
            "source_group_name",
            "zalo_uid",
            "member_name",
            "target_group_name",
            "target_group_link",
            "batch_date",
            "assigned_account_id",
            "send_result",
            "notes",
        ],
        "scan_targets.csv": ["kind", "identifier", "link", "group_id"],
        "invite_log_template.csv": [
            "sent_at",
            "campaign_id",
            "source_group_id",
            "source_group_name",
            "zalo_uid",
            "member_name",
            "target_group_name",
            "target_group_link",
            "account_id",
            "status",
            "error_reason",
            "notes",
        ],
    }

    datasets = {
        "dashboard.csv": dashboard,
        "target_groups.csv": targets,
        "target_reference_groups.csv": references,
        "target_content_templates.csv": templates,
        "source_groups.csv": source_groups,
        "mapping.csv": mappings,
        "scan_members.csv": enriched_members,
        "invite_queue_template.csv": invite_queue,
        "scan_targets.csv": scan_targets,
        "invite_log_template.csv": [],
    }

    for filename, rows in datasets.items():
        write_csv(output_dir / filename, rows, fields[filename])

    xlsx_sheets = [
        ("Dashboard", dashboard, fields["dashboard.csv"]),
        ("Target_Groups", targets, fields["target_groups.csv"]),
        ("Source_Groups", source_groups, fields["source_groups.csv"]),
        ("Mapping", mappings, fields["mapping.csv"]),
        ("Scan_Members", enriched_members, fields["scan_members.csv"]),
        ("Invite_Queue", invite_queue, fields["invite_queue_template.csv"]),
        ("Target_Reference", references, fields["target_reference_groups.csv"]),
        ("Invite_Log_Template", [], fields["invite_log_template.csv"]),
    ]
    create_xlsx(output_dir / "zalo-growth-master.xlsx", xlsx_sheets)

    readme = """# Zalo growth master

Generated management bundle for source groups, target groups, mapping, scanned members, and invite queue.

Main files:

- zalo-growth-master.xlsx: one workbook for manual review in Excel/Google Sheets.
- target_groups.csv: primary self-created target groups from the Long lap tab.
- source_groups.csv: deduped source groups to scan or review.
- mapping.csv: source group to target group mapping and action state.
- scan_members.csv: scanned members enriched with target mapping.
- invite_queue_template.csv: review-first queue; do not send without manual approval.
- invite_log_template.csv: append actual invite results here if operating outside the app.

Internal groups are intentionally excluded from generated master outputs.

Mapping actions:

- READY_REVIEW: enough source + target data exists, review before sending.
- NEED_TARGET_MAPPING: source group has no matching target group.
- NEED_SOURCE_LINK_OR_GROUP_ID: target exists, but source needs a link or group id.
- DO_NOT_INVITE: source group is excluded by classification.
"""
    (output_dir / "README.md").write_text(readme, encoding="utf-8")

    summary = {
        "output_dir": str(output_dir),
        "workbook": str(output_dir / "zalo-growth-master.xlsx"),
        "primary_target_groups": len(targets),
        "source_groups": len(source_groups),
        "mappings": len(mappings),
        "scan_members": len(enriched_members),
        "invite_queue_pending_review": len(invite_queue),
        "internal_source_groups_removed": removed_sources,
        "internal_output_records_removed": internal_output_records_removed,
    }
    (output_dir / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
