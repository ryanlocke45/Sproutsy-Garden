#!/usr/bin/env python3
"""Find wording copied from a source: runs of N or more consecutive identical
words (default 10) between any text in a record and the pages its record
cites. Pages are read through fetch_text.py's cache (fetched if missing).

    python3 -I tools/copycheck.py batch-01/*.json      # exit 1 if any run is found
    python3 -I tools/copycheck.py --n 8 batch-02/x.json

Adapted from the batch-1 checker's script. Short shared phrases are fine; a
10-word run is a copied sentence fragment and must be rewritten.
"""
import json, pathlib, re, sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # our own fetch_text.py (-I leaves the script folder off the path)
from fetch_text import fetch  # noqa: E402


def words(s):
    return re.findall(r"[a-z0-9]+(?:'[a-z]+)?", s.lower().replace("’", "'"))


def runs(a, b, n):
    idx = {}
    for i in range(len(b) - n + 1):
        idx.setdefault(tuple(b[i:i + n]), []).append(i)
    hits, i = [], 0
    while i <= len(a) - n:
        k = tuple(a[i:i + n])
        if k in idx:
            best = n
            for j in idx[k]:
                L = n
                while i + L < len(a) and j + L < len(b) and a[i + L] == b[j + L]:
                    L += 1
                best = max(best, L)
            hits.append(" ".join(a[i:i + best]))
            i += best
        else:
            i += 1
    return hits


def texts(o, p=""):
    if isinstance(o, dict):
        for k, v in o.items():
            q = f"{p}.{k}" if p else k
            if isinstance(v, str) and k in ("text", "reasoning", "description", "resolution", "reason"):
                yield q, v
            else:
                yield from texts(v, q)
    elif isinstance(o, list):
        for i, v in enumerate(o):
            yield from texts(v, f"{p}[{i}]")


def main(argv):
    n = 10
    if "--n" in argv:
        n = int(argv[argv.index("--n") + 1]); argv = [a for a in argv if a not in ("--n", str(n))]
    found = 0
    for f in argv:
        rec = json.loads(pathlib.Path(f).read_text())
        pages = {s["id"]: words(fetch(s["url"])) for s in rec["sources"]}
        for path, t in texts(rec):
            a = words(t)
            for sid, b in pages.items():
                for run in runs(a, b, n):
                    found += 1
                    print(f"{rec['id']} | {path} | {sid} | {len(run.split())} words | {run}")
    print(f"{found} copied run(s) of {n}+ words")
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
