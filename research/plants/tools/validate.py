#!/usr/bin/env python3
"""Check plant records against schema.json and the research rules.

Standard library only (a small JSON Schema subset: type, enum, const, required,
additionalProperties, properties, items, $ref, anyOf, pattern, minItems, maxItems),
plus the rules JSON Schema cannot express:

  * every source id a claim names exists in the record's sources;
  * "confirmed" needs two or more different publishers; "single-source" one;
    "conflicting" needs a conflicts entry for that field; "estimated" needs reasoning;
  * watering text never gives a fixed schedule ("every 7 days", "once a week");
  * pet toxicity comes from the ASPCA source;
  * the id and group match catalogue.json, and the id is in scope;
  * no source is listed but never used; accessed dates are not after last_verified.

Usage (from research/plants):  python3 -I tools/validate.py [record.json ...]
With no arguments it checks every batch-*/ *.json. Exit status 1 on any error.
"""
import datetime, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCHEMA = json.loads((ROOT / "schema.json").read_text())
CATALOGUE = {e["id"]: e for e in json.loads((ROOT / "catalogue.json").read_text())["entries"] if e["in_scope"]}
TYPES = {"object": dict, "array": list, "string": str, "boolean": bool, "null": type(None)}
SCHEDULE = re.compile(
    r"\b(every|each)\s+(\d+|one|two|three|four|five|six|seven|ten|few|other|couple of)\s*(-\s*\d+\s*)?(day|week|month)s?\b"
    r"|\bonce\s+(a|per|every)\s+(day|week|fortnight|month)\b"
    r"|\b(\d+|one|two|three)\s+times\s+(a|per)\s+(week|month)\b"
    r"|\b(weekly|daily|fortnightly)\s+water", re.I)


def resolve(node):
    while "$ref" in node:
        node = SCHEMA["$defs"][node["$ref"].split("/")[-1]]
    return node


def check(value, node, path, errors):
    node = resolve(node)
    if "anyOf" in node:
        tries = []
        for branch in node["anyOf"]:
            errs = []
            check(value, branch, path, errs)
            if not errs:
                break
            tries.append(errs)
        else:
            # Report the branch whose type matches the value, else the one with fewest errors.
            typed = [e for br, e in zip(node["anyOf"], tries)
                     if resolve(br).get("type") == ("array" if isinstance(value, list) else "object")]
            errors.extend(typed[0] if typed else min(tries, key=len))
            return
    if "const" in node and value != node["const"]:
        errors.append(f"{path}: must be {node['const']!r}")
    if "enum" in node and value not in node["enum"]:
        errors.append(f"{path}: {value!r} is not one of {node['enum']}")
    if "type" in node:
        allowed = node["type"] if isinstance(node["type"], list) else [node["type"]]
        ok = any((t == "integer" and isinstance(value, int) and not isinstance(value, bool)) or
                 (t == "number" and isinstance(value, (int, float)) and not isinstance(value, bool)) or
                 (t in TYPES and isinstance(value, TYPES[t])) for t in allowed)
        if not ok:
            errors.append(f"{path}: expected {allowed}, got {type(value).__name__}")
            return
    if isinstance(value, str) and "pattern" in node and not re.search(node["pattern"], value):
        errors.append(f"{path}: {value!r} does not match {node['pattern']}")
    if isinstance(value, dict):
        for k in node.get("required", []):
            if k not in value:
                errors.append(f"{path}: missing {k}")
        props = node.get("properties", {})
        for k, v in value.items():
            if k in props:
                check(v, props[k], f"{path}.{k}", errors)
            elif node.get("additionalProperties") is False:
                errors.append(f"{path}: unexpected field {k}")
    if isinstance(value, list):
        if len(value) < node.get("minItems", 0):
            errors.append(f"{path}: needs at least {node['minItems']} items")
        if "maxItems" in node and len(value) > node["maxItems"]:
            errors.append(f"{path}: at most {node['maxItems']} items")
        for i, item in enumerate(value):
            if "items" in node:
                check(item, node["items"], f"{path}[{i}]", errors)


def claims(value, path=""):
    """Yield (path, claim) for every claim-shaped object in the record."""
    if isinstance(value, dict):
        if {"text", "basis", "sources"} <= value.keys():
            yield path, value
        for k, v in value.items():
            yield from claims(v, f"{path}.{k}" if path else k)
    elif isinstance(value, list):
        for i, v in enumerate(value):
            yield from claims(v, f"{path}[{i}]")


