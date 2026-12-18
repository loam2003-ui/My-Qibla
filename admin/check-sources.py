"""Owner-run availability snapshot for public sources. No authentication or user data."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlsplit
import json,subprocess,datetime
file=Path("admin/source-checks.json")
def probe(url):
    if urlsplit(url).scheme!="https":raise ValueError(url)
    p=subprocess.run(["curl","--proto","=https","-sSL","--max-time","30","-o","/dev/null","-w","%{http_code}",url],capture_output=True,text=True)
    return {"url":url,"http":int(p.stdout or 0),"date":str(datetime.date.today())}
if __name__=="__main__":
    urls=set(r["source"] for r in json.loads(Path("admin/audit14.json").read_text()) if r["source"])
    urls.update(r["url"] for r in json.loads(file.read_text()))
    with ThreadPoolExecutor(4) as pool:rows=list(pool.map(probe,sorted(urls)))
    file.write_text(json.dumps(rows,indent=2)+"\n")
    print(len(rows),[r for r in rows if r["http"]!=200])
