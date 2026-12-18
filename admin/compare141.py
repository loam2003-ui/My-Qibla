"""Manual network recheck. No source material is written or merged."""
import hashlib,html,json,re,subprocess
from pathlib import Path

def download(url):
    return subprocess.check_output(["curl","--max-time","35","-fsSL","-A","NoorAlQibla/14.1 (https://github.com/loam2003-ui/My-Qibla)",url]).decode()
def rendered(url):
    return html.unescape(re.sub('<[^>]+>','',download(url)))
def api(lang,oldid,kind):
    url=f'https://{lang}.wikisource.org/w/api.php?format=json&action=parse&oldid={oldid}&prop={kind}'
    return json.loads(download(url))['parse'][kind]['*']
def compare():
    records=json.loads(Path('admin/audit14.json').read_text())
    texts={x[0]:x[3] for x in json.loads(Path('data/selections.json').read_text())}
    result=subprocess.check_output(['node','--input-type=module','-e','import {editions} from "./data/editions.js";import {readings} from "./data/readings.js";console.log(JSON.stringify([editions,readings]))'])
    editions,readings=json.loads(result)
    texts.update({row[0]:row[3] for row in readings if len(row)>3})
    for book in editions:
        texts.update({book[0]+":"+str(i+1):c[1] for i,c in enumerate(book[6])})
    pages={}
    for r in records:
        k=r['id']
        if k not in texts:continue
        url=r['source']
        if "oldid=" not in (url or ""):continue
        rev=int(url.split('oldid=')[1])
        if rev not in (142637,142639,591900,102189,254488,493622,496856,278680,607632,244127,283602):continue
        if rev not in pages:
            if rev in (254488,493622,496856,278680,607632,244127,283602): pages[rev]=api('ar',rev,'wikitext')
            elif rev==102189:pages[rev]=html.unescape(re.sub('<[^>]+>','',api('fa',rev,'text')))
            else:pages[rev]=rendered(url)
        text=texts[k]
        assert hashlib.sha256(text.encode()).hexdigest()==r['sha256'], k
        original=pages[rev]
        if k=='visit-22':
            text=text.replace('\n[ثلاث مرّات]\n',' پس سه مرتبه بگو ').replace('\n[ثمّ]\n',' پس بگو ')
        if k=='ashura-body':
            original=re.sub('</?center>|</br>','\n',original)
            assert text.count('مائة مرّة')==2
        print(k,'exact' if text in original else 'difference')
if __name__=='__main__':compare()
