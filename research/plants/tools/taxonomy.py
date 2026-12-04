#!/usr/bin/env python3
"""Check every candidate name against two independent name lists and write
catalogue.json.

  * World Flora Online (WFO) name matching, classification 2026-06
  * GBIF Backbone Taxonomy (species/match)

Kew's Plants of the World Online is the source WFO's vascular-plant backbone
largely draws on, but POWO refuses automated requests from this environment
(HTTP 403), so it is not queried here (see ../README.md).

A name counts as verified only when WFO and GBIF agree on the accepted name.
Disagreements are written out as conflicts for a person to settle; nothing is
guessed. Standard library only. Usage (from research/plants):

    python3 -I tools/taxonomy.py > /dev/null   # writes catalogue.json
"""
import datetime, json, pathlib, re, sys, time, unicodedata, urllib.parse, urllib.request

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
UA = {"User-Agent": "SproutsyGardenResearch/0.1 (houseplant care guide)"}
BATCH = 10


def get(url):
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return json.load(r)
        except Exception as e:
            if attempt == 2:
                return {"_error": f"{type(e).__name__}: {e}"}
            time.sleep(2 * (attempt + 1))


def slug(name):
    n = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    n = n.replace("×", "").replace(" x ", " ")
    n = re.sub(r"'[^']*'", lambda m: m.group(0), n)
    return re.sub(r"[^a-z0-9]+", "-", n.lower()).strip("-")


