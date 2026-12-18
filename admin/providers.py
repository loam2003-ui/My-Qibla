"""Public metadata only. Do not follow redirects or accept arbitrary monitor hosts."""
import hashlib, json, subprocess
from urllib.parse import urlsplit
from xml.etree import ElementTree

PROVIDERS = {
    "ShiaVoice":"https://shiavoice.com/",
    "ShiaCast":"https://app.shiacast.com/",
    "Sout Al Ahzan":"https://web.soutalahzan.com/",
    "Sistani RSS":"https://www.sistani.org/arabic/rss/",
    "Wikisource":"https://ar.wikisource.org/",
    "Commons":"https://commons.wikimedia.org/",
    "Al-Islam":"https://al-islam.org/",
    "Rafed":"https://lib.rafed.net/",
    "AB Library":"https://ablibrary.net/",
    "Shia Central":"https://www.shiacentral.com/books",
    "Thaqalayn":"https://thaqalayn.com/",
    "YouTube":"https://www.youtube.com/",
    "SoundCloud":"https://soundcloud.com/",
}
hosts = {urlsplit(u).netloc for u in PROVIDERS.values()}

def fetch(url, probe=False):
    parts=urlsplit(url)
    if parts.scheme!="https" or parts.netloc not in hosts or any(c in url for c in '\r\n\\'):
        raise ValueError("Unapproved host")
    args=["curl","-q","--globoff","--proto","=https","--max-time","15","--silent","--max-filesize","2000000"]
    if probe:
        args+=["-I","-o","/dev/null","-w","%{http_code}"]
    else:
        args+=["-f"]
    return subprocess.check_output(args+["--",url],timeout=18)

def monitor(url):
    try:
        return fetch(url,True).decode()
    except (ValueError,subprocess.SubprocessError):
        return "غير متاح للفحص"

def candidate(provider,title,url,kind):
    return dict(id="ext-"+hashlib.sha256(url.encode()).hexdigest()[:20],type=kind,
                source=url,title=title,attribution=provider,license="link only",
                status="review",verified="",evidence="")

def rss():
    raw=fetch(PROVIDERS["Sistani RSS"])
    if b"<!DOCTYPE" in raw.upper(): raise ValueError()
    for item in ElementTree.fromstring(raw).findall("./channel/item"):
        link=item.findtext("link","").replace("http://","https://",1)
        if link.startswith("https://www.sistani.org/arabic/"):
            yield candidate("مكتب السيد السيستاني",item.findtext("title"),link,"latest")

def wiki():
    url=PROVIDERS["Wikisource"]+"w/api.php?action=query&format=json&list=search&srsearch=%D9%86%D9%87%D8%AC%20%D8%A7%D9%84%D8%A8%D9%84%D8%A7%D8%BA%D8%A9&srlimit=10"
    for item in json.loads(fetch(url))["query"]["search"]:
        yield candidate("ويكي مصدر",item["title"],PROVIDERS["Wikisource"]+"?curid="+str(int(item["pageid"])),"book")
ADAPTERS={"Sistani RSS":rss,"Wikisource":wiki}
