#!/usr/bin/env python3
"""Find a plant's pages at Missouri Botanical Garden (Plant Finder) and the RHS.

Both sites search on the server, so a page can't be guessed from the name:
  * Plant Finder: posts its basic search form (ASP.NET) and lists the
    PlantFinderDetails links in the results.
  * RHS: asks the search service the RHS website itself uses and lists
    /plants/<id>/<slug>/details pages.

    python3 -I find_pages.py "Epipremnum aureum" [more names ...]

Prints candidate URLs only. Read each page with fetch_text.py before citing it.
"""
import html, json, pathlib, re, sys, urllib.parse, urllib.request, http.cookiejar

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # our own fetch_text.py (-I leaves the script folder off the path)
from fetch_text import CONTEXT, UA  # noqa: E402

MBG = "https://plantfinder.mobot.org"
RHS_API = "https://lwapp-uks-prod-hortiinfo-01.azurewebsites.net/api/v1/plants/search/advanced"


def opener():
    jar = http.cookiejar.CookieJar()
    return urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar), urllib.request.HTTPSHandler(context=CONTEXT))


def mbg(name):
    o = opener()
    page = o.open(urllib.request.Request(f"{MBG}/PlantFinderSearch.aspx", headers={"User-Agent": UA}), timeout=60).read().decode("utf-8", "replace")
    form = {m.group(1): html.unescape(m.group(2)) for m in re.finditer(r'<input type="hidden" name="([^"]+)" id="[^"]*" value="([^"]*)"', page)}
    form["ctl00$MainContentPlaceHolder$BasicSearchCtrl$CommonNameSearch"] = name
    form["ctl00$MainContentPlaceHolder$BasicSearchCtrl$BasicSearchButton"] = "Search"
    req = urllib.request.Request(f"{MBG}/PlantFinderSearch.aspx", data=urllib.parse.urlencode(form).encode(),
                                 headers={"User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded"})
    r = o.open(req, timeout=60)
    body, final = r.read().decode("utf-8", "replace"), r.geturl()
    if "PlantFinderDetails" in final:
        return [(final, name)]
    hits = re.findall(r'href="(/?PlantFinderDetails\.aspx\?[^"]+)"[^>]*>(.*?)</a>', body, re.S)
    out = []
    for href, label in hits:
        url = urllib.parse.urljoin(MBG + "/", html.unescape(href))
        out.append((url, re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", label)).strip()))
    return list(dict.fromkeys(out))


def rhs(name):
    body = json.dumps({"startFrom": 0, "pageSize": 12, "keywords": name, "includeAggregation": False, "semantic": False}).encode()
    req = urllib.request.Request(RHS_API, data=body, headers={"User-Agent": UA, "Content-Type": "application/json", "Origin": "https://www.rhs.org.uk"})
    d = json.load(urllib.request.urlopen(req, timeout=60, context=CONTEXT))
    out = []
    for h in d.get("hits", []):
        bn = re.sub(r"<[^>]+>", "", h.get("botanicalName", ""))
        slug = re.sub(r"[^a-z0-9]+", "-", bn.lower()).strip("-")
        note = f" (synonym of {re.sub(r'<[^>]+>', '', h['synonymParentPlantName'])}, id {h['synonymParentPlantId']})" if h.get("synonymParentPlantId") else ""
        out.append((f"https://www.rhs.org.uk/plants/{h['id']}/{slug}/details", f"{bn} | {h.get('commonName','')}{note}"))
    return out


if __name__ == "__main__":
    for q in sys.argv[1:]:
        for label, fn in (("MBG", mbg), ("RHS", rhs)):
            try:
                res = fn(q)
            except Exception as e:
                print(f"{label} {q}: ERROR {type(e).__name__}: {e}")
                continue
            print(f"{label} {q}: {len(res)} result(s)")
            for url, text in res[:12]:
                print(f"   {url}  {text}")
