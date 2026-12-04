#!/usr/bin/env python3
"""Fetch a source page and print its readable text, for a researcher to read.

Standard library only. Pages are cached outside the repository (the copies are
the publishers' work and are never committed): set RESEARCH_CACHE, default
~/.cache/sproutsy-research. Usage:

    python3 -I fetch_text.py URL [--max CHARS] [--refresh]

Prints a header line "URL <final url> STATUS <code> ACCESSED <date>" and then
the text. TLS verification stays on; the proxy CA comes from SSL_CERT_FILE.
"""
import datetime, hashlib, html.parser, os, pathlib, ssl, sys, urllib.request, urllib.error

# Missouri Botanical Garden's server leaves out its intermediate certificate, so the chain can't be
# built from the root store alone. We add that one public intermediate (GeoTrust TLS RSA CA G1, signed by
# DigiCert Global Root G2, SHA-256 C0:6E:30:7F:...:8A:23:0E; downloaded from cacerts.digicert.com and checked
# with `openssl verify` against the trusted roots). Verification stays fully on.
CONTEXT = ssl.create_default_context()
CONTEXT.load_verify_locations(cafile=str(pathlib.Path(__file__).resolve().parent / "certs/geotrust-tls-rsa-ca-g1.pem"))
if os.environ.get("SSL_CERT_FILE"):
    CONTEXT.load_verify_locations(cafile=os.environ["SSL_CERT_FILE"])

UA = "SproutsyGardenResearch/0.1 (houseplant care guide; contact via repository)"
SKIP = {"script", "style", "noscript", "svg", "nav", "footer", "header", "iframe", "button", "select", "option"}
BLOCK = {"p", "div", "li", "h1", "h2", "h3", "h4", "h5", "h6", "tr", "br", "section", "article", "dd", "dt", "table"}


class Text(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.skip = [], 0

    def handle_starttag(self, tag, attrs):
        if tag in SKIP:
            self.skip += 1
        elif tag in BLOCK:
            self.out.append("\n")
        if tag in ("h1", "h2", "h3", "h4"):
            self.out.append("## ")

    def handle_endtag(self, tag):
        if tag in SKIP and self.skip:
            self.skip -= 1
        elif tag in BLOCK:
            self.out.append("\n")

    def handle_data(self, data):
        if not self.skip:
            self.out.append(data)


def text_of(raw: str) -> str:
    p = Text()
    p.feed(raw)
    lines = [" ".join(l.split()) for l in "".join(p.out).splitlines()]
    out, blank = [], False
    for l in lines:
        if l:
            out.append(l); blank = False
        elif not blank:
            out.append(""); blank = True
    return "\n".join(out).strip()


def fetch(url: str, refresh: bool = False):
    cache = pathlib.Path(os.environ.get("RESEARCH_CACHE", pathlib.Path.home() / ".cache/sproutsy-research"))
    cache.mkdir(parents=True, exist_ok=True)
    key = cache / (hashlib.sha256(url.encode()).hexdigest()[:24] + ".txt")
    if key.exists() and not refresh:
        return key.read_text()
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/json"})
    today = datetime.date.today().isoformat()
    try:
        with urllib.request.urlopen(req, timeout=40, context=CONTEXT) as r:
            body = r.read().decode(r.headers.get_content_charset() or "utf-8", "replace")
            final, status, ctype = r.geturl(), r.status, r.headers.get("Content-Type", "")
    except urllib.error.HTTPError as e:
        return f"URL {url} STATUS {e.code} ACCESSED {today}\n"
    except Exception as e:  # network refusal, TLS failure: say so, never bypass
        return f"URL {url} STATUS ERROR {type(e).__name__}: {e} ACCESSED {today}\n"
    body = body if "json" in ctype else text_of(body)
    result = f"URL {final} STATUS {status} ACCESSED {today}\n{body}\n"
    key.write_text(result)
    return result


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    mx = int(sys.argv[sys.argv.index("--max") + 1]) if "--max" in sys.argv else 60000
    if "--max" in sys.argv:
        args.remove(str(mx))
    print(fetch(args[0], "--refresh" in sys.argv)[:mx])