def wfo_accepted(wfo_id):
    """Ask WFO's GraphQL service for a name's role and its current accepted name."""
    q = ('query { taxonNameById(nameId:"%s") { role currentPreferredUsage { hasName '
         '{ id fullNameStringNoAuthorsPlain authorsString rank } } } }' % wfo_id)
    body = json.dumps({"query": q}).encode()
    for attempt in range(3):
        try:
            req = urllib.request.Request("https://list.worldfloraonline.org/gql.php", data=body,
                                         headers={**UA, "Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=40) as r:
                t = (json.load(r).get("data") or {}).get("taxonNameById") or {}
            n = (t.get("currentPreferredUsage") or {}).get("hasName") or {}
            return t.get("role"), n
        except Exception:
            time.sleep(2 * (attempt + 1))
    # Never report a failed lookup as a name conflict: stop, and leave catalogue.json as it was.
    raise SystemExit(f"WFO's accepted-name service (gql.php) did not answer for {wfo_id}; "
                     "catalogue.json was not changed. Try again later.")


def wfo(name):
    q = urllib.parse.quote(name)
    d = get(f"https://list.worldfloraonline.org/matching_rest.php?input_string={q}")
    if not isinstance(d, dict) or "_error" in d:
        # A service failure is not "unmatched": stop, and leave catalogue.json as it was.
        raise SystemExit(f"WFO's matching service did not answer for {name!r} "
                         f"({(d or {}).get('_error')}); catalogue.json was not changed. Try again later.")
    m, homonyms = d.get("match"), []
    if not m:
        # Several names spelled alike (homonyms, different authors). Take the one
        # WFO currently accepts, and only if exactly one is accepted.
        same = [c for c in (d.get("candidates") or [])
                if norm(re.sub(r"\s+[A-Z(].*$", "", c.get("full_name_plain") or "")) == norm(name)]
        accepted = [c for c in same if c.get("placement") and "$" not in c["placement"]]
        homonyms = [c.get("full_name_plain") for c in same]
        if len(accepted) != 1:
            return {"matched": False, "candidates": [c.get("full_name_plain") for c in (d.get("candidates") or [])[:5]]}
        m = accepted[0]
    role, acc = wfo_accepted(m["wfo_id"])
    fam = [p for p in (m.get("placement") or "").split("/") if p.endswith("aceae")]
    return {
        "matched": True,
        "wfo_id": m.get("wfo_id"),
        "matched_name": m.get("full_name_plain"),
        "status": role,
        "accepted_wfo_id": acc.get("id"),
        "accepted_name": acc.get("fullNameStringNoAuthorsPlain"),
        "accepted_authors": acc.get("authorsString"),
        "accepted_rank": acc.get("rank"),
        "family": fam[-1] if fam else None,
        "homonyms": homonyms if len(homonyms) > 1 else None,
    }


def gbif(name):
    q = urllib.parse.quote(name)
    d = get(f"https://api.gbif.org/v1/species/match?name={q}&kingdom=Plantae&verbose=false")
    if "_error" in d:
        return {"matched": False, "error": d["_error"]}
    if d.get("matchType") == "NONE":
        return {"matched": False, "note": d.get("note")}
    accepted = d.get("species") if d.get("rank") in ("SPECIES", "SUBSPECIES", "VARIETY", "FORM") else d.get("canonicalName")
    if d.get("status") == "ACCEPTED":
        accepted = d.get("canonicalName")
    return {
        "matched": True,
        "usage_key": d.get("usageKey"),
        "accepted_usage_key": d.get("acceptedUsageKey") or d.get("usageKey"),
        "matched_name": d.get("scientificName"),
        "rank": d.get("rank"),
        "status": (d.get("status") or "").lower(),
        "accepted_name": accepted,
        "family": d.get("family"),
        "match_type": d.get("matchType"),
        "confidence": d.get("confidence"),
    }


def norm(n):
    return re.sub(r"\s+", " ", (n or "").replace("×", "").replace(" x ", " ")).strip().lower()


def main():
    rows = []
    for line in (HERE / "candidates.tsv").read_text().splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        f = line.split("\t") + [""] * 4
        rows.append({"input_name": f[0].strip(), "common_name": f[1].strip(), "group": f[2].strip(), "note": f[3].strip()})

    decisions = {}
    for line in (HERE / "name-decisions.tsv").read_text().splitlines():
        if line.strip() and not line.startswith("#"):
            f = line.split("\t") + [""] * 6
            decisions[f[0].strip()] = {"action": f[1], "id": f[2] or None, "name": f[3] or None, "status": f[4], "rationale": f[5]}

    today = datetime.date.today().isoformat()
    entries, seen = [], {}
    for i, r in enumerate(rows):
        w, g = wfo(r["input_name"]), gbif(r["input_name"])
        wa, ga = w.get("accepted_name"), g.get("accepted_name")
        if w.get("matched") and g.get("matched") and norm(wa) == norm(ga):
            state = "verified"
        elif w.get("matched") and g.get("matched"):
            state = "conflict"
        else:
            state = "unmatched"
        name = wa or ga or r["input_name"]
        pid = slug(name)
        ruling = decisions.get(r["input_name"])
        if state != "verified" and not ruling:
            raise SystemExit(f"{r['input_name']}: {state}, and no ruling in name-decisions.tsv")
        input_lookup = None
        if ruling and ruling["action"] in ("use", "merge"):
            name, pid = ruling["name"], ruling["id"]
            if norm(name) != norm(r["input_name"]):
                # The record is about the ruled name, so its WFO and GBIF results must be that name's,
                # not the sale name's (e.g. "Alocasia amazonica" -> Alocasia × mortfontanensis).
                input_lookup = {"wfo": w, "gbif": g}
                w, g = wfo(name), gbif(name)
        dup_of = seen.get(pid)
        seen.setdefault(pid, r["input_name"])
        entries.append({
            "id": pid,
            "accepted_name": name,
            "input_name": r["input_name"],
            "common_name": r["common_name"],
            "group": r["group"],
            "batch": None,
            "taxonomy_check": state,
            "ruling": ruling,
            "in_scope": not (ruling and ruling["action"] in ("defer", "merge")),
            "duplicate_of_input": dup_of,
            "note": r["note"] or None,
            "wfo": w,
            "gbif": g,
            "input_lookup": input_lookup,
            "checked": today,
        })
        print(f"{state:9} {r['input_name']:35} -> WFO {wa!s:35} GBIF {ga!s}", file=sys.stderr)
        time.sleep(0.3)
    n = 0
    for e in entries:
        if e["in_scope"]:
            e["batch"] = n // BATCH + 1
            n += 1
    out = {
        "about": "Sproutsy Garden houseplant catalogue: candidate species and their name check against WFO and GBIF. Generated by tools/taxonomy.py; do not edit by hand, edit tools/candidates.tsv.",
        "generated": today,
        "sources": {
            "wfo": "World Flora Online name matching, https://list.worldfloraonline.org/matching_rest.php",
            "gbif": "GBIF Backbone Taxonomy, https://api.gbif.org/v1/species/match",
        },
        "count": len(entries),
        "entries": entries,
    }
    (ROOT / "catalogue.json").write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
