#!/usr/bin/env python3
"""Find a plant's entries on the ASPCA Toxic and Non-Toxic Plant List.

Downloads the ASPCA's cat, dog and horse lists (cached outside the repository,
never committed), and prints every entry whose scientific or common names
match the query, with its page URL and which lists call it toxic or non-toxic.
An entry can appear under several names (for example "Golden Pothos" and
"Pothos"), so check each match. No match means "not-listed", never "safe".

    python3 -I tools/aspca_lookup.py "Epipremnum aureum" [more names ...]
"""
import html, json, os, pathlib, re, sys, urllib.request

CACHE = pathlib.Path(os.environ.get("RESEARCH_CACHE", pathlib.Path.home() / ".cache/sproutsy-research"))
LISTS = {"cats": "cats-plant-list", "dogs": "dogs-plant-list", "horses": "horse-plant-list"}
BASE = "https://www.aspca.org"
ROW = re.compile(r'<a href="(/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/[^"]+)">([^<]+)</a>(.*?)</span>', re.S)


def index():
    out = CACHE / "aspca-index.json"
    if out.exists():
        return json.loads(out.read_text())
    CACHE.mkdir(parents=True, exist_ok=True)
    entries = {}
    for animal, page in LISTS.items():
        req = urllib.request.Request(f"{BASE}/pet-care/animal-poison-control/{page}", headers={"User-Agent": "SproutsyGardenResearch/0.1"})
        raw = urllib.request.urlopen(req, timeout=90).read().decode("utf-8", "replace")
        split = raw.find("Plants Non-Toxic to")
        for m in ROW.finditer(raw):
            url, name, rest = BASE + m.group(1), html.unescape(m.group(2)).strip(), html.unescape(re.sub(r"<[^>]+>", "", m.group(3)))
            sci = re.search(r"Scientific Names?:\s*([^|]+)", rest)
            fam = re.search(r"Family:\s*([^|]+)", rest)
            others = re.match(r"\s*\(([^)]*)\)", rest)
            e = entries.setdefault(url, {"url": url, "name": name, "other_names": others.group(1) if others else "",
                                         "scientific": sci.group(1).strip() if sci else "", "family": fam.group(1).strip() if fam else "", "lists": {}})
            e["lists"][animal] = "non-toxic" if split != -1 and m.start() > split else "toxic"
    out.write_text(json.dumps(list(entries.values()), indent=1))
    return list(entries.values())


def norm(s):
    return re.sub(r"[^a-z0-9 ]+", " ", s.lower()).split()


if __name__ == "__main__":
    idx = index()
    for q in sys.argv[1:]:
        words = norm(q)
        hits = [e for e in idx if all(w in norm(e["scientific"] + " " + e["name"] + " " + e["other_names"]) for w in words)]
        print(f"== {q}: {len(hits)} match(es)")
        for e in hits:
            print(f"  {e['name']} ({e['other_names']}) | {e['scientific']} | {e['family']} | {e['lists']} | {e['url']}")