def rules(rec, errors):
    src = {s["id"]: s for s in rec.get("sources", [])}
    used = set()
    conflict_fields = {c["field"] for c in rec.get("conflicts", [])}
    for c in rec.get("conflicts", []):
        used.update(c["sources"])
        for sid in c["sources"]:
            if sid not in src:
                errors.append(f"conflicts[{c['field']}]: unknown source {sid}")
    for path, c in claims(rec):
        for sid in c["sources"]:
            used.add(sid)
            if sid not in src:
                errors.append(f"{path}: unknown source {sid}")
        pubs = {src[s]["publisher"] for s in c["sources"] if s in src}
        b = c["basis"]
        if b == "confirmed" and len(pubs) < 2:
            errors.append(f"{path}: 'confirmed' needs two or more publishers, has {sorted(pubs)}")
        if b == "single-source" and len(pubs) != 1:
            errors.append(f"{path}: 'single-source' needs exactly one publisher, has {sorted(pubs)}")
        if b == "conflicting" and not any(path == f or path.startswith((f + ".", f + "[")) or f.startswith(path)
                                           for f in conflict_fields):
            errors.append(f"{path}: 'conflicting' but no conflicts entry for this field")
        if b == "estimated" and not c.get("reasoning", "").strip():
            errors.append(f"{path}: 'estimated' needs reasoning")
        if b == "unknown" and c["sources"]:
            errors.append(f"{path}: 'unknown' should cite no sources")
        if path.startswith("care.watering") and SCHEDULE.search(c["text"]):
            errors.append(f"{path}: fixed watering schedule: {SCHEDULE.search(c['text']).group(0)!r}")
    for path, names in (("taxonomy", rec["taxonomy"].get("synonyms", [])), ("common_names", rec.get("common_names", []))):
        for n in names:
            used.update(n["sources"])
            for sid in n["sources"]:
                if sid not in src:
                    errors.append(f"{path}: {n['name']} cites unknown source {sid}")
    used.update(rec["taxonomy"].get("sources", []))
    aspca = rec["safety"]["aspca"]
    used.update(aspca["sources"])
    if aspca["listed"] and not aspca["sources"]:
        errors.append("safety.aspca.sources: listed, so cite the ASPCA entries")
    for sid in aspca["sources"]:
        if src.get(sid, {}).get("publisher") != "ASPCA":
            errors.append(f"safety.aspca.sources: {sid} is not an ASPCA source")
    animals = (aspca["dogs"], aspca["cats"], aspca["horses"])
    if aspca["listed"] != (aspca["match"] != "none"):
        errors.append("safety.aspca: listed must be true exactly when match is not 'none'")
    if aspca["match"] in ("genus", "related-species") and "non-toxic" in animals:
        errors.append("safety.aspca: a genus or related-species entry can't make a plant 'non-toxic' (only a species entry can)")
    if aspca["match"] != "none" and "toxic" in animals and not any(
            c["field"].startswith("safety") for c in rec.get("conflicts", [])) and aspca["match"] != "species":
        errors.append("safety.aspca: a genus or related-species match needs a conflicts entry explaining what the ASPCA actually lists")
    if aspca["listed"] and "not-listed" in animals:
        errors.append("safety.aspca: listed, but an animal is 'not-listed'")
    if not aspca["listed"] and aspca.get("listed_as"):
        errors.append("safety.aspca: not listed, so listed_as must be empty")
    if aspca["listed"] and not aspca.get("listed_as"):
        errors.append("safety.aspca: listed, so give the name it is listed under")
    if not aspca["listed"] and {aspca["dogs"], aspca["cats"], aspca["horses"]} != {"not-listed"}:
        errors.append("safety.aspca: not listed, so every animal must be 'not-listed'")
    for sid in src.keys() - used:
        errors.append(f"sources: {sid} is listed but never cited")
    last = rec["last_verified"]
    for s in src.values():
        if s["accessed"] > last:
            errors.append(f"sources.{s['id']}: accessed {s['accessed']} after last_verified {last}")
    if last > datetime.date.today().isoformat():
        errors.append("last_verified is in the future")
    if rec["research_confidence"]["level"] == "high":
        core = {"growing_conditions.light": rec["growing_conditions"]["light"],
                "care.watering.approach": rec["care"]["watering"]["approach"]}
        # A field may hold one claim or a list; 'high' needs a confirmed claim in it.
        weak = [k for k, v in core.items()
                if not any(c["basis"] == "confirmed" for c in (v if isinstance(v, list) else [v]))]
        if weak:
            errors.append(f"research_confidence: 'high' needs light and watering confirmed; {weak} are not")
    cat = CATALOGUE.get(rec["id"])
    if not cat:
        errors.append(f"id {rec['id']} is not an in-scope catalogue entry")
    elif cat["group"] != rec["group"]:
        errors.append(f"group {rec['group']} differs from catalogue {cat['group']}")


def main(paths):
    files = [pathlib.Path(p) for p in paths] or sorted(ROOT.glob("batch-*/*.json"))
    seen, bad = {}, 0
    for f in files:
        errors = []
        try:
            rec = json.loads(f.read_text())
        except json.JSONDecodeError as e:
            print(f"FAIL {f}: not JSON: {e}"); bad += 1; continue
        check(rec, SCHEMA, "$", errors)
        if not errors:
            rules(rec, errors)
            if f.stem != rec["id"]:
                errors.append(f"file name {f.name} should be {rec['id']}.json")
            if rec["id"] in seen:
                errors.append(f"duplicate id, also in {seen[rec['id']]}")
            seen[rec["id"]] = f
        if errors:
            bad += 1
            print(f"FAIL {f.relative_to(ROOT) if f.is_relative_to(ROOT) else f}")
            for e in errors:
                print(f"  - {e}")
        else:
            print(f"ok   {f.relative_to(ROOT) if f.is_relative_to(ROOT) else f}")
    print(f"{len(files) - bad}/{len(files)} records valid")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
